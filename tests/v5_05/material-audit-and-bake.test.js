import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  FAILURE_KINDS,
  OWNERSHIP_LANES,
  auditCatalogMaterials,
  classifyGridMaterialFailures,
  extractCallerSourceFromStack,
} from '../../scripts/engineering/v5-material-audit/audit-catalog-materials.mjs';
import { auditSemanticCoverage } from '../../scripts/engineering/lib/semantic-coverage.mjs';
import {
  DEFAULT_FAILED_MANIFEST_FILENAME,
  bakeCatalogBundle,
} from '../../scripts/export/bake-catalog.mjs';
import { bakeWorldCatalog } from '../../scripts/export/bake-world-catalog.mjs';
import {
  exportSingleAsset,
  mergeCapturedGrids,
} from '../../scripts/export/export-assets.mjs';
import { captureParts } from '../../scripts/export/lib/part-capture.mjs';
import {
  resolveDeclaredMaterial,
  resolveSemanticMaterial,
} from '../../scripts/export/lib/semantic-materials.mjs';
import {
  classifyBakeError,
  loadFailedManifest,
  reconcileFailedManifest,
} from '../../scripts/export/world-bake/failed-manifest.mjs';
import {
  buildWorldCoverageReport,
  formatHumanCoverageSummary,
} from '../../scripts/engineering/check-world-coverage.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const REGISTRY_PATH = path.join(REPO_ROOT, 'godot', 'data', 'full_catalog_registry.json');
const WORLD_BAKER_CLI = path.join(REPO_ROOT, 'scripts', 'export', 'bake-world-catalog.mjs');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const registry = readJson(REGISTRY_PATH);

function makeTempDir(t, prefix = 'v5-05-test-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function packCell(matId, rgb = 0x778899) {
  return (((matId & 0xff) << 24) | (rgb & 0x00ffffff)) >>> 0;
}

