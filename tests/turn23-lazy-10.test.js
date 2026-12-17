/**
 * @file tests/turn23-lazy-10.test.js
 * Turn 23 A9 regression suite for:
 * 1. `pack_c3_culture_commonwealth_copperanvil` (13 -> 0 eager import mesh calls)
 * 2. `pack_c3_culture_mistfen_apothecary_coven` (12 -> 0 eager import mesh calls)
 *
 * Verifies offline descriptorMetrics.json contracts, zero import/register/load
 * mesh and grid.set calls, dual-LOD base-vs-final parity against pinned pre-migration
 * anchors, single-entry lazy build isolation, offline and runtime fail-closed
 * rejection paths, and ResourceScope ownership/rollback hygiene.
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
    key: 'copperanvil',
    packId: 'pack_c3_culture_commonwealth_copperanvil',
    packRelDir: 'src/content/packs/cultures/commonwealth_copperanvil',
    packRelFromPacks: 'cultures/commonwealth_copperanvil',
    modulePath: './cultures/commonwealth_copperanvil/index.js',
    mesherFile: 'copperanvilMesher.js',
    mastercraftFile: 'mastercraftPart1.js',
    expectedEntryCount: 12,
    expectedOverrideCount: 12,
    baseMeshCallsPerBuild: 2,
    buildsBothLodsInternally: true,
    borrowedQueryId: 'c3_ca_furn_riveted_strongbox_vault_counter',
    driftTestId: 'c3_ca_garment_runesmith_leather_apron_coat',
    sampleIds: Object.freeze([
      'c3_ca_bld_geothermal_malt_brewhouse',
      'c3_ca_furn_riveted_strongbox_vault_counter',
      'c3_ca_garment_runesmith_leather_apron_coat',
      'c3_ca_wep_mithril_inlaid_greataxe',
      'c3_ca_dish_charcoal_rockboar_rib_skillet',
      'c3_ca_quest_deepvein_pressure_valve_crisis',
    ]),
    expectedIndexExports: Object.freeze([
      'COPPERANVIL_BASE_CLASSES_USED',
      'COPPERANVIL_POLITY_IDS',
      'default',
      'pack',
    ]),
    expectedMesherExports: Object.freeze([
      'COPPERANVIL_PALETTE',
      'CopperanvilCraftVolume',
      'TINT_CHANNELS',
      'buildGreedyMicroVoxelMesh',
      'buildLazyCopperanvilVisualHandle',
      'computeSteppedBounds',
      'materializeCopperanvilVolume',
      'verifyZeroFloatingVoxels6Bfs',
    ]),
    expectedMastercraftExports: Object.freeze([
      'buildAncestralCharterTablet',
      'buildAssayGuildhall',
      'buildBronzeCarillonHorn',
      'buildDeepveinPressureValve',
      'buildGeothermalBrazierLamp',
      'buildGeothermalBrewhouse',
      'buildMinerLanternBrassHelm',
      'buildRockboarRibSkillet',
      'buildRunesmithApronCoat',
      'buildSingleMaltStein',
      'buildVaultCounter',
      'buildVeinsilverGreataxe',
      'upgradeCopperanvilEntry',
    ]),
    expectedFieldCounts: Object.freeze({
      bounds: 12,
      colliders: 12,
      interactionSockets: 7,
      buildingMeta: 2,
      furnishingMeta: 7,
      garmentMeta: 2,
      attachmentProfile: 2,
      iconRecipe: 12,
      budget: 12,
      atomicSpec: 9,
      waterLayout: 0,
      kineticParts: 4,
      budgetVariant: 12,
      allowSubmergedBelowZero: 9,
    }),
    // Pinned pre-migration baseline (`e88e5f57`, import=13).
    baseline: Object.freeze({
      entryIdsSha: '3637c0137a33a0015c4c5e878efdf3a7d65aeef9560a28ab8dc47dd481a7ff2e',
      descriptorDigestsSha: 'c5e7044f0eb9fb9553431356d16aa8c2429345940609aae6fa8d9bbd80e06380',
      baseLod0Sha: '79cca6048e44d1750e797651492017a83b913a80c005a2ecbc0ac4a1932559a8',
      baseLod1Sha: 'd2a4d508f5a7f877a01500f14510c400ef3148a8891f412dc423205b4451e9ea',
      finalLod0Sha: '4202964e00fdb77b74e5360566ba31a8fd1ab8d6de708ea026595ec7c4b637e1',
      finalLod1Sha: '205efdb784cadccc9fe32409f200021b1a0d8c4a312c246fdff86592895d3173',
    }),
    extraRowId: 'c3_ca_zzz_nonexistent',
  }),
  Object.freeze({
    key: 'mistfen',
    packId: 'pack_c3_culture_mistfen_apothecary_coven',
    packRelDir: 'src/content/packs/cultures/neutral_mistfen_apothecary_coven',
    packRelFromPacks: 'cultures/neutral_mistfen_apothecary_coven',
    modulePath: './cultures/neutral_mistfen_apothecary_coven/index.js',
    mesherFile: 'mistfenVoxelMesher.js',
    mastercraftFile: 'mastercraftPart1.js',
    expectedEntryCount: 12,
    expectedOverrideCount: 12,
    baseMeshCallsPerBuild: 1,
    buildsBothLodsInternally: false,
    borrowedQueryId: 'c3_mf_furn_thirty_six_dye_vat_workbench',
    driftTestId: 'c3_mf_garment_indigo_batik_herbalist_robe',
    sampleIds: Object.freeze([
      'c3_mf_bld_stilted_bamboo_apothecary_hall',
      'c3_mf_furn_thirty_six_dye_vat_workbench',
      'c3_mf_garment_indigo_batik_herbalist_robe',
      'c3_mf_wep_bitter_bamboo_herb_sickle_staff',
      'c3_mf_dish_ginseng_cordyceps_turtle_broth',
      'c3_mf_flora_ghost_orchid_indigo_cluster',
    ]),
    expectedIndexExports: Object.freeze([
      'MISTFEN_BASE_CLASSES_USED',
      'MISTFEN_CULTURE_ASSET_SPECS',
      'MISTFEN_POLITY_ID',
      'MISTFEN_SHARED_MATERIALS',
      'default',
      'pack',
    ]),
    expectedMesherExports: Object.freeze([
      'buildMistfenCulturalVisual',
      'computeMistfenAssetBounds',
      'stampMistfenVoxelGrid',
    ]),
    expectedMastercraftExports: Object.freeze([
      'APOTHECARY_HALL_SHELL_SPEC',
      'DYEWORKS_DRYING_CLOTH_PARTS',
      'DYE_WORKBENCH_SUPPORT_META',
      'MASTER',
      'MISTFEN_V3_SPECS',
      'upgradeMistfenCultureEntry',
    ]),
    expectedFieldCounts: Object.freeze({
      bounds: 12,
      colliders: 12,
      interactionSockets: 12,
      buildingMeta: 2,
      furnishingMeta: 7,
      garmentMeta: 2,
      attachmentProfile: 2,
      iconRecipe: 12,
      budget: 12,
      atomicSpec: 8,
      waterLayout: 0,
      kineticParts: 2,
      budgetVariant: 12,
      allowSubmergedBelowZero: 7,
    }),
    // Pinned pre-migration baseline (`e88e5f57`, import=12).
    baseline: Object.freeze({
      entryIdsSha: 'f40546ad37a8e7af5fbc231f90db018e440c142e3642645664408d05ae925e7f',
      descriptorDigestsSha: '9f8153ed4a83123441bcfa3b3a808206a28779e699770ea87184163092962459',
      baseLod0Sha: '7d24cfcbbf411af16cfcff8bcd29afbbea0f89b54ee826b12d3ba06351e57524',
      baseLod1Sha: 'c3dc3f8455d0d7c28e18b49fce5de62867caa2a2a51319d3622fa1eb6068c570',
      finalLod0Sha: '963ebf676f3edee90f4ab697b8e72488138041fb9cbdd188b90f1967b1ed7fe2',
      finalLod1Sha: 'fb3575cc2acc198500245ebc625259906e323129c1af3d95e6e8cbee30dedea7',
    }),
    extraRowId: 'c3_mf_zzz_nonexistent',
  }),
]);

function readDiskMetrics(cfg) {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, cfg.packRelDir, 'descriptorMetrics.json'), 'utf8'));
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

function createFakeThree() {
  const createdGeoms = [];
  const createdMats = [];
  const fakeThree = {
    BufferAttribute: class {
      constructor(array, itemSize) {
        this.array = array;
        this.itemSize = itemSize;
        this.count = Math.floor(array.length / itemSize);
      }
    },
    BufferGeometry: class {
      constructor() {
        this.attributes = {};
        this.index = null;
        this.disposed = false;
        createdGeoms.push(this);
      }
      setAttribute(name, attr) {
        this.attributes[name] = attr;
      }
      setIndex(idx) {
        this.index = idx;
      }
      dispose() {
        this.disposed = true;
      }
    },
    MeshStandardMaterial: class {
      constructor(opts) {
        Object.assign(this, opts);
        this.disposed = false;
        createdMats.push(this);
      }
      dispose() {
        this.disposed = true;
      }
    },
    Mesh: class {
      constructor(geometry, material) {
        this.geometry = geometry;
        this.material = material;
        this.userData = {};
      }
    },
    Group: class {
      constructor() {
        this.children = [];
        this.userData = {};
      }
      add(c) {
        this.children.push(c);
      }
      remove(c) {
        const idx = this.children.indexOf(c);
        if (idx !== -1) this.children.splice(idx, 1);
      }
    },
  };
  return { fakeThree, createdGeoms, createdMats };
}

for (const cfg of PACK_CONFIGS) {
  const packDir = path.join(REPO_ROOT, cfg.packRelDir);
  const indexPath = path.join(packDir, 'index.js');
  const mesherPath = path.join(packDir, cfg.mesherFile);
  const mastercraftPath = path.join(packDir, cfg.mastercraftFile);
  const metricsPath = path.join(packDir, 'descriptorMetrics.json');

  test(`Turn23-A9-10 [${cfg.key}] cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity`, () => {
    const report = inspectPackImports(cfg.packId, {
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

  test(`Turn23-A9-10 [${cfg.key}] fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, queries, register, and load`, () => {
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

      const mod = await import(${JSON.stringify(pathToFileURL(indexPath).href)});
      const mesher = await import(${JSON.stringify(pathToFileURL(mesherPath).href)});
      const mastercraft = await import(${JSON.stringify(pathToFileURL(mastercraftPath).href)});
      const afterImport = { meshCalls, setCalls };

      const borrowed = mod.pack.entries.find((e) => e.id === ${JSON.stringify(cfg.borrowedQueryId)});
      const borrowedQuery = {
        id: borrowed.id,
        boundsMaxY: borrowed.bounds.max.y,
        baseBoundsMaxY: borrowed.budgetVariant.bounds.max.y,
        hasFurnishingMeta: Boolean(borrowed.furnishingMeta),
        colliderCount: borrowed.colliders.length,
      };
      const afterBorrowedQuery = { meshCalls, setCalls };

      scanObj(mod.pack, 'pack');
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
              packId: ${JSON.stringify(cfg.packId)},
              domain: 'cultures',
              modulePath: ${JSON.stringify(cfg.modulePath)},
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

      const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
      console.log(JSON.stringify({
        indexExports: Object.keys(mod).sort(),
        mesherExports: Object.keys(mesher).sort(),
        mastercraftExports: Object.keys(mastercraft).sort(),
        defaultEqualsPack: mod.default === mod.pack,
        borrowedQuery,
        fieldCounts: {
          bounds: countField(mod.pack.entries, 'bounds'),
          colliders: countField(mod.pack.entries, 'colliders'),
          interactionSockets: countField(mod.pack.entries, 'interactionSockets'),
          buildingMeta: countField(mod.pack.entries, 'buildingMeta'),
          furnishingMeta: countField(mod.pack.entries, 'furnishingMeta'),
          garmentMeta: countField(mod.pack.entries, 'garmentMeta'),
          attachmentProfile: countField(mod.pack.entries, 'attachmentProfile'),
          iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
          budget: countField(mod.pack.entries, 'budget'),
          atomicSpec: countField(mod.pack.entries, 'atomicSpec'),
          waterLayout: countField(mod.pack.entries, 'waterLayout'),
          kineticParts: countField(mod.pack.entries, 'kineticParts'),
          budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
          allowSubmergedBelowZero: countField(mod.pack.entries, 'allowSubmergedBelowZero'),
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
    assert.deepEqual(out.indexExports, [...cfg.expectedIndexExports]);
    assert.deepEqual(out.mesherExports, [...cfg.expectedMesherExports]);
    assert.deepEqual(out.mastercraftExports, [...cfg.expectedMastercraftExports]);
    assert.equal(out.defaultEqualsPack, true);
    assert.equal(out.borrowedQuery.id, cfg.borrowedQueryId);
    assert.ok(out.borrowedQuery.boundsMaxY > 0 && out.borrowedQuery.baseBoundsMaxY > 0);
    assert.equal(out.borrowedQuery.hasFurnishingMeta, true);
    assert.ok(out.borrowedQuery.colliderCount >= 1);
    assert.deepEqual(out.proxyPaths, []);
    assert.deepEqual(out.getterPaths, []);
    assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(out.afterBorrowedQuery, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(out.afterRegister, { meshCalls: 0, setCalls: 0, registeredCount: 12 });
    assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 12 });
    assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 12 });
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
    assert.deepEqual(out.fieldCounts, { ...cfg.expectedFieldCounts });
  });

  test(`Turn23-A9-10 [${cfg.key}] descriptorMetrics.json schema, hygiene, pack JS audit, and 12-entry budgetVariant parity`, async () => {
    const rawText = fs.readFileSync(metricsPath, 'utf8');
    assert.equal(rawText.includes(' \u00b7 '), false);
    assert.equal(rawText.includes('\u00b7'), false);
    assert.equal(FORBIDDEN_SMOOTH_WORD_RE.test(rawText), false);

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
      if (prevId !== null) assert.ok(prevId < row.id, `Expected sorted rows, got ${row.id} after ${prevId}`);
      prevId = row.id;
      rowById.set(row.id, row);
    }

    for (const fileName of ['index.js', cfg.mesherFile, cfg.mastercraftFile]) {
      const relFromPacks = `${cfg.packRelFromPacks}/${fileName}`;
      const repoRelPath = `${cfg.packRelDir}/${fileName}`;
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

    const { pack } = await import(pathToFileURL(indexPath).href);
    assert.equal(pack.entries.length, cfg.expectedEntryCount);

    const { calls: inspectCalls } = withMeshCounter(() => {
      for (const finalEntry of pack.entries) {
        const baseEntry = finalEntry.budgetVariant;
        assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
        const row = rowById.get(finalEntry.id);
        assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
        assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
        assert.equal(Object.isFrozen(baseEntry.bounds), true);
        assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
        assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
        assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
        assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
        assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
        assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
        const inst = baseEntry.createInstance();
        assert.equal(inst.id, finalEntry.id);
      }
    });
    assert.equal(inspectCalls, 0);
  });

  test(`Turn23-A9-10 [${cfg.key}] single-entry lazy build isolation, dual-LOD parity, and contractBudget delegation`, async () => {
    const doc = readDiskMetrics(cfg);
    const rowById = new Map(doc.rows.map((r) => [r.id, r]));
    const { pack } = await import(pathToFileURL(indexPath).href);
    const entryById = new Map(pack.entries.map((e) => [e.id, e]));

    for (const id of cfg.sampleIds) {
      const finalEntry = entryById.get(id);
      assert.ok(finalEntry, `Missing entry ${id}`);
      const baseEntry = finalEntry.budgetVariant;
      const row = rowById.get(id);

      for (const lodLevel of [0, 1]) {
        const scope = new ResourceScope(`lazy_base_${cfg.key}_${id}_${lodLevel}`);
        const { value: handle, calls } = withMeshCounter(() =>
          baseEntry.buildVisual({ lodLevel, scope })
        );
        assert.equal(
          calls,
          cfg.baseMeshCallsPerBuild,
          `Base build for ${id} LOD${lodLevel} must trigger ${cfg.baseMeshCallsPerBuild} mesh calls`
        );
        assert.equal(handle.craftTier, 'v2_sculpted');
        if (cfg.buildsBothLodsInternally) {
          assert.equal(maxBoundsDiff(handle.bounds, row.metrics.lod0.bounds), 0);
          assert.equal(handle.object3D.lod0.vertexCount, row.metrics.lod0.vertexCount);
          assert.equal(maxBoundsDiff(handle.object3D.lod1.bounds, row.metrics.lod1.bounds), 0);
          assert.equal(handle.object3D.lod1.vertexCount, row.metrics.lod1.vertexCount);
        } else {
          const expectedLod = row.metrics[`lod${lodLevel}`];
          assert.equal(maxBoundsDiff(handle.bounds, expectedLod.bounds), 0);
          assert.equal(handle.stats.vertexCount, expectedLod.vertexCount);
          assert.equal(handle.stats.triangleCount, expectedLod.triangleCount);
          assert.equal(handle.stats.quadCount, expectedLod.quadCount);
          assert.equal(handle.stats.drawCalls, expectedLod.drawCalls);
          assert.equal(handle.stats.solidVoxels, expectedLod.solidVoxels);
          assert.equal(handle.stats.distinctColorCount, expectedLod.distinctColorCount);
          assert.ok(Math.abs(handle.stats.voxelSizeMeters - expectedLod.voxelSizeMeters) <= 1e-6);
        }

        const report = scope.dispose();
        assert.equal(report.errors.length, 0);
        assert.equal(handle.disposed, true);
        assert.equal(handle.object3D.children.length, 0);
        assert.equal(scope._entries.size, 0);
        assert.equal(scope._disposeCallbacks.size, 0);
      }

      for (const lodLevel of [0, 1]) {
        const scope = new ResourceScope(`lazy_final_${cfg.key}_${id}_${lodLevel}`);
        const { value: handle, calls } = withMeshCounter(() =>
          finalEntry.buildVisual({ lodLevel, scope })
        );
        assert.ok(calls >= 1, `Final build for ${id} LOD${lodLevel} must build real mesh geometry`);
        assert.ok(handle && handle.object3D, `Final build for ${id} LOD${lodLevel} must return object3D`);
        assert.equal(handle.craftTier, 'v3_mastercraft');
        const report = scope.dispose();
        assert.equal(report.errors.length, 0);
        if (typeof handle.dispose === 'function' && !handle.disposed) {
          handle.dispose();
        }
        if ('disposed' in handle) {
          assert.equal(handle.disposed, true);
        }
      }

      const budgetScope = new ResourceScope(`lazy_cb_${cfg.key}_${id}`);
      const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
        finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
      );
      assert.equal(
        cbCalls,
        cfg.baseMeshCallsPerBuild,
        `contractBudget build for ${id} must delegate to base factory`
      );
      assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
      const cbReport = budgetScope.dispose();
      assert.equal(cbReport.errors.length, 0);
      assert.equal(cbHandle.disposed, true);
    }
  });

  test(`Turn23-A9-10 [${cfg.key}] offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files`, () => {
    const baseDoc = readDiskMetrics(cfg);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `turn23-a9-10-${cfg.key}-metrics-`));
    const writeCase = (name, obj) => {
      const filePath = path.join(tmpDir, `${name}.json`);
      fs.writeFileSync(filePath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
      return filePath;
    };

    try {
      const missingDoc = cloneJson(baseDoc);
      const removed = missingDoc.rows.pop();
      const missingRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('missing_row', missingDoc) });
      assert.equal(missingRes.ok, false);
      assert.equal(missingRes.descriptorMetrics.status, 'incomplete');
      assert.deepEqual(missingRes.descriptorMetrics.missingIds, [removed.id]);

      const extraDoc = cloneJson(baseDoc);
      extraDoc.rows.push({
        id: cfg.extraRowId,
        inputDigest: '0'.repeat(64),
        metrics: cloneJson(removed.metrics),
      });
      const extraRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('extra_row', extraDoc) });
      assert.equal(extraRes.ok, false);
      assert.equal(extraRes.descriptorMetrics.extraIds.includes(cfg.extraRowId), true);

      const dupDoc = cloneJson(baseDoc);
      dupDoc.rows.splice(1, 0, cloneJson(dupDoc.rows[0]));
      const dupRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('dup_row', dupDoc) });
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
      driftDoc.rows[0].metrics.bounds.max.y += 0.05;
      const driftRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('bounds_drift', driftDoc) });
      assert.equal(driftRes.ok, false);
      assert.equal(driftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const lodDriftDoc = cloneJson(baseDoc);
      const targetRow = lodDriftDoc.rows.find((r) => r.id === cfg.driftTestId);
      targetRow.metrics.lod0.vertexCount += 4;
      const lodDriftRes = inspectPackImports(cfg.packId, {
        metricsFile: writeCase('lod_drift', lodDriftDoc),
        measure: true,
        ids: [cfg.driftTestId],
      });
      assert.equal(lodDriftRes.ok, false);
      assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const absentRes = inspectPackImports(cfg.packId, {
        metricsFile: path.join(tmpDir, 'does_not_exist.json'),
        requireMetrics: true,
      });
      assert.equal(absentRes.ok, false);
      assert.equal(absentRes.descriptorMetrics.status, 'missing');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test(`Turn23-A9-10 [${cfg.key}] runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json`, () => {
    const baseDoc = readDiskMetrics(cfg);
    const cases = {};

    const missing = cloneJson(baseDoc);
    missing.rows.pop();
    cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

    const extra = cloneJson(baseDoc);
    extra.rows.push({
      id: cfg.extraRowId,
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

    const dvMismatch = cloneJson(baseDoc);
    dvMismatch.rows[0].metrics.declaredVertices += 8;
    cases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

    const dpMismatch = cloneJson(baseDoc);
    dpMismatch.rows[0].metrics.declaredPrimitives += 1;
    cases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

    const ddMismatch = cloneJson(baseDoc);
    ddMismatch.rows[0].metrics.declaredDrawCalls += 1;
    cases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

    cases.proto_key = {
      source: `{"__proto__":{},"version":1,"packId":${JSON.stringify(cfg.packId)},"rows":[]}`,
      expect: /Forbidden key/,
    };

    cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `turn23-a9-10-${cfg.key}-runtime-`));
    const casesPath = path.join(tmpDir, 'cases.json');
    const hookPath = path.join(tmpDir, 'hook.mjs');
    const registerPath = path.join(tmpDir, 'register.mjs');
    const paramName = `t23_${cfg.key}_case`;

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
        const PARAM = ${JSON.stringify(paramName)};
        export async function resolve(specifier, context, nextResolve) {
          if (specifier === './descriptorMetrics.json' && context.parentURL && context.parentURL.includes('?' + PARAM + '=')) {
            const tag = new URL(context.parentURL).searchParams.get(PARAM);
            const resolved = await nextResolve(specifier, context);
            return { ...resolved, url: resolved.url + '?' + PARAM + '=' + encodeURIComponent(tag) };
          }
          return nextResolve(specifier, context);
        }
        export async function load(url, context, nextLoad) {
          if (url.includes('descriptorMetrics.json?' + PARAM + '=')) {
            const tag = new URL(url).searchParams.get(PARAM);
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
            await import(baseUrl + '?${paramName}=' + encodeURIComponent(name));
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
}

test('Turn23-A9-10 sourceDigest ignores descriptorMetrics.json edits and reacts to source edits', () => {
  const unknownPackRes = inspectPackImports('pack_c3_nonexistent_pack');
  assert.equal(unknownPackRes.ok, false);
  assert.equal(unknownPackRes.reason, 'unknown_or_disabled_pack');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'turn23-a9-10-digest-'));
  try {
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

test('Turn23-A9-10 [copperanvil] ResourceScope lifecycle, rollback, premeasured apron parity, and computeSteppedBounds recovery', async () => {
  const cfg = PACK_CONFIGS[0];
  const packDir = path.join(REPO_ROOT, cfg.packRelDir);
  const { pack } = await import(pathToFileURL(path.join(packDir, 'index.js')).href);
  const { computeSteppedBounds } = await import(pathToFileURL(path.join(packDir, 'copperanvilMesher.js')).href);
  const { COPPERANVIL_ASSET_SPECS } = await import(pathToFileURL(path.join(packDir, 'copperanvilCatalog.js')).href);
  const { buildRunesmithApronCoat, upgradeCopperanvilEntry } = await import(
    pathToFileURL(path.join(packDir, 'mastercraftPart1.js')).href
  );

  // Unknown entry ID passes through upgrade helper with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c3_ca_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeCopperanvilEntry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // Verify premeasured apron coat bounds match live mastercraft grid dimensions.
  const apronEntry = pack.entries.find((e) => e.id === 'c3_ca_garment_runesmith_leather_apron_coat');
  const apronHandle = buildRunesmithApronCoat(apronEntry.id, { lodLevel: 0 });
  assert.equal(maxBoundsDiff(apronEntry.bounds, apronHandle.bounds), 0);
  apronHandle.dispose();

  // pack.load manual dispose unregisters callbacks and does not dispose borrowed scope.
  let scopeDisposeCalls = 0;
  const loadScope = new ResourceScope('t23_ca_load_manual');
  const origLoadScopeDispose = loadScope.dispose.bind(loadScope);
  loadScope.dispose = (...args) => {
    scopeDisposeCalls += 1;
    return origLoadScopeDispose(...args);
  };
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(scopeDisposeCalls, 0);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(origLoadScopeDispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('t23_ca_load_scope');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // Throwing scope.onDispose during load rejects cleanly without disposing borrowed scope.
  const throwingLoadScope = {
    disposed: false,
    onDispose() {
      throw new Error('simulated_ca_load_on_dispose_error');
    },
    dispose() {
      this.disposed = true;
    },
  };
  await assert.rejects(() => pack.load(throwingLoadScope), /simulated_ca_load_on_dispose_error/);
  assert.equal(throwingLoadScope.disposed, false);

  const sampleBase = apronEntry.budgetVariant;

  // Manual dispose frees object3D buffers/children and sets object3D.disposed === true.
  const hManual = sampleBase.buildVisual({ lodLevel: 0 });
  assert.ok(hManual.object3D.children.length >= 1);
  assert.ok(hManual.object3D.buffers.length >= 1);
  hManual.dispose();
  assert.equal(hManual.disposed, true);
  assert.equal(hManual.object3D.disposed, true);
  assert.equal(hManual.object3D.children.length, 0);
  assert.equal(hManual.object3D.buffers.length, 0);
  assert.equal(hManual.object3D.lod0.attributes, null);
  assert.equal(hManual.object3D.lod1.attributes, null);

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
  const hMini = sampleBase.buildVisual({ lodLevel: 0, scope: miniScope });
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Minimal trackDisposable-only scope uses unique monotonic IDs for identical variantSeed.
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
  const ht1 = sampleBase.buildVisual({ lodLevel: 0, variantSeed: 7, scope: trackScope });
  const ht2 = sampleBase.buildVisual({ lodLevel: 0, variantSeed: 7, scope: trackScope });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Already-disposed scope skips tracking without throwing.
  const deadScope = new ResourceScope('t23_ca_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);

  // Throwing trackDisposable rolls back h0/h1 buffers cleanly.
  const throwingTrackScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_ca_track_error');
    },
  };
  assert.throws(
    () => sampleBase.buildVisual({ lodLevel: 0, scope: throwingTrackScope }),
    /simulated_ca_track_error/
  );

  // On-demand computeSteppedBounds recovers cleanly after a simulated mesh failure.
  const doc = readDiskMetrics(cfg);
  const apronSpec = COPPERANVIL_ASSET_SPECS.find((s) => s.id === apronEntry.id);
  const expectedRow = doc.rows.find((r) => r.id === apronEntry.id);
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_ca_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => computeSteppedBounds(apronSpec.boxes, apronSpec.voxelSizeMeters), /simulated_ca_mesh_failure/);
    const recovered = computeSteppedBounds(apronSpec.boxes, apronSpec.voxelSizeMeters);
    assert.equal(maxBoundsDiff(recovered, expectedRow.metrics.bounds), 0);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
});

test('Turn23-A9-10 [mistfen] ResourceScope lifecycle, shared-material refcount, error rollback, and computeMistfenAssetBounds recovery', async () => {
  const cfg = PACK_CONFIGS[1];
  const packDir = path.join(REPO_ROOT, cfg.packRelDir);
  const { pack, MISTFEN_CULTURE_ASSET_SPECS, MISTFEN_SHARED_MATERIALS } = await import(
    pathToFileURL(path.join(packDir, 'index.js')).href
  );
  const { computeMistfenAssetBounds } = await import(
    pathToFileURL(path.join(packDir, 'mistfenVoxelMesher.js')).href
  );
  const { upgradeMistfenCultureEntry } = await import(
    pathToFileURL(path.join(packDir, 'mastercraftPart1.js')).href
  );

  // Unknown entry ID passes through upgrade helper with 0 mesh calls.
  const passthrough = Object.freeze({ id: 'c3_mf_unknown_passthrough' });
  const { calls: upgradeCalls } = withMeshCounter(() => {
    assert.equal(upgradeMistfenCultureEntry(passthrough), passthrough);
  });
  assert.equal(upgradeCalls, 0);

  // pack.load manual dispose unregisters callbacks and NEVER disposes borrowed scope (regression fix).
  let scopeDisposeCalls = 0;
  const loadScope = new ResourceScope('t23_mf_load_manual');
  const origLoadScopeDispose = loadScope.dispose.bind(loadScope);
  loadScope.dispose = (...args) => {
    scopeDisposeCalls += 1;
    return origLoadScopeDispose(...args);
  };
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(scopeDisposeCalls, 0);
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(origLoadScopeDispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('t23_mf_load_scope');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // Throwing scope.onDispose during load rejects cleanly without disposing borrowed scope.
  const throwingLoadScope = {
    disposed: false,
    onDispose() {
      throw new Error('simulated_mf_load_on_dispose_error');
    },
    dispose() {
      this.disposed = true;
    },
  };
  await assert.rejects(() => pack.load(throwingLoadScope), /simulated_mf_load_on_dispose_error/);
  assert.equal(throwingLoadScope.disposed, false);

  const robeFinal = pack.entries.find((e) => e.id === 'c3_mf_garment_indigo_batik_herbalist_robe');
  const robeBase = robeFinal.budgetVariant;
  const robeMatKeys = MISTFEN_SHARED_MATERIALS.garment;

  // Duplicate base visuals share materials via refcount while tracking distinct geom/mesh entries each.
  const dupScope = new ResourceScope('t23_mf_dup');
  const { fakeThree } = createFakeThree();
  const h1 = robeBase.buildVisual({ lodLevel: 0, scope: dupScope, three: fakeThree });
  const h2 = robeBase.buildVisual({ lodLevel: 0, scope: dupScope, three: fakeThree });
  assert.notEqual(h1, h2);
  const childCount = h1.object3D.children.length;
  assert.equal(childCount, 2);
  assert.equal(dupScope._entries.size, 2 + childCount * 2 * 2);
  assert.equal(dupScope._disposeCallbacks.size, 2);
  const h1Geoms = h1.object3D.children.map((c) => c.geometry);
  const h2Mats = h2.object3D.children.map((c) => c.material);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1Geoms.every((g) => g.disposed === true), true);
  assert.equal(h2.disposed, false);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);
  assert.equal(dupScope._entries.size, 2 + childCount * 2);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  h1.dispose();

  // Throwing scope.retain mid-build rolls back h3 without harming live h2 or leaking entries.
  let retainCalls = 0;
  const origRetain = dupScope.retain.bind(dupScope);
  const capturedRejected = [];
  dupScope.retain = (resource, meta) => {
    retainCalls += 1;
    if (retainCalls === 2) {
      capturedRejected.push(resource);
      throw new Error('simulated_mf_retain_failure');
    }
    return origRetain(resource, meta);
  };
  try {
    assert.throws(
      () => robeBase.buildVisual({ lodLevel: 0, scope: dupScope, three: fakeThree }),
      /simulated_mf_retain_failure/
    );
  } finally {
    dupScope.retain = origRetain;
  }
  assert.equal(capturedRejected.length, 1);
  assert.equal(capturedRejected[0].disposed, true);
  assert.equal(dupScope._entries.size, 2 + childCount * 2);
  assert.equal(dupScope._disposeCallbacks.size, 1);
  assert.equal(h2Mats.every((m) => m.disposed === false), true);

  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(h2Mats.every((m) => m.disposed === true), true);
  assert.equal(dupScope._entries.size, 0);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // Already-disposed scope skips tracking without throwing.
  const deadScope = new ResourceScope('t23_mf_dead');
  deadScope.dispose();
  const hDead = robeBase.buildVisual({ lodLevel: 0, scope: deadScope, three: fakeThree });
  const deadGeoms = hDead.object3D.children.map((c) => c.geometry);
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);
  assert.equal(deadGeoms.every((g) => g.disposed === true), true);

  // Minimal trackDisposable-only scope uses unique monotonic IDs and disposes cleanly.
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
  const ht1 = robeBase.buildVisual({ lodLevel: 0, scope: trackScope, three: fakeThree });
  const ht2 = robeBase.buildVisual({ lodLevel: 0, scope: trackScope, three: fakeThree });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Throwing trackDisposable cleans up all owned fallback geometries/materials before rethrowing.
  const { fakeThree: rollbackThree, createdGeoms, createdMats } = createFakeThree();
  const throwingTrackScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_mf_track_error');
    },
  };
  assert.throws(
    () => robeBase.buildVisual({ lodLevel: 0, scope: throwingTrackScope, three: rollbackThree }),
    /simulated_mf_track_error/
  );
  assert.equal(createdGeoms.length, 2);
  assert.equal(createdMats.length, 2);
  assert.equal(createdGeoms.every((g) => g.disposed === true), true);
  assert.equal(createdMats.every((m) => m.disposed === true), true);

  // Borrowed external sharedMaterials are never disposed by handle.dispose().
  const extMat0 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const extMat1 = { isMaterial: true, disposed: false, dispose() { this.disposed = true; } };
  const hExt = robeBase.buildVisual({
    lodLevel: 0,
    sharedMaterials: {
      [robeMatKeys[0]]: extMat0,
      [robeMatKeys[1]]: extMat1,
    },
  });
  hExt.dispose();
  assert.equal(hExt.disposed, true);
  assert.equal(extMat0.disposed, false);
  assert.equal(extMat1.disposed, false);

  // Non-Phase2 mastercraftPart1.js buildVisual rolls back cleanly on scope.onDispose error.
  const mcScope = new ResourceScope('t23_mf_mc_rollback');
  const origMcOnDispose = mcScope.onDispose.bind(mcScope);
  mcScope.onDispose = () => {
    throw new Error('simulated_mf_mc_on_dispose_error');
  };
  try {
    assert.throws(() => robeFinal.buildVisual({ lodLevel: 0, scope: mcScope }), /simulated_mf_mc_on_dispose_error/);
  } finally {
    mcScope.onDispose = origMcOnDispose;
  }
  assert.equal(mcScope._entries.size, 0);
  assert.equal(mcScope._disposeCallbacks.size, 0);
  assert.equal(mcScope.dispose().errors.length, 0);

  // On-demand computeMistfenAssetBounds does not leave a half-cache on failure.
  const doc = readDiskMetrics(cfg);
  const robeSpec = MISTFEN_CULTURE_ASSET_SPECS.find((s) => s.id === robeFinal.id);
  const expectedRow = doc.rows.find((r) => r.id === robeFinal.id);
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_mf_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => computeMistfenAssetBounds(robeSpec), /simulated_mf_mesh_failure/);
    const recovered = computeMistfenAssetBounds(robeSpec);
    assert.equal(maxBoundsDiff(recovered, expectedRow.metrics.bounds), 0);
    assert.equal(Object.isFrozen(recovered), true);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
});
