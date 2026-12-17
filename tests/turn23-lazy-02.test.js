/**
 * @file tests/turn23-lazy-02.test.js
 * Turn 23 A9 regression suite for `pack_c11_mh_ecosystem_mid_tier_beasts`
 * (cold-import meshing removal: 48 -> 0, offline descriptorMetrics.json contract,
 * zero-mesh metadata/socket/register/load/PackLoader isolation, single-entry lazy
 * build isolation across creatures/tracks/parts and dual-LOD base-vs-final parity,
 * creature rig/animate preservation, offline and runtime fail-closed rejection
 * including __proto__/Symbol/accessor/sparse/circular payloads, and ResourceScope
 * ownership/duplicate-ID/manual-release/rollback hygiene).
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

const PACK_CONFIG = Object.freeze({
  packId: 'pack_c11_mh_ecosystem_mid_tier_beasts',
  packRelDir: 'src/content/packs/monsters/mh_ecosystem_mid_tier_beasts',
  packRelFromPacks: 'monsters/mh_ecosystem_mid_tier_beasts',
  expectedEntryCount: 48,
  expectedOverrideCount: 48,
  expectedIndexExports: Object.freeze([
    'CANONICAL_MID_TIER_ANIMATE_STATES',
    'EIGHT_ECOSYSTEM_BIOMES',
    'MID_TIER_BEAST_ENTRIES',
    'MID_TIER_CARVED_PART_ENTRIES',
    'MID_TIER_CARVED_PART_SPECS',
    'MID_TIER_FIELD_TRACK_SPECS',
    'MID_TIER_HUNTING_BEAST_SPECS',
    'MID_TIER_TRACK_ENTRIES',
    'PACK_BASE_CLASSES_USED',
    'PACK_DOMAIN',
    'PACK_ID',
    'PACK_POLITY_IDS',
    'PACK_VERSION',
    'default',
    'entries',
    'pack',
  ]),
  expectedEngineExports: Object.freeze([
    'CH_ACCENT',
    'CH_BODY',
    'CH_EMPTY',
    'SHARED_C11_BEAST_ACCENT_MAT_KEY',
    'SHARED_C11_BEAST_BODY_MAT_KEY',
    'SHARED_C11_BEAST_MATERIAL_KEYS',
    'buildC11MidTierAssetVisual',
    'buildMidTierCraftGrid',
    'computeExactC11CraftBounds',
  ]),
  nonPhase2Ids: Object.freeze([
    'c11_mhb_trk_crest_lizard_molthusk',
    'c11_mhb_trk_reef_crab_shellmiddens',
    'c11_mhb_trk_rollrock_slag_roost',
    'c11_mhb_trk_sickle_scorpion_funnelpit',
    'c11_mhb_trk_splitwood_boar_mudtracks',
    'c11_mhb_trk_strike_eagle_cliffeyrie',
    'c11_mhb_trk_tundra_wolf_iceboneden',
    'c11_mhb_trk_venomsilk_cocoon_hollow',
  ]),
  submergedFinalIds: Object.freeze([
    'c11_mhb_trk_rollrock_slag_roost',
    'c11_mhb_trk_strike_eagle_cliffeyrie',
  ]),
  sampleIds: Object.freeze([
    'c11_mhb_mon_ironmane_splitwood_boar',
    'c11_mhb_mon_chillcrest_white_ape',
    'c11_mhb_mon_rimeplate_boulder_armadillo',
    'c11_mhb_mon_ironplume_strike_eagle',
    'c11_mhb_mon_sanddive_sickle_scorpion',
    'c11_mhb_mon_goldscale_rattle_python',
    'c11_mhb_trk_splitwood_boar_mudtracks',
    'c11_mhb_trk_strike_eagle_cliffeyrie',
    'c11_mhb_prt_boulder_armadillo_rimeshell',
    'c11_mhb_prt_mimic_mantis_jadeblade',
  ]),
});

// Pinned pre-migration baseline (`e88e5f57`, import=48) parity anchors.
const BASELINE_ENTRY_IDS_SHA =
  'ec30115380a3180ca3dc52909e1146205dda6690491deaaa89050fc4d909d455';
const BASELINE_DESCRIPTOR_DIGESTS_SHA =
  '1b50036f40e5b8ea1509dc84a13eac0bb7db9b2196218eb47393c57781aabc62';
const BASELINE_ENTRIES_JSON_SHA =
  '770ee183595ca1bceba26d5feef85afd27e15b23cc143d40075db64ad00a32a3';
const BASELINE_PACK_ENTRIES_JSON_SHA =
  'b6ed3caba300b1261809501a24cff66fa272238c16ee1e8fea6f59b6afd9e71d';
const BASELINE_BASE_LOD0_SHA =
  'd2a5e585132998555b2987a4c6c118b54c10aca845758ace72d26a50f53076ca';
const BASELINE_BASE_LOD1_SHA =
  'd49e8a7b60a481077a8ac998c180b701a5e56d5eb1e5a44fed5e85bd7f1f447a';
const BASELINE_FINAL_LOD0_SHA =
  '20bdd7c02f1f7614db77ff1a98899a9af9f0b653ddd854f98ff28ca68e746755';
const BASELINE_FINAL_LOD1_SHA =
  '797ead96a8e68b23892424755be86d5930ec30b37dc52e002f45c1aca1187197';

const PACK_DIR = path.join(REPO_ROOT, PACK_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const ENGINE_PATH = path.join(PACK_DIR, 'midTierBeastVoxelEngine.js');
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

function round4(n) {
  return Math.round(n * 10000) / 10000;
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

test('Turn 23 A9-02 cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity', () => {
  const report = inspectPackImports(PACK_CONFIG.packId, {
    requireMetrics: true,
    measure: true,
    timeoutMs: 180000,
  });

  assert.equal(report.ok, true, `Expected clean report, violations=${JSON.stringify(report.violations)}`);
  assert.equal(report.isolated, true);
  assert.equal(report.cold, true);
  assert.equal(report.probeRestored, true);
  assert.equal(report.countsComplete, true);
  assert.deepEqual(report.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.equal(report.entryCount, PACK_CONFIG.expectedEntryCount);
  assert.equal(report.uniqueEntryCount, PACK_CONFIG.expectedEntryCount);
  assert.equal(report.registeredCount, PACK_CONFIG.expectedEntryCount);
  assert.equal(report.loadedInstanceCount, PACK_CONFIG.expectedEntryCount);
  assert.equal(report.loadDisposed, true);
  assert.equal(report.contractValidation.ok, true);
  assert.deepEqual(report.structureAudit.proxyPaths, []);
  assert.deepEqual(report.structureAudit.getterPaths, []);
  assert.equal(report.overrideSummary.overriddenCount, PACK_CONFIG.expectedOverrideCount);
  assert.equal(report.descriptorMetrics.status, 'valid');
  assert.equal(report.descriptorMetrics.ok, true);
  assert.equal(report.descriptorMetrics.rowCount, PACK_CONFIG.expectedEntryCount);
  assert.deepEqual(report.descriptorMetrics.errors, []);

  const selfExcluded = report.sourceSummary.excludedFiles.some(
    (item) => item.path === 'descriptorMetrics.json' && item.reason === 'self_reference'
  );
  assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference from sourceDigest');
  assert.equal(report.sourceSummary.unresolvedImports.length, 0);

  const diskMetrics = readDiskMetrics();
  assert.deepEqual(diskMetrics, report.suggestedDescriptorMetrics);
  assert.equal(report.measureSummary.measuredEntries, PACK_CONFIG.expectedEntryCount);
  assert.equal(report.measureSummary.failedEntries, 0);
  assert.equal(report.measureSummary.baseMeasuredEntries, PACK_CONFIG.expectedEntryCount);
  assert.equal(report.measureSummary.finalMeasuredEntries, PACK_CONFIG.expectedEntryCount);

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

test('Turn 23 A9-02 fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set across import, queries, register, load, and PackLoader', () => {
  const script = `
    import { createHash } from 'node:crypto';
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { PackLoader, registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
    import { PackRegistry } from ${JSON.stringify(pathToFileURL(PACK_REGISTRY_PATH).href)};
    import { WorldContentRegistry } from ${JSON.stringify(pathToFileURL(REGISTRY_PATH).href)};
    import { ResourceScope } from ${JSON.stringify(pathToFileURL(SCOPE_PATH).href)};

    const sha = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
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

    const boar = mod.pack.entries.find((e) => e.id === 'c11_mhb_mon_ironmane_splitwood_boar');
    const eyrie = mod.pack.entries.find((e) => e.id === 'c11_mhb_trk_strike_eagle_cliffeyrie');
    const part = mod.pack.entries.find((e) => e.id === 'c11_mhb_prt_boulder_armadillo_rimeshell');
    const metadataQuery = {
      boarId: boar.id,
      boarRig: boar.creatureMeta.rigCategory,
      boarSocketCount: boar.creatureMeta.sockets.length,
      boarHeadY: boar.creatureMeta.sockets[0].position.y,
      boarActionCount: boar.availableActions.length,
      eyrieSubmerged: eyrie.allowSubmergedBelowZero === true && eyrie.bounds.min.y < 0,
      eyrieBaseMinY: eyrie.budgetVariant.bounds.min.y,
      partSourceMonsterId: part.carvedPartMeta.sourceMonsterId,
    };
    const afterQuery = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.entries) {
      scanObj(e, 'entries[' + e.id + ']');
    }
    const afterScan = { meshCalls, setCalls };

    const registry = new WorldContentRegistry();
    const reg = registerIntoWorldContentRegistry(mod.pack, registry);
    const afterRegister = {
      meshCalls,
      setCalls,
      registeredCount: reg.registeredCount,
      monsters: registry.isekaiMonsterEcologies.size,
      biomes: registry.biomes.size,
      relics: registry.isekaiRelicsAndArtifacts.size,
    };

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
            packId: 'pack_c11_mh_ecosystem_mid_tier_beasts',
            domain: 'monsters',
            modulePath: './monsters/mh_ecosystem_mid_tier_beasts/index.js',
            enabled: true,
            loader: async () => mod,
          },
        ],
      },
    });
    const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
    const rec = await loader.loadPack('pack_c11_mh_ecosystem_mid_tier_beasts');
    const unloaded = loader.unloadPack('pack_c11_mh_ecosystem_mid_tier_beasts');
    rootScope.dispose();
    const afterPackLoader = {
      meshCalls,
      setCalls,
      loadedEntries: rec.entries.length,
      unloaded,
      isLoaded: loader.isLoaded('pack_c11_mh_ecosystem_mid_tier_beasts'),
    };

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    const nonPhase2 = mod.pack.entries
      .filter((e, i) => e === mod.entries[i])
      .map((e) => e.id)
      .sort();

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      engineExports: Object.keys(eng).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      entriesJsonSha: sha(mod.entries),
      packEntriesJsonSha: sha(mod.pack.entries),
      metadataQuery,
      groupCounts: {
        total: mod.pack.entries.length,
        beasts: mod.MID_TIER_BEAST_ENTRIES.length,
        tracks: mod.MID_TIER_TRACK_ENTRIES.length,
        parts: mod.MID_TIER_CARVED_PART_ENTRIES.length,
      },
      fieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        creatureMeta: countField(mod.pack.entries, 'creatureMeta'),
        trackingTraceMeta: countField(mod.pack.entries, 'trackingTraceMeta'),
        carvedPartMeta: countField(mod.pack.entries, 'carvedPartMeta'),
        discoveryMeta: countField(mod.pack.entries, 'discoveryMeta'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        budget: countField(mod.pack.entries, 'budget'),
        motionProfile: countField(mod.pack.entries, 'motionProfile'),
        availableActions: countField(mod.pack.entries, 'availableActions'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
        craftTier: countField(mod.pack.entries, 'craftTier'),
      },
      nonPhase2,
      proxyPaths,
      getterPaths,
      afterImport,
      afterQuery,
      afterScan,
      afterRegister,
      afterLoad,
      afterCreateInstance,
      afterManualDispose,
      afterPackLoader,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out.indexExports, [...PACK_CONFIG.expectedIndexExports]);
  assert.deepEqual(out.engineExports, [...PACK_CONFIG.expectedEngineExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.equal(out.entriesJsonSha, BASELINE_ENTRIES_JSON_SHA);
  assert.equal(out.packEntriesJsonSha, BASELINE_PACK_ENTRIES_JSON_SHA);
  assert.equal(out.metadataQuery.boarId, 'c11_mhb_mon_ironmane_splitwood_boar');
  assert.equal(out.metadataQuery.boarRig, 'quadruped');
  assert.equal(out.metadataQuery.boarSocketCount, 2);
  assert.ok(out.metadataQuery.boarHeadY > 0);
  assert.ok(out.metadataQuery.boarActionCount >= 5);
  assert.equal(out.metadataQuery.eyrieSubmerged, true);
  assert.equal(out.metadataQuery.eyrieBaseMinY, 0);
  assert.equal(out.metadataQuery.partSourceMonsterId, 'c11_mhb_mon_rimeplate_boulder_armadillo');
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterQuery, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, {
    meshCalls: 0,
    setCalls: 0,
    registeredCount: 48,
    monsters: 32,
    biomes: 8,
    relics: 8,
  });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 48 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 48 });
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
    loadedEntries: 48,
    unloaded: true,
    isLoaded: false,
  });
  assert.deepEqual(out.groupCounts, { total: 48, beasts: 32, tracks: 8, parts: 8 });
  assert.deepEqual(out.fieldCounts, {
    bounds: 48,
    colliders: 48,
    creatureMeta: 32,
    trackingTraceMeta: 8,
    carvedPartMeta: 8,
    discoveryMeta: 48,
    iconRecipe: 48,
    budget: 48,
    motionProfile: 32,
    availableActions: 32,
    budgetVariant: 48,
    craftTier: 48,
  });
  assert.deepEqual(out.nonPhase2, [...PACK_CONFIG.nonPhase2Ids]);
});

test('Turn 23 A9-02 descriptorMetrics.json schema, hygiene, pack JS audit, and 48-entry budgetVariant parity', async () => {
  const rawText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(rawText.includes(' \u00b7 '), false);
  assert.equal(rawText.includes('\u00b7'), false);
  assert.equal(FORBIDDEN_SMOOTH_WORD_RE.test(rawText), false);

  const doc = JSON.parse(rawText);
  assert.deepEqual(Object.keys(doc).sort(), ['packId', 'rows', 'version']);
  assert.equal(doc.version, 1);
  assert.equal(doc.packId, PACK_CONFIG.packId);
  assert.equal(doc.rows.length, PACK_CONFIG.expectedEntryCount);

  const rowById = new Map();
  let prevId = null;
  for (const row of doc.rows) {
    assert.deepEqual(Object.keys(row).sort(), ['id', 'inputDigest', 'metrics']);
    assert.match(row.inputDigest, /^[0-9a-f]{64}$/);
    if (prevId !== null) assert.ok(prevId < row.id, `Expected sorted rows, got ${row.id} after ${prevId}`);
    prevId = row.id;
    rowById.set(row.id, row);
  }

  for (const fileName of ['index.js', 'midTierBeastVoxelEngine.js']) {
    const relFromPacks = `${PACK_CONFIG.packRelFromPacks}/${fileName}`;
    const repoRelPath = `${PACK_CONFIG.packRelDir}/${fileName}`;
    const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
    const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}`);
    const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
    const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
    assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
    assert.equal(parsed.dynamicImports.length, 0, `Unexpected dynamic import in ${repoRelPath}`);
    assert.equal(validateTextHygiene(src, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(src, repoRelPath).ok, true);
    const copyIssues = scanSourceForCopyAndIp(src, repoRelPath);
    assert.deepEqual(copyIssues, [], `Copy/IP issues in ${repoRelPath}: ${JSON.stringify(copyIssues)}`);
    assert.equal(src.includes(' \u00b7 '), false);
    assert.equal(src.includes('\u00b7'), false);
  }

  const { pack, entries } = await import(pathToFileURL(INDEX_PATH).href);
  assert.equal(pack.entries.length, PACK_CONFIG.expectedEntryCount);

  const { calls: inspectCalls } = withMeshCounter(() => {
    for (let i = 0; i < PACK_CONFIG.expectedEntryCount; i += 1) {
      const finalEntry = pack.entries[i];
      const modEntry = entries[i];
      const baseEntry = finalEntry.budgetVariant;
      assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
      assert.equal(modEntry.budgetVariant, baseEntry);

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

      if (baseEntry.category === 'creature') {
        const head = baseEntry.creatureMeta.sockets.find((s) => s.socketId === 'head');
        const chest = baseEntry.creatureMeta.sockets.find((s) => s.socketId === 'chest');
        assert.ok(head && chest, `Missing head/chest sockets on ${finalEntry.id}`);
        assert.equal(head.position.y, round4(row.metrics.bounds.max.y * 0.76));
        assert.equal(head.position.z, round4(row.metrics.bounds.max.z * 0.65));
        assert.equal(chest.position.y, round4(row.metrics.bounds.max.y * 0.5));
      }

      if (PACK_CONFIG.submergedFinalIds.includes(finalEntry.id)) {
        assert.equal(finalEntry.allowSubmergedBelowZero, true);
        assert.ok(finalEntry.bounds.min.y < 0);
      }
    }
  });
  assert.equal(inspectCalls, 0);
});

test('Turn 23 A9-02 single-entry lazy build isolation, creature rig/animate preservation, contractBudget, and bounds-memo failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack, MID_TIER_HUNTING_BEAST_SPECS } = await import(pathToFileURL(INDEX_PATH).href);
  const { computeExactC11CraftBounds } = await import(pathToFileURL(ENGINE_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    assert.ok(finalEntry, `Missing entry ${id}`);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_base_${id}_${lodLevel}`);
      const { value: handle, calls } = withMeshCounter(() =>
        baseEntry.buildVisual({ lodLevel, scope })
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

      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      assert.equal(handle.disposed, true);
      assert.equal(handle.object3D.children.length, 0);
      assert.equal(scope._entries.size, 0);
      assert.equal(scope._disposeCallbacks.size, 0);
    }

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_final_${id}_${lodLevel}`);
      const { value: handle, calls } = withMeshCounter(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.ok(calls >= 1, `Final build for ${id} LOD${lodLevel} must build real mesh geometry`);
      assert.ok(handle && handle.object3D, `Final build for ${id} LOD${lodLevel} must return object3D`);
      assert.equal(handle.craftTier, 'v3_mastercraft');
      if (finalEntry.category === 'creature') {
        assert.equal(typeof handle.animate, 'function', `Creature ${id} must expose animate()`);
        assert.ok(handle.joints && Object.keys(handle.joints).length > 0, `Creature ${id} must preserve rig joints`);
        handle.animate(0.25, 'idle');
      }
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      if (typeof handle.dispose === 'function' && !handle.disposed) {
        handle.dispose();
      }
      if ('disposed' in handle) {
        assert.equal(handle.disposed, true);
      }
    }

    const budgetScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
    );
    assert.equal(cbCalls, 1, `contractBudget build for ${id} must delegate to base factory (1 mesh call)`);
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    const cbReport = budgetScope.dispose();
    assert.equal(cbReport.errors.length, 0);
    assert.equal(cbHandle.disposed, true);
  }

  // createInstance().buildRigFn stays lazy on createInstance() and builds cleanly on call.
  const boarEntry = entryById.get('c11_mhb_mon_ironmane_splitwood_boar');
  const { value: boarInst, calls: instCalls } = withMeshCounter(() => boarEntry.createInstance());
  assert.equal(instCalls, 0);
  const { value: rigHandle, calls: rigCalls } = withMeshCounter(() => boarInst.buildRigFn());
  assert.equal(rigCalls, 1);
  assert.equal(rigHandle.craftTier, 'v2_sculpted');
  rigHandle.dispose();
  assert.equal(rigHandle.disposed, true);

  // computeExactC11CraftBounds does not retain a half-cache on failure, recovers on retry, and memoizes success.
  const wolfSpec = MID_TIER_HUNTING_BEAST_SPECS.find((s) => s.id === 'c11_mhb_mon_frostfang_tundra_wolf');
  assert.ok(wolfSpec);
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  let calls = 0;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    calls += 1;
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(() => computeExactC11CraftBounds({ ...wolfSpec, category: 'creature' }), /simulated_mesh_failure/);
    const recovered = computeExactC11CraftBounds({ ...wolfSpec, category: 'creature' });
    assert.equal(maxBoundsDiff(recovered, rowById.get(wolfSpec.id).metrics.bounds), 0);
    assert.equal(Object.isFrozen(recovered), true);
    assert.equal(calls, 2);
    const cached = computeExactC11CraftBounds({ ...wolfSpec, category: 'creature' });
    assert.equal(cached, recovered);
    assert.equal(calls, 2);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
});

test('Turn 23 A9-02 offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-a9-02-metrics-'));
  const writeCase = (name, obj) => {
    const filePath = path.join(tmpDir, `${name}.json`);
    fs.writeFileSync(filePath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
    return filePath;
  };

  try {
    const missingDoc = cloneJson(baseDoc);
    const removed = missingDoc.rows.pop();
    const missingRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('missing_row', missingDoc),
    });
    assert.equal(missingRes.ok, false);
    assert.equal(missingRes.descriptorMetrics.status, 'incomplete');
    assert.deepEqual(missingRes.descriptorMetrics.missingIds, [removed.id]);

    const extraDoc = cloneJson(baseDoc);
    extraDoc.rows.push({
      id: 'c11_mhb_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c11_mhb_zzz_nonexistent'), true);

    const dupDoc = cloneJson(baseDoc);
    dupDoc.rows.splice(1, 0, cloneJson(dupDoc.rows[0]));
    const dupRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('dup_row', dupDoc),
    });
    assert.equal(dupRes.ok, false);
    assert.equal(dupRes.descriptorMetrics.errors.some((e) => e.code === 'duplicate_metrics_row_id'), true);

    const unsortedDoc = cloneJson(baseDoc);
    [unsortedDoc.rows[0], unsortedDoc.rows[1]] = [unsortedDoc.rows[1], unsortedDoc.rows[0]];
    const unsortedRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('unsorted', unsortedDoc),
    });
    assert.equal(unsortedRes.ok, false);
    assert.equal(unsortedRes.descriptorMetrics.errors.some((e) => e.code === 'unsorted_metrics_rows'), true);

    const staleDoc = cloneJson(baseDoc);
    const oldHex = staleDoc.rows[0].inputDigest;
    staleDoc.rows[0].inputDigest = `${oldHex[0] === 'a' ? 'b' : 'a'}${oldHex.slice(1)}`;
    const staleRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('stale', staleDoc),
    });
    assert.equal(staleRes.ok, false);
    assert.equal(staleRes.descriptorMetrics.status, 'stale');
    assert.deepEqual(staleRes.descriptorMetrics.staleIds, [staleDoc.rows[0].id]);

    const wrongPackDoc = cloneJson(baseDoc);
    wrongPackDoc.packId = 'pack_wrong_id';
    const wrongPackRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('wrong_pack', wrongPackDoc),
    });
    assert.equal(wrongPackRes.ok, false);
    assert.equal(wrongPackRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_pack_id_mismatch'), true);

    const wrongVerDoc = cloneJson(baseDoc);
    wrongVerDoc.version = 2;
    const wrongVerRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('wrong_ver', wrongVerDoc),
    });
    assert.equal(wrongVerRes.ok, false);
    assert.equal(wrongVerRes.descriptorMetrics.errors.some((e) => e.code === 'invalid_metrics_version'), true);

    const extraKeyDoc = cloneJson(baseDoc);
    extraKeyDoc.unexpected = true;
    const extraKeyRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('extra_key', extraKeyDoc),
    });
    assert.equal(extraKeyRes.ok, false);
    assert.equal(extraKeyRes.descriptorMetrics.errors.some((e) => e.code === 'unexpected_metrics_key'), true);

    const driftDoc = cloneJson(baseDoc);
    driftDoc.rows[0].metrics.bounds.max.y += 0.05;
    const driftRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('bounds_drift', driftDoc),
    });
    assert.equal(driftRes.ok, false);
    assert.equal(driftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const lodDriftDoc = cloneJson(baseDoc);
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c11_mhb_trk_splitwood_boar_mudtracks');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c11_mhb_trk_splitwood_boar_mudtracks'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c11_nonexistent_pack');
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

test('Turn 23 A9-02 runtime index.js fails closed with 0 mesh calls on bad, missing, tampered, __proto__, Symbol, or accessor descriptorMetrics payloads', () => {
  const baseDoc = readDiskMetrics();
  const jsonCases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  jsonCases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c11_mhb_zzz_extra',
    inputDigest: '1'.repeat(64),
    metrics: cloneJson(baseDoc.rows[0].metrics),
  });
  jsonCases.extra_row = { source: JSON.stringify(extra), expect: /Unexpected descriptorMetrics\.json row count/ };

  const dup = cloneJson(baseDoc);
  dup.rows.splice(1, 0, cloneJson(dup.rows[0]));
  jsonCases.duplicate_row = { source: JSON.stringify(dup), expect: /Duplicate descriptorMetrics\.json row/ };

  const unsorted = cloneJson(baseDoc);
  [unsorted.rows[0], unsorted.rows[1]] = [unsorted.rows[1], unsorted.rows[0]];
  jsonCases.unsorted = { source: JSON.stringify(unsorted), expect: /Unsorted descriptorMetrics\.json rows/ };

  const badVer = cloneJson(baseDoc);
  badVer.version = 2;
  jsonCases.bad_version = { source: JSON.stringify(badVer), expect: /Unsupported .* version/ };

  const badPack = cloneJson(baseDoc);
  badPack.packId = 'pack_other';
  jsonCases.bad_pack = { source: JSON.stringify(badPack), expect: /Mismatched descriptorMetrics\.json packId/ };

  const badKey = cloneJson(baseDoc);
  badKey.extraField = 1;
  jsonCases.unexpected_key = { source: JSON.stringify(badKey), expect: /Unexpected key/ };

  const badId = cloneJson(baseDoc);
  badId.rows[0].id = ' bad id ';
  jsonCases.bad_id = { source: JSON.stringify(badId), expect: /Invalid entry id/ };

  const badDigest = cloneJson(baseDoc);
  badDigest.rows[0].inputDigest = 'not-a-sha256';
  jsonCases.bad_digest = { source: JSON.stringify(badDigest), expect: /Invalid inputDigest/ };

  const inverted = cloneJson(baseDoc);
  inverted.rows[0].metrics.bounds.min.y = inverted.rows[0].metrics.bounds.max.y + 1;
  jsonCases.inverted_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

  const missingCoord = cloneJson(baseDoc);
  delete missingCoord.rows[0].metrics.bounds.max.z;
  jsonCases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

  const nullCoord = cloneJson(baseDoc);
  nullCoord.rows[0].metrics.bounds.min.x = null;
  jsonCases.null_coord = { source: JSON.stringify(nullCoord), expect: /Non-finite coordinate/ };

  const vsMismatch = cloneJson(baseDoc);
  vsMismatch.rows[0].metrics.voxelSizeMeters += 0.01;
  jsonCases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

  const dvMismatch = cloneJson(baseDoc);
  dvMismatch.rows[0].metrics.declaredVertices += 8;
  jsonCases.declared_vertices_mismatch = { source: JSON.stringify(dvMismatch), expect: /declaredVertices mismatch/ };

  const dpMismatch = cloneJson(baseDoc);
  dpMismatch.rows[0].metrics.declaredPrimitives += 1;
  jsonCases.declared_primitives_mismatch = { source: JSON.stringify(dpMismatch), expect: /declaredPrimitives mismatch/ };

  const ddMismatch = cloneJson(baseDoc);
  ddMismatch.rows[0].metrics.declaredDrawCalls = 3;
  jsonCases.declared_draw_calls_mismatch = { source: JSON.stringify(ddMismatch), expect: /declaredDrawCalls mismatch/ };

  jsonCases.proto_root = {
    source: `{"__proto__":{},"version":1,"packId":"${PACK_CONFIG.packId}","rows":[]}`,
    expect: /Forbidden key/,
  };
  jsonCases.constructor_root = {
    source: `{"constructor":{},"version":1,"packId":"${PACK_CONFIG.packId}","rows":[]}`,
    expect: /Forbidden key/,
  };
  jsonCases.prototype_root = {
    source: `{"prototype":{},"version":1,"packId":"${PACK_CONFIG.packId}","rows":[]}`,
    expect: /Forbidden key/,
  };

  const protoMetricsStr = JSON.stringify(baseDoc).replace(
    '"bounds":',
    '"__proto__":{},"bounds":'
  );
  jsonCases.proto_metrics = { source: protoMetricsStr, expect: /Forbidden key/ };

  const protoLodStr = JSON.stringify(baseDoc).replace(
    '"lod0":{',
    '"lod0":{"__proto__":{},'
  );
  jsonCases.proto_lod0 = { source: protoLodStr, expect: /Forbidden key/ };

  jsonCases.array_root = { source: '[]', expect: /root must be a plain object/ };
  jsonCases.null_root = { source: 'null', expect: /root must be a plain object/ };
  jsonCases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  // Non-JSON JS object shapes (Symbol keys, accessors, sparse rows, extra array keys, non-plain proto, cycle).
  const synthCases = {
    symbol_root: /Symbol key is forbidden/,
    symbol_rows: /Symbol key is forbidden/,
    symbol_metrics: /Symbol key is forbidden/,
    symbol_lod0: /Symbol key is forbidden/,
    accessor_version: /Accessor property .* is forbidden/,
    accessor_row_id: /Accessor property .* is forbidden/,
    accessor_rows_elem: /Accessor property .* is forbidden/,
    accessor_metrics_bounds: /Accessor property .* is forbidden/,
    accessor_lod0: /Accessor property .* is forbidden/,
    sparse_rows: /Missing required property/,
    extra_rows_prop: /Unexpected key/,
    non_plain_root: /root must be a plain object/,
    circular_metrics: /Circular reference is forbidden/,
  };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-a9-02-runtime-'));
  const casesPath = path.join(tmpDir, 'cases.json');
  const hookPath = path.join(tmpDir, 'hook.mjs');
  const registerPath = path.join(tmpDir, 'register.mjs');
  fs.writeFileSync(
    casesPath,
    JSON.stringify(
      Object.fromEntries(
        Object.entries(jsonCases).map(([k, v]) => [k, { source: v.source ?? null, missing: Boolean(v.missing) }])
      )
    ),
    'utf8'
  );
  fs.writeFileSync(
    hookPath,
    `
      import fs from 'node:fs';
      import { fileURLToPath } from 'node:url';
      const CASES = JSON.parse(fs.readFileSync(${JSON.stringify(casesPath)}, 'utf8'));
      const BASE_RAW = fs.readFileSync(${JSON.stringify(METRICS_PATH)}, 'utf8');
      export async function resolve(specifier, context, nextResolve) {
        if (specifier === './descriptorMetrics.json' && context.parentURL) {
          const u = new URL(context.parentURL);
          if (u.searchParams.has('t23_case')) {
            const resolved = await nextResolve(specifier, context);
            return { ...resolved, url: resolved.url + '?t23_case=' + encodeURIComponent(u.searchParams.get('t23_case')) };
          }
        }
        if (specifier.startsWith('t23-synth:')) {
          return { url: specifier, shortCircuit: true };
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
        if (url.includes('/mh_ecosystem_mid_tier_beasts/index.js?t23_synth=')) {
          const tag = new URL(url).searchParams.get('t23_synth');
          const filePath = fileURLToPath(url.split('?')[0]);
          const orig = fs.readFileSync(filePath, 'utf8');
          const patched = orig.replace(
            "import DESCRIPTOR_METRICS from './descriptorMetrics.json' with { type: 'json' };",
            'import DESCRIPTOR_METRICS from "t23-synth:' + tag + '";'
          );
          if (patched === orig) throw new Error('failed_to_patch_import');
          return { format: 'module', shortCircuit: true, source: patched };
        }
        if (url.startsWith('t23-synth:')) {
          const tag = url.slice('t23-synth:'.length);
          const body = \`
            const doc = JSON.parse(\${JSON.stringify(BASE_RAW)});
            const tag = \${JSON.stringify(tag)};
            let out = doc;
            if (tag === 'symbol_root') doc[Symbol('s')] = 1;
            else if (tag === 'symbol_rows') doc.rows[Symbol('s')] = 1;
            else if (tag === 'symbol_metrics') doc.rows[0].metrics[Symbol('s')] = 1;
            else if (tag === 'symbol_lod0') doc.rows[0].metrics.lod0[Symbol('s')] = 1;
            else if (tag === 'accessor_version') Object.defineProperty(doc, 'version', { enumerable: true, get() { return 1; } });
            else if (tag === 'accessor_row_id') Object.defineProperty(doc.rows[0], 'id', { enumerable: true, get() { return 'x'; } });
            else if (tag === 'accessor_rows_elem') { const r0 = doc.rows[0]; Object.defineProperty(doc.rows, 0, { enumerable: true, get() { return r0; } }); }
            else if (tag === 'accessor_metrics_bounds') { const b = doc.rows[0].metrics.bounds; Object.defineProperty(doc.rows[0].metrics, 'bounds', { enumerable: true, get() { return b; } }); }
            else if (tag === 'accessor_lod0') Object.defineProperty(doc.rows[0].metrics.lod0, 'vertexCount', { enumerable: true, get() { return 1; } });
            else if (tag === 'sparse_rows') delete doc.rows[0];
            else if (tag === 'extra_rows_prop') doc.rows.extra = 1;
            else if (tag === 'non_plain_root') { out = Object.create({ version: 1 }); out.version = 1; out.packId = doc.packId; out.rows = []; }
            else if (tag === 'circular_metrics') doc.rows[0].metrics.self = doc.rows[0].metrics;
            export default out;
          \`;
          return { format: 'module', shortCircuit: true, source: body };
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
      const baseUrl = ${JSON.stringify(pathToFileURL(INDEX_PATH).href)};
      const jsonNames = ${JSON.stringify(Object.keys(jsonCases))};
      const synthNames = ${JSON.stringify(Object.keys(synthCases))};
      const results = { json: {}, synth: {} };
      for (const name of jsonNames) {
        const m0 = meshCalls;
        const s0 = setCalls;
        try {
          await import(baseUrl + '?t23_case=' + encodeURIComponent(name));
          results.json[name] = { threw: false, message: null, meshCalls: meshCalls - m0, setCalls: setCalls - s0 };
        } catch (err) {
          results.json[name] = { threw: true, message: err instanceof Error ? err.message : String(err), meshCalls: meshCalls - m0, setCalls: setCalls - s0 };
        }
      }
      for (const name of synthNames) {
        const m0 = meshCalls;
        const s0 = setCalls;
        try {
          await import(baseUrl + '?t23_synth=' + encodeURIComponent(name));
          results.synth[name] = { threw: false, message: null, meshCalls: meshCalls - m0, setCalls: setCalls - s0 };
        } catch (err) {
          results.synth[name] = { threw: true, message: err instanceof Error ? err.message : String(err), meshCalls: meshCalls - m0, setCalls: setCalls - s0 };
        }
      }
      console.log(JSON.stringify(results));
    `;
    const results = JSON.parse(runIsolatedNode(runner, ['--import', pathToFileURL(registerPath).href]));
    for (const [name, spec] of Object.entries(jsonCases)) {
      const res = results.json[name];
      assert.equal(res.threw, true, `JSON case "${name}" must reject during import`);
      assert.match(res.message, spec.expect, `JSON case "${name}" unexpected error: ${res.message}`);
      assert.equal(res.meshCalls, 0, `JSON case "${name}" must perform 0 mesh calls`);
      assert.equal(res.setCalls, 0, `JSON case "${name}" must perform 0 grid.set calls`);
    }
    for (const [name, expectRe] of Object.entries(synthCases)) {
      const res = results.synth[name];
      assert.equal(res.threw, true, `Synth case "${name}" must reject during import`);
      assert.match(res.message, expectRe, `Synth case "${name}" unexpected error: ${res.message}`);
      assert.equal(res.meshCalls, 0, `Synth case "${name}" must perform 0 mesh calls`);
      assert.equal(res.setCalls, 0, `Synth case "${name}" must perform 0 grid.set calls`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Turn 23 A9-02 ResourceScope ownership, duplicate-ID isolation, load(scope) hygiene, and error rollback', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);

  // pack.load manual dispose unregisters callbacks and never disposes borrowed scope.
  const loadScope = new ResourceScope('t23_a9_02_load_manual');
  const origScopeDispose = loadScope.dispose.bind(loadScope);
  let borrowedScopeDisposeCalls = 0;
  loadScope.dispose = () => {
    borrowedScopeDisposeCalls += 1;
    return origScopeDispose();
  };
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(borrowedScopeDisposeCalls, 0, 'loaded.dispose() must never call borrowed scope.dispose()');
  assert.equal(loadScope.disposed, false);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  assert.equal(origScopeDispose().errors.length, 0);

  // Disposing scope flips loaded.disposed to true.
  const loadScope2 = new ResourceScope('t23_a9_02_load_scope_dispose');
  const loaded2 = await pack.load(loadScope2);
  assert.equal(loadScope2.dispose().errors.length, 0);
  assert.equal(loaded2.disposed, true);

  // Already-disposed scope passed to pack.load does not throw or call dispose().
  const deadLoadScope = new ResourceScope('t23_a9_02_dead_load');
  deadLoadScope.dispose();
  const loadedDead = await pack.load(deadLoadScope);
  assert.equal(loadedDead.instances.length, PACK_CONFIG.expectedEntryCount);
  loadedDead.dispose();
  assert.equal(loadedDead.disposed, true);

  // Throwing scope.onDispose during pack.load rejects without calling scope.dispose().
  let badLoadDisposeCalls = 0;
  const throwingLoadScope = {
    disposed: false,
    onDispose() {
      throw new Error('simulated_load_ondispose_failure');
    },
    dispose() {
      badLoadDisposeCalls += 1;
    },
  };
  await assert.rejects(() => pack.load(throwingLoadScope), /simulated_load_ondispose_failure/);
  assert.equal(badLoadDisposeCalls, 0);

  const sampleFinal = pack.entries.find((e) => e.id === 'c11_mhb_trk_splitwood_boar_mudtracks');
  assert.ok(sampleFinal);
  const sampleBase = sampleFinal.budgetVariant;

  // Duplicate base visuals in the same ResourceScope get unique monotonic IDs (no overwrite/leak).
  const dupScope = new ResourceScope('t23_a9_02_dup');
  const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
  assert.notEqual(h1, h2);
  assert.equal(dupScope._entries.size, 2);
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1.object3D.disposed, true);
  assert.equal(h2.disposed, false);
  assert.equal(h2.object3D.disposed, false);
  assert.equal(dupScope.disposed, false);
  assert.equal(dupScope._entries.size, 1);
  h1.dispose();

  // Throwing scope.retain mid-build rolls back h3 without harming live h2 or leaking entries.
  const origRetain = dupScope.retain.bind(dupScope);
  const capturedRejected = [];
  dupScope.retain = (resource, meta) => {
    capturedRejected.push(resource);
    throw new Error('simulated_retain_failure');
  };
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  const origMesh = meshDesc.value;
  const createdBuffers = [];
  VoxelCraftGrid.prototype.meshWithBakedAO = function trackedMesh(...args) {
    const out = origMesh.apply(this, args);
    createdBuffers.push(out.buffers);
    return out;
  };
  try {
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_retain_failure/);
  } finally {
    dupScope.retain = origRetain;
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.equal(capturedRejected.length, 1);
  assert.equal(createdBuffers.length, 1);
  assert.equal(createdBuffers[0].length, 0, 'Rejected build handle must be disposed (buffers cleared)');
  assert.equal(dupScope._entries.size, 1);
  assert.equal(h2.disposed, false);

  assert.equal(dupScope.dispose().errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(dupScope._entries.size, 0);
  assert.equal(dupScope._disposeCallbacks.size, 0);

  // Minimal onDispose-only scope cancels callback on manual dispose and frees handle.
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
  assert.equal(hMini.object3D.disposed, true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);
  hMini.dispose();
  assert.equal(cancels, 1);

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
  const ht1 = sampleBase.buildVisual({ lodLevel: 0, scope: trackScope });
  const ht2 = sampleBase.buildVisual({ lodLevel: 0, scope: trackScope });
  assert.equal(trackedMap.size, 2);
  ht1.dispose();
  assert.equal(ht1.disposed, true);
  assert.equal(ht2.disposed, false);
  assert.equal(trackedMap.size, 1);
  for (const fn of trackedMap.values()) fn();
  assert.equal(ht2.disposed, true);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('t23_a9_02_dead');
  deadScope.dispose();
  const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);

  // Throwing trackDisposable and throwing onDispose both roll back the built handle before rethrowing.
  for (const [label, badScope] of [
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
    const bufs = [];
    VoxelCraftGrid.prototype.meshWithBakedAO = function trackedMesh(...args) {
      const out = origMesh.apply(this, args);
      bufs.push(out.buffers);
      return out;
    };
    try {
      assert.throws(
        () => sampleBase.buildVisual({ lodLevel: 0, scope: badScope }),
        /simulated_scope_.*_error/
      );
    } finally {
      Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
    }
    assert.equal(bufs.length, 1, `${label} case must have built 1 mesh`);
    assert.equal(bufs[0].length, 0, `${label} rollback must dispose handle and clear buffers`);
  }

  // Throwing tracked.release() during manual handle.dispose() still disposes handle.object3D via finally.
  const throwingReleaseScope = {
    disposed: false,
    trackDisposable() {
      return {
        release() {
          throw new Error('simulated_release_error');
        },
      };
    },
  };
  const hRel = sampleBase.buildVisual({ lodLevel: 0, scope: throwingReleaseScope });
  assert.throws(() => hRel.dispose(), /simulated_release_error/);
  assert.equal(hRel.disposed, true);
  assert.equal(hRel.object3D.disposed, true);
});