test('V5-05 classifier distinguishes asset_declared_matte, missing_material_keys, and merge_stage_fallback with exact ownership lanes', () => {
  // 1a. asset_declared_matte: explicit "matte" on local flora
  const matteFloraGrid = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
    materialKeys: ['foliage', 'matte'],
    cells: new Uint32Array([packCell(1), packCell(2), packCell(2), 0, 0, 0, 0, 0]),
  };
  const resMatte = classifyGridMaterialFailures({
    entryId: 'test_flora_matte',
    packId: 'pack_test_flora',
    category: 'flora',
    modulePath: 'src/content/packs/flora/test_flora.js',
    sourceText: `g.set(1, 0, 0, 0x557733, 'matte');`,
    capturedGrids: [{ partName: 'root', grid: matteFloraGrid }],
  });
  assert.equal(resMatte.failures.length, 1);
  assert.equal(resMatte.failures[0].failureKind, FAILURE_KINDS.ASSET_DECLARED_MATTE);
  assert.equal(resMatte.failures[0].rawKey, 'matte');
  assert.equal(resMatte.failures[0].voxelCount, 2);
  assert.equal(resMatte.failures[0].ownershipLane, OWNERSHIP_LANES.LOCAL_ASSET_FIX);

  // 1b. asset_declared_matte: explicit "matte_voxel" on cloud-owned creature
  const matteCreatureGrid = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.04,
    materialKeys: ['matte_voxel', 'fur'],
    cells: new Uint32Array([packCell(1), packCell(1), packCell(2), 0, 0, 0, 0, 0]),
  };
  const resCreatureMatte = classifyGridMaterialFailures({
    entryId: 'test_creature_matte_voxel',
    packId: 'pack_test_fauna',
    category: 'creature',
    modulePath: 'src/content/packs/fauna/test_creature.js',
    sourceText: `g.set(0, 0, 0, 0x886644, 'matte_voxel');`,
    capturedGrids: [{ partName: 'torso', grid: matteCreatureGrid }],
  });
  assert.equal(resCreatureMatte.failures.length, 1);
  assert.equal(resCreatureMatte.failures[0].failureKind, FAILURE_KINDS.ASSET_DECLARED_MATTE);
  assert.equal(resCreatureMatte.failures[0].rawKey, 'matte_voxel');
  assert.equal(resCreatureMatte.failures[0].ownershipLane, OWNERSHIP_LANES.CLOUD_CREATURE_GARMENT);

  // 2a. missing_material_keys: grid omitted materialKeys array entirely
  const noKeysGrid = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
    cells: new Uint32Array([packCell(1), packCell(1), packCell(1), 0, 0, 0, 0, 0]),
  };
  const resMissingArray = classifyGridMaterialFailures({
    entryId: 'test_missing_keys_prop',
    packId: 'pack_test_props',
    category: 'prop',
    modulePath: 'src/content/packs/props/test_prop.js',
    sourceText: `const g = makeCustomGrid();`,
    capturedGrids: [{ partName: 'root', grid: noKeysGrid }],
  });
  assert.equal(resMissingArray.failures.length, 1);
  assert.equal(resMissingArray.failures[0].failureKind, FAILURE_KINDS.MISSING_MATERIAL_KEYS);
  assert.equal(resMissingArray.failures[0].rawKey, null);
  assert.equal(resMissingArray.failures[0].voxelCount, 3);
  assert.equal(resMissingArray.failures[0].reason, 'grid_omitted_materialKeys');
  assert.equal(resMissingArray.failures[0].ownershipLane, OWNERSHIP_LANES.LOCAL_ASSET_FIX);

  // 2b. missing_material_keys: VoxelCraftGrid default slot-1 matte_voxel with no matte in source
  const defaultSlotGrid = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.024,
    materialKeys: ['matte_voxel'],
    cells: new Uint32Array([packCell(1), packCell(1), 0, 0, 0, 0, 0, 0]),
  };
  const resDefaultSlot = classifyGridMaterialFailures({
    entryId: 'test_default_slot_flora',
    packId: 'pack_test_flora',
    category: 'flora',
    modulePath: 'src/content/packs/flora/test_default_slot.js',
    sourceText: `const g = grid(84, 62, 76, vs); g.set(1, 1, 1, 0x336622, 2);`,
    capturedGrids: [{ partName: 'root', grid: defaultSlotGrid }],
  });
  assert.equal(resDefaultSlot.failures.length, 1);
  assert.equal(resDefaultSlot.failures[0].failureKind, FAILURE_KINDS.MISSING_MATERIAL_KEYS);
  assert.equal(resDefaultSlot.failures[0].rawKey, 'matte_voxel');
  assert.equal(resDefaultSlot.failures[0].reason, 'default_slot1_matte_voxel_omitted_material_key');

  // 2c. missing_material_keys: out-of-range matId (e.g. mc12 downsample bug)
  const outOfRangeGrid = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.0625,
    materialKeys: ['stone'],
    cells: new Uint32Array([packCell(1), packCell(4), packCell(4), 0, 0, 0, 0, 0]),
  };
  const resOutOfRange = classifyGridMaterialFailures({
    entryId: 'test_out_of_range_building',
    packId: 'pack_test_buildings',
    category: 'building',
    modulePath: 'src/content/packs/buildings/test_building.js',
    sourceText: ``,
    capturedGrids: [{ partName: 'root', grid: outOfRangeGrid }],
  });
  assert.equal(resOutOfRange.failures.length, 1);
  assert.equal(resOutOfRange.failures[0].failureKind, FAILURE_KINDS.MISSING_MATERIAL_KEYS);
  assert.equal(resOutOfRange.failures[0].rawKey, null);
  assert.equal(resOutOfRange.failures[0].reason, 'matId_4_missing_from_materialKeys');

  // 3. merge_stage_fallback: valid raw grids, but merged stage introduced matte_voxel
  const cleanRawA = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
    materialKeys: ['stone'],
    cells: new Uint32Array([packCell(1), 0, 0, 0, 0, 0, 0, 0]),
  };
  const cleanRawB = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
    materialKeys: ['timber'],
    cells: new Uint32Array([0, packCell(1), 0, 0, 0, 0, 0, 0]),
  };
  const corruptedMerged = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
    materialKeys: ['stone', 'matte_voxel'],
    packedCells: new Uint32Array([packCell(1), packCell(2), 0, 0, 0, 0, 0, 0]),
  };
  const resMerge = classifyGridMaterialFailures({
    entryId: 'test_merge_fallback',
    packId: 'pack_test_props',
    category: 'garment',
    modulePath: 'src/content/packs/garments/test_garment.js',
    sourceText: ``,
    capturedGrids: [
      { partName: 'part_a', grid: cleanRawA },
      { partName: 'part_b', grid: cleanRawB },
    ],
    mergedGrid: corruptedMerged,
  });
  assert.equal(resMerge.rawFailureCount, 0);
  assert.equal(resMerge.mergeStageFailureCount, 1);
  assert.equal(resMerge.failures.length, 1);
  assert.equal(resMerge.failures[0].failureKind, FAILURE_KINDS.MERGE_STAGE_FALLBACK);
  assert.equal(resMerge.failures[0].rawKey, 'matte_voxel');
  assert.equal(resMerge.failures[0].ownershipLane, OWNERSHIP_LANES.PIPELINE_FIX);
});

