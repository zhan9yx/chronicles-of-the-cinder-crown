/**
 * @file tests/turn22-lazy-y.test.js
 * Turn 22 WP-22Y (A9) regression suite for `pack_c11_mh_mid_tier_forged_arsenal`.
 *
 * Also serves as the reusable A9 lazy-pack migration verification template for
 * Wave 3 seats (AA-AF):
 *   1. Cold isolated import / register / load meshing count (64 -> 0).
 *   2. Zero eager VoxelCraftGrid carving or meshing on import, full public-field
 *      inspection, contract validation, registration, load, and createInstance.
 *   3. Single-item lazy build isolation (final override vs base budgetVariant),
 *      cache reuse, and cache eviction on pack disposal without harming live handles.
 *   4. Full 32-entry descriptor parity, override separation, export surface check,
 *      and dual-LOD `--measure` parity against `descriptorMetrics.json` and pinned
 *      pre-migration (`572081d3`) baseline digests.
 *   5. Offline `check-pack-imports.mjs` rejection paths (missing/extra/duplicate/
 *      unsorted rows, bad packId/version, stale digest, edited source, drift).
 *   6. Runtime `index.js` rejection paths for tampered `descriptorMetrics.json`.
 *   7. Failure isolation (no half-cache), ResourceScope & callback-only scope
 *      lifecycle, idempotent disposal, PackLoader unload, and source hygiene.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  computeEntryInputDigest,
  inspectPackImports,
} from '../scripts/engineering/lib/pack-imports.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import {
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { PackLoader } from '../src/content/packs/PackLoader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_ID = 'pack_c11_mh_mid_tier_forged_arsenal';
const PACK_REL = 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal';
const PACK_DIR = path.join(REPO_ROOT, PACK_REL);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const ENGINE_PATH = path.join(PACK_DIR, 'mhMidTierVoxelEngine.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-pack-imports.mjs');

const WEAPON_ID_A = 'c11_mhg_woodsplitter_tusk_greatsword';
const WEAPON_ID_B = 'c11_mhg_crestlizard_venom_katana';
const GARMENT_ID_A = 'c11_mhg_bonespike_salamander_jerkin';

// Pinned pre-migration baseline (`572081d3`, import=64) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  'b7e4348036336db6a7da8f6e34547dba1c9492b1f710fd09ea52facebc2757b5';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  'c4e5e414bd49412e2b947b51aa0a86c8a840380c179e3e53d28a1cfb429121db';
const BASELINE_BASE_LOD0_SHA =
  '405933e901d6c75a736a9c8a12a3dc68f01b618c3e106a3406ef5f595816f8ec';
const BASELINE_BASE_LOD1_SHA =
  '1c794f1164430d9c7076f5d7a541a51ae113d2e5b86a577cf6a4c72de39ac891';
const BASELINE_FINAL_LOD0_SHA =
  'f102e2cca905c2f954ca37615797797c2bc0d854206f73fbba522389201b0e80';
const BASELINE_FINAL_LOD1_SHA =
  'f39d7b8621088ce7a3e4c6dc3c80d51b9c2b04c324fd09c1cdf1f5dd5907c8e2';

const EXPECTED_INDEX_EXPORTS = Object.freeze([
  'C11_THIRTY_TWO_MONSTER_SLUGS',
  'GARMENT_ENTRIES',
  'MH_MID_TIER_GARMENT_SPECS',
  'MH_MID_TIER_WEAPON_SPECS',
  'NINE_POLITY_IDS',
  'PACK_BASE_CLASSES_USED',
  'PACK_DOMAIN',
  'PACK_ID',
  'PACK_VERSION',
  'WEAPON_ENTRIES',
  'default',
  'entries',
  'pack',
  'verifyMidTierForgedArsenalContract',
]);

const EXPECTED_ENGINE_EXPORTS = Object.freeze([
  'MH_GEAR_SCULPTORS',
  'SHARED_MH_MID_TIER_MATERIALS',
  'TINT_CHANNEL_MAP',
  'buildGreedyMonsterGearMesh',
  'buildMidTierMonsterGearVisualHandle',
  'clearCompiledMidTierGearCache',
  'computeSteppedBoxBounds',
  'getCompiledMidTierGearRecord',
]);

function sha256Json(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function readCommittedMetrics() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function runCli(args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 60000,
    maxBuffer: 64 * 1024 * 1024,
  });
}

function runColdNodeScript(code, envExtra = {}) {
  const res = spawnSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 60000,
    maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, ...envExtra },
  });
  assert.equal(
    res.status,
    0,
    `Cold child exited ${res.status}\nSTDOUT:\n${res.stdout}\nSTDERR:\n${res.stderr}`
  );
  const lines = res.stdout.trim().split(/\r?\n/);
  return JSON.parse(lines[lines.length - 1]);
}

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  return Promise.resolve()
    .then(() => fn(dir))
    .finally(() => {
      fs.rmSync(dir, { recursive: true, force: true });
    });
}

function rewriteParentImports(source, fromDir) {
  return source.replace(
    /(from\s+['"])((?:\.\.\/)+[^'"]+)(['"])/g,
    (_m, head, relSpec, tail) => {
      const absTarget = path.resolve(fromDir, relSpec);
      return `${head}${pathToFileURL(absTarget).href}${tail}`;
    }
  );
}

function buildIsolatedPackCopy(targetPackDir, options = {}) {
  const { copyFiles = [], metricsText = null, omitMetrics = false } = options;
  const copySet = new Set(copyFiles);
  fs.mkdirSync(targetPackDir, { recursive: true });
  for (const name of fs.readdirSync(PACK_DIR)) {
    if (name === 'descriptorMetrics.json') continue;
    const srcAbs = path.join(PACK_DIR, name);
    const dstAbs = path.join(targetPackDir, name);
    if (name === 'index.js') {
      const rewritten = rewriteParentImports(fs.readFileSync(srcAbs, 'utf8'), PACK_DIR);
      fs.writeFileSync(dstAbs, rewritten, 'utf8');
    } else if (copySet.has(name)) {
      fs.copyFileSync(srcAbs, dstAbs);
    } else {
      fs.symlinkSync(srcAbs, dstAbs);
    }
  }
  if (!omitMetrics) {
    const content = metricsText !== null ? metricsText : fs.readFileSync(METRICS_PATH, 'utf8');
    fs.writeFileSync(path.join(targetPackDir, 'descriptorMetrics.json'), content, 'utf8');
  }
  return path.join(targetPackDir, 'index.js');
}

test('cold isolated CLI gate reports 0 import/register/load mesh calls and valid descriptorMetrics.json', () => {
  const originalMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
  const cli = runCli(['--pack', PACK_ID, '--require-metrics', '--json']);
  assert.equal(cli.status, 0, `CLI failed:\n${cli.stdout}\n${cli.stderr}`);
  const payload = JSON.parse(cli.stdout);
  assert.equal(payload.ok, true);
  assert.equal(payload.packs.length, 1);

  const report = payload.packs[0];
  assert.equal(report.ok, true);
  assert.equal(report.isolated, true);
  assert.equal(report.cold, true);
  assert.equal(report.probeRestored, true);
  assert.equal(report.countsComplete, true);
  assert.deepEqual(report.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(report.entryCount, 32);
  assert.equal(report.uniqueEntryCount, 32);
  assert.equal(report.registeredCount, 32);
  assert.equal(report.loadedInstanceCount, 32);
  assert.equal(report.loadDisposed, true);
  assert.equal(report.contractValidation.ok, true);
  assert.deepEqual(report.structureAudit, { proxyPaths: [], getterPaths: [] });
  assert.equal(report.descriptorMetrics.status, 'valid');
  assert.equal(report.descriptorMetrics.ok, true);
  assert.equal(report.descriptorMetrics.rowCount, 32);
  assert.deepEqual(report.descriptorMetrics.missingIds, []);
  assert.deepEqual(report.descriptorMetrics.extraIds, []);
  assert.deepEqual(report.descriptorMetrics.staleIds, []);
  assert.deepEqual(report.descriptorMetrics.errors, []);
  assert.equal(report.sourceSummary.ok, true);
  assert.ok(
    report.sourceSummary.excludedFiles.some(
      (f) => f.path === 'descriptorMetrics.json' && f.reason === 'self_reference'
    ),
    'descriptorMetrics.json must be excluded as self_reference from sourceDigest'
  );
  assert.deepEqual(report.violations, []);
  assert.equal(VoxelCraftGrid.prototype.meshWithBakedAO, originalMesh);
});

test('cold import, full public-field inspection, registration, load, and createInstance perform zero voxel sculpting or meshing', () => {
  const summary = runColdNodeScript(`
    import { types } from 'node:util';
    import { VoxelCraftGrid } from './src/core/VoxelCraftKernel.js';
    import { ResourceScope } from './src/core/ResourceScope.js';
    import { WorldContentRegistry, IsekaiRelicAndGuildArtifactBase } from './src/registry/PolymorphicBaseClasses.js';
    import { validateAssetPackDescriptor } from './src/contracts/validators.js';
    import { registerIntoWorldContentRegistry } from './src/content/packs/PackLoader.js';

    const counters = { set: 0, box: 0, ellipsoid: 0, pruneFloatingVoxels: 0, meshWithBakedAO: 0 };
    const originals = {};
    for (const name of Object.keys(counters)) {
      originals[name] = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, name);
      const origFn = VoxelCraftGrid.prototype[name];
      Object.defineProperty(VoxelCraftGrid.prototype, name, {
        configurable: true,
        writable: true,
        value(...args) {
          counters[name] += 1;
          return origFn.apply(this, args);
        },
      });
    }

    const snap = () => ({ ...counters });
    const isProxyOrHasGetters = (obj) => {
      if (!obj || typeof obj !== 'object') return false;
      if (types.isProxy(obj)) return true;
      for (const k of Object.getOwnPropertyNames(obj)) {
        const d = Object.getOwnPropertyDescriptor(obj, k);
        if (d && (typeof d.get === 'function' || typeof d.set === 'function')) return true;
      }
      return false;
    };

    try {
      const mod = await import('./src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/index.js');
      const afterImport = snap();

      let accessorIssues = 0;
      let frozenIssues = 0;
      let negZeroIssues = 0;
      if (isProxyOrHasGetters(mod.pack) || types.isProxy(mod.pack.entries) || types.isProxy(mod.entries)) {
        accessorIssues += 1;
      }

      const touchEntry = (entry, requireDeepFrozenBounds) => {
        if (isProxyOrHasGetters(entry)) accessorIssues += 1;
        if (!Object.isFrozen(entry)) frozenIssues += 1;
        if (
          requireDeepFrozenBounds &&
          (!Object.isFrozen(entry.bounds) ||
            !Object.isFrozen(entry.bounds.min) ||
            !Object.isFrozen(entry.bounds.max) ||
            !Object.isFrozen(entry.budget))
        ) {
          frozenIssues += 1;
        }
        if (!Object.is(entry.bounds.min.y, 0)) negZeroIssues += 1;
        for (const k of Object.keys(entry)) {
          if (k === 'budgetVariant') continue;
          const v = entry[k];
          if (v && typeof v === 'object' && !Array.isArray(v) && isProxyOrHasGetters(v)) {
            accessorIssues += 1;
          }
        }
      };

      for (const entry of mod.pack.entries) {
        touchEntry(entry, false);
        touchEntry(entry.budgetVariant, true);
      }
      for (const entry of mod.entries) {
        touchEntry(entry, false);
      }
      const afterReadAllFields = snap();

      const contractOk = validateAssetPackDescriptor(mod.pack).ok && mod.verifyMidTierForgedArsenalContract().ok;
      const registry = new WorldContentRegistry();
      const reg = registerIntoWorldContentRegistry(mod.pack, registry);
      const afterRegister = snap();

      const scope = new ResourceScope('cold-load-check');
      const loaded = await mod.pack.load(scope);
      let instOk = 0;
      for (const entry of mod.pack.entries) {
        const inst = entry.createInstance();
        if (
          inst instanceof IsekaiRelicAndGuildArtifactBase &&
          inst.id === entry.id &&
          inst.name === entry.name &&
          inst.discoveryMeta === entry.discoveryMeta &&
          inst.monsterForgeMeta === entry.monsterForgeMeta
        ) {
          instOk += 1;
        }
      }
      loaded.dispose();
      const activeCallbacksAfterManualDispose = scope.getStats().activeCallbacks;
      scope.dispose();
      const afterLoad = snap();

      console.log(JSON.stringify({
        afterImport,
        afterReadAllFields,
        afterRegister,
        afterLoad,
        accessorIssues,
        frozenIssues,
        negZeroIssues,
        contractOk,
        registeredCount: reg.registeredCount,
        loadedCount: loaded.instances.length,
        instOk,
        activeCallbacksAfterManualDispose,
        weaponCount: mod.WEAPON_ENTRIES.length,
        garmentCount: mod.GARMENT_ENTRIES.length,
      }));
    } finally {
      for (const [name, desc] of Object.entries(originals)) {
        if (desc) Object.defineProperty(VoxelCraftGrid.prototype, name, desc);
      }
    }
  `);

  const zero = { set: 0, box: 0, ellipsoid: 0, pruneFloatingVoxels: 0, meshWithBakedAO: 0 };
  assert.deepEqual(summary.afterImport, zero);
  assert.deepEqual(summary.afterReadAllFields, zero);
  assert.deepEqual(summary.afterRegister, zero);
  assert.deepEqual(summary.afterLoad, zero);
  assert.equal(summary.accessorIssues, 0);
  assert.equal(summary.frozenIssues, 0);
  assert.equal(summary.negZeroIssues, 0);
  assert.equal(summary.contractOk, true);
  assert.equal(summary.registeredCount, 32);
  assert.equal(summary.loadedCount, 32);
  assert.equal(summary.instOk, 32);
  assert.equal(summary.activeCallbacksAfterManualDispose, 0);
  assert.equal(summary.weaponCount, 20);
  assert.equal(summary.garmentCount, 12);
});

test('single-item buildVisual compiles only the requested item, reuses cache, and evicts on pack.dispose()', () => {
  const result = runColdNodeScript(
    `
    import { VoxelCraftGrid } from './src/core/VoxelCraftKernel.js';
    import { ResourceScope } from './src/core/ResourceScope.js';

    const calls = [];
    const origDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
    const origMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', {
      configurable: true,
      writable: true,
      value(opts = {}) {
        const stack = String(new Error().stack || '');
        calls.push({
          dims: [this.dimX, this.dimY, this.dimZ],
          vs: this.voxelSizeMeters,
          lodStep: opts.lodStep ?? 1,
          fromBaseEngine: stack.includes('mhMidTierVoxelEngine.js'),
          fromP3w: stack.includes('p3w_woodsplitter_tusk_greatsword.js'),
        });
        return origMesh.call(this, opts);
      },
    });

    try {
      const { pack } = await import('./src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/index.js');
      const count0 = calls.length;

      const byId = new Map(pack.entries.map((e) => [e.id, e]));
      const weaponA = byId.get(${JSON.stringify(WEAPON_ID_A)});
      const weaponB = byId.get(${JSON.stringify(WEAPON_ID_B)});
      const garmentA = byId.get(${JSON.stringify(GARMENT_ID_A)});

      // 1. Building final overridden weaponA touches only weaponA's p3w override (0 base engine calls).
      const sFinal = new ResourceScope('s-final');
      const hFinal = weaponA.buildVisual({ scope: sFinal, lodLevel: 0 });
      const finalCalls = calls.slice(count0);
      const finalTier = hFinal.craftTier;
      const finalVerts = hFinal.stats.vertexCount;
      hFinal.dispose();
      sFinal.dispose();

      // 2. Building weaponA base factory compiles ONLY weaponA (tusk_greatsword: 27x78x11 @ 0.017, LOD0+LOD1).
      const beforeBaseA = calls.length;
      const sBaseA1 = new ResourceScope('s-base-a1');
      const hBaseA1 = weaponA.buildVisual({ contractBudget: true, scope: sBaseA1, variantSeed: 1 });
      const baseACalls = calls.slice(beforeBaseA);

      // 3. Second build of weaponA hits cache (0 extra mesh calls) and yields independent wrapper buffers.
      const beforeBaseA2 = calls.length;
      const sBaseA2 = new ResourceScope('s-base-a2');
      const hBaseA2 = weaponA.budgetVariant.buildVisual({ scope: sBaseA2, variantSeed: 2 });
      const baseA2Calls = calls.slice(beforeBaseA2);
      const distinctHandles = hBaseA1 !== hBaseA2 && hBaseA1.object3D !== hBaseA2.object3D;
      const hBaseA2BufCountBefore = hBaseA2.object3D.buffers.length;
      const hBaseA2PosBefore = hBaseA2.object3D.lod0.attributes.position.length;
      hBaseA1.dispose();
      sBaseA1.dispose();
      const hBaseA2IntactAfterSiblingDispose =
        !hBaseA2.disposed &&
        hBaseA2.object3D.buffers.length === hBaseA2BufCountBefore &&
        hBaseA2.object3D.lod0.attributes.position.length === hBaseA2PosBefore;

      // 4. Building garmentA base compiles ONLY garmentA (monster_hunter_coat: 25x29x15 @ 0.026).
      const beforeBaseG = calls.length;
      const sBaseG = new ResourceScope('s-base-g');
      const hBaseG = garmentA.budgetVariant.buildVisual({ scope: sBaseG });
      const baseGCalls = calls.slice(beforeBaseG);
      hBaseG.dispose();
      sBaseG.dispose();

      // 5. pack.dispose() clears compiled cache without corrupting already-live hBaseA2;
      //    next weaponA base build recompiles ONLY weaponA, and weaponB was never compiled.
      pack.dispose();
      const hBaseA2IntactAfterPackDispose =
        !hBaseA2.disposed &&
        hBaseA2.object3D.buffers.length === hBaseA2BufCountBefore &&
        hBaseA2.object3D.lod0.attributes.position.length === hBaseA2PosBefore;

      const beforeRecompileA = calls.length;
      const sBaseA3 = new ResourceScope('s-base-a3');
      const hBaseA3 = weaponA.budgetVariant.buildVisual({ scope: sBaseA3 });
      const recompileACalls = calls.slice(beforeRecompileA);
      const recompileVerts = hBaseA3.stats.vertexCount;

      hBaseA2.dispose();
      sBaseA2.dispose();
      hBaseA3.dispose();
      sBaseA3.dispose();

      // Confirm weaponB was never built during any of the above steps (katana dims 21x72x11).
      const weaponBBuilt = Boolean(weaponB) && calls.some(
        (c) => c.fromBaseEngine && c.dims[0] === 21 && c.dims[1] === 72 && c.dims[2] === 11
      );

      console.log(JSON.stringify({
        count0,
        finalCalls,
        finalTier,
        finalVerts,
        baseACalls,
        baseA2Calls,
        distinctHandles,
        hBaseA2IntactAfterSiblingDispose,
        baseGCalls,
        hBaseA2IntactAfterPackDispose,
        recompileACalls,
        recompileVerts,
        weaponBBuilt,
      }));
    } finally {
      if (origDesc) Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', origDesc);
    }
  `
  );

  assert.equal(result.count0, 0);
  assert.equal(result.finalCalls.length, 1);
  assert.equal(result.finalCalls[0].fromBaseEngine, false);
  assert.equal(result.finalCalls[0].fromP3w, true);
  assert.equal(result.finalTier, 'v3_mastercraft');
  assert.equal(result.finalVerts, 11332);

  assert.equal(result.baseACalls.length, 2);
  assert.deepEqual(
    result.baseACalls.map((c) => [c.dims, c.vs, c.lodStep, c.fromBaseEngine]),
    [
      [[27, 78, 11], 0.017, 1, true],
      [[27, 78, 11], 0.017, 2, true],
    ]
  );
  assert.equal(result.baseA2Calls.length, 0);
  assert.equal(result.distinctHandles, true);
  assert.equal(result.hBaseA2IntactAfterSiblingDispose, true);

  assert.equal(result.baseGCalls.length, 2);
  assert.deepEqual(
    result.baseGCalls.map((c) => [c.dims, c.vs, c.lodStep, c.fromBaseEngine]),
    [
      [[25, 29, 15], 0.026, 1, true],
      [[25, 29, 15], 0.026, 2, true],
    ]
  );
  assert.equal(result.hBaseA2IntactAfterPackDispose, true);
  assert.equal(result.recompileACalls.length, 2);
  assert.equal(result.recompileVerts, 2260);
  assert.equal(result.weaponBBuilt, false);
});

test('full 32-entry --measure matches committed descriptorMetrics.json, pinned pre-migration hashes, overrides, and exports', async () => {
  const report = inspectPackImports(PACK_ID, { measure: true, requireMetrics: true });
  assert.equal(report.ok, true, JSON.stringify(report.violations, null, 2));
  assert.deepEqual(report.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(report.measureSummary.totalEntries, 32);
  assert.equal(report.measureSummary.measuredEntries, 32);
  assert.equal(report.measureSummary.failedEntries, 0);
  assert.equal(report.measureSummary.baseMeasuredEntries, 32);
  assert.equal(report.measureSummary.finalMeasuredEntries, 32);
  assert.equal(report.measureSummary.totalMeshCalls, 128);
  assert.equal(report.overrideSummary.overriddenCount, 32);
  assert.equal(report.overrideSummary.entriesWithDescriptorDiff, 32);
  assert.equal(report.overrideSummary.entriesWithDistinctBuildVisual, 32);
  assert.equal(report.descriptorMetrics.status, 'valid');
  assert.deepEqual(report.descriptorMetrics.errors, []);

  // Exact schema & sorted rows in committed descriptorMetrics.json.
  const committed = readCommittedMetrics();
  assert.deepEqual(Object.keys(committed).sort(), ['packId', 'rows', 'version']);
  assert.equal(committed.version, 1);
  assert.equal(committed.packId, PACK_ID);
  assert.equal(committed.rows.length, 32);
  for (let i = 0; i < committed.rows.length; i += 1) {
    const row = committed.rows[i];
    assert.deepEqual(Object.keys(row).sort(), ['id', 'inputDigest', 'metrics']);
    assert.equal(row.inputDigest, computeEntryInputDigest(report.sourceSummary, row.id));
    if (i > 0) {
      assert.ok(committed.rows[i - 1].id < row.id, `Rows not sorted at index ${i}`);
    }
  }
  assert.deepEqual(committed, report.suggestedDescriptorMetrics);

  // Per-entry dual-LOD base vs final integrity (never substitute override geometry for base).
  for (const entry of report.entries) {
    assert.equal(entry.overridden, true);
    assert.equal(entry.measurement.ok, true);
    assert.equal(entry.measurement.measuredFrom, 'base');
    assert.equal(entry.measurement.base.lods['0'].ok, true);
    assert.equal(entry.measurement.base.lods['1'].ok, true);
    assert.equal(entry.measurement.final.lods['0'].ok, true);
    assert.equal(entry.measurement.final.lods['1'].ok, true);
    assert.equal(entry.measurement.base.lods['0'].disposed, true);
    assert.equal(entry.measurement.base.lods['1'].disposed, true);
    assert.equal(entry.measurement.final.lods['0'].disposed, true);
    assert.equal(entry.measurement.final.lods['1'].disposed, true);
    assert.equal(entry.measurement.overrideDiff.lod0.buildHashChanged, true);
  }

  // Spot-check canonical weapon and garment anchors.
  const gs = report.entries.find((e) => e.id === WEAPON_ID_A);
  assert.equal(gs.measurement.base.lods['0'].stats.vertexCount, 2260);
  assert.equal(gs.measurement.base.lods['1'].stats.vertexCount, 956);
  assert.equal(gs.measurement.final.lods['0'].stats.vertexCount, 11332);
  assert.equal(gs.descriptor.bounds.max.y, 1.656);

  const jk = report.entries.find((e) => e.id === GARMENT_ID_A);
  assert.equal(jk.measurement.base.lods['0'].stats.vertexCount, 2072);
  assert.equal(jk.measurement.base.lods['1'].stats.vertexCount, 1212);
  assert.equal(jk.measurement.final.lods['0'].stats.vertexCount, 72788);
  assert.equal(jk.descriptor.bounds.max.y, 0.6864);

  // Pinned pre-migration (`572081d3`) parity across all 32 entries.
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

  // Exact export surface (0 new exports on index.js; 1 new internal export on engine consumed by index.js).
  const [indexMod, engineMod] = await Promise.all([
    import(pathToFileURL(INDEX_PATH).href),
    import(pathToFileURL(ENGINE_PATH).href),
  ]);
  assert.deepEqual(Object.keys(indexMod).sort(), [...EXPECTED_INDEX_EXPORTS]);
  assert.deepEqual(Object.keys(engineMod).sort(), [...EXPECTED_ENGINE_EXPORTS]);
});

test('offline check-pack-imports.mjs rejects missing, malformed, stale, drifted, and source-edited metrics', async () => {
  await withTempDir('turn22-lazy-y-offline-', async (tmpDir) => {
    const base = readCommittedMetrics();
    const writeMetrics = (name, obj) => {
      const p = path.join(tmpDir, name);
      fs.writeFileSync(p, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
      return p;
    };

    // 1. Missing --metrics-file.
    const missingFileRes = inspectPackImports(PACK_ID, {
      metricsFile: path.join(tmpDir, 'does-not-exist.json'),
      requireMetrics: true,
    });
    assert.equal(missingFileRes.ok, false);
    assert.equal(missingFileRes.descriptorMetrics.status, 'missing');

    // 2. Missing row.
    const missingRow = structuredClone(base);
    missingRow.rows.pop();
    const missingRowRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('missing-row.json', missingRow),
    });
    assert.equal(missingRowRes.ok, false);
    assert.equal(missingRowRes.descriptorMetrics.status, 'incomplete');
    assert.equal(missingRowRes.descriptorMetrics.missingIds.length, 1);

    // 3. Extra row.
    const extraRow = structuredClone(base);
    extraRow.rows.push({
      id: 'z_unknown_extra_entry',
      inputDigest: base.rows[0].inputDigest,
      metrics: structuredClone(base.rows[0].metrics),
    });
    const extraRowRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('extra-row.json', extraRow),
    });
    assert.equal(extraRowRes.ok, false);
    assert.ok(extraRowRes.descriptorMetrics.extraIds.includes('z_unknown_extra_entry'));

    // 4. Duplicate row.
    const dupRow = structuredClone(base);
    dupRow.rows[1] = structuredClone(dupRow.rows[0]);
    const dupRowRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('dup-row.json', dupRow),
    });
    assert.equal(dupRowRes.ok, false);
    assert.ok(dupRowRes.descriptorMetrics.errors.some((e) => e.code === 'duplicate_metrics_row_id'));

    // 5. Unsorted rows.
    const unsorted = structuredClone(base);
    [unsorted.rows[0], unsorted.rows[1]] = [unsorted.rows[1], unsorted.rows[0]];
    const unsortedRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('unsorted.json', unsorted),
    });
    assert.equal(unsortedRes.ok, false);
    assert.ok(unsortedRes.descriptorMetrics.errors.some((e) => e.code === 'unsorted_metrics_rows'));

    // 5b. Wrong packId and wrong version.
    const badPackId = structuredClone(base);
    badPackId.packId = 'pack_other';
    const badPackIdRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('bad-pack-id.json', badPackId),
    });
    assert.equal(badPackIdRes.ok, false);
    assert.ok(badPackIdRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_pack_id_mismatch'));

    const badVersion = structuredClone(base);
    badVersion.version = 2;
    const badVersionRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('bad-version.json', badVersion),
    });
    assert.equal(badVersionRes.ok, false);
    assert.ok(badVersionRes.descriptorMetrics.errors.some((e) => e.code === 'invalid_metrics_version'));

    // 6. Stale inputDigest.
    const stale = structuredClone(base);
    stale.rows[0].inputDigest = '0'.repeat(64);
    const staleRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('stale.json', stale),
    });
    assert.equal(staleRes.ok, false);
    assert.equal(staleRes.descriptorMetrics.status, 'stale');
    assert.deepEqual(staleRes.descriptorMetrics.staleIds, [base.rows[0].id]);

    // 7. Declared vertex drift (detected without --measure).
    const vertDrift = structuredClone(base);
    vertDrift.rows[0].metrics.declaredVertices += 4;
    const vertDriftRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('vert-drift.json', vertDrift),
    });
    assert.equal(vertDriftRes.ok, false);
    assert.ok(vertDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'));

    // 8. Bounds drift (detected without --measure).
    const boundsDrift = structuredClone(base);
    boundsDrift.rows[0].metrics.bounds.max.y += 0.25;
    const boundsDriftRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('bounds-drift.json', boundsDrift),
    });
    assert.equal(boundsDriftRes.ok, false);
    assert.ok(boundsDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'));

    // 9. Dual-LOD buildHash drift (detected with --measure --id).
    const hashDrift = structuredClone(base);
    const targetRow = hashDrift.rows.find((r) => r.id === WEAPON_ID_A);
    targetRow.metrics.lod0.buildHash = 'f'.repeat(64);
    const hashDriftRes = inspectPackImports(PACK_ID, {
      metricsFile: writeMetrics('hash-drift.json', hashDrift),
      measure: true,
      ids: [WEAPON_ID_A],
    });
    assert.equal(hashDriftRes.ok, false);
    assert.ok(
      hashDriftRes.descriptorMetrics.errors.some(
        (e) => e.code === 'metrics_drift' && e.path === 'lod0.buildHash'
      )
    );

    // 10. Source edit staleness in an isolated copied pack directory.
    const packsRoot = path.join(tmpDir, 'packs');
    const packCopyDir = path.join(packsRoot, 'weapons_tools/mh_mid_tier_forged_arsenal');
    buildIsolatedPackCopy(packCopyDir, { copyFiles: ['mhMidTierCatalogSpecs.js'] });
    const manifestPath = path.join(packsRoot, 'manifest.json');
    fs.writeFileSync(
      manifestPath,
      `${JSON.stringify(
        {
          schemaVersion: 1,
          contractVersion: 1,
          packs: [
            {
              packId: PACK_ID,
              domain: 'weapons_tools',
              modulePath: './weapons_tools/mh_mid_tier_forged_arsenal/index.js',
            },
          ],
        },
        null,
        2
      )}\n`,
      'utf8'
    );
    const initialCopy = inspectPackImports(PACK_ID, { manifestPath });
    assert.equal(initialCopy.sourceSummary.ok, true);
    const aligned = structuredClone(base);
    for (const row of aligned.rows) {
      row.inputDigest = computeEntryInputDigest(initialCopy.sourceSummary, row.id);
    }
    fs.writeFileSync(
      path.join(packCopyDir, 'descriptorMetrics.json'),
      `${JSON.stringify(aligned, null, 2)}\n`,
      'utf8'
    );
    const cleanCopy = inspectPackImports(PACK_ID, { manifestPath, requireMetrics: true });
    assert.equal(cleanCopy.ok, true, JSON.stringify(cleanCopy.violations, null, 2));

    fs.appendFileSync(
      path.join(packCopyDir, 'mhMidTierCatalogSpecs.js'),
      '\n// offline staleness probe comment\n',
      'utf8'
    );
    const editedCopy = inspectPackImports(PACK_ID, { manifestPath, requireMetrics: true });
    assert.equal(editedCopy.ok, false);
    assert.equal(editedCopy.descriptorMetrics.status, 'stale');
    assert.equal(editedCopy.descriptorMetrics.staleIds.length, 32);
  });
});

test('runtime index.js rejects tampered or missing descriptorMetrics.json cleanly at import time', async () => {
  await withTempDir('turn22-lazy-y-runtime-', async (tmpDir) => {
    const base = readCommittedMetrics();

    // Positive control: isolated valid copy imports cleanly.
    const okIndex = buildIsolatedPackCopy(path.join(tmpDir, 'ok'));
    const okMod = await import(pathToFileURL(okIndex).href);
    assert.equal(okMod.pack.entries.length, 32);

    const badCases = [
      ['missing-file', { omitMetrics: true }, /ERR_MODULE_NOT_FOUND|Cannot find/],
      [
        'missing-row',
        {
          mutate: (d) => {
            d.rows.pop();
          },
        },
        /Missing descriptorMetrics row/,
      ],
      [
        'extra-row',
        {
          mutate: (d) => {
            d.rows.push({
              id: 'z_extra_item',
              inputDigest: d.rows[0].inputDigest,
              metrics: structuredClone(d.rows[0].metrics),
            });
          },
        },
        /Unexpected descriptorMetrics row/,
      ],
      [
        'duplicate-row',
        {
          mutate: (d) => {
            d.rows[1] = structuredClone(d.rows[0]);
          },
        },
        /Duplicate descriptorMetrics row id/,
      ],
      [
        'unsorted-rows',
        {
          mutate: (d) => {
            [d.rows[0], d.rows[1]] = [d.rows[1], d.rows[0]];
          },
        },
        /Unsorted descriptorMetrics rows/,
      ],
      [
        'bad-version',
        {
          mutate: (d) => {
            d.version = 2;
          },
        },
        /Unsupported descriptorMetrics\.json version/,
      ],
      [
        'bad-pack-id',
        {
          mutate: (d) => {
            d.packId = 'pack_other';
          },
        },
        /packId mismatch/,
      ],
      [
        'bad-digest',
        {
          mutate: (d) => {
            d.rows[0].inputDigest = 'not-a-sha256';
          },
        },
        /Invalid inputDigest/,
      ],
      [
        'bad-voxel-size',
        {
          mutate: (d) => {
            d.rows[0].metrics.voxelSizeMeters = 0.099;
          },
        },
        /voxelSizeMeters mismatch/,
      ],
      [
        'bad-draw-calls',
        {
          mutate: (d) => {
            d.rows[0].metrics.declaredDrawCalls = 7;
          },
        },
        /declaredDrawCalls mismatch/,
      ],
      [
        'bad-vertices-float',
        {
          mutate: (d) => {
            d.rows[0].metrics.declaredVertices = 12.5;
          },
        },
        /non-negative safe integer/,
      ],
      [
        'inverted-bounds',
        {
          mutate: (d) => {
            d.rows[0].metrics.bounds.min.y = 5;
            d.rows[0].metrics.bounds.max.y = 1;
          },
        },
        /Bounds min exceeds max/,
      ],
      [
        'unexpected-top-key',
        {
          mutate: (d) => {
            d.extra = true;
          },
        },
        /Unexpected key/,
      ],
      [
        'forbidden-proto-key',
        {
          rawText: () =>
            `{"__proto__":{"polluted":true},${JSON.stringify(base).slice(1)}`,
        },
        /Forbidden key/,
      ],
    ];

    for (const [label, spec, pattern] of badCases) {
      let opts;
      if (spec.omitMetrics) {
        opts = { omitMetrics: true };
      } else if (typeof spec.rawText === 'function') {
        opts = { metricsText: spec.rawText() };
      } else {
        const clone = structuredClone(base);
        spec.mutate(clone);
        opts = { metricsText: JSON.stringify(clone) };
      }
      const idxPath = buildIsolatedPackCopy(path.join(tmpDir, label), opts);
      await assert.rejects(
        () => import(pathToFileURL(idxPath).href),
        pattern,
        `Case "${label}" should have been rejected`
      );
    }
  });
});

test('failure leaves no half-cache, scope/callback/PackLoader disposal is clean, and files pass hygiene', async () => {
  const [{ pack, MH_MID_TIER_WEAPON_SPECS }, engine] = await Promise.all([
    import(pathToFileURL(INDEX_PATH).href),
    import(pathToFileURL(ENGINE_PATH).href),
  ]);
  const {
    buildMidTierMonsterGearVisualHandle,
    clearCompiledMidTierGearCache,
    getCompiledMidTierGearRecord,
  } = engine;

  // Invalid spec rejections.
  assert.throws(() => getCompiledMidTierGearRecord(null), TypeError);
  assert.throws(() => getCompiledMidTierGearRecord({}), TypeError);
  assert.throws(() => getCompiledMidTierGearRecord({ id: 'x' }), TypeError);
  assert.throws(
    () => getCompiledMidTierGearRecord({ id: 'x', palette: {}, voxelSizeMeters: 0 }),
    RangeError
  );
  assert.throws(
    () => getCompiledMidTierGearRecord({ id: 'x', palette: {}, voxelSizeMeters: -0.01 }),
    RangeError
  );
  assert.throws(
    () => getCompiledMidTierGearRecord({ id: 'x', palette: {}, voxelSizeMeters: Number.NaN }),
    RangeError
  );
  assert.throws(
    () => getCompiledMidTierGearRecord({ id: 'x', palette: {}, sculptKey: 'toString' }),
    /Missing monster gear sculptor/
  );
  assert.throws(
    () => getCompiledMidTierGearRecord({ id: 'x', palette: {}, sculptKey: 'unknown_key' }),
    /Missing monster gear sculptor/
  );

  const sampleSpec = MH_MID_TIER_WEAPON_SPECS.find((s) => s.id === WEAPON_ID_B);
  const sampleEntry = pack.entries.find((e) => e.id === WEAPON_ID_B).budgetVariant;
  clearCompiledMidTierGearCache();

  // Failure on LOD1 (2nd meshWithBakedAO call) leaves no half-cached record.
  const origDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  const origMesh = VoxelCraftGrid.prototype.meshWithBakedAO;
  let calls = 0;
  let mode = 'fail-second';
  Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', {
    configurable: true,
    writable: true,
    value(opts = {}) {
      calls += 1;
      if (mode === 'fail-second' && calls === 2) {
        throw new Error('simulated lod1 mesh failure');
      }
      if (mode === 'incomplete') {
        return { buffers: [], children: [], bounds: null, stats: null };
      }
      return origMesh.call(this, opts);
    },
  });

  try {
    assert.throws(() => getCompiledMidTierGearRecord(sampleSpec), /simulated lod1 mesh failure/);
    assert.equal(calls, 2);

    mode = 'incomplete';
    calls = 0;
    assert.throws(() => getCompiledMidTierGearRecord(sampleSpec), /Incomplete mesh output/);

    mode = 'ok';
    calls = 0;
    const rec = getCompiledMidTierGearRecord(sampleSpec);
    assert.equal(calls, 2, 'retry after failure must recompile both LODs');
    assert.equal(Object.isFrozen(rec), true);
  } finally {
    if (origDesc) Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', origDesc);
  }

  // Real ResourceScope manual dispose & double dispose.
  const scopeA = new ResourceScope('lazy-y-manual');
  const hA = sampleEntry.buildVisual({ scope: scopeA, variantSeed: 10 });
  assert.equal(scopeA.getStats().activeHandles, 1);
  assert.equal(hA.disposed, false);
  hA.dispose();
  hA.dispose();
  assert.equal(hA.disposed, true);
  assert.equal(hA.object3D.buffers.length, 0);
  assert.equal(hA.object3D.lod0.attributes, null);
  assert.equal(hA.object3D.lod1.attributes, null);
  assert.equal(scopeA.getStats().activeHandles, 0);
  assert.equal(scopeA.dispose().errors.length, 0);

  // Scope-first dispose.
  const scopeB = new ResourceScope('lazy-y-scope-first');
  const hB = sampleEntry.buildVisual({ scope: scopeB, variantSeed: 11 });
  assert.equal(scopeB.dispose().errors.length, 0);
  assert.equal(hB.disposed, true);
  hB.dispose();

  // Callback-only scope unsubscribes on manual dispose and stays idempotent.
  let unsubCalls = 0;
  let storedCb = null;
  const cbScope = {
    disposed: false,
    onDispose(cb) {
      storedCb = cb;
      return () => {
        unsubCalls += 1;
        storedCb = null;
      };
    },
  };
  const hC = sampleEntry.buildVisual({ scope: cbScope });
  hC.dispose();
  hC.dispose();
  assert.equal(unsubCalls, 1);
  assert.equal(storedCb, null);

  // Throwing scope.trackDisposable disposes the freshly allocated object3D before rethrowing.
  let capturedObj = null;
  const throwingScope = {
    disposed: false,
    trackDisposable(obj) {
      capturedObj = obj;
      throw new Error('simulated track failure');
    },
  };
  assert.throws(
    () => buildMidTierMonsterGearVisualHandle(sampleEntry, sampleSpec, null, { scope: throwingScope }),
    /simulated track failure/
  );
  assert.ok(capturedObj !== null);
  assert.equal(capturedObj.buffers.length, 0);
  assert.equal(capturedObj.lod0.attributes, null);

  // PackLoader unloadPack invokes pack.dispose() and clears compiled cache.
  const rootScope = new ResourceScope('lazy-y-loader');
  const modNs = await import(pathToFileURL(INDEX_PATH).href);
  const singleRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: PACK_ID,
          domain: 'weapons_tools',
          modulePath: './weapons_tools/mh_mid_tier_forged_arsenal/index.js',
          loader: async () => modNs,
        },
      ],
    },
  });
  const loader = new PackLoader({
    registry: singleRegistry,
    resourceScope: rootScope,
    sessionId: 'lazy-y-test',
  });
  const loadedRec = await loader.loadPack(PACK_ID);
  assert.equal(loadedRec.entries.length, 32);
  const warmHandle = sampleEntry.buildVisual();
  warmHandle.dispose();
  loader.unloadPack(PACK_ID);

  let afterUnloadCalls = 0;
  Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', {
    configurable: true,
    writable: true,
    value(opts = {}) {
      afterUnloadCalls += 1;
      return origMesh.call(this, opts);
    },
  });
  try {
    const postHandle = sampleEntry.buildVisual();
    postHandle.dispose();
  } finally {
    if (origDesc) Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', origDesc);
  }
  assert.equal(afterUnloadCalls, 2, 'unloadPack must clear compiled cache via pack.dispose()');
  loader.dispose();
  assert.equal(rootScope.dispose().errors.length, 0);

  // Hygiene audit on all edited/added pack files (0 middle-dot, 0 emoji, 0 smooth primitives, 0 copy/IP issues).
  for (const name of ['index.js', 'mhMidTierVoxelEngine.js']) {
    const relFromPacks = `weapons_tools/mh_mid_tier_forged_arsenal/${name}`;
    const repoRelPath = `${PACK_REL}/${name}`;
    const src = fs.readFileSync(path.join(PACK_DIR, name), 'utf8');
    assert.deepEqual(auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath }), []);
    assert.equal(validateTextHygiene(src, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(src, repoRelPath).ok, true);
    assert.equal(src.includes('\u00b7'), false);
    assert.deepEqual(scanSourceForCopyAndIp(src, repoRelPath), []);
  }
  const dmText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(validateTextHygiene(dmText, `${PACK_REL}/descriptorMetrics.json`).ok, true);
  assert.equal(validateNoSmoothPrimitives(dmText, `${PACK_REL}/descriptorMetrics.json`).ok, true);
  assert.equal(dmText.includes('\u00b7'), false);
  assert.deepEqual(scanSourceForCopyAndIp(dmText, `${PACK_REL}/descriptorMetrics.json`), []);
});
