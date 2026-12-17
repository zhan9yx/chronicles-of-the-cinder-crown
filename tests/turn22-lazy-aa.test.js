/**
 * @file tests/turn22-lazy-aa.test.js
 * Turn 22 WP-22AA regression suite for `pack_c11_living_world_story_props_and_clues`
 * (A9 cold-import meshing removal: 36 -> 0, offline descriptorMetrics.json contract,
 * single-entry lazy build isolation, dual-LOD base-vs-final parity, offline and
 * runtime fail-closed rejection paths, and ResourceScope disposal hygiene).
 *
 * Pinned pre-migration baseline hashes (`b6b23f0c`) guard against silent drift in
 * descriptor metrics, final dual-LOD build hashes, and entry order; update them
 * together only when legitimate asset geometry changes are intentionally landed.
 */

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import {
  computeEntryInputDigest,
  computePackSourceSummary,
  inspectPackImports,
} from '../scripts/engineering/lib/pack-imports.mjs';
import { parseModuleImports } from '../scripts/engineering/scan-modules.mjs';
import { auditPackJsSource } from '../scripts/engineering/validate-asset-packs.mjs';
import { validateNoSmoothPrimitives, validateTextHygiene } from '../src/contracts/validators.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PACK_REGRESSION_CONFIG = Object.freeze({
  packId: 'pack_c11_living_world_story_props_and_clues',
  packRelDir: 'src/content/packs/quests_factions/living_world_story_props_and_clues',
  packRelFromPacks: 'quests_factions/living_world_story_props_and_clues',
  expectedEntryCount: 36,
  expectedOverrideCount: 36,
  expectedIndexExports: Object.freeze([
    'CLUE_PALETTE',
    'GUILD_AND_HEARTFELT_CLUE_ENTRIES',
    'JOURNEY_AND_URBAN_CLUE_ENTRIES',
    'LIVING_WORLD_STORY_CLUE_ENTRIES',
    'NINE_CANONICAL_POLITY_IDS',
    'PACK_BASE_CLASSES_USED',
    'PACK_DOMAIN',
    'PACK_ID',
    'PACK_VERSION',
    'countUnsupportedFloatingVoxels',
    'default',
    'entries',
    'pack',
  ]),
  expectedEngineExports: Object.freeze([
    'CLUE_MATERIAL_KEYS',
    'CLUE_PALETTE',
    'ClueVoxelVolume',
    'MAT_EMISSIVE',
    'MAT_MATTE',
    'buildClueVisualHandle',
    'countUnsupportedFloatingVoxels',
    'createLivingStoryClueDescriptor',
    'hashClue3',
    'pruneAndVerifyClueFloatingVoxels',
    'stampBoundWoodenBox',
    'stampClueBaseMat',
    'stampLeatherCodex',
    'stampParchmentAndWaxSeal',
    'stampToothedKey',
  ]),
  nonPhase2Ids: Object.freeze([
    'c11_sty_alchemy_hazard_plaque',
    'c11_sty_belled_stray_pigeon_cage',
    'c11_sty_cellar_hidden_ledger',
    'c11_sty_century_shop_heirloom_sign',
    'c11_sty_child_crayon_treasure_map',
    'c11_sty_faded_bounty_poster_board',
    'c11_sty_forged_tax_copper_seal',
    'c11_sty_horologist_gear_draft',
    'c11_sty_lost_ale_yeast_crock',
    'c11_sty_mud_torn_greysail_banner',
    'c11_sty_neighbor_truce_wine_flagon',
    'c11_sty_nightwatch_lost_whistle',
    'c11_sty_orchard_grafting_slate',
    'c11_sty_pawnshop_redeem_tally',
    'c11_sty_royal_bakery_secret_folio',
    'c11_sty_snapped_bolt_lockpick_set',
    'c11_sty_torn_dual_dye_formula',
    'c11_sty_unbroken_wax_home_letter',
  ]),
  sampleIds: Object.freeze([
    'c11_sty_unbroken_wax_home_letter',
    'c11_sty_mud_torn_greysail_banner',
    'c11_sty_locked_empty_bank_casket',
    'c11_sty_cellar_hidden_ledger',
    'c11_sty_altered_red_land_deed',
    'c11_sty_torn_dual_dye_formula',
    'c11_sty_veinsilver_quench_notes',
    'c11_sty_twin_fish_split_map',
    'c11_sty_orphanage_charity_coffer',
    'c11_sty_century_shop_heirloom_sign',
  ]),
  pinnedBaseline: Object.freeze({
    metricsOnlySha256: '1764cd25008e3ddb6da39d0f51a2dbef574db27bd500973e38a53fcd252fba2f',
    finalBuildHashesSha256: 'db191aff9863c626d545ca81382e5d47d05387efee33b505338df5ffceae2a63',
    orderedIdsSha256: '3b0f81e865b7cab331e816a87ec2c1c97f7428021f6a3db274799012bf07f979',
    fullSnapshotSha256: 'a71ce222b25371315f53693bb18fedd2f628d44a6aee4f083545b635a69c21fb',
  }),
});