test('V5-05 pipeline fixes: part-capture and mergeCapturedGrids never fabricate matte_voxel', () => {
  // captureParts must preserve materialKeys: null instead of injecting ['matte_voxel']
  const gridWithoutKeys = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
    cells: new Uint32Array([packCell(1), 0, 0, 0, 0, 0, 0, 0]),
  };
  const pg = captureParts(
    { parts: [{ id: 'missing_part', parent: null }] },
    [{ partName: 'missing_part', grid: gridWithoutKeys }],
  );
  assert.equal(pg.grids['missing_part.cvox'].materialKeys, null);
  assert.equal(pg.diagnostics.hasMissingMaterialKeys, true);
  assert.deepEqual(pg.diagnostics.missingMaterialKeyParts, ['missing_part']);

  // mergeCapturedGrids with multi-part grids preserves missing key as null (never matte_voxel)
  const partA = {
    partName: 'a',
    offset: [0, 0, 0],
    grid: {
      dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
      materialKeys: ['stone'],
      cells: new Uint32Array([packCell(1), 0, 0, 0, 0, 0, 0, 0]),
    },
  };
  const partB = {
    partName: 'b',
    offset: [2, 0, 0],
    grid: {
      dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
      materialKeys: ['timber'],
      // matId 3 is out of range for ['timber']
      cells: new Uint32Array([packCell(1), packCell(3, 0x000000), 0, 0, 0, 0, 0, 0]),
    },
  };
  const merged = mergeCapturedGrids([partA, partB]);
  assert.equal(merged.materialKeys.includes('matte_voxel'), false);
  assert.deepEqual(merged.materialKeys, ['stone', 'timber', null]);

  // Empty multi-part merge returns materialKeys: [] (never ['matte_voxel'])
  const emptyA = {
    partName: 'ea',
    offset: [0, 0, 0],
    grid: { dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05, materialKeys: ['stone'], cells: new Uint32Array(8) },
  };
  const emptyB = {
    partName: 'eb',
    offset: [0, 0, 0],
    grid: { dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05, materialKeys: ['timber'], cells: new Uint32Array(8) },
  };
  const mergedEmpty = mergeCapturedGrids([emptyA, emptyB]);
  assert.deepEqual(mergedEmpty.materialKeys, []);
});

