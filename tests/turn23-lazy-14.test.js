/**
 * @file tests/turn23-lazy-14.test.js
 * Turn 23 A9 regression suite covering the final four lightweight packs
 * (15 eager cold-import mesh builds -> 0 total):
 *   1. `pack_c2_quests_factions_contracts` (6 -> 0, 25 entries)
 *   2. `pack_c9_rare_encounter_clue_sites` (4 -> 0, 36 entries)
 *   3. `pack_c11_artisan_workshops_and_machines` (4 -> 0, 32 entries)
 *   4. `pack_c7_deepwell_biomes_and_living_npcs` (1 -> 0, 48 entries)
 *
 * Verifies cold-import 0 meshWithBakedAO / 0 VoxelCraftGrid.set isolation,
 * offline descriptorMetrics.json schema and source-digest binding, pinned
 * pre-migration (`e88e5f57`) dual-LOD parity, premeasured mastercraft parity
 * against live builds, export preservation, offline and runtime fail-closed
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

const PACK_CONFIGS = Object.freeze([
  Object.freeze({
    packId: 'pack_c2_quests_factions_contracts',
    domain: 'quests_factions',
    relFromPacks: 'quests_factions',
    expectedEntryCount: 25,
    expectedOverrideCount: 25,
    expectedNonPhase2Count: 24,
    omitTopBounds: true,
    allowZeroVoxelSizeForNarrative: false,
    entriesExportName: 'QUESTS_FACTIONS_ENTRIES',
    sampleId: 'c2_qf_quest_golden_belfry_unmailed_letter',
    sampleMeasureId: 'c5_qf_staff_town_lantern_night_watchman',
    expectedIndexExports: Object.freeze([
      'PACK_ID',
      'QUESTS_FACTIONS_ENTRIES',
      'SAGA_ARC_ID_CINDER_GOLDEN_ECHOES',
      'SAGA_ARC_ID_POST_ROAD_WARDENS_COMPACT',
      'default',
      'pack',
    ]),
    editedJsFiles: Object.freeze([
      'voxelPropSculptors.js',
      'questsAndSagaData.js',
      'index.js',
    ]),
    expectedModuleExports: Object.freeze({
      'voxelPropSculptors.js': Object.freeze([
        'PROP_SCULPT_BLUEPRINTS',
        'PROP_SHARED_MATERIAL_KEYS',
        'PROP_VOXEL_SIZE_METERS',
        'buildGreedyPropLayerGeometry',
        'buildPropDescriptorMetricsIndex',
        'buildPropVisual',
        'getBlueprintDeclaredBudget',
        'getMeasuredPropMetrics',
        'verifyPropZeroFloatingVoxels6N',
      ]),
      'questsAndSagaData.js': Object.freeze([
        'QUEST_CHAIN_ENTRIES',
        'SAGA_ARC_ID_CINDER_GOLDEN_ECHOES',
        'SAGA_ARC_ID_POST_ROAD_WARDENS_COMPACT',
        'SAGA_NODE_ENTRIES',
        'createGroundedPropDescriptor',
      ]),
      'factionsAndStaffData.js': Object.freeze([
        'FACTION_TERRITORY_ENTRIES',
        'HIRED_STAFF_CONTRACT_ENTRIES',
        'NINE_CANONICAL_POLITY_IDS',
      ]),
    }),
    // Pinned pre-migration baseline (`e88e5f57`, import=6).
    baseline: Object.freeze({
      entryIdsSha: 'ed63913bc5eb474ba63e6419d9894fc5481c94eb88ac1b7a382cbf7eb9502a2d',
      descriptorDigestsSha: 'ef7f4398ac68d5eec09a9717f9529c728d6b42dde54585bdd4257c45a7159d00',
      baseLod0Sha: 'f344f09bf30ec1f66198a395d0a1fef8bc429a4759003fc55228daf4a17a86e8',
      baseLod1Sha: '5eb6f204c53df7a0e30d9b20794f4d2ff1943bfd65975216b88a8a2775d21d48',
      finalLod0Sha: 'cfc2b606b4bc193d154a82cde931a135c6d6146a7ee61722486bb7a6a97f219d',
      finalLod1Sha: '67474531baa17b4f0a9888e9dfa4421166eeac0cfe45cf8563620d7c6dd108ed',
    }),
  }),
  Object.freeze({
    packId: 'pack_c9_rare_encounter_clue_sites',
    domain: 'biomes',
    relFromPacks: 'biomes/rare_encounter_clue_sites',
    expectedEntryCount: 36,
    expectedOverrideCount: 36,
    expectedNonPhase2Count: 32,
    omitTopBounds: false,
    allowZeroVoxelSizeForNarrative: false,
    entriesExportName: 'C9_RARE_CLUE_ENTRIES',
    sampleId: 'c9_clu_triple_locked_iron_chest',
    sampleMeasureId: 'c9_clu_claw_charred_great_trunk',
    expectedIndexExports: Object.freeze([
      'C9_CLUE_POLITY_IDS',
      'C9_RARE_CLUE_ENTRIES',
      'default',
      'pack',
    ]),
    editedJsFiles: Object.freeze([
      'mastercraftPart1.js',
      'mastercraftPart2.js',
      'clueVoxelMesher.js',
      'index.js',
    ]),
    expectedModuleExports: Object.freeze({
      'clueVoxelMesher.js': Object.freeze([
        'CLUE_PALETTE',
        'CLUE_PROP_VOXEL_M',
        'CLUE_SHARED_MATERIAL_KEYS',
        'CLUE_WONDER_VOXEL_M',
        'SHARED_CLUE_MATERIAL_KEY',
        'buildClueCraftGrid',
        'buildClueVisualHandle',
        'buildSingleBatchGreedyClueGeometry',
        'createClueVoxelCollector',
        'modulateClueHex',
        'sampleClueElevationDelta',
        'stampClueSiteOntoPainter',
      ]),
      'mastercraftPart1.js': Object.freeze([
        'MASTER',
        'PART1_CLUE_SCULPT_SPECS',
        'TRIPLE_LOCKED_CHEST_ARTICULATIONS',
        'TRIPLE_LOCKED_CHEST_FURNISHING_META',
        'TRIPLE_LOCKED_CHEST_SOCKETS',
        'upgradeCluePart1Entry',
      ]),
      'mastercraftPart2.js': Object.freeze([
        'PART2_CLUE_SCULPT_SPECS',
        'upgradeCluePart2Entry',
      ]),
    }),
    // Pinned pre-migration baseline (`e88e5f57`, import=4).
    baseline: Object.freeze({
      entryIdsSha: 'f3c5af1255d1082d023e09c5bc1ad698302b9c5c581edfa887ae9643146f51fc',
      descriptorDigestsSha: '0ed88b5fcb383f6cc48961172bd4c66722cb517c3c7833d064be71e8f716beb0',
      baseLod0Sha: '7e7b23b0875e5cc06efc5ec4bae9286eb862401c58fa5ea8e776c778b4bcc0d5',
      baseLod1Sha: '21bb73342b0ffa870d0f70fdb187f0d0b2915460ba10a652d1e472e06b7ac1bf',
      finalLod0Sha: '3aff4e8dd737e2ad3ef63debb704e086075cf31f719fb991ba90d446d9e58adb',
      finalLod1Sha: 'eabe65a535a2271d6dadd9d5bfe181ab86600f6f2482b105f2bf59cfa5dc4400',
    }),
  }),
  Object.freeze({
    packId: 'pack_c11_artisan_workshops_and_machines',
    domain: 'premises',
    relFromPacks: 'premises/artisan_workshops_and_machines',
    expectedEntryCount: 32,
    expectedOverrideCount: 32,
    expectedNonPhase2Count: 8,
    omitTopBounds: false,
    allowZeroVoxelSizeForNarrative: false,
    entriesExportName: 'ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES',
    sampleId: 'c11_mch_mint_screw_coining_press',
    sampleMeasureId: 'c11_mch_tailor_steam_press_board',
    expectedIndexExports: Object.freeze([
      'ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES',
      'NINE_CANONICAL_POLITY_IDS',
      'SHARED_WORKSHOP_MATERIAL_KEY',
      'WORKSHOP_BUILDING_MATERIAL_KEYS',
      'WORKSHOP_CATALOG_SPECS',
      'WORKSHOP_SHARED_MATERIAL_KEYS',
      'default',
      'inspectWorkshopFacadeRelief',
      'pack',
    ]),
    editedJsFiles: Object.freeze([
      'mastercraftPart1.js',
      'mastercraftPart2.js',
      'workshopVoxelMesher.js',
      'index.js',
    ]),
    expectedModuleExports: Object.freeze({
      'workshopVoxelMesher.js': Object.freeze([
        'MCH_BLD_SKIRT_MIN_Y',
        'MCH_BLD_VOXEL_M',
        'MCH_FURN_VOXEL_M',
        'MCH_PROP_VOXEL_M',
        'SHARED_WORKSHOP_EMISSIVE_KEY',
        'SHARED_WORKSHOP_MATERIAL_KEY',
        'SHARED_WORKSHOP_ROOF_KEY',
        'WORKSHOP_BUILDING_MATERIAL_KEYS',
        'WORKSHOP_PALETTE',
        'WORKSHOP_SHARED_MATERIAL_KEYS',
        'buildSingleBatchGreedyWorkshopGeometry',
        'buildWorkshopVisualHandle',
        'createWorkshopVoxelCollector',
        'inspectWorkshopFacadeRelief',
        'pruneFloatingWorkshopGrid',
      ]),
      'mastercraftPart1.js': Object.freeze([
        'ARTISAN_WORKSHOP_PART1_IDS',
        'upgradeArtisanWorkshopPart1Entry',
      ]),
      'mastercraftPart2.js': Object.freeze([
        'ARTISAN_WORKSHOP_PART2_IDS',
        'PART2_OBJECT_SPECS',
        'buildBambooScreenPaperVat',
        'buildCaneIronRollerCrusher',
        'buildClockworkChimeCalibrator',
        'buildFourVatSteppedDyeworks',
        'buildHandCrankButterChurn',
        'buildLeatherTanningTumbler',
        'buildLuthierSteamRibBender',
        'buildMaltRoastStirKiln',
        'buildMovableLeadTypePress',
        'buildOakScrewWinePress',
        'buildOliveStoneEdgePress',
        'buildPotteryKickThrowWheel',
        'buildSpiceWindWinnowSifter',
        'buildTailorSteamPressBoard',
        'buildTreadleShuttleLoom',
        'buildWaterDrivenRipSawmill',
        'upgradeArtisanWorkshopPart2Entry',
      ]),
    }),
    // Pinned pre-migration baseline (`e88e5f57`, import=4).
    baseline: Object.freeze({
      entryIdsSha: 'bd4e4dec30083ff22f61ade6e15d451d1308176ae360c9d68964a09bd2173baa',
      descriptorDigestsSha: 'e395152a5dc7d2bf47557c1ecee3db6e26de041781e30cdc8987bc53191a40d7',
      baseLod0Sha: '390377385af329627a0ef013c62f48ea96365844c859839c53d31f780e9a5b3a',
      baseLod1Sha: 'd68dfaa25de1a5c20f47b155c2a31f7c733e4c35390ca7172d59117a07a938fd',
      finalLod0Sha: '9011ead449573e2c6f30957fee9d228b55056ee332f7aeb920d8a4d4a7622e91',
      finalLod1Sha: 'c98ac2ae3f98c502171359aee2c923472ade8c24cd5e15f11509755f00c68b1d',
    }),
  }),
  Object.freeze({
    packId: 'pack_c7_deepwell_biomes_and_living_npcs',
    domain: 'labyrinth_structures',
    relFromPacks: 'labyrinth_structures/deepwell_biomes_and_living_npcs',
    expectedEntryCount: 48,
    expectedOverrideCount: 48,
    expectedNonPhase2Count: 41,
    omitTopBounds: false,
    allowZeroVoxelSizeForNarrative: true,
    entriesExportName: 'DEEPWELL_AND_LIVING_NPC_ENTRIES',
    sampleId: 'c7_dw_maglev_shattered_crag_vale',
    sampleMeasureId: 'c7_dw_amber_resin_petrified_grove',
    expectedIndexExports: Object.freeze([
      'DEEPWELL_AND_LIVING_NPC_ENTRIES',
      'DEEPWELL_BIOME_WONDER_ENTRIES',
      'DEEPWELL_SAFE_CAMP_ENTRIES',
      'LIVING_NPC_ENCOUNTER_ENTRIES',
      'NINE_CANONICAL_POLITY_IDS',
      'PACK_ID',
      'default',
      'pack',
      'resolveDeepwellStrataForFloor',
    ]),
    editedJsFiles: Object.freeze([
      'mastercraftPart2.js',
      'deepwellVoxelBuilder.js',
      'index.js',
    ]),
    expectedModuleExports: Object.freeze({
      'deepwellVoxelBuilder.js': Object.freeze([
        'DEEPWELL_CAMP_VOXEL_M',
        'DEEPWELL_SHARED_MATERIAL_KEYS',
        'DEEPWELL_WONDER_VOXEL_M',
        'buildBiomeWonderLayers',
        'buildDeepwellVisual',
        'buildNarrativeZeroVisual',
        'buildSafeCampBuildingLayers',
        'buildSafeCampSpatialMeta',
        'computeDeclaredLayerBudget',
        'computeLayersBoundsAndAudit',
      ]),
      'mastercraftPart1.js': Object.freeze([
        'PART1_MASTERCRAFT_SPECS',
        'upgradeDeepwellPart1Entry',
      ]),
      'mastercraftPart2.js': Object.freeze([
        'PART2_MASTERCRAFT_SPECS',
        'upgradeDeepwellPart2Entry',
      ]),
    }),
    // Pinned pre-migration baseline (`e88e5f57`, import=1).
    baseline: Object.freeze({
      entryIdsSha: '2bf557d5d5e445237b4c0ad2c915068a36c3d5952919e7ed93d00298fe1ba337',
      descriptorDigestsSha: '333c350b8682b79c4efdbd83f263474041fb206e45f0b8866f2552bf64b16faf',
      baseLod0Sha: '947b14266d3ba1f2158adbbdfed7929215d370b0c31015be3fb3bf20deac1db4',
      baseLod1Sha: '482a67c1ab9665a754ea416043d3c58d5ff854841257fb05f800c5539f316a60',
      finalLod0Sha: 'ea605281acdaafe488bb124df3cc77b0d4a65c8d0428a6878ec28fdaa00dcb58',
      finalLod1Sha: 'e9d7c2027cae25d94538c0959d5e3ea0a41d8e8c67dc68d70e61b177cd6bd606',
    }),
  }),
]);

const CONFIG_BY_ID = new Map(PACK_CONFIGS.map((cfg) => [cfg.packId, cfg]));

function packDirOf(cfg) {
  return path.join(REPO_ROOT, 'src/content/packs', cfg.relFromPacks);
}

function indexPathOf(cfg) {
  return path.join(packDirOf(cfg), 'index.js');
}

function metricsPathOf(cfg) {
  return path.join(packDirOf(cfg), 'descriptorMetrics.json');
}

function readDiskMetrics(cfg) {
  return JSON.parse(fs.readFileSync(metricsPathOf(cfg), 'utf8'));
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

function unwrapBudgetVariant(entry) {
  let cur = entry;
  const seen = new Set();
  while (
    cur &&
    typeof cur === 'object' &&
    cur.budgetVariant &&
    typeof cur.budgetVariant === 'object' &&
    cur.budgetVariant !== cur &&
    !seen.has(cur.budgetVariant)
  ) {
    seen.add(cur);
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
      maxBuffer: 32 * 1024 * 1024,
    }
  );
  return stdout.trim();
}

function measureOccupiedGridSpan(grid) {
  let ax = grid.dimX;
  let bx = -1;
  let az = grid.dimZ;
  let bz = -1;
  let ay = grid.dimY;
  let by = -1;
  const strideY = grid.dimX * grid.dimZ;
  for (let i = 0; i < grid.cells.length; i += 1) {
    if (!grid.cells[i]) continue;
    const x = i % grid.dimX;
    const z = Math.floor(i / grid.dimX) % grid.dimZ;
    const y = Math.floor(i / strideY);
    if (x < ax) ax = x;
    if (x > bx) bx = x;
    if (z < az) az = z;
    if (z > bz) bz = z;
    if (y < ay) ay = y;
    if (y > by) by = y;
  }
  return {
    ax,
    bx,
    ay,
    by,
    az,
    bz,
    span: [bx - ax + 1, by - ay + 1, bz - az + 1],
  };
}

for (const cfg of PACK_CONFIGS) {
  test(`Turn23 A9 [${cfg.packId}] cold-import probe reports 0 mesh calls, valid descriptorMetrics.json, and exact dual-LOD baseline parity`, () => {
    const report = inspectPackImports(cfg.packId, {
      requireMetrics: true,
      measure: true,
      timeoutMs: 120000,
    });

    assert.equal(
      report.ok,
      true,
      `Expected clean report for ${cfg.packId}, violations=${JSON.stringify(report.violations)}, errors=${JSON.stringify(report.descriptorMetrics?.errors)}`
    );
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
    assert.equal(selfExcluded, true, 'descriptorMetrics.json must be excluded as self_reference');
    assert.equal(report.sourceSummary.unresolvedImports.length, 0);

    const diskMetrics = readDiskMetrics(cfg);
    const expectedSuggested = cloneJson(report.suggestedDescriptorMetrics);
    if (cfg.omitTopBounds) {
      for (const row of expectedSuggested.rows) {
        delete row.metrics.bounds;
      }
    }
    assert.deepEqual(diskMetrics, expectedSuggested);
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

  test(`Turn23 A9 [${cfg.packId}] fresh cold process runs 0 meshWithBakedAO and 0 VoxelCraftGrid.set on import, scan, register, load, and unload`, () => {
    const pDir = packDirOf(cfg);
    const subModules = Object.keys(cfg.expectedModuleExports).map((fileName) => [
      fileName,
      pathToFileURL(path.join(pDir, fileName)).href,
    ]);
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

      const mod = await import(${JSON.stringify(pathToFileURL(indexPathOf(cfg)).href)});
      const subExports = {};
      for (const [name, url] of ${JSON.stringify(subModules)}) {
        const sub = await import(url);
        subExports[name] = Object.keys(sub).sort();
      }
      const afterImport = { meshCalls, setCalls };

      scanObj(mod.pack, 'pack');
      for (const e of mod[${JSON.stringify(cfg.entriesExportName)}]) {
        scanObj(e, 'entries[' + e.id + ']');
      }
      const afterScan = { meshCalls, setCalls };

      const reg = registerIntoWorldContentRegistry(mod.pack, new WorldContentRegistry());
      const afterRegister = { meshCalls, setCalls, registeredCount: reg.registeredCount };

      const scope = new ResourceScope('cold_load');
      const loaded = await mod.pack.load(scope);
      const afterLoad = { meshCalls, setCalls, instanceCount: loaded.instances.length };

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
              modulePath: ${JSON.stringify(`./${cfg.relFromPacks}/index.js`)},
              enabled: true,
              loader: async () => mod,
            },
          ],
        },
      });
      const loader = new PackLoader({ registry: packReg, resourceScope: rootScope });
      const rec = await loader.loadPack(${JSON.stringify(cfg.packId)});
      const unloaded = loader.unloadPack(${JSON.stringify(cfg.packId)});
      const rootDisposedBefore = rootScope.disposed;
      rootScope.dispose();
      const afterPackLoader = {
        meshCalls,
        setCalls,
        loadedEntries: rec.entries.length,
        unloaded,
        isLoaded: loader.isLoaded(${JSON.stringify(cfg.packId)}),
        rootDisposedBefore,
      };

      const modEntries = mod[${JSON.stringify(cfg.entriesExportName)}];
      const nonPhase2Count = mod.pack.entries.filter((e, i) => e === modEntries[i]).length;

      console.log(JSON.stringify({
        indexExports: Object.keys(mod).sort(),
        subExports,
        defaultEqualsPack: mod.default === mod.pack,
        nonPhase2Count,
        proxyPaths,
        getterPaths,
        afterImport,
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
    for (const [fileName, expected] of Object.entries(cfg.expectedModuleExports)) {
      assert.deepEqual(out.subExports[fileName], [...expected], `${cfg.packId}/${fileName} exports`);
    }
    assert.equal(out.defaultEqualsPack, true);
    assert.equal(out.nonPhase2Count, cfg.expectedNonPhase2Count);
    assert.deepEqual(out.proxyPaths, []);
    assert.deepEqual(out.getterPaths, []);
    assert.deepEqual(out.afterImport, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(out.afterScan, { meshCalls: 0, setCalls: 0 });
    assert.deepEqual(out.afterRegister, {
      meshCalls: 0,
      setCalls: 0,
      registeredCount: cfg.expectedEntryCount,
    });
    assert.deepEqual(out.afterLoad, {
      meshCalls: 0,
      setCalls: 0,
      instanceCount: cfg.expectedEntryCount,
    });
    assert.deepEqual(out.afterCreateInstance, {
      meshCalls: 0,
      setCalls: 0,
      distinctInstances: cfg.expectedEntryCount,
    });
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
      loadedEntries: cfg.expectedEntryCount,
      unloaded: true,
      isLoaded: false,
      rootDisposedBefore: false,
    });
  });

  test(`Turn23 A9 [${cfg.packId}] descriptorMetrics.json schema, source hygiene, and budgetVariant parity`, async () => {
    const rawText = fs.readFileSync(metricsPathOf(cfg), 'utf8');
    assert.equal(rawText.includes(' \u00b7 '), false);
    assert.equal(rawText.includes('\u00b7'), false);
    assert.equal(validateTextHygiene(rawText, `${cfg.relFromPacks}/descriptorMetrics.json`).ok, true);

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
      if (prevId !== null) {
        assert.ok(prevId < row.id, `Expected sorted rows, got ${row.id} after ${prevId}`);
      }
      prevId = row.id;
      rowById.set(row.id, row);
    }

    for (const fileName of cfg.editedJsFiles) {
      const relFromPacks = `${cfg.relFromPacks}/${fileName}`;
      const repoRelPath = `src/content/packs/${relFromPacks}`;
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

    const mod = await import(pathToFileURL(indexPathOf(cfg)).href);
    assert.equal(mod.pack.entries.length, cfg.expectedEntryCount);
    const { calls } = withMeshCounter(() => {
      for (const finalEntry of mod.pack.entries) {
        const baseEntry = unwrapBudgetVariant(finalEntry);
        assert.notEqual(baseEntry, finalEntry, `${finalEntry.id} must retain distinct budgetVariant`);
        const row = rowById.get(finalEntry.id);
        assert.ok(row, `Missing metrics row for ${finalEntry.id}`);
        if (!cfg.omitTopBounds) {
          assert.equal(maxBoundsDiff(baseEntry.bounds, row.metrics.bounds), 0);
        } else {
          assert.equal('bounds' in row.metrics, false);
          assert.ok(row.metrics.lod0 && row.metrics.lod0.bounds);
        }
        assert.equal(baseEntry.budget.declaredVertices, row.metrics.declaredVertices);
        assert.equal(baseEntry.budget.declaredPrimitives, row.metrics.declaredPrimitives);
        assert.equal(baseEntry.budget.declaredDrawCalls, row.metrics.declaredDrawCalls);
        assert.ok(Math.abs(baseEntry.budget.voxelSizeMeters - row.metrics.voxelSizeMeters) <= 1e-6);
      }
    });
    assert.equal(calls, 0);
  });

  test(`Turn23 A9 [${cfg.packId}] offline inspectPackImports rejects missing, extra, duplicate, unsorted, stale, drifted, and bad metrics files`, () => {
    const baseDoc = readDiskMetrics(cfg);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `t23-lazy-off-${cfg.packId.slice(-8)}-`));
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
        id: 'zzz_nonexistent_entry_id',
        inputDigest: '0'.repeat(64),
        metrics: cloneJson(removed.metrics),
      });
      const extraRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('extra', extraDoc) });
      assert.equal(extraRes.ok, false);
      assert.equal(extraRes.descriptorMetrics.extraIds.includes('zzz_nonexistent_entry_id'), true);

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
      if (cfg.omitTopBounds) {
        driftDoc.rows[0].metrics.declaredVertices += 4;
      } else {
        driftDoc.rows[0].metrics.bounds.max.y += 0.05;
      }
      const driftRes = inspectPackImports(cfg.packId, { metricsFile: writeCase('drift', driftDoc) });
      assert.equal(driftRes.ok, false);
      assert.equal(driftRes.descriptorMetrics.errors.some((e) => e.code === 'metrics_drift'), true);

      const lodDriftDoc = cloneJson(baseDoc);
      const targetRow = lodDriftDoc.rows.find((r) => r.id === cfg.sampleMeasureId);
      assert.ok(targetRow);
      targetRow.metrics.lod0.vertexCount += 4;
      const lodDriftRes = inspectPackImports(cfg.packId, {
        metricsFile: writeCase('lod_drift', lodDriftDoc),
        measure: true,
        ids: [cfg.sampleMeasureId],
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

  test(`Turn23 A9 [${cfg.packId}] runtime index.js fails closed with 0 mesh calls on corrupt, missing, or tampered descriptorMetrics.json`, () => {
    const baseDoc = readDiskMetrics(cfg);
    const cases = {};
    const nonZeroRowIdx = baseDoc.rows.findIndex((r) => r.metrics.voxelSizeMeters > 0);
    assert.ok(nonZeroRowIdx >= 0);

    const missing = cloneJson(baseDoc);
    missing.rows.pop();
    cases.missing_row = { source: JSON.stringify(missing), expect: /Missing descriptorMetrics\.json row/ };

    const extra = cloneJson(baseDoc);
    extra.rows.push({
      id: 'zzz_extra_runtime_row',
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
    const invBounds = cfg.omitTopBounds
      ? inverted.rows[nonZeroRowIdx].metrics.lod0.bounds
      : inverted.rows[nonZeroRowIdx].metrics.bounds;
    invBounds.min.y = invBounds.max.y + 1;
    cases.inverted_bounds = { source: JSON.stringify(inverted), expect: /Inverted bounds/ };

    const missingCoord = cloneJson(baseDoc);
    const mcBounds = cfg.omitTopBounds
      ? missingCoord.rows[nonZeroRowIdx].metrics.lod0.bounds
      : missingCoord.rows[nonZeroRowIdx].metrics.bounds;
    delete mcBounds.max.z;
    cases.missing_coord = { source: JSON.stringify(missingCoord), expect: /Missing required property/ };

    const vsMismatch = cloneJson(baseDoc);
    vsMismatch.rows[nonZeroRowIdx].metrics.voxelSizeMeters += 0.01;
    cases.voxel_size_mismatch = { source: JSON.stringify(vsMismatch), expect: /voxelSizeMeters mismatch/ };

    const dvMismatch = cloneJson(baseDoc);
    dvMismatch.rows[nonZeroRowIdx].metrics.declaredVertices += 8;
    cases.declared_vertices_mismatch = {
      source: JSON.stringify(dvMismatch),
      expect: /declaredVertices mismatch/,
    };

    const dpMismatch = cloneJson(baseDoc);
    dpMismatch.rows[nonZeroRowIdx].metrics.declaredPrimitives += 1;
    cases.declared_primitives_mismatch = {
      source: JSON.stringify(dpMismatch),
      expect: /declaredPrimitives mismatch/,
    };

    const ddMismatch = cloneJson(baseDoc);
    ddMismatch.rows[nonZeroRowIdx].metrics.declaredDrawCalls += 1;
    cases.declared_draw_calls_mismatch = {
      source: JSON.stringify(ddMismatch),
      expect: /declaredDrawCalls mismatch/,
    };

    if (!cfg.omitTopBounds) {
      const boundsMismatch = cloneJson(baseDoc);
      boundsMismatch.rows[nonZeroRowIdx].metrics.bounds.max.x += 0.25;
      cases.bounds_mismatch = {
        source: JSON.stringify(boundsMismatch),
        expect: /bounds mismatch/,
      };
    }

    cases.proto_key = {
      source: `{"__proto__":{},"version":1,"packId":${JSON.stringify(cfg.packId)},"rows":[]}`,
      expect: /Forbidden key/,
    };

    cases.missing_file = { missing: true, expect: /ENOENT|missing_metrics_fixture/ };

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `t23-lazy-rt-${cfg.packId.slice(-8)}-`));
    const casesPath = path.join(tmpDir, 'cases.json');
    const hookPath = path.join(tmpDir, 'hook.mjs');
    const registerPath = path.join(tmpDir, 'register.mjs');
    const packDirUrl = pathToFileURL(packDirOf(cfg)).href;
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
        export async function resolve(specifier, context, nextResolve) {
          if (context.parentURL && context.parentURL.includes('?t23_case=')) {
            const tag = new URL(context.parentURL).searchParams.get('t23_case');
            const propagate = new URL(context.parentURL).searchParams.get('t23_prop') === '1';
            if (specifier === './descriptorMetrics.json') {
              const resolved = await nextResolve(specifier, context);
              return { ...resolved, url: resolved.url + '?t23_case=' + encodeURIComponent(tag) };
            }
            if (propagate && specifier.startsWith('./') && specifier.endsWith('.js')) {
              const resolved = await nextResolve(specifier, context);
              if (resolved.url.startsWith(PACK_DIR_URL + '/')) {
                return {
                  ...resolved,
                  url: resolved.url + '?t23_case=' + encodeURIComponent(tag) + '&t23_prop=1',
                };
              }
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
      const modes = cfg.packId === 'pack_c2_quests_factions_contracts' ? ['0', '1'] : ['0'];
      for (const propMode of modes) {
        const runner = `
          import { VoxelCraftGrid } from ${JSON.stringify(pathToFileURL(KERNEL_PATH).href)};
          const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
          const setDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'set');
          let meshCalls = 0;
          let setCalls = 0;
          VoxelCraftGrid.prototype.meshWithBakedAO = function (...args) { meshCalls += 1; return meshDesc.value.apply(this, args); };
          VoxelCraftGrid.prototype.set = function (...args) { setCalls += 1; return setDesc.value.apply(this, args); };
          const names = ${JSON.stringify(Object.keys(cases))};
          const baseUrl = ${JSON.stringify(pathToFileURL(indexPathOf(cfg)).href)};
          const results = {};
          for (const name of names) {
            const m0 = meshCalls;
            const s0 = setCalls;
            try {
              await import(baseUrl + '?t23_case=' + encodeURIComponent(name) + '&t23_prop=${propMode}');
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
          assert.equal(res.threw, true, `[${cfg.packId} prop=${propMode}] "${name}" must reject`);
          assert.match(res.message, spec.expect, `[${cfg.packId} prop=${propMode}] "${name}": ${res.message}`);
          assert.equal(res.meshCalls, 0, `[${cfg.packId} prop=${propMode}] "${name}" meshCalls must be 0`);
          assert.equal(res.setCalls, 0, `[${cfg.packId} prop=${propMode}] "${name}" setCalls must be 0`);
        }
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
}

test('Turn23 A9 sourceDigest ignores descriptorMetrics.json edits and changes on source edits', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 't23-lazy-digest-'));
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

test('Turn23 A9 premeasured mastercraft spans, worktops, bounds, and blueprint budgets match live builds', async () => {
  // 1. pack_c2_quests_factions_contracts: 6 blueprint declared budgets + failure recovery without half-cache.
  const c2Cfg = CONFIG_BY_ID.get('pack_c2_quests_factions_contracts');
  const c2Metrics = new Map(readDiskMetrics(c2Cfg).rows.map((r) => [r.id, r]));
  const c2Mod = await import(pathToFileURL(indexPathOf(c2Cfg)).href);
  const c2Sculpt = await import(
    pathToFileURL(path.join(packDirOf(c2Cfg), 'voxelPropSculptors.js')).href
  );
  const meshDesc = Object.getOwnPropertyDescriptor(VoxelCraftGrid.prototype, 'meshWithBakedAO');
  let failOnce = true;
  VoxelCraftGrid.prototype.meshWithBakedAO = function failingOnce(...args) {
    if (failOnce) {
      failOnce = false;
      throw new Error('simulated_c2_mesh_failure');
    }
    return meshDesc.value.apply(this, args);
  };
  try {
    assert.throws(
      () => c2Sculpt.getBlueprintDeclaredBudget('quest_bounty_board'),
      /simulated_c2_mesh_failure/
    );
    const recovered = c2Sculpt.getBlueprintDeclaredBudget('quest_bounty_board');
    assert.equal(recovered.declaredVertices, 2568);
    assert.equal(recovered.declaredPrimitives, 38);
    assert.equal(recovered.declaredDrawCalls, 2);
  } finally {
    Object.defineProperty(VoxelCraftGrid.prototype, 'meshWithBakedAO', meshDesc);
  }
  const expectedBpBudgets = {
    faction_banner_stand: { declaredPrimitives: 42, declaredVertices: 2044, declaredDrawCalls: 2 },
    overturned_convoy_crate: { declaredPrimitives: 34, declaredVertices: 2360, declaredDrawCalls: 2 },
    quest_bounty_board: { declaredPrimitives: 38, declaredVertices: 2568, declaredDrawCalls: 2 },
    saga_echo_stele: { declaredPrimitives: 36, declaredVertices: 2400, declaredDrawCalls: 2 },
    staff_contract_ledger: { declaredPrimitives: 36, declaredVertices: 2352, declaredDrawCalls: 2 },
    watchman_gong_contract_desk: { declaredPrimitives: 40, declaredVertices: 2560, declaredDrawCalls: 2 },
  };
  for (const [bpKey, exp] of Object.entries(expectedBpBudgets)) {
    assert.deepEqual(c2Sculpt.getBlueprintDeclaredBudget(bpKey), exp, `Blueprint ${bpKey}`);
  }
  for (const id of ['c2_qf_quest_golden_belfry_unmailed_letter', 'c5_qf_staff_town_lantern_night_watchman']) {
    const finalEntry = c2Mod.pack.entries.find((e) => e.id === id);
    const baseEntry = unwrapBudgetVariant(finalEntry);
    const row = c2Metrics.get(id);
    const { value: h, calls } = withMeshCounter(() => baseEntry.buildVisual({ lodLevel: 0 }));
    assert.equal(calls, 1);
    assert.equal(h.stats.vertexCount, row.metrics.declaredVertices);
    assert.equal(h.stats.primitiveCount, row.metrics.declaredPrimitives);
    assert.equal(maxBoundsDiff(h.bounds, row.metrics.lod0.bounds), 0);
    h.dispose();
    const { value: cb, calls: cbCalls } = withMeshCounter(() =>
      finalEntry.buildVisual({ contractBudget: true, lodLevel: 0 })
    );
    assert.equal(cbCalls, 1);
    cb.dispose();
  }

  // 2. pack_c9_rare_encounter_clue_sites: 4 premeasured mastercraft spans + passthrough.
  const c9Cfg = CONFIG_BY_ID.get('pack_c9_rare_encounter_clue_sites');
  const c9P1 = await import(pathToFileURL(path.join(packDirOf(c9Cfg), 'mastercraftPart1.js')).href);
  const c9P2 = await import(pathToFileURL(path.join(packDirOf(c9Cfg), 'mastercraftPart2.js')).href);
  const c9Expected = [
    ['c9_clu_triple_locked_iron_chest', c9P1.PART1_CLUE_SCULPT_SPECS.c9_clu_triple_locked_iron_chest, [100, 56, 81]],
    ['c9_clu_claw_charred_great_trunk', c9P2.PART2_CLUE_SCULPT_SPECS.c9_clu_claw_charred_great_trunk, [74, 97, 76]],
    ['c9_clu_cliff_recessed_lift_cage', c9P2.PART2_CLUE_SCULPT_SPECS.c9_clu_cliff_recessed_lift_cage, [80, 118, 56]],
    ['c9_clu_century_fragrant_orchard', c9P2.PART2_CLUE_SCULPT_SPECS.c9_clu_century_fragrant_orchard, [87, 105, 85]],
  ];
  for (const [id, sculpt, expectedSpan] of c9Expected) {
    const sample = sculpt.build(id, { lodLevel: 0 });
    const liveSpan = [
      Math.round((sample.bounds.max.x - sample.bounds.min.x) / sculpt.vs),
      Math.round((sample.bounds.max.y - sample.bounds.min.y) / sculpt.vs),
      Math.round((sample.bounds.max.z - sample.bounds.min.z) / sculpt.vs),
    ];
    sample.dispose();
    assert.deepEqual(liveSpan, expectedSpan, `c9 premeasured span mismatch for ${id}`);
  }
  const c9Pass = Object.freeze({ id: 'c9_clu_unknown_passthrough' });
  assert.equal(withMeshCounter(() => assert.equal(c9P1.upgradeCluePart1Entry(c9Pass), c9Pass)).calls, 0);
  assert.equal(withMeshCounter(() => assert.equal(c9P2.upgradeCluePart2Entry(c9Pass), c9Pass)).calls, 0);

  // 3. pack_c11_artisan_workshops_and_machines: 4 premeasured mastercraft metas + passthrough.
  const c11Cfg = CONFIG_BY_ID.get('pack_c11_artisan_workshops_and_machines');
  const c11Mod = await import(pathToFileURL(indexPathOf(c11Cfg)).href);
  const c11P1 = await import(pathToFileURL(path.join(packDirOf(c11Cfg), 'mastercraftPart1.js')).href);
  const c11P2 = await import(pathToFileURL(path.join(packDirOf(c11Cfg), 'mastercraftPart2.js')).href);
  const c11Expected = [
    {
      id: 'c11_mch_alchemy_copper_still_tower',
      vs: 0.008,
      span: [50, 66, 26],
      worktop: null,
    },
    {
      id: 'c11_mch_mint_screw_coining_press',
      vs: 0.008,
      span: [67, 66, 31],
      worktop: null,
    },
    {
      id: 'c11_mch_tailor_steam_press_board',
      vs: 0.0165,
      span: [113, 93, 58],
      worktop: {
        ySolid: 47,
        rectsGrid: [[40, 72, 51, 60]],
        expectedTopY: 0.792,
        expectedRects: [{ x: -0.099, z: 0.3465, hx: 0.27225, hz: 0.0825 }],
      },
    },
    {
      id: 'c11_mch_hand_crank_butter_churn',
      vs: 0.014,
      span: [94, 104, 63],
      worktop: {
        expectedTopY: 0.728,
        expectedRects: [{ x: 0.399, z: 0.315, hx: 0.203, hz: 0.084 }],
      },
    },
  ];
  for (const item of c11Expected) {
    const modEntry = c11Mod.ARTISAN_WORKSHOPS_AND_MACHINES_ENTRIES.find((e) => e.id === item.id);
    assert.ok(modEntry, `Missing c11 mod entry ${item.id}`);
    let captured = null;
    const h = modEntry.buildVisual({
      lodLevel: 0,
      inspectGrid(g, name = 'root') {
        if (name === 'root') captured = g;
      },
    });
    h.dispose();
    assert.ok(captured, `Expected inspectGrid capture for ${item.id}`);
    assert.equal(captured.voxelSizeMeters, item.vs);
    const measured = measureOccupiedGridSpan(captured);
    assert.deepEqual(measured.span, item.span, `c11 span mismatch for ${item.id}`);
    if (item.worktop) {
      assert.equal(modEntry.furnishingMeta.surfaceTopY, item.worktop.expectedTopY);
      assert.deepEqual(modEntry.furnishingMeta.supportRects, item.worktop.expectedRects);
      if (item.worktop.rectsGrid) {
        const cx = (measured.ax + measured.bx + 1) * 0.5;
        const cz = (measured.az + measured.bz + 1) * 0.5;
        const topY = +((item.worktop.ySolid + 1 - measured.ay) * item.vs).toFixed(5);
        assert.equal(topY, item.worktop.expectedTopY);
        const rects = item.worktop.rectsGrid.map(([rx0, rx1, rz0, rz1]) => ({
          x: +(((rx0 + rx1 + 1) * 0.5 - cx) * item.vs).toFixed(6),
          z: +(((rz0 + rz1 + 1) * 0.5 - cz) * item.vs).toFixed(6),
          hx: +(((rx1 - rx0 + 1) * 0.5) * item.vs).toFixed(6),
          hz: +(((rz1 - rz0 + 1) * 0.5) * item.vs).toFixed(6),
        }));
        assert.deepEqual(rects, item.worktop.expectedRects);
      }
    }
  }
  const c11Pass = Object.freeze({ id: 'c11_mch_unknown_passthrough' });
  assert.equal(
    withMeshCounter(() => assert.equal(c11P1.upgradeArtisanWorkshopPart1Entry(c11Pass), c11Pass)).calls,
    0
  );
  assert.equal(
    withMeshCounter(() => assert.equal(c11P2.upgradeArtisanWorkshopPart2Entry(c11Pass), c11Pass)).calls,
    0
  );

  // 4. pack_c7_deepwell_biomes_and_living_npcs: crag vale premeasured bounds + passthrough.
  const c7Cfg = CONFIG_BY_ID.get('pack_c7_deepwell_biomes_and_living_npcs');
  const c7Mod = await import(pathToFileURL(indexPathOf(c7Cfg)).href);
  const c7P2 = await import(pathToFileURL(path.join(packDirOf(c7Cfg), 'mastercraftPart2.js')).href);
  const cragSpec = c7P2.PART2_MASTERCRAFT_SPECS.c7_dw_maglev_shattered_crag_vale;
  const cragSample = cragSpec.build('c7_dw_maglev_shattered_crag_vale', { lodLevel: 0 });
  assert.deepEqual(cragSample.bounds, {
    min: { x: -1.494, y: -0.396, z: -1.314 },
    max: { x: 1.494, y: 3.024, z: 1.314 },
  });
  cragSample.dispose();
  const cragEntry = c7Mod.pack.entries.find((e) => e.id === 'c7_dw_maglev_shattered_crag_vale');
  assert.deepEqual(cragEntry.bounds, {
    min: { x: -1.494, y: -0.396, z: -1.314 },
    max: { x: 1.494, y: 3.024, z: 1.314 },
  });
  const c7Pass = Object.freeze({ id: 'c7_dw_unknown_passthrough' });
  assert.equal(withMeshCounter(() => assert.equal(c7P2.upgradeDeepwellPart2Entry(c7Pass), c7Pass)).calls, 0);
});

for (const cfg of PACK_CONFIGS) {
  test(`Turn23 A9 [${cfg.packId}] ResourceScope ownership, non-collision, manual release, and rollback hygiene`, async () => {
    const mod = await import(pathToFileURL(indexPathOf(cfg)).href);
    const pack = mod.pack;

    // 1. load(scope) manual dispose cancels callback and never disposes borrowed scope.
    const loadScope = new ResourceScope(`t23_load_${cfg.packId}`);
    const loaded = await pack.load(loadScope);
    assert.equal(loaded.disposed, false);
    assert.ok(loadScope._disposeCallbacks.size >= 1);
    loaded.dispose();
    assert.equal(loaded.disposed, true);
    assert.equal(loadScope.disposed, false);
    assert.equal(loadScope._disposeCallbacks.size, 0);
    loaded.dispose();
    assert.equal(loadScope.dispose().errors.length, 0);

    // 2. Disposing borrowed scope flips loaded.disposed to true.
    const loadScope2 = new ResourceScope(`t23_load_sd_${cfg.packId}`);
    const loaded2 = await pack.load(loadScope2);
    assert.equal(loadScope2.dispose().errors.length, 0);
    assert.equal(loaded2.disposed, true);

    // 3. load(scope) with already-disposed scope succeeds without throwing.
    const deadLoadScope = new ResourceScope(`t23_load_dead_${cfg.packId}`);
    deadLoadScope.dispose();
    const loadedDead = await pack.load(deadLoadScope);
    assert.equal(loadedDead.disposed, false);
    loadedDead.dispose();
    assert.equal(loadedDead.disposed, true);

    // 4. load(scope) rollback when onDispose throws.
    await assert.rejects(
      () =>
        pack.load({
          disposed: false,
          onDispose() {
            throw new Error('simulated_load_on_dispose_error');
          },
        }),
      /simulated_load_on_dispose_error/
    );

    // 5. Duplicate base buildVisual in one ResourceScope does not collide on handle IDs.
    const sampleFinal = pack.entries.find((e) => e.id === cfg.sampleMeasureId);
    assert.ok(sampleFinal);
    const sampleBase = unwrapBudgetVariant(sampleFinal);

    const dupScope = new ResourceScope(`t23_dup_${cfg.packId}`);
    const h1 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
    const countAfter1 = dupScope._entries.size;
    assert.ok(countAfter1 >= 1);
    const h2 = sampleBase.buildVisual({ lodLevel: 0, scope: dupScope });
    assert.notEqual(h1, h2);
    assert.equal(dupScope._entries.size, countAfter1 * 2, 'Duplicate builds must not overwrite scope entry IDs');
    assert.equal(dupScope._disposeCallbacks.size, 2);

    const h1Geoms = h1.object3D.children.map((c) => c.geometry);
    const h2Geoms = h2.object3D.children.map((c) => c.geometry);
    h1.dispose();
    assert.equal(h1.disposed, true);
    assert.equal(h1Geoms.every((g) => g.disposed === true), true);
    assert.equal(h2.disposed, false);
    assert.equal(h2Geoms.every((g) => g.disposed === false), true);
    assert.equal(dupScope._entries.size, countAfter1);
    assert.equal(dupScope._disposeCallbacks.size, 1);
    h1.dispose();

    // 6. Throwing scope.retain mid-build rolls back h3 without harming live h2 or leaking entries.
    const origRetain = dupScope.retain.bind(dupScope);
    const capturedRejected = [];
    dupScope.retain = (resource, meta) => {
      capturedRejected.push(resource);
      throw new Error('simulated_retain_failure');
    };
    try {
      assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: dupScope }), /simulated_retain_failure/);
    } finally {
      dupScope.retain = origRetain;
    }
    assert.equal(capturedRejected.length, 1);
    assert.equal(capturedRejected[0].disposed, true);
    assert.equal(dupScope._entries.size, countAfter1);
    assert.equal(dupScope._disposeCallbacks.size, 1);
    assert.equal(h2.disposed, false);
    assert.equal(h2Geoms.every((g) => g.disposed === false), true);

    assert.equal(dupScope.dispose().errors.length, 0);
    assert.equal(h2.disposed, true);
    assert.equal(h2Geoms.every((g) => g.disposed === true), true);
    assert.equal(dupScope._entries.size, 0);
    assert.equal(dupScope._disposeCallbacks.size, 0);

    // 7. Throwing scope.onDispose after retain rolls back all retained handles and geometries.
    const cbFailScope = new ResourceScope(`t23_cbfail_${cfg.packId}`);
    cbFailScope.onDispose = () => {
      throw new Error('simulated_on_dispose_failure');
    };
    assert.throws(() => sampleBase.buildVisual({ lodLevel: 0, scope: cbFailScope }), /simulated_on_dispose_failure/);
    assert.equal(cbFailScope._entries.size, 0);
    cbFailScope.dispose();

    // 8. Minimal onDispose-only scope cancels callback on manual dispose.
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
    assert.equal(callbacks.size, 1);
    hMini.dispose();
    assert.equal(hMini.disposed, true);
    assert.equal(miniGeoms.every((g) => g.disposed === true), true);
    assert.equal(cancels, 1);
    assert.equal(callbacks.size, 0);

    // 9. Minimal trackDisposable-only scope uses unique monotonic IDs and disposes cleanly.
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

    // 10. Already-disposed scope skips tracking without throwing; caller can dispose cleanly.
    const deadScope = new ResourceScope(`t23_dead_${cfg.packId}`);
    deadScope.dispose();
    const hDead = sampleBase.buildVisual({ lodLevel: 0, scope: deadScope });
    const deadGeoms = hDead.object3D.children.map((c) => c.geometry);
    assert.equal(hDead.disposed, false);
    hDead.dispose();
    assert.equal(hDead.disposed, true);
    assert.equal(deadGeoms.every((g) => g.disposed === true), true);

    // 11. Borrowed external sharedMaterials are never disposed by handle.dispose().
    const sharedMaterials = {};
    for (const key of sampleBase.budget.sharedMaterialKeys || []) {
      sharedMaterials[key] = {
        isMaterial: true,
        disposed: false,
        dispose() {
          this.disposed = true;
        },
      };
    }
    const hExt = sampleBase.buildVisual({ lodLevel: 0, sharedMaterials });
    hExt.dispose();
    assert.equal(hExt.disposed, true);
    for (const mat of Object.values(sharedMaterials)) {
      assert.equal(mat.disposed, false);
    }
  });
}
