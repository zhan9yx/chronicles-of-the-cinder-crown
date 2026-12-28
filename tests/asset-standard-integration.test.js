/**
 * @file tests/asset-standard-integration.test.js
 * End-to-end integration tests for WP-AC31 Unified Asset Standard CI,
 * Production Freeze Gate, changed-file impact planner, headless motion shim
 * (`Vector3.transformDirection` / `Matrix4.invert`), counter-example rejection,
 * and workflow/skill doc synchronization.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  FREEZE_ERROR_CODES,
  RUNTIME_CONSUMER_ENTRYPOINTS,
  evaluateBatchQueueFreezeGate,
  evaluateProductionFreezeGate,
  evaluateUnifiedAsset,
  inferCategoryFromPath,
  inspectAssetFileUnified,
  isPackAggregatorOrRouter,
  runUnifiedSelfCheck,
  validateUnifiedStandardsSuite,
} from '../scripts/engineering/check-asset-standard.mjs';
import {
  classifyChangedAssetDomains,
  domainCheckCommands,
} from '../scripts/engineering/lib/asset-impact.mjs';
import {
  planForChangedFiles,
} from '../scripts/engineering/plan-asset-checks.mjs';
import {
  auditCatalogEntries,
  checkGodotRustActivityParity,
  ensureHeadlessThreeRuntime,
  patchThreeMathShim,
  runSelfCheck as runMotionQualitySelfCheck,
} from '../scripts/engineering/check-motion-quality.mjs';
import {
  compareProbeMetrics,
  detectDuplicateEyesInSockets,
  detectDuplicateEyesInSource,
  detectForbiddenThreeImport,
  detectZeroIndexedMatId,
  inspectGridZeroIndexedMatId,
  inspectStaticAssetFile,
  runSelfCheck as runQualityRegressionSelfCheck,
} from '../scripts/engineering/check-asset-quality-regression.mjs';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

const VALID_BUILDING_SOURCE = [
  "import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';",
  "import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';",
  "export const entryId = 'la99_wp_ac31_valid_house';",
  'const VS = 1 / 16;',
  'export function build(id = entryId, ctx = {}) {',
  '  const g = grid(32, 32, 32, VS);',
  "  const stone = paint('ashlar', 0x7a7670);",
  '  g.box(2, 0, 2, 29, 20, 29, stone);',
  "  const w = wallFrame(g, 'front', 29);",
  '  steppedPier(w, { center: 8, base: 0, spring: 18, half: 2, stone, trim: 0x99938b });',
  '  archRing(w, { center: 16, spring: 14, radius: 5, thickness: 2, depth: 3, stone, joint: 0x55524d, key: 0xa09a92 });',
  '  return finish(id, g, ctx);',
  '}',
].join('\n');

test('Impact planner selects exact required domain checks per modified file type', () => {
  const cases = [
    {
      label: 'creature',
      file: 'src/content/packs/fauna/index.js',
      expectedMode: 'incremental',
      expectedDomain: 'creature',
      mustInclude: [
        'node scripts/engineering/check-asset-standard.mjs --domain creature --json',
        'node scripts/engineering/check-motion-quality.mjs --self-check',
        'node scripts/engineering/check-motion-quality.mjs --parity-only',
        'tests/anatomy-loft-v2.test.js',
      ],
    },
    {
      label: 'garment',
      file: 'src/content/packs/wardrobe/garmentCatalog.js',
      expectedMode: 'incremental',
      expectedDomain: 'garment',
      mustInclude: [
        'node scripts/engineering/check-asset-standard.mjs --domain garment --json',
        'tests/character-standard-checks.test.js',
        'tests/character-v2-schema.test.js',
      ],
    },
    {
      label: 'race/humanoid',
      file: 'src/content/packs/races_classes/raceSpecs.js',
      expectedMode: 'incremental',
      expectedDomain: 'humanoid',
      mustInclude: [
        'node scripts/engineering/check-asset-standard.mjs --domain humanoid --json',
        'tests/facial-expression-contract.test.js',
      ],
    },
    {
      label: 'vessel',
      file: 'src/content/packs/maritime/vessels.js',
      expectedMode: 'incremental',
      expectedDomain: 'vessel',
      mustInclude: [
        'node scripts/engineering/check-asset-standard.mjs --domain vessel --json',
        'tests/category-standard-checks.test.js',
      ],
    },
    {
      label: 'building',
      file: 'src/content/packs/buildings_civic/guild_and_frontier_halls/index.js',
      expectedMode: 'incremental',
      expectedDomain: 'building',
      mustInclude: [
        'node scripts/engineering/check-asset-standard.mjs --domain building --json',
        'node scripts/engineering/check-asset-quality-regression.mjs --self-check',
      ],
    },
    {
      label: 'motion',
      file: 'src/core/creature_motion/FittedMotion.js',
      expectedMode: 'full',
      expectedDomain: 'motion',
      mustInclude: [
        'node scripts/export/compile-motion-program.mjs --check',
        'node scripts/engineering/check-motion-quality.mjs --self-check',
        'node scripts/engineering/check-motion-quality.mjs --parity-only',
        'tests/motion-v2-schema.test.js',
      ],
    },
  ];

  for (const tc of cases) {
    const domains = classifyChangedAssetDomains([tc.file], []);
    assert.ok(domains.includes(tc.expectedDomain), `${tc.label}: expected domain ${tc.expectedDomain}, got ${JSON.stringify(domains)}`);

    const plan = planForChangedFiles([tc.file], { detailed: true });
    assert.equal(plan.mode, tc.expectedMode, `${tc.label}: expected mode ${tc.expectedMode}, got ${plan.mode}`);
    assert.ok(plan.domains.includes(tc.expectedDomain), `${tc.label}: detailed plan missing domain ${tc.expectedDomain}`);
    const joined = plan.commands.join('\n');
    for (const needle of tc.mustInclude) {
      assert.ok(joined.includes(needle), `${tc.label}: commands missing '${needle}'`);
    }
    // Verify --pack contract is preserved cleanly for incremental packs
    if (tc.expectedMode === 'incremental') {
      assert.equal(plan.packs.length, 1, `${tc.label}: expected 1 affected pack`);
      const packCmds = plan.commands.filter((c) => c.includes('--pack '));
      assert.equal(packCmds.length, 2, `${tc.label}: expected exactly 2 --pack commands`);
    }
  }

  // CLI smoke check for --file --detailed --json
  const cliOut = execFileSync(
    process.execPath,
    ['scripts/engineering/plan-asset-checks.mjs', '--file', 'src/content/packs/maritime/vessels.js', '--detailed', '--json'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  const cliParsed = JSON.parse(cliOut);
  assert.equal(cliParsed.mode, 'incremental');
  assert.deepEqual(cliParsed.domains, ['vessel']);
  assert.deepEqual(cliParsed.packs, ['pack_c2_maritime_vessels_islands']);
  assert.ok(domainCheckCommands(['vessel'], 'incremental').some((c) => c.includes('--domain vessel')));
});

test('Production Freeze Gate rejects unregistered new asset categories, fallback buckets, and incomplete proposals', () => {
  // 1. Unregistered new category rejected
  const unreg = evaluateProductionFreezeGate({
    id: 'sky_glider_01',
    category: 'unregistered_sky_glider',
  });
  assert.equal(unreg.ok, false);
  assert.ok(unreg.diagnostics.some((d) => d.rule === FREEZE_ERROR_CODES.UNREGISTERED_CATEGORY));

  // 2. Forbidden fallback buckets rejected
  for (const badCat of ['misc', 'other', 'unknown', 'generic', 'default']) {
    const res = evaluateProductionFreezeGate({ id: `fallback_${badCat}`, category: badCat });
    assert.equal(res.ok, false, `fallback '${badCat}' must be rejected`);
    assert.ok(res.diagnostics.some((d) => d.rule === FREEZE_ERROR_CODES.FORBIDDEN_FALLBACK_CATEGORY));
  }

  // 3. Incomplete new category proposal fails closed on all missing prerequisites
  const incomplete = evaluateProductionFreezeGate({
    id: 'new_cat_proposal_01',
    category: 'clockwork_submarine_unregistered',
    newCategoryProposal: {
      ruleFile: 'clockwork_submarine.v1.json',
      counterExamples: { positive: 'tests/fake.js#pos', negative: null },
      runtimeConsumers: ['src/nonexistent/submarine_driver.js'],
    },
  });
  assert.equal(incomplete.ok, false);
  const rules = new Set(incomplete.diagnostics.map((d) => d.rule));
  assert.ok(rules.has(FREEZE_ERROR_CODES.UNREGISTERED_CATEGORY));
  assert.ok(rules.has(FREEZE_ERROR_CODES.MISSING_CATEGORY_STANDARD));
  assert.ok(rules.has(FREEZE_ERROR_CODES.MISSING_COUNTER_EXAMPLES));
  assert.ok(rules.has(FREEZE_ERROR_CODES.MISSING_RUNTIME_CONSUMER));

  // 4. Batch production queue manifest fails if any entry has an unregistered category
  const queueRes = evaluateBatchQueueFreezeGate({
    entries: [
      { id: 'la99_ok', category: 'building' },
      { id: 'bad_unreg_01', category: 'unregistered_balloon_mount' },
    ],
  });
  assert.equal(queueRes.ok, false);
  assert.equal(queueRes.passed, 1);
  assert.equal(queueRes.failedCount, 1);

  // 5. CLI --check-freeze exits 1 on unregistered category and 0 on registered category
  const badCli = spawnSync(
    process.execPath,
    ['scripts/engineering/check-asset-standard.mjs', '--check-freeze', 'unregistered_sky_glider', '--json'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(badCli.status, 1);
  const badCliJson = JSON.parse(badCli.stdout);
  assert.equal(badCliJson.ok, false);
  assert.ok(badCliJson.diagnostics.some((d) => d.rule === FREEZE_ERROR_CODES.UNREGISTERED_CATEGORY));

  const goodCli = spawnSync(
    process.execPath,
    ['scripts/engineering/check-asset-standard.mjs', '--check-freeze', 'building', '--json'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(goodCli.status, 0);
  const goodCliJson = JSON.parse(goodCli.stdout);
  assert.equal(goodCliJson.ok, true);
  assert.ok(goodCliJson.consumers.length >= 1);

  // 6. All 42 canonical runtime consumer entrypoints resolve to real files on disk
  assert.equal(Object.keys(RUNTIME_CONSUMER_ENTRYPOINTS).length, 42);
  for (const [cid, relPaths] of Object.entries(RUNTIME_CONSUMER_ENTRYPOINTS)) {
    for (const rel of relPaths) {
      assert.ok(fs.existsSync(path.join(REPO_ROOT, rel)), `consumer '${cid}' points to missing path '${rel}'`);
    }
  }
});

test('check-motion-quality.mjs shim patches transformDirection + Matrix4.invert cleanly with zero crashes', async () => {
  // 1. Unit proof on bare mock Vector3/Matrix4 missing transformDirection and invert
  class BareVec3 {
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    normalize() {
      const len = Math.hypot(this.x, this.y, this.z) || 1;
      this.x /= len;
      this.y /= len;
      this.z /= len;
      return this;
    }
  }
  class BareMat4 {
    constructor(elements) {
      this.elements = elements ? [...elements] : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    }
  }
  const { patched } = patchThreeMathShim({ Vector3: BareVec3, Matrix4: BareMat4 });
  assert.ok(patched.includes('Vector3.prototype.transformDirection'));
  assert.ok(patched.includes('Matrix4.prototype.invert'));

  // Column-major +90deg rotation around Z with translation (5, -3, 7)
  const mat = new BareMat4([
    0, 1, 0, 0,
    -1, 0, 0, 0,
    0, 0, 1, 0,
    5, -3, 7, 1,
  ]);
  const inv = new BareMat4([...mat.elements]).invert();
  const dir = new BareVec3(0, 2, 0).transformDirection(inv);
  assert.ok(Math.abs(dir.x - 1) < 1e-6);
  assert.ok(Math.abs(dir.y) < 1e-6);
  assert.ok(Math.abs(dir.z) < 1e-6);

  // 2. Real SupportTargets.surfaceNormal(...).transformDirection(inv) works under headless runtime
  const rt = await ensureHeadlessThreeRuntime();
  assert.ok(rt && rt.three);
  const { surfaceNormal } = await import('../src/core/creature_motion/SupportTargets.js');
  const m = new rt.three.Matrix4().makeRotationZ(Math.PI / 2);
  const mInv = m.clone().invert();
  const n = surfaceNormal([0, 1, 0]).transformDirection(mInv);
  assert.ok(Math.abs(n.x - 1) < 1e-6 && Math.abs(n.y) < 1e-6 && Math.abs(n.z) < 1e-6);

  // 3. Built-in self-check (4/4) and Godot/Rust ActivityMatrix parity pass
  const selfCheck = runMotionQualitySelfCheck();
  assert.equal(selfCheck.ok, true, JSON.stringify(selfCheck.checks));
  assert.equal(selfCheck.passed, selfCheck.total);

  const parity = checkGodotRustActivityParity();
  assert.equal(parity.ok, true, JSON.stringify(parity.issues));

  // 4. Real Session QA Wave 2 creatures (slimes + fish) evaluate with zero build/runtime crashes
  const liveAudit = await auditCatalogEntries(
    ['cfam_slime_mire_gel', 'c2_mon_stalactite_amber_gel_slime', 'c7_life_redspot_brook_trout'],
    1,
    false
  );
  assert.equal(liveAudit.missingIds.length, 0);
  assert.equal(liveAudit.buildErrors.length, 0, JSON.stringify(liveAudit.buildErrors));
  assert.equal(liveAudit.evaluatedCount, 3);
  assert.equal(liveAudit.issueCount, 0);
});

test('check-asset-standard.mjs and check-asset-quality-regression.mjs reject counter-examples and accept valid fixtures', async () => {
  // 1. 0-indexed matId counter-example (static source + live grid high-byte=0)
  const zeroMatStatic = detectZeroIndexedMatId('const cfg = { matId: 0 }; g.set(1, 2, 3, 0x807870, 0); const c = (0 << 24) | 0xffffff;');
  assert.ok(zeroMatStatic.length >= 3);
  assert.ok(zeroMatStatic.every((e) => e.code === 'zero_indexed_mat_id'));

  const corruptedGrid = new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: 0.0625 });
  corruptedGrid.set(1, 0, 1, 0x807870, 'ashlar');
  // Corrupt one solid voxel cell so high byte (matId) becomes 0
  const solidIdx = corruptedGrid.cells.findIndex((c) => c !== 0);
  assert.ok(solidIdx >= 0);
  corruptedGrid.cells[solidIdx] = corruptedGrid.cells[solidIdx] & 0x00ffffff;
  const gridMatAudit = inspectGridZeroIndexedMatId(corruptedGrid);
  assert.equal(gridMatAudit.ok, false);
  assert.equal(gridMatAudit.zeroIndexedMatCells, 1);

  const zeroMatUnified = evaluateUnifiedAsset({
    id: 'la99_bad_zero_mat',
    category: 'building',
    filePath: 'la99_bad_zero_mat.js',
    sourceCode: `${VALID_BUILDING_SOURCE}\nconst bad = { matId: 0 };\n`,
    grid: corruptedGrid,
  });
  assert.equal(zeroMatUnified.ok, false);
  assert.ok(zeroMatUnified.diagnostics.some((d) => d.rule === 'STATIC.ZERO_INDEXED_MAT_ID'));
  assert.ok(zeroMatUnified.diagnostics.some((d) => d.rule === 'COMMON.ZERO_INDEXED_MAT_ID'));

  // 2. Forbidden `three` import counter-example
  const threeSource = `import * as THREE from 'three';\n${VALID_BUILDING_SOURCE}`;
  assert.ok(detectForbiddenThreeImport(threeSource).some((e) => e.code === 'forbidden_three_import'));
  const threeReg = inspectStaticAssetFile('la99_bad_three.js', { source: threeSource, isBuilding: true });
  assert.equal(threeReg.ok, false);
  assert.ok(threeReg.errors.some((e) => e.code === 'forbidden_three_import'));

  const threeUnified = evaluateUnifiedAsset({
    id: 'la99_bad_three',
    category: 'building',
    filePath: 'la99_bad_three.js',
    sourceCode: threeSource,
  });
  assert.equal(threeUnified.ok, false);
  assert.ok(threeUnified.diagnostics.some((d) => d.rule === 'STATIC.FORBIDDEN_THREE_IMPORT'));

  // 3. Coarse voxel downgrade counter-example (static + probe baseline regression)
  const coarseSource = VALID_BUILDING_SOURCE.replace('1 / 16', '0.10');
  const coarseStatic = inspectStaticAssetFile('p3b_coarse_house.js', { source: coarseSource, isBuilding: true });
  assert.equal(coarseStatic.ok, false);
  assert.ok(coarseStatic.errors.some((e) => e.code === 'voxel_too_coarse'));

  const coarseProbe = compareProbeMetrics(
    { voxelSizeMeters: 0.10, vertices: 100000, uniqueColors: 3000 },
    { voxelSizeMeters: 0.0625, vertices: 140000, uniqueColors: 4000 }
  );
  assert.equal(coarseProbe.ok, false);
  assert.ok(coarseProbe.errors.some((e) => e.code === 'voxel_too_coarse'));
  assert.ok(coarseProbe.errors.some((e) => e.code === 'voxel_coarsened'));

  // 4. Duplicate eyes & smooth SphereGeometry eye counter-examples
  const dupEyeSource = [
    "export const entryId = 'cfam_dup_eye_wolf';",
    "export const eyeSockets = [{ id: 'eye_L', pos: [-0.03, 0.4, 0.2] }, { id: 'eye_L', pos: [-0.03, 0.4, 0.2] }];",
    'function makeEyeBall() { return new THREE.SphereGeometry(0.02, 8, 8); }',
  ].join('\n');
  const dupStatic = detectDuplicateEyesInSource(dupEyeSource);
  assert.ok(dupStatic.some((e) => e.code === 'duplicate_eyes'));
  assert.ok(dupStatic.some((e) => e.code === 'forbidden_smooth_eye_primitive'));

  const dupLive = detectDuplicateEyesInSockets([
    { id: 'eye_L', side: 'left', pos: [-0.03, 0.4, 0.2] },
    { id: 'eye_L', side: 'left', pos: [-0.03, 0.4, 0.2] },
  ]);
  assert.ok(dupLive.some((e) => e.code === 'duplicate_eyes'));

  const dupUnified = evaluateUnifiedAsset({
    id: 'cfam_dup_eye_wolf',
    category: 'creature',
    filePath: 'cfam_dup_eye_wolf.js',
    sourceCode: dupEyeSource,
    eyeSockets: [
      { id: 'eye_L', side: 'left', pos: [-0.03, 0.4, 0.2] },
      { id: 'eye_L', side: 'left', pos: [-0.03, 0.4, 0.2] },
    ],
  });
  assert.equal(dupUnified.ok, false);
  assert.ok(dupUnified.diagnostics.some((d) => d.rule === 'STATIC.DUPLICATE_EYES'));
  assert.ok(dupUnified.diagnostics.some((d) => d.rule === 'STATIC.FORBIDDEN_SMOOTH_EYE_PRIMITIVE'));
  assert.ok(dupUnified.diagnostics.some((d) => d.rule === 'EYES.DUPLICATE_EYES'));

  // 5. Valid fixtures accepted cleanly
  const validGrid = new VoxelCraftGrid(4, 4, 4, { voxelSizeMeters: 0.0625 });
  validGrid.box(1, 0, 1, 2, 2, 2, 0x807870, 'ashlar');
  assert.equal(inspectGridZeroIndexedMatId(validGrid).ok, true);

  const validStatic = inspectStaticAssetFile('la99_wp_ac31_valid_house.js', {
    source: VALID_BUILDING_SOURCE,
    isBuilding: true,
  });
  assert.equal(validStatic.ok, true, JSON.stringify(validStatic.errors));

  const validUnified = evaluateUnifiedAsset({
    id: 'la99_wp_ac31_valid_house',
    category: 'building',
    filePath: 'la99_wp_ac31_valid_house.js',
    sourceCode: VALID_BUILDING_SOURCE,
    voxelSizeMeters: 0.0625,
    bounds: { width: 8.5, height: 6.2, depth: 7.5 },
    colliders: [{ type: 'box', min: [-4.25, 0, -3.75], max: [4.25, 6.2, 3.75] }],
    lod0Vertices: 120000,
    lod1Vertices: 48000,
    uniqueColors: 3200,
    visibleBaseColors: 28,
    drawCalls: 2,
    grid: validGrid,
    visualEvidence: { verified: true, views: ['front_0.png', 'iso_45.png'] },
  });
  assert.equal(validUnified.ok, true, JSON.stringify(validUnified.diagnostics.filter((d) => d.status === 'failed')));
  assert.equal(validUnified.errorCount, 0);
  assert.equal(validUnified.diagnostics.find((d) => d.gate === 'S7')?.status, 'passed');

  // Strict mode honestly refuses to pass when S7 visual evidence is unverified
  const strictNoVisual = evaluateUnifiedAsset({
    id: 'la99_wp_ac31_valid_house',
    category: 'building',
    filePath: 'la99_wp_ac31_valid_house.js',
    sourceCode: VALID_BUILDING_SOURCE,
    voxelSizeMeters: 0.0625,
    grid: validGrid,
  }, { strict: true });
  assert.equal(strictNoVisual.ok, false);
  assert.equal(strictNoVisual.errorCount, 0);
  assert.equal(strictNoVisual.diagnostics.find((d) => d.gate === 'S7')?.status, 'unverified');

  // Valid distinct Option B eye sockets pass duplicate check cleanly
  assert.equal(
    detectDuplicateEyesInSockets([
      { id: 'eye_L', side: 'left', pos: [-0.04, 0.42, 0.22] },
      { id: 'eye_R', side: 'right', pos: [0.04, 0.42, 0.22] },
    ]).length,
    0
  );

  // Built-in self-checks for both unified gate and quality regression pass 100%
  const regSelf = await runQualityRegressionSelfCheck();
  assert.equal(regSelf.ok, true, JSON.stringify(regSelf.failed));

  const unifiedSelf = await runUnifiedSelfCheck();
  assert.equal(unifiedSelf.ok, true, JSON.stringify(unifiedSelf.failed));
});

test('Wave 0..5 unified suite, CI workflow, and synchronized docs pass all hygiene and link checks', async () => {
  const suite = await validateUnifiedStandardsSuite({ domain: 'all' });
  assert.equal(suite.ok, true, JSON.stringify(suite.failed));
  assert.equal(suite.passed, suite.total);

  // CI workflow exists and references all mandatory WP-AC31 checks
  const ciPath = path.join(REPO_ROOT, '.github/workflows/asset-standard.yml');
  assert.ok(fs.existsSync(ciPath), '.github/workflows/asset-standard.yml missing');
  const ciYaml = fs.readFileSync(ciPath, 'utf8');
  assert.ok(ciYaml.includes('scripts/engineering/plan-asset-checks.mjs'));
  assert.ok(ciYaml.includes('scripts/engineering/check-asset-standard.mjs'));
  assert.ok(ciYaml.includes('tests/asset-standard-integration.test.js'));
  assert.equal(SPACED_MIDDLE_DOT_RE.test(ciYaml), false);
  assert.equal(EMOJI_RE.test(ciYaml), false);

  // All 5 docs have zero broken relative links, zero spaced middot, zero emoji
  const docs = [
    'docs/PRODUCTION_WORKFLOW.md',
    'docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md',
    'docs/voxel_v3_skills/12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md',
    'docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md',
    'docs/voxel_v3_skills/22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md',
  ];
  for (const rel of docs) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    assert.equal(SPACED_MIDDLE_DOT_RE.test(content), false, `spaced middle dot in ${rel}`);
    assert.equal(EMOJI_RE.test(content), false, `emoji in ${rel}`);
    const dir = path.dirname(abs);
    for (const m of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      const raw = m[1].trim();
      if (/^(?:https?:|mailto:|#)/i.test(raw)) continue;
      const clean = raw.split('#')[0].split('?')[0];
      if (!clean) continue;
      assert.ok(fs.existsSync(path.resolve(dir, clean)), `broken relative link '${raw}' in ${rel}`);
    }
  }

  // Key workflow freeze synchronization checks
  const workflowMd = fs.readFileSync(path.join(REPO_ROOT, 'docs/PRODUCTION_WORKFLOW.md'), 'utf8');
  assert.ok(workflowMd.includes('asset:land-publish'));
  assert.ok(workflowMd.includes('whiteboard-cli.mjs'));
  assert.ok(workflowMd.includes('check-asset-standard.mjs'));
  assert.ok(workflowMd.includes('Option B'));
  assert.ok(workflowMd.includes('Rev C3'));
  assert.ok(workflowMd.includes('Session 0'));
  assert.ok(workflowMd.includes('<a id="turn-20"></a>'));
});

test('Classifier & hydrated file audit distinguish pack coordinators, land vehicles, market stalls, non-table furnishings, and creatures', async () => {
  // 1. Pack coordinators & legacy multi-entry upgrade routers route to hygiene-only (never leaf building/creature)
  const aggregatorFiles = [
    'src/content/packs/buildings_civic/streetwall_connectors/index.js',
    'src/content/packs/premises/interior_shops_and_guild_rooms/index.js',
    'src/content/packs/settlement_layouts/living_town_streets_and_squares/index.js',
    'src/content/packs/settlement_layouts/living_town_streets_and_squares/mastercraftPart1.js',
    'src/content/packs/settlement_layouts/territory_town_building_kits/index.js',
    'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/index.js',
    'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/mastercraftPart1.js',
    'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/mastercraftPart2.js',
    'src/content/packs/fauna/creature_families_expansion/index.js',
  ];
  for (const rel of aggregatorFiles) {
    assert.equal(isPackAggregatorOrRouter(rel), true, `${rel} must be detected as aggregator/router`);
    assert.equal(inferCategoryFromPath(rel), null, `${rel} must infer null category`);
    const rep = await inspectAssetFileUnified(rel);
    assert.equal(rep.mode, 'hygiene-only', `${rel} must run hygiene-only`);
    assert.equal(rep.ok, true, `${rel} hygiene failed: ${JSON.stringify(rep.errors)}`);
  }

  // Real leaf buildings under settlement_layouts still classify as 'building'
  assert.equal(
    inferCategoryFromPath('src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_vineyard_estate_manor.js'),
    'building'
  );

  // 2. Wheeled land minecart under maritime/carriages_ships_and_airships/ classifies as 'vehicle' (not 'vessel'),
  // while actual ships under maritime/ remain 'vessel'.
  assert.equal(
    inferCategoryFromPath('src/content/packs/maritime/carriages_ships_and_airships/at2_07_veh_dwarven_armored_orecart.js'),
    'vehicle'
  );
  assert.equal(
    inferCategoryFromPath('src/content/packs/maritime/carriages_ships_and_airships/c2_sea_vessel_brigantine.js'),
    'vessel'
  );
  const orecartRep = await inspectAssetFileUnified('src/content/packs/maritime/carriages_ships_and_airships/at2_07_veh_dwarven_armored_orecart.js');
  assert.equal(orecartRep.category, 'vehicle');
  assert.equal(orecartRep.ok, true, `orecart failed: ${JSON.stringify(orecartRep.evaluation?.diagnostics?.filter((d) => d.status === 'failed'))}`);

  // 3. Market stalls, roadside shaded bench, bollard, planter, pallet, and plaza noticeboard classify as 'furnishing' and pass
  const furnishingFiles = [
    'src/content/packs/furnishings/hub_social_exhibits_and_life/p3a_parasol_cafe_table_set.js',
    'src/content/packs/furnishings/isekai_slow_life_homestead/at2_02_home_herb_wood_planter.js',
    'src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_bamboo_redfruit_stand.js',
    'src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_burlap_grain_pallet.js',
    'src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_slanted_veggie_stall.js',
    'src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p5f_bluestone_low_bollard.js',
    'src/content/packs/quests_factions/p6a_c5_qf_quest_guild_roofed_bounty_noticeboard.js',
    'src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_dawn_veggie_stalls.js',
    'src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_pottery_wicker_stall.js',
    'src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5p_shaded_traveler_bench.js',
  ];
  for (const rel of furnishingFiles) {
    const rep = await inspectAssetFileUnified(rel);
    assert.equal(rep.category, 'furnishing', `${rel} expected category furnishing, got ${rep.category}`);
    assert.equal(
      rep.ok,
      true,
      `${rel} failed: ${JSON.stringify(rep.evaluation?.diagnostics?.filter((d) => d.status === 'failed' || d.status === 'blocked'))}`
    );
  }

  // Real giant dining table STILL fails FURNISHING.TABLE_SURFACE_HEIGHT (gate is never weakened)
  const giantTable = evaluateUnifiedAsset({
    id: 'f_giant_dining_table',
    category: 'furnishing',
    furnishingMeta: {
      role: 'table',
      surfaceTopY: 1.15,
      supportRects: [{ x: 0, z: 0, hx: 0.4, hz: 0.4 }],
      interactionSockets: [{ approachLocal: [0, 0, 0.8], contactLocal: [0, 1.15, 0], exitLocal: [0, 0, 0.9] }],
    },
    voxelSizeMeters: 0.02,
  });
  assert.equal(giantTable.ok, false);
  assert.ok(giantTable.diagnostics.some((d) => d.rule === 'FURNISHING.TABLE_SURFACE_HEIGHT' && d.status === 'failed'));

  // 4. Sighted creatures hydrate static Option B eyeSockets and pass unified audit
  for (const rel of [
    'src/content/packs/fauna/b6_p2_pond_green_frog.js',
    'src/content/packs/fauna/creature_families_expansion/fam_crow.js',
  ]) {
    const rep = await inspectAssetFileUnified(rel);
    assert.equal(
      rep.ok,
      true,
      `${rel} failed: ${JSON.stringify(rep.evaluation?.diagnostics?.filter((d) => d.status === 'failed' || d.status === 'blocked'))}`
    );
  }
});