const PACK_DIR = path.join(REPO_ROOT, PACK_REGRESSION_CONFIG.packRelDir);
const INDEX_PATH = path.join(PACK_DIR, 'index.js');
const ENGINE_PATH = path.join(PACK_DIR, 'storyPropVoxelEngine.js');
const METRICS_PATH = path.join(PACK_DIR, 'descriptorMetrics.json');
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/check-pack-imports.mjs');
const KERNEL_PATH = path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js');
const LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');
const PACK_SOURCES_PATH = path.join(REPO_ROOT, 'src/core/asset_runtime/PackSources.js');
const REGISTRY_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');
const SCOPE_PATH = path.join(REPO_ROOT, 'src/core/ResourceScope.js');

function readDiskMetrics() {
  return JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
}

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function sha256Json(value) {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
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

function withVoxelCounters(fn) {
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

function unwrapAll(entry) {
  const chain = [];
  let cur = entry;
  const seen = new Set();
  while (cur && typeof cur === 'object' && !seen.has(cur)) {
    seen.add(cur);
    chain.push(cur);
    cur = cur.budgetVariant;
  }
  return chain;
}

test('WP-22AA cold-import probe reports 0 mesh calls across import/register/load with valid descriptorMetrics.json', () => {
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
  assert.equal(report.overrideSummary.entriesWithDistinctBuildVisual, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.equal(report.descriptorMetrics.status, 'valid');
  assert.equal(report.descriptorMetrics.ok, true);
  assert.equal(report.descriptorMetrics.rowCount, PACK_REGRESSION_CONFIG.expectedEntryCount);
  assert.deepEqual(report.descriptorMetrics.errors, []);

  const selfExcluded = report.sourceSummary.excludedFiles.some(
    (item) => item.path === 'descriptorMetrics.json' && item.reason === 'self_reference'
  );
  assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference from sourceDigest');
  assert.equal(report.sourceSummary.unresolvedImports.length, 0);

  const cli = spawnSync(
    process.execPath,
    [CLI_PATH, '--pack', PACK_REGRESSION_CONFIG.packId, '--require-metrics'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(cli.status, 0, `CLI exited ${cli.status}: ${cli.stderr || cli.stdout}`);
});

test('WP-22AA fresh cold process performs 0 meshWithBakedAO and 0 VoxelCraftGrid.set across import, readDescriptor, metadata read, register, and load', () => {
  const script = `
    import { types } from 'node:util';
    import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
    import { registerIntoWorldContentRegistry } from ${JSON.stringify(pathToFileURL(LOADER_PATH).href)};
    import { packSources, readDescriptor, selectSources } from ${JSON.stringify(pathToFileURL(PACK_SOURCES_PATH).href)};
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

    const [record] = selectSources(packSources(), ${JSON.stringify(PACK_REGRESSION_CONFIG.packId)});
    const viaReadDescriptor = await readDescriptor(record);
    const afterReadDescriptor = { meshCalls, setCalls };

    const mod = await import(${JSON.stringify(pathToFileURL(INDEX_PATH).href)});
    const eng = await import(${JSON.stringify(pathToFileURL(ENGINE_PATH).href)});
    const afterImport = { meshCalls, setCalls };

    scanObj(mod.pack, 'pack');
    for (const e of mod.entries) {
      scanObj(e, 'entries[' + e.id + ']');
    }
    const afterScan = { meshCalls, setCalls };

    const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
    const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount, byBaseClass: reg.byBaseClass };

    const scope = new ResourceScope('cold_load');
    const loaded = await mod.pack.load(scope);
    const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

    const extraInstances = mod.pack.entries.map((e) => e.createInstance());
    const distinctInstanceIds = extraInstances.filter((inst, idx) => inst !== loaded.instances[idx]).length;
    const afterCreateInstance = { meshCalls, setCalls, distinctInstanceIds };

    scope.dispose();
    const afterDispose = { meshCalls, setCalls, disposed: loaded.disposed };

    // View only a single clue model after loading both clue groups and reading all quest text.
    const target = mod.pack.entries.find((e) => e.id === 'c11_sty_unbroken_wax_home_letter');
    const viewScope = new ResourceScope('single_view');
    const handle = target.budgetVariant.buildVisual({ lodLevel: 0, scope: viewScope });
    const afterSingleView = { meshCalls, setCalls, hasObject3D: Boolean(handle && handle.object3D) };
    handle.dispose();
    viewScope.dispose();

    const countField = (arr, k) => arr.filter((e) => e[k] !== undefined).length;
    const nonPhase2 = mod.pack.entries
      .filter((e, i) => e === mod.entries[i])
      .map((e) => e.id)
      .sort();

    console.log(JSON.stringify({
      indexExports: Object.keys(mod).sort(),
      engineExports: Object.keys(eng).sort(),
      defaultEqualsPack: mod.default === mod.pack,
      readDescriptorEqualsPack: viaReadDescriptor === mod.pack,
      counts: {
        total: mod.pack.entries.length,
        journeyAndUrban: mod.JOURNEY_AND_URBAN_CLUE_ENTRIES.length,
        guildAndHeartfelt: mod.GUILD_AND_HEARTFELT_CLUE_ENTRIES.length,
        combined: mod.LIVING_WORLD_STORY_CLUE_ENTRIES.length,
      },
      finalFieldCounts: {
        bounds: countField(mod.pack.entries, 'bounds'),
        colliders: countField(mod.pack.entries, 'colliders'),
        budget: countField(mod.pack.entries, 'budget'),
        iconRecipe: countField(mod.pack.entries, 'iconRecipe'),
        discoveryMeta: countField(mod.pack.entries, 'discoveryMeta'),
        storyClueMeta: countField(mod.pack.entries, 'storyClueMeta'),
        storyResolutionBranches: countField(mod.pack.entries, 'storyResolutionBranches'),
        furnishingMeta: countField(mod.pack.entries, 'furnishingMeta'),
        interactionSockets: countField(mod.pack.entries, 'interactionSockets'),
        budgetVariant: countField(mod.pack.entries, 'budgetVariant'),
      },
      modFieldCounts: {
        articulatedParts: countField(mod.entries, 'articulatedParts'),
        containerSpec: countField(mod.entries, 'containerSpec'),
        furnishingMeta: countField(mod.entries, 'furnishingMeta'),
        interactionSockets: countField(mod.entries, 'interactionSockets'),
      },
      orderedIds: mod.pack.entries.map((e) => e.id),
      nonPhase2,
      proxyPaths,
      getterPaths,
      afterReadDescriptor,
      afterImport,
      afterScan,
      afterRegister,
      afterLoad,
      afterCreateInstance,
      afterDispose,
      afterSingleView,
    }));
  `;

  const out = JSON.parse(runIsolatedNode(script));
  assert.deepEqual(out.indexExports, [...PACK_REGRESSION_CONFIG.expectedIndexExports]);
  assert.deepEqual(out.engineExports, [...PACK_REGRESSION_CONFIG.expectedEngineExports]);
  assert.equal(out.defaultEqualsPack, true);
  assert.equal(out.readDescriptorEqualsPack, true);
  assert.deepEqual(out.proxyPaths, []);
  assert.deepEqual(out.getterPaths, []);
  assert.deepEqual(out.afterReadDescriptor, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
  assert.deepEqual(out.afterRegister, {
    meshCalls: 0,
    setCalls: 0,
    registeredCount: 36,
    byBaseClass: {
      QuestChainGraphBase: 14,
      InterconnectedSagaThreadNodeBase: 12,
      IsekaiRelicAndGuildArtifactBase: 10,
    },
  });
  assert.deepEqual(out.afterLoad, { meshCalls: 0, setCalls: 0, instanceCount: 36 });
  assert.deepEqual(out.afterCreateInstance, { meshCalls: 0, setCalls: 0, distinctInstanceIds: 36 });
  assert.deepEqual(out.afterDispose, { meshCalls: 0, setCalls: 0, disposed: true });
  assert.equal(out.afterSingleView.meshCalls, 1);
  assert.ok(out.afterSingleView.setCalls > 0);
  assert.equal(out.afterSingleView.hasObject3D, true);
  assert.deepEqual(out.counts, {
    total: 36,
    journeyAndUrban: 18,
    guildAndHeartfelt: 18,
    combined: 36,
  });
  assert.deepEqual(out.finalFieldCounts, {
    bounds: 36,
    colliders: 36,
    budget: 36,
    iconRecipe: 36,
    discoveryMeta: 36,
    storyClueMeta: 36,
    storyResolutionBranches: 36,
    furnishingMeta: 18,
    interactionSockets: 18,
    budgetVariant: 36,
  });
  assert.deepEqual(out.modFieldCounts, {
    articulatedParts: 2,
    containerSpec: 2,
    furnishingMeta: 2,
    interactionSockets: 2,
  });
  assert.deepEqual(out.nonPhase2, [...PACK_REGRESSION_CONFIG.nonPhase2Ids]);
  assert.equal(sha256Json(out.orderedIds), PACK_REGRESSION_CONFIG.pinnedBaseline.orderedIdsSha256);
});

test('WP-22AA descriptorMetrics.json schema, hygiene, pack JS audit, 36-entry budgetVariant parity, and full dual-LOD measure match baseline', async () => {
  const rawText = fs.readFileSync(METRICS_PATH, 'utf8');
  assert.equal(rawText.includes(' \u00b7 '), false);
  assert.equal(rawText.includes('\u00b7'), false);
  assert.equal(validateTextHygiene(rawText, `${PACK_REGRESSION_CONFIG.packRelDir}/descriptorMetrics.json`).ok, true);
  assert.equal(validateNoSmoothPrimitives(rawText, `${PACK_REGRESSION_CONFIG.packRelDir}/descriptorMetrics.json`).ok, true);
  assert.deepEqual(scanSourceForCopyAndIp(rawText, `${PACK_REGRESSION_CONFIG.packRelDir}/descriptorMetrics.json`), []);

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

  for (const fileName of ['index.js', 'storyPropVoxelEngine.js']) {
    const relFromPacks = `${PACK_REGRESSION_CONFIG.packRelFromPacks}/${fileName}`;
    const repoRelPath = `${PACK_REGRESSION_CONFIG.packRelDir}/${fileName}`;
    const src = fs.readFileSync(path.join(REPO_ROOT, repoRelPath), 'utf8');
    const errs = auditPackJsSource(src, relFromPacks, { repoRoot: REPO_ROOT, repoRelPath });
    assert.deepEqual(errs, [], `Unexpected auditPackJsSource errors in ${repoRelPath}`);
    const parsed = parseModuleImports(src, repoRelPath, REPO_ROOT);
    const unresolved = parsed.staticImports.filter((imp) => !imp.exists);
    assert.deepEqual(unresolved, [], `Unresolved static imports in ${repoRelPath}`);
    assert.equal(src.includes(' \u00b7 '), false);
    assert.equal(validateTextHygiene(src, repoRelPath).ok, true);
    assert.deepEqual(scanSourceForCopyAndIp(src, repoRelPath), []);
  }

  const { pack, entries } = await import(pathToFileURL(INDEX_PATH).href);
  assert.equal(pack.entries.length, 36);

  const snapshotEntries = [];
  for (let i = 0; i < 36; i += 1) {
    const finalEntry = pack.entries[i];
    const modEntry = entries[i];
    const fChain = unwrapAll(finalEntry);
    const mChain = unwrapAll(modEntry);
    const baseEntry = fChain[fChain.length - 1];
    assert.ok(baseEntry && baseEntry !== finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
    assert.equal(mChain[mChain.length - 1], baseEntry);

    const row = rowById.get(finalEntry.id);
    assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
    assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
    assert.equal(maxBoundsDiff(baseEntry.colliders[0].bounds, row.metrics.bounds), 0);
    assert.equal(baseEntry.bounds, baseEntry.colliders[0].bounds);
    assert.equal(Object.is(baseEntry.bounds.min.y, 0), true);
    assert.equal(Object.isFrozen(baseEntry.bounds), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.min), true);
    assert.equal(Object.isFrozen(baseEntry.bounds.max), true);
    assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
    assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
    assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
    assert.equal(baseEntry.budget.voxelSizeMeters, row.metrics.voxelSizeMeters);
    assert.ok(Array.isArray(finalEntry.storyResolutionBranches) && finalEntry.storyResolutionBranches.length >= 3);
    assert.equal(finalEntry.storyClueMeta.resolutionBranches, finalEntry.storyResolutionBranches);

    const inst = finalEntry.createInstance();
    const baseInst = baseEntry.createInstance();
    snapshotEntries.push({
      id: finalEntry.id,
      sameAsMod: finalEntry === modEntry,
      fChainLen: fChain.length,
      mChainLen: mChain.length,
      mChainEndEqualsFChainEnd: mChain[mChain.length - 1] === baseEntry,
      final: finalEntry,
      modEntry,
      base: baseEntry,
      instKeys: Object.keys(inst).sort(),
      instClass: inst.constructor.name,
      baseInstClass: baseInst.constructor.name,
      instJson: cloneJson(inst),
      baseInstJson: cloneJson(baseInst),
    });
  }

  assert.equal(sha256Json(snapshotEntries), PACK_REGRESSION_CONFIG.pinnedBaseline.fullSnapshotSha256);

  const measured = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
    requireMetrics: true,
    measure: true,
    timeoutMs: 60000,
  });
  assert.equal(measured.ok, true, JSON.stringify(measured.violations));
  assert.deepEqual(measured.counts, { import: 0, register: 0, load: 0, total: 0 });
  assert.deepEqual(measured.measureSummary, {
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
  assert.deepEqual(doc, measured.suggestedDescriptorMetrics);

  const metricsOnly = doc.rows.map(({ id, metrics }) => ({ id, metrics }));
  assert.equal(sha256Json(metricsOnly), PACK_REGRESSION_CONFIG.pinnedBaseline.metricsOnlySha256);

  const finalHashes = measured.entries.map((entry) => ({
    id: entry.id,
    lod0: entry.measurement.final.lods['0'].buildHash,
    lod1: entry.measurement.final.lods['1'].buildHash,
  }));
  assert.equal(sha256Json(finalHashes), PACK_REGRESSION_CONFIG.pinnedBaseline.finalBuildHashesSha256);
});

test('WP-22AA single-entry lazy build isolation, dual-LOD parity, factory rejections, and failure recovery', async () => {
  const doc = readDiskMetrics();
  const rowById = new Map(doc.rows.map((r) => [r.id, r]));
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);
  const { createLivingStoryClueDescriptor } = await import(pathToFileURL(ENGINE_PATH).href);
  const entryById = new Map(pack.entries.map((e) => [e.id, e]));

  for (const id of PACK_REGRESSION_CONFIG.sampleIds) {
    const finalEntry = entryById.get(id);
    assert.ok(finalEntry, `Missing entry ${id}`);
    const baseEntry = finalEntry.budgetVariant;
    const row = rowById.get(id);

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_base_${id}_${lodLevel}`);
      const { value: handle, meshCalls } = withVoxelCounters(() =>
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
      assert.equal(handle.stats.solidVoxels, expectedLod.solidVoxels);
      assert.equal(handle.stats.distinctColors, expectedLod.distinctColors);
      assert.equal(handle.stats.prunedFloatingVoxels, 0);
      assert.equal(handle.stats.floatingVoxelsAfterPrune, 0);
      assert.ok(Math.abs(handle.stats.voxelSizeMeters - expectedLod.voxelSizeMeters) <= 1e-6);
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      assert.equal(handle.disposed, true);
      assert.equal(handle.object3D.buffers.length, 0);
      assert.equal(handle.object3D.children.length, 0);
    }

    for (const lodLevel of [0, 1]) {
      const scope = new ResourceScope(`lazy_final_${id}_${lodLevel}`);
      const { value: handle, meshCalls } = withVoxelCounters(() =>
        finalEntry.buildVisual({ lodLevel, scope })
      );
      assert.equal(meshCalls, 1, `Final build for ${id} LOD${lodLevel} must build exactly 1 mesh`);
      assert.ok(handle && handle.object3D, `Final build for ${id} LOD${lodLevel} must return object3D`);
      assert.notEqual(handle.craftTier, 'v2_sculpted');
      const report = scope.dispose();
      assert.equal(report.errors.length, 0);
      if (typeof handle.dispose === 'function' && !handle.disposed) {
        handle.dispose();
      }
      assert.equal(handle.disposed, true);
    }

    const budgetScope = new ResourceScope(`lazy_cb_${id}`);
    const { value: cbHandle, meshCalls: cbCalls } = withVoxelCounters(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0, scope: budgetScope })
    );
    assert.equal(cbCalls, 1, `contractBudget build for ${id} must delegate to base factory (1 mesh call)`);
    assert.equal(cbHandle.craftTier, 'v2_sculpted');
    assert.equal(maxBoundsDiff(cbHandle.bounds, row.metrics.bounds), 0);
    budgetScope.dispose();
    assert.equal(cbHandle.disposed, true);
  }

  // Direct createLivingStoryClueDescriptor rejections must perform 0 voxel writes or mesh calls.
  const rejectCheck = withVoxelCounters(() => {
    assert.throws(() => createLivingStoryClueDescriptor(null), TypeError);
    assert.throws(() => createLivingStoryClueDescriptor({}), TypeError);
    assert.throws(
      () => createLivingStoryClueDescriptor({ id: 'c11_sty_unbroken_wax_home_letter', category: 'bogus' }),
      /Unknown asset budget category/
    );
    assert.throws(
      () => createLivingStoryClueDescriptor({ id: 'c11_sty_unbroken_wax_home_letter', category: 'prop', voxelSize: -1 }),
      RangeError
    );
    assert.throws(
      () => createLivingStoryClueDescriptor({ id: 'c11_sty_unknown_id', category: 'prop', voxelSize: 0.011 }),
      /Missing descriptorMetrics\.json row/
    );
    assert.throws(
      () => createLivingStoryClueDescriptor({ id: 'c11_sty_unbroken_wax_home_letter', category: 'prop', voxelSize: 0.025 }),
      /voxelSizeMeters mismatch/
    );
    assert.throws(
      () =>
        createLivingStoryClueDescriptor({
          id: 'c11_sty_unbroken_wax_home_letter',
          category: 'prop',
          voxelSize: 0.011,
          declaredPrimitives: 60,
        }),
      /declaredPrimitives mismatch/
    );
    assert.throws(
      () =>
        createLivingStoryClueDescriptor({
          id: 'c11_sty_unbroken_wax_home_letter',
          category: 'prop',
          voxelSize: 0.011,
          declaredVertices: 2800,
        }),
      /declaredVertices mismatch/
    );
  });
  assert.equal(rejectCheck.meshCalls, 0);
  assert.equal(rejectCheck.setCalls, 0);

  // Failure during meshWithBakedAO leaves no half-cache; subsequent build succeeds with exact parity.
  const targetBase = entryById.get('c11_sty_unbroken_wax_home_letter').budgetVariant;
  const targetRow = rowById.get('c11_sty_unbroken_wax_home_letter');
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
    const failScope = new ResourceScope('wp22aa_fail_once');
    assert.throws(() => targetBase.buildVisual({ lodLevel: 0, scope: failScope }), /simulated_mesh_failure/);
    assert.equal(failScope._entries.size, 0);
    failScope.dispose();

    const okScope = new ResourceScope('wp22aa_recover');
    const recovered = targetBase.buildVisual({ lodLevel: 0, scope: okScope });
    assert.equal(maxBoundsDiff(recovered.bounds, targetRow.metrics.bounds), 0);
    assert.equal(recovered.stats.vertexCount, targetRow.metrics.lod0.vertexCount);
    okScope.dispose();
    assert.equal(recovered.disposed, true);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
});

test('WP-22AA offline check-pack-imports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files', () => {
  const baseDoc = readDiskMetrics();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22aa-metrics-'));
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
      id: 'c11_sty_zzz_nonexistent',
      inputDigest: '0'.repeat(64),
      metrics: cloneJson(removed.metrics),
    });
    const extraRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('extra_row', extraDoc),
    });
    assert.equal(extraRes.ok, false);
    assert.equal(extraRes.descriptorMetrics.extraIds.includes('c11_sty_zzz_nonexistent'), true);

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
    const targetRow = lodDriftDoc.rows.find((r) => r.id === 'c11_sty_unbroken_wax_home_letter');
    targetRow.metrics.lod0.vertexCount += 4;
    const lodDriftRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: writeCase('lod_drift', lodDriftDoc),
      measure: true,
      ids: ['c11_sty_unbroken_wax_home_letter'],
    });
    assert.equal(lodDriftRes.ok, false);
    assert.equal(lodDriftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

    const absentRes = inspectPackImports(PACK_REGRESSION_CONFIG.packId, {
      metricsFile: path.join(tmpDir, 'does_not_exist.json'),
      requireMetrics: true,
    });
    assert.equal(absentRes.ok, false);
    assert.equal(absentRes.descriptorMetrics.status, 'missing');

    const unknownPackRes = inspectPackImports('pack_c11_nonexistent_story_pack');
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

test('WP-22AA runtime import fails closed with 0 mesh and 0 set calls on corrupt, missing, or tampered descriptorMetrics.json', () => {
  const baseDoc = readDiskMetrics();
  const cases = {};

  const missing = cloneJson(baseDoc);
  missing.rows.pop();
  cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

  const extra = cloneJson(baseDoc);
  extra.rows.push({
    id: 'c11_sty_zzz_extra',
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

  const missingLod0 = cloneJson(baseDoc);
  delete missingLod0.rows[0].metrics.lod0;
  cases.missing_lod0 = { source: JSON.stringify(missingLod0), expect: /Missing required property/ };

  const badVertCount = cloneJson(baseDoc);
  badVertCount.rows[0].metrics.lod0.vertexCount = -4;
  cases.bad_vertex_count = { source: JSON.stringify(badVertCount), expect: /Expected non-negative integer/ };

  const badVs = cloneJson(baseDoc);
  badVs.rows[0].metrics.voxelSizeMeters += 0.01;
  cases.mismatched_voxel_size = { source: JSON.stringify(badVs), expect: /voxelSizeMeters mismatch/ };

  const badDeclVerts = cloneJson(baseDoc);
  badDeclVerts.rows[0].metrics.declaredVertices += 4;
  cases.mismatched_declared_vertices = { source: JSON.stringify(badDeclVerts), expect: /declaredVertices mismatch/ };

  const badDeclPrims = cloneJson(baseDoc);
  badDeclPrims.rows[0].metrics.declaredPrimitives += 2;
  cases.mismatched_declared_primitives = { source: JSON.stringify(badDeclPrims), expect: /declaredPrimitives mismatch/ };

  const badDeclDc = cloneJson(baseDoc);
  badDeclDc.rows[0].metrics.declaredDrawCalls = 1;
  cases.mismatched_declared_draw_calls = { source: JSON.stringify(badDeclDc), expect: /declaredDrawCalls mismatch/ };

  cases.proto_key = {
    source: `{"__proto__":{},"version":1,"packId":"${PACK_REGRESSION_CONFIG.packId}","rows":[]}`,
    expect: /Forbidden key/,
  };

  cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp22aa-runtime-'));
  const casesPath = path.join(tmpDir, 'cases.json');
  const hookPath = path.join(tmpDir, 'hook.mjs');
  const registerPath = path.join(tmpDir, 'register.mjs');
  const packDirUrl = `${pathToFileURL(PACK_DIR).href}/`;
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
      const PACK_DIR_URL = ${JSON.stringify(packDirUrl)};
      export async function resolve(specifier, context, nextResolve) {
        if (context.parentURL && context.parentURL.includes('?wp22aa_case=')) {
          const tag = new URL(context.parentURL).searchParams.get('wp22aa_case');
          const resolved = await nextResolve(specifier, context);
          if (resolved.url.startsWith(PACK_DIR_URL) && !resolved.url.includes('?wp22aa_case=')) {
            return { ...resolved, url: resolved.url + '?wp22aa_case=' + encodeURIComponent(tag) };
          }
          return resolved;
        }
        return nextResolve(specifier, context);
      }
      export async function load(url, context, nextLoad) {
        if (url.includes('descriptorMetrics.json?wp22aa_case=')) {
          const tag = new URL(url).searchParams.get('wp22aa_case');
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
          await import(baseUrl + '?wp22aa_case=' + encodeURIComponent(name));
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

test('WP-22AA ResourceScope ownership, duplicate-entry isolation, manual release, error cleanup, and registerInto rejection', async () => {
  const { pack } = await import(pathToFileURL(INDEX_PATH).href);

  // registerInto fails closed on invalid or incomplete registries with 0 voxel calls.
  const regReject = withVoxelCounters(() => {
    assert.throws(() => pack.registerInto(null), TypeError);
    assert.throws(() => pack.registerInto({}), TypeError);
  });
  assert.equal(regReject.meshCalls, 0);
  assert.equal(regReject.setCalls, 0);

  // pack.load manual dispose unregisters callbacks from long-lived scope.
  const loadScope = new ResourceScope('wp22aa_load_manual');
  const loaded = await pack.load(loadScope);
  assert.equal(loaded.disposed, false);
  assert.ok(loadScope._disposeCallbacks.size >= 1);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
  assert.equal(loadScope._disposeCallbacks.size, 0);
  loaded.dispose();
  const loadReport = loadScope.dispose();
  assert.equal(loadReport.errors.length, 0);

  // Two base visuals for the same entry in one scope must not collide on handleId.
  const clueFinal = pack.entries.find((e) => e.id === 'c11_sty_unbroken_wax_home_letter');
  assert.ok(clueFinal);
  const clueBase = clueFinal.budgetVariant;
  const dupScope = new ResourceScope('wp22aa_dup_base');
  const h1 = clueBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h1Buffers = h1.object3D.buffers;
  const h1Children = h1.object3D.children;
  const countAfterOne = dupScope._entries.size;
  assert.ok(countAfterOne >= 2, 'Base visual must track geometry and disposable handles');
  const h2 = clueBase.buildVisual({ lodLevel: 0, scope: dupScope });
  const h2Buffers = h2.object3D.buffers;
  assert.notEqual(h1, h2);
  assert.equal(dupScope._entries.size, countAfterOne * 2, 'Duplicate visuals must not collide on ResourceScope id');
  h1.dispose();
  assert.equal(h1.disposed, true);
  assert.equal(h1Buffers.length, 0);
  assert.equal(h1Children.length, 0);
  assert.equal(h2.disposed, false);
  assert.equal(dupScope._entries.size, countAfterOne, 'Disposing h1 must unregister only h1');
  h1.dispose();
  const dupReport = dupScope.dispose();
  assert.equal(dupReport.errors.length, 0);
  assert.equal(h2.disposed, true);
  assert.equal(h2Buffers.length, 0);
  assert.equal(dupScope._entries.size, 0);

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
  const hMini = clueBase.buildVisual({ lodLevel: 0, scope: miniScope });
  assert.equal(callbacks.size, 1);
  hMini.dispose();
  assert.equal(hMini.disposed, true);
  assert.equal(cancels, 1);
  assert.equal(callbacks.size, 0);

  // Already-disposed scope skips tracking without throwing; caller can dispose handle.
  const deadScope = new ResourceScope('wp22aa_dead');
  deadScope.dispose();
  const hDead = clueBase.buildVisual({ lodLevel: 0, scope: deadScope });
  assert.equal(hDead.disposed, false);
  hDead.dispose();
  assert.equal(hDead.disposed, true);

  // Throwing trackGeometry on second child rolls back first handle and empties buffers/children.
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let capturedBuffers = null;
  let capturedChildren = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh(...args) {
    const meshed = meshDesc.value.apply(this, args);
    capturedBuffers = meshed.buffers;
    capturedChildren = meshed.children;
    assert.ok(capturedBuffers.length > 0 && capturedChildren.length >= 2);
    return meshed;
  };
  let trackedCount = 0;
  let releasedFirst = 0;
  const throwingGeomScope = {
    disposed: false,
    trackGeometry(geo) {
      trackedCount += 1;
      if (trackedCount === 1) {
        return {
          disposed: false,
          release() {
            releasedFirst += 1;
            this.disposed = true;
            geo.dispose();
          },
        };
      }
      throw new Error('simulated_track_geometry_error');
    },
  };
  try {
    assert.throws(
      () => clueBase.buildVisual({ lodLevel: 0, scope: throwingGeomScope }),
      /simulated_track_geometry_error/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.equal(releasedFirst, 1);
  assert.equal(capturedBuffers.length, 0);
  assert.equal(capturedChildren.length, 0);

  // Throwing trackDisposable disposes newly built handle and empties buffers/children.
  capturedBuffers = null;
  capturedChildren = null;
  VoxelCraftGrid.prototype.meshWithBakedAO = function captureMesh2(...args) {
    const meshed = meshDesc.value.apply(this, args);
    capturedBuffers = meshed.buffers;
    capturedChildren = meshed.children;
    assert.ok(capturedBuffers.length > 0 && capturedChildren.length > 0);
    return meshed;
  };
  const throwingDispScope = {
    disposed: false,
    trackDisposable() {
      throw new Error('simulated_scope_track_error');
    },
  };
  try {
    assert.throws(
      () => clueBase.buildVisual({ lodLevel: 0, scope: throwingDispScope }),
      /simulated_scope_track_error/
    );
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  assert.equal(capturedBuffers.length, 0);
  assert.equal(capturedChildren.length, 0);
});