test('V5-05 negative gate: matte is NEVER mapped to stone and strictMaterials rejects matte & matte_voxel ID 29', async (t) => {
  // Semantic table & resolver invariants
  assert.equal(resolveDeclaredMaterial('matte'), null);
  const resolvedMatte = resolveSemanticMaterial('matte');
  assert.equal(resolvedMatte.unknown, true);
  assert.equal(resolvedMatte.key, 'unknown_solid');
  assert.notEqual(resolvedMatte.key, 'stone');

  const resolvedMatteVoxel = resolveDeclaredMaterial('matte_voxel');
  assert.equal(resolvedMatteVoxel.id, 29);

  // Previously failing flora/outcrop now pass strict semantic materials
  const tmpDir = makeTempDir(t);
  const fixedScan = await auditCatalogMaterials({
    ids: ['c10_alp_crevice_snow_lotus', 'c10_alp_coldwind_tussock_grass', 'c10_alp_wind_eroded_shale_outcrop'],
    inProcess: true,
  });
  assert.equal(fixedScan.summary.failedEntries, 0, 'Fixed alpine flora and shale outcrop must pass strict semantic audit');

  // Live strict export rejects explicit "matte" prop (c10_alp_dwarven_boundary_cairn)
  await assert.rejects(
    () => exportSingleAsset(
      { entryId: 'c10_alp_dwarven_boundary_cairn', packId: 'pack_c10_alpine_snow_and_highland_flora' },
      { outDir: tmpDir, strictMaterials: true, quiet: true },
    ),
    /\[semantic-materials\].*missing or undeclared key "matte"/,
  );

  // Strict semantic coverage rejects forbidden matte_voxel ID 29 on an injected grid
  const injectedMatteVoxelGrid = {
    dimX: 2, dimY: 2, dimZ: 2, voxelSizeMeters: 0.05,
    materialKeys: ['matte_voxel'],
    cells: new Uint32Array([packCell(1), packCell(1), 0, 0, 0, 0, 0, 0]),
  };
  const matteVoxelAudit = auditSemanticCoverage(
    [{ partName: 'root', grid: injectedMatteVoxelGrid }],
    { entryId: 'synthetic_matte_voxel_prop' },
  );
  assert.equal(matteVoxelAudit.ok, false);
  assert.equal(matteVoxelAudit.unknownVoxelCount, 2);
  assert.match(matteVoxelAudit.errors[0], /\[semantic-materials\].*forbidden fallback "matte_voxel"/);
  assert.equal(classifyBakeError(matteVoxelAudit.errors[0], 'prop').failureKind, 'forbidden_matte_voxel');

  // Live pre-scanner classifies c10_alp_dwarven_boundary_cairn as asset_declared_matte
  // and confirms fixed c10_alp_wind_eroded_shale_outcrop + pi_item_lantern_small pass
  const scan = await auditCatalogMaterials({
    ids: ['c10_alp_dwarven_boundary_cairn', 'c10_alp_wind_eroded_shale_outcrop', 'pi_item_lantern_small'],
    inProcess: true,
  });
  assert.equal(scan.summary.auditedEntries, 3);
  assert.equal(scan.summary.passedEntries, 2);
  assert.equal(scan.summary.failedEntries, 1);

  const cairnFail = scan.failures.find((f) => f.entryId === 'c10_alp_dwarven_boundary_cairn');
  assert.ok(cairnFail);
  assert.equal(cairnFail.failureKind, FAILURE_KINDS.ASSET_DECLARED_MATTE);
  assert.equal(cairnFail.rawKey, 'matte');
  assert.equal(cairnFail.ownershipLane, OWNERSHIP_LANES.LOCAL_ASSET_FIX);

  // Verify stack parser helper directly
  const parsed = extractCallerSourceFromStack(
    `Error\n    at inspectGrid (x.mjs:1:1)\n    at build (file://${REPO_ROOT}/src/content/packs/flora/foo/bar.js:42:10)`,
    REPO_ROOT,
  );
  assert.equal(parsed.modulePath, 'src/content/packs/flora/foo/bar.js');
  assert.equal(parsed.lineNo, 42);
});

test('V5-05 failure-isolated bake + resume + failed_manifest.json + 5-stage coverage accounting', async (t) => {
  const outDir = makeTempDir(t);
  const mixedIds = ['pi_item_lantern_small', 'c10_alp_dwarven_boundary_cairn', 'pi_item_wooden_bucket'];

  // 1. Cold bake with --continue-on-error isolates failing prop without blocking clean props
  const firstRun = await bakeWorldCatalog({
    registry,
    outDir,
    ids: mixedIds,
    continueOnError: true,
    strictMaterials: true,
    quiet: true,
  });
  assert.equal(firstRun.ok, false);
  assert.equal(firstRun.exportedCount, 2);
  assert.equal(firstRun.failedCount, 1);
  assert.equal(firstRun.failed[0].id, 'c10_alp_dwarven_boundary_cairn');
  assert.equal(firstRun.failed[0].failureKind, 'asset_declared_matte');
  assert.equal(firstRun.failed[0].rawKey, 'matte');
  assert.equal(firstRun.failed[0].ownershipLane, 'local_asset_fix');

  const failedManifestPath = path.join(outDir, DEFAULT_FAILED_MANIFEST_FILENAME);
  assert.equal(fs.existsSync(failedManifestPath), true);
  const failedDoc = loadFailedManifest(outDir);
  assert.equal(failedDoc.exists, true);
  assert.equal(Object.keys(failedDoc.entries).length, 1);
  assert.equal(failedDoc.entries.c10_alp_dwarven_boundary_cairn.rawKey, 'matte');

  // 2. Resume run via bake-world-catalog.mjs CLI skips the 2 cached clean assets and keeps failure isolated
  let resumeStdout = '';
  let resumeExitCode = 0;
  try {
    resumeStdout = execFileSync(
      process.execPath,
      [
        WORLD_BAKER_CLI,
        '--all',
        '--resume',
        '--continue-on-error',
        '--strict-materials',
        '--ids', mixedIds.join(','),
        '--out', outDir,
        '--quiet',
      ],
      { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
  } catch (err) {
    resumeExitCode = err.status;
    resumeStdout = String(err.stdout || '');
  }
  assert.equal(resumeExitCode, 1);
  const resumed = JSON.parse(resumeStdout);
  assert.equal(resumed.ok, false);
  assert.equal(resumed.skippedCount, 2, '--all --resume must reuse content-hash cache for clean assets');
  assert.equal(resumed.exportedCount, 0);
  assert.equal(resumed.failedCount, 1);

  // 3. 5-stage coverage accounts for all 3,575 routes, surfaces failed_manifest.json, and enforces strictMaterials
  const cov = buildWorldCoverageReport({ registry, catalogDir: outDir, strictMaterials: true });
  assert.equal(cov.ok, true);
  assert.equal(cov.routeAccounting.totalEntries, 3575);
  assert.equal(cov.routeAccounting.accountedEntries, 3575);
  assert.equal(cov.routeAccounting.worldGlbEntries, 3350);
  assert.equal(cov.routeAccounting.nonMeshRouteEntries, 225);
  assert.equal(cov.routeAccounting.unaccountedEntries, 0);
  assert.equal(cov.bakeFailures.failedManifestPresent, true);
  assert.equal(cov.bakeFailures.totalFailed, 1);
  assert.equal(cov.bakeFailures.byFailureKind.asset_declared_matte, 1);
  assert.equal(cov.productionForbiddenMaterialCount, 0);

  const cairnRow = cov.entries.find((e) => e.assetId === 'c10_alp_dwarven_boundary_cairn');
  assert.equal(cairnRow.status, 'missing');
  assert.equal(cairnRow.bakeFailed, true);
  assert.equal(cairnRow.bakeFailure.rawKey, 'matte');
  const human = formatHumanCoverageSummary(cov);
  assert.ok(human.includes('Bake Failures (1 recorded in failed_manifest.json)'));
  assert.equal(human.includes(' \u00b7 '), false);

  // 4. Negative check: a non-strict baked asset containing forbidden "matte" / unknown_solid ID 1 is flagged by strictMaterials coverage
  const nonStrictDir = makeTempDir(t, 'v5-05-nonstrict-');
  const nonStrictBake = await bakeCatalogBundle({
    registry,
    outDir: nonStrictDir,
    ids: ['c10_alp_dwarven_boundary_cairn'],
    strictMaterials: false,
    quiet: true,
  });
  assert.equal(nonStrictBake.ok, true);
  const badCov = buildWorldCoverageReport({ registry, catalogDir: nonStrictDir, strictMaterials: true });
  assert.equal(badCov.ok, false);
  assert.equal(badCov.productionForbiddenMaterialCount, 1);
  assert.ok(badCov.errors.some((e) => e.includes('forbidden production material')));

  // 5. Reconciling resolved failure clears it from failed_manifest.json
  const reconciled = reconcileFailedManifest({
    priorEntries: failedDoc.entries,
    succeededIds: ['c10_alp_dwarven_boundary_cairn'],
    failedItems: [],
  });
  assert.equal(reconciled.totalFailed, 0);
  assert.deepEqual(reconciled.entries, {});

  // 6. classifyBakeError unit checks
  assert.equal(
    classifyBakeError('[semantic-materials] x: root cell 0 matId=1: forbidden fallback "matte_voxel" (10 voxels)', 'flora').failureKind,
    'forbidden_matte_voxel',
  );
  assert.equal(
    classifyBakeError('[semantic-materials] x: root cell 0 matId=1: missing or undeclared key "matte" (10 voxels)', 'creature').ownershipLane,
    'cloud_creature_garment',
  );
});

test('V5-05 deliverables contain zero spaced middots and zero Unicode emoji', () => {
  const emojiRe = /\p{Extended_Pictographic}/u;
  const files = [
    'scripts/engineering/v5-material-audit/audit-catalog-materials.mjs',
    'scripts/export/world-bake/failed-manifest.mjs',
    'scripts/export/bake-catalog.mjs',
    'scripts/export/bake-world-catalog.mjs',
    'scripts/export/export-assets.mjs',
    'scripts/export/lib/part-capture.mjs',
    'scripts/engineering/check-world-coverage.mjs',
    'tests/v5_05/material-audit-and-bake.test.js',
  ];
  for (const rel of files) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `${rel} contains spaced middot`);
    assert.equal(emojiRe.test(content), false, `${rel} contains Unicode emoji`);
  }
});
