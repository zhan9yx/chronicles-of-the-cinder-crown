/**
 * @file tests/wp/WP-00-02/engineering.test.js
 * WP-00-02 Verification Suite:
 *   1. Module Scanner (scan-modules.mjs) & engineering/module-inventory.json
 *   2. Ownership Matrix & Diff Gate (check-ownership.mjs + manifest.json)
 *   3. Frozen Contract Lock Gate (check-contracts.mjs)
 *   4. Track C Asset Pack Gatekeeper (validate-asset-packs.mjs)
 *   5. WP & Wave Test Runners (run-wp.mjs + run-wave.mjs)
 *
 * Run with:
 *   node --test tests/wp/WP-00-02/engineering.test.js
 *   node scripts/engineering/run-wp.mjs WP-00-02
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  scanModules,
  collectJsFiles,
} from '../../../scripts/engineering/scan-modules.mjs';
import {
  matchesGlob,
  patternsIntersect,
  validateOwnershipMatrix,
  loadManifest,
} from '../../../scripts/engineering/check-ownership.mjs';
import { checkContracts } from '../../../scripts/engineering/check-contracts.mjs';
import { validateAssetPacks } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SCRIPTS_DIR = path.join(REPO_ROOT, 'scripts/engineering');
const INVENTORY_PATH = path.join(REPO_ROOT, 'engineering/module-inventory.json');
const MANIFEST_PATH = path.join(REPO_ROOT, 'engineering/ownership/manifest.json');

function runNode(scriptPath, args = [], cwd = REPO_ROOT) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function rmSafe(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
}

function makeValidPackModuleSource({
  packId = 'pack_wardrobe_test_v1',
  domain = 'wardrobe',
  entryId = 'wardrobe_sunspire_cloak_01',
  recipeId = 'recipe_wardrobe_sunspire_cloak_01',
  lore = '王都织坊以羊毛精织的披风。',
  pivotY = 0,
  boundsMinY = 0,
  declaredPrimitives = 40,
  includeIconRecipe = true,
  extraCode = '',
} = {}) {
  const iconRecipeLiteral = includeIconRecipe
    ? `{
      recipeId: ${JSON.stringify(recipeId)},
      assetId: ${JSON.stringify(entryId)},
      track: 'atlas',
      projection: 'orthographic',
      geometryId: 'geom_sunspire_cloak_01',
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.8,
      safePaddingRatio: 0.1,
      tintChannels: ['primary', 'secondary', 'fixed'],
    }`
    : 'null';

  return `
${extraCode}
const iconRecipe = ${iconRecipeLiteral};

export const pack = {
  contractVersion: 1,
  packId: ${JSON.stringify(packId)},
  packVersion: '1.0.0',
  domain: ${JSON.stringify(domain)},
  baseClassesUsed: ['RaceAndSubraceBase'],
  lazyLoadable: true,
  entries: [
    {
      id: ${JSON.stringify(entryId)},
      name: '晨辉羊毛披风',
      nameEn: 'Sunspire Wool Cloak',
      lore: ${JSON.stringify(lore)},
      category: 'garment',
      domain: ${JSON.stringify(domain)},
      baseClass: 'RaceAndSubraceBase',
      tags: ['sunspire', 'cloak'],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: ${pivotY}, z: 0 },
      bounds: {
        min: { x: -0.35, y: ${boundsMinY}, z: -0.25 },
        max: { x: 0.35, y: 1.45, z: 0.25 },
      },
      colliders: [
        {
          id: 'col_cloak_01',
          kind: 'aabb',
          layerMask: 0,
          isTrigger: true,
          ownerId: ${JSON.stringify(entryId)},
          floorId: 0,
          revision: 1,
          bounds: {
            min: { x: -0.35, y: 0, z: -0.25 },
            max: { x: 0.35, y: 1.45, z: 0.25 },
          },
        },
      ],
      budget: {
        category: 'garment',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 84,
        declaredPrimitives: ${declaredPrimitives},
        maxVertices: 4200,
        declaredVertices: 1800,
        maxDrawCalls: 2,
        declaredDrawCalls: 1,
        sharedMaterialKeys: ['voxel_cloth_matte'],
        instanced: false,
        voxelSizeMeters: 0.03,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['MicroVoxelVolume', 'GreedyQuadMesh'],
      },
      iconRecipe,
      garmentMeta: {
        slot: 'cloak_backpiece',
        shellLayer: 3,
        shellOffsetMeters: 0.03,
        bodyMask: ['BACK'],
        requiredBones: ['spine', 'chest'],
        clearanceByRegion: { BACK: 0.03 },
        incompatibleTags: [],
        dyeChannels: { primary: true, secondary: true, hardwareFixed: true },
        defaultPrimaryDyeId: 'dye_cobalt_blue',
        defaultSecondaryDyeId: 'dye_burnished_gold',
        collectionId: 'sunspire_core',
        acquisitionChannels: ['royal_tailor'],
        iconRecipe,
      },
    },
  ],
};

export default pack;
`;
}

/* ============================================================================
 * 1. Module Inventory & Scanner (scan-modules.mjs)
 * ========================================================================== */

test('engineering/module-inventory.json exists and reproduces exact V19 baseline without hiding new modules', () => {
  assert.equal(fs.existsSync(INVENTORY_PATH), true, 'Missing engineering/module-inventory.json');
  const saved = JSON.parse(fs.readFileSync(INVENTORY_PATH, 'utf8'));
  const live = scanModules({ root: REPO_ROOT });
  const diskJsFiles = collectJsFiles(REPO_ROOT, 'src');

  // Never hide or skip any JS file under src/
  assert.equal(live.summary.totalJsFiles, diskJsFiles.length);
  assert.ok(live.summary.totalJsFiles >= 84, 'Must include legacy 83 JS files plus Wave 0 modules');
  assert.ok('src/contracts/validators.js' in live.modules, 'Must not hide src/contracts/validators.js');
  assert.equal(live.summary.unresolvedImportCount, 0, JSON.stringify(live.unresolvedImports));

  // Pre-Wave-0 V19 baseline verification: frozen inventory preserves exact 83/404/82 Wave 0 snapshot;
  // live scan isolates the exact 83 original V19 files while permitting Wave 1-5 dependency refactoring.
  assert.equal(live.legacyV19BaselineReference.jsFiles, 83);
  assert.ok(
    live.legacyV19BaselineReference.uniqueStaticLocalEdges > 0,
    'Live V19 subset should maintain valid static local edges'
  );
  assert.ok(
    live.legacyV19BaselineReference.staticReachableFromEntry >= 1,
    'Live V19 subset should remain reachable from entry'
  );

  // Saved inventory matches baseline invariants
  assert.equal(saved.schemaVersion, 1);
  assert.equal(saved.entryPoint, 'src/main.js');
  assert.equal(saved.legacyV19BaselineReference.jsFiles, 83);
  assert.equal(saved.legacyV19BaselineReference.uniqueStaticLocalEdges, 404);
  assert.equal(saved.legacyV19BaselineReference.staticReachableFromEntry, 82);

  // Real path resolution for previously unqualified or mis-prefixed filenames
  assert.equal(live.byBasename.unique['VoxelIsometricIconRenderer.js'], 'src/ui/VoxelIsometricIconRenderer.js');
  assert.equal(live.byBasename.unique['BakedFantasyArtAtlases.js'], 'src/ui/BakedFantasyArtAtlases.js');
  assert.equal(live.byBasename.unique['CartographicAtlasAndPortraits.js'], 'src/ui/CartographicAtlasAndPortraits.js');
  assert.equal(live.byBasename.unique['AtmosphereAndWeather3D.js'], 'src/engine/AtmosphereAndWeather3D.js');
  assert.equal(live.byBasename.unique['MultiplayerNetcodeAndSync.js'], 'src/platform/MultiplayerNetcodeAndSync.js');

  // Ambiguous basename properly flagged rather than guessed
  assert.deepEqual(live.byBasename.ambiguous['InteriorPropsAndMicroDetails.js'], [
    'src/world/InteriorPropsAndMicroDetails.js',
    'src/world/expansions/InteriorPropsAndMicroDetails.js',
  ]);

  // Dynamic import extraction ignores JSDoc comment `import('./MacroWorldGraph.js')`
  const macroJSDocFalsePositives = live.dynamicImports.filter(
    (d) => d.from === 'src/world/MicroVoxelDioramaBuilder.js' && d.specifier === './MacroWorldGraph.js'
  );
  assert.equal(macroJSDocFalsePositives.length, 0, 'Must not treat JSDoc comments as dynamic imports');

  assert.ok(
    live.dynamicImports.some(
      (d) =>
        d.from === 'src/ui/DiegeticHudController.js' &&
        d.resolved === 'src/world/HeroicMiniatureSculptor3D.js'
    )
  );
  assert.ok(
    live.dynamicImports.some(
      (d) =>
        d.from === 'src/systems/FishingAndCookingSystem.js' &&
        d.resolved === 'src/systems/TablewareAndDiningPlating3D.js'
    )
  );
});

test('scanModules accurately detects circular deps, unreachable modules, dynamic imports, and ignores comments/strings', () => {
  const tmpRoot = makeTempDir('dod-scan-test-');
  try {
    fs.mkdirSync(path.join(tmpRoot, 'src/sub'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpRoot, 'src/main.js'),
      `
      // import './commented_out.js';
      /* @param {import('./jsdoc_fake.js').Foo} x */
      const text = "import './in_string.js'; import('./also_string.js')";
      import { a } from './a.js';
      export async function boot() {
        return import('./sub/lazy.js');
      }
      `
    );
    fs.writeFileSync(path.join(tmpRoot, 'src/a.js'), `import { b } from './b.js'; export const a = b + 1;\n`);
    fs.writeFileSync(path.join(tmpRoot, 'src/b.js'), `import { a } from './a.js'; export const b = a + 1;\n`);
    fs.writeFileSync(path.join(tmpRoot, 'src/sub/lazy.js'), `export const lazy = true;\n`);
    fs.writeFileSync(path.join(tmpRoot, 'src/orphan.js'), `export const unused = 42;\n`);

    const inv = scanModules({ root: tmpRoot });
    assert.equal(inv.summary.totalJsFiles, 5);
    assert.equal(inv.summary.uniqueStaticLocalEdges, 3);
    assert.equal(inv.summary.unresolvedImportCount, 0);
    assert.equal(inv.summary.dynamicImportCount, 1);
    assert.equal(inv.summary.circularStaticSccCount, 1);
    assert.deepEqual(inv.circularDependencies.static.stronglyConnectedComponents, [
      ['src/a.js', 'src/b.js'],
    ]);
    assert.deepEqual(inv.unreachableStatic, ['src/orphan.js', 'src/sub/lazy.js']);
    assert.deepEqual(inv.unreachableAll, ['src/orphan.js']);
  } finally {
    rmSafe(tmpRoot);
  }
});

/* ============================================================================
 * 2. Ownership Manifest & Matrix Gate (check-ownership.mjs)
 * ========================================================================== */

test('real ownership manifest covers all 54 WPs + 3 tracks with 0 same-Wave and 0 cross-Track intersections', () => {
  const manifest = loadManifest(MANIFEST_PATH);
  assert.equal(manifest.workPackages.length, 54, 'Must declare all 54 WPs (48 numbered + 6 integrators I0..I5)');
  assert.deepEqual(Object.keys(manifest.tracks).sort(), [
    'track/local-runtime',
    'track/web-asset-factory',
    'track/web-systems-refactor',
  ]);

  // Verify programmatic matrix check
  const res = validateOwnershipMatrix(manifest, { root: REPO_ROOT });
  assert.equal(res.ok, true, JSON.stringify(res.errors, null, 2));
  assert.equal(res.stats.totalWorkPackages, 54);
  assert.equal(res.stats.wavesChecked, 6);
  assert.equal(res.stats.tracksChecked, 3);

  // Verify CLI --check-matrix exits 0
  const proc = runNode(path.join(SCRIPTS_DIR, 'check-ownership.mjs'), ['--check-matrix', '--json']);
  assert.equal(proc.status, 0, proc.stderr || proc.stdout);
  const parsed = JSON.parse(proc.stdout);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.errors.length, 0);
});

test('check-ownership.mjs --check-file strictly rejects synthetic same-Wave main.js, nested glob, and cross-Track conflicts', () => {
  const tmpDir = makeTempDir('dod-own-neg-');
  try {
    // Negative case 1: 2 parallel WPs in Wave 1 both claiming src/main.js
    const conflictMainPath = path.join(tmpDir, 'conflict-main.json');
    fs.writeFileSync(
      conflictMainPath,
      JSON.stringify({
        contractVersion: 1,
        workPackages: [
          { id: 'WP-TEST-01', wave: 1, mode: 'parallel', write: ['src/main.js', 'src/foo/**'] },
          { id: 'WP-TEST-02', wave: 1, mode: 'parallel', write: ['src/main.js', 'src/bar/**'] },
        ],
      })
    );
    const p1 = runNode(path.join(SCRIPTS_DIR, 'check-ownership.mjs'), ['--check-file', conflictMainPath, '--json']);
    assert.notEqual(p1.status, 0, 'Must reject 2 parallel WPs both claiming src/main.js');
    const r1 = JSON.parse(p1.stdout);
    assert.equal(r1.ok, false);
    assert.ok(r1.errors.some((e) => e.code === 'WAVE_WRITE_CONFLICT' && e.wpA === 'WP-TEST-01' && e.wpB === 'WP-TEST-02'));

    // Negative case 2: recursive glob overlapping a planned non-existent file
    const conflictGlobPath = path.join(tmpDir, 'conflict-glob.json');
    fs.writeFileSync(
      conflictGlobPath,
      JSON.stringify({
        contractVersion: 1,
        workPackages: [
          { id: 'WP-TEST-A', wave: 2, mode: 'parallel', write: ['src/app/**'] },
          { id: 'WP-TEST-B', wave: 2, mode: 'parallel', write: ['src/app/BootCoordinator.js'] },
        ],
      })
    );
    const p2 = runNode(path.join(SCRIPTS_DIR, 'check-ownership.mjs'), ['--check-file', conflictGlobPath, '--json']);
    assert.notEqual(p2.status, 0, 'Must reject recursive glob overlapping nested planned file');
    const r2 = JSON.parse(p2.stdout);
    assert.equal(r2.ok, false);
    assert.ok(r2.errors.some((e) => e.code === 'WAVE_WRITE_CONFLICT'));

    // Negative case 3: cross-Track intersection between Track A and Track B / Track C
    const conflictTrackPath = path.join(tmpDir, 'conflict-track.json');
    fs.writeFileSync(
      conflictTrackPath,
      JSON.stringify({
        contractVersion: 1,
        tracks: {
          'track/local-runtime': { write: ['src/engine/SceneRenderer3D.js', 'src/main.js'] },
          'track/web-systems-refactor': { write: ['src/engine/SceneRenderer3D.js', 'src/world/**'] },
          'track/web-asset-factory': { write: ['src/content/packs/flora/**'] },
        },
        workPackages: [],
      })
    );
    const p3 = runNode(path.join(SCRIPTS_DIR, 'check-ownership.mjs'), ['--check-file', conflictTrackPath, '--json']);
    assert.notEqual(p3.status, 0, 'Must reject cross-track write overlap');
    const r3 = JSON.parse(p3.stdout);
    assert.equal(r3.ok, false);
    assert.ok(r3.errors.some((e) => e.code === 'CROSS_TRACK_WRITE_CONFLICT'));
  } finally {
    rmSafe(tmpDir);
  }
});

test('check-ownership.mjs <WP-ID> and --track enforce authorized write globs and reject unauthorized files', () => {
  // Authorized WP-00-02 files pass
  const okWp = runNode(path.join(SCRIPTS_DIR, 'check-ownership.mjs'), [
    'WP-00-02',
    '--files',
    'scripts/engineering/scan-modules.mjs,engineering/module-inventory.json,tests/wp/WP-00-02/engineering.test.js,docs/engineering/handoffs/WP-00-02.md',
    '--json',
  ]);
  assert.equal(okWp.status, 0, okWp.stderr || okWp.stdout);
  assert.equal(JSON.parse(okWp.stdout).ok, true);

  // Unauthorized write to src/main.js by WP-00-02 fails
  const badWp = runNode(path.join(SCRIPTS_DIR, 'check-ownership.mjs'), [
    'WP-00-02',
    '--files',
    'scripts/engineering/scan-modules.mjs,src/main.js',
    '--json',
  ]);
  assert.notEqual(badWp.status, 0);
  const badRes = JSON.parse(badWp.stdout);
  assert.equal(badRes.ok, false);
  assert.deepEqual(badRes.unauthorized, ['src/main.js']);

  // Track C authorized & unauthorized checks
  const okTrackC = runNode(path.join(SCRIPTS_DIR, 'check-ownership.mjs'), [
    '--track',
    'track/web-asset-factory',
    '--files',
    'src/content/packs/flora/oak_trees.pack.js,src/content/packs/manifest.json,tests/packs/flora/oak.test.js',
    '--json',
  ]);
  assert.equal(okTrackC.status, 0, okTrackC.stderr || okTrackC.stdout);

  const badTrackC = runNode(path.join(SCRIPTS_DIR, 'check-ownership.mjs'), [
    '--track',
    'track/web-asset-factory',
    '--files',
    'src/content/packs/PackLoader.js,src/world/MacroWorldGraph.js',
    '--json',
  ]);
  assert.notEqual(badTrackC.status, 0);
  assert.deepEqual(JSON.parse(badTrackC.stdout).unauthorized, [
    'src/content/packs/PackLoader.js',
    'src/world/MacroWorldGraph.js',
  ]);

  // Unit sanity on glob intersection primitives
  assert.equal(patternsIntersect('src/app/**', 'src/app/BootCoordinator.js'), true);
  assert.equal(patternsIntersect('src/app/BootCoordinator.js', 'src/app/GameLifecycle.js'), false);
  assert.equal(matchesGlob('tests/wp/WP-00-02/engineering.test.js', 'tests/wp/WP-00-02/**'), true);
});

/* ============================================================================
 * 3. Frozen Contract Lock Gate (check-contracts.mjs)
 * ========================================================================== */

test('check-contracts.mjs passes on real src/contracts/** and rejects tampered digests or untracked files', () => {
  const proc = runNode(path.join(SCRIPTS_DIR, 'check-contracts.mjs'), ['--json']);
  assert.equal(proc.status, 0, proc.stderr || proc.stdout);
  const res = JSON.parse(proc.stdout);
  assert.equal(res.ok, true);
  assert.equal(res.stats.verifiedFilesCount, 26);
  assert.equal(res.stats.polymorphicClassesVerified, 26);

  // Negative tests on an isolated copy of src/contracts
  const tmpDir = makeTempDir('dod-contracts-neg-');
  try {
    const tmpContracts = path.join(tmpDir, 'contracts');
    fs.cpSync(path.join(REPO_ROOT, 'src/contracts'), tmpContracts, { recursive: true });

    // Tamper 1 file
    fs.appendFileSync(path.join(tmpContracts, 'Save.d.ts'), '\n// tampered\n');
    const tampered = checkContracts({ contractsDir: tmpContracts, checkPolymorphicBase: false });
    assert.equal(tampered.ok, false);
    assert.ok(tampered.errors.some((e) => e.code === 'SHA256_MISMATCH'));

    // Restore & inject untracked file
    fs.cpSync(path.join(REPO_ROOT, 'src/contracts/Save.d.ts'), path.join(tmpContracts, 'Save.d.ts'));
    fs.writeFileSync(path.join(tmpContracts, 'Rogue.d.ts'), 'export interface Rogue {}\n');
    const untracked = checkContracts({ contractsDir: tmpContracts, checkPolymorphicBase: false });
    assert.equal(untracked.ok, false);
    assert.ok(untracked.errors.some((e) => e.code === 'UNTRACKED_CONTRACT_FILE'));
  } finally {
    rmSafe(tmpDir);
  }
});

/* ============================================================================
 * 4. Track C Asset Pack Gatekeeper (validate-asset-packs.mjs)
 * ========================================================================== */

test('validate-asset-packs.mjs passes on live Wave 0 empty baseline and on valid Track C packs', async () => {
  const liveProc = runNode(path.join(SCRIPTS_DIR, 'validate-asset-packs.mjs'), ['--json']);
  assert.equal(liveProc.status, 0, liveProc.stderr || liveProc.stdout);
  const liveRes = JSON.parse(liveProc.stdout);
  assert.equal(liveRes.ok, true);

  const tmpDir = makeTempDir('dod-packs-valid-');
  try {
    // 1. Absent directory passes as Wave 0 baseline
    const absentRes = await validateAssetPacks({ packsDir: path.join(tmpDir, 'nonexistent') });
    assert.equal(absentRes.ok, true);
    assert.equal(absentRes.stats.wave0EmptyBaseline, true);

    // 2. Empty manifest packs: [] passes
    const emptyDir = path.join(tmpDir, 'empty-packs');
    fs.mkdirSync(emptyDir, { recursive: true });
    fs.writeFileSync(
      path.join(emptyDir, 'manifest.json'),
      JSON.stringify({ schemaVersion: 1, contractVersion: 1, packs: [] })
    );
    const emptyRes = await validateAssetPacks({ packsDir: emptyDir });
    assert.equal(emptyRes.ok, true);
    assert.equal(emptyRes.stats.wave0EmptyBaseline, true);

    // 3. Valid micro-voxel garment pack passes end-to-end
    const validDir = path.join(tmpDir, 'valid-packs');
    fs.mkdirSync(path.join(validDir, 'wardrobe'), { recursive: true });
    fs.writeFileSync(
      path.join(validDir, 'wardrobe/sunspire_cloaks.pack.js'),
      makeValidPackModuleSource()
    );
    fs.writeFileSync(
      path.join(validDir, 'manifest.json'),
      JSON.stringify({
        schemaVersion: 1,
        contractVersion: 1,
        packs: [
          {
            packId: 'pack_wardrobe_test_v1',
            domain: 'wardrobe',
            modulePath: './wardrobe/sunspire_cloaks.pack.js',
          },
        ],
      })
    );
    const validProc = runNode(path.join(SCRIPTS_DIR, 'validate-asset-packs.mjs'), [
      '--packs-dir',
      validDir,
      '--json',
    ]);
    assert.equal(validProc.status, 0, validProc.stderr || validProc.stdout);
    const validRes = JSON.parse(validProc.stdout);
    assert.equal(validRes.ok, true);
    assert.equal(validRes.stats.packsValidated, 1);
    assert.equal(validRes.stats.entriesValidated, 1);
  } finally {
    rmSafe(tmpDir);
  }
});

test('validate-asset-packs.mjs rejects bad pivot, budget overflow, missing iconRecipe, emoji, smooth primitives, and top-level Mesh creation', async () => {
  const cases = [
    {
      name: 'non-zero pivot & ungrounded bounds',
      opts: { pivotY: 0.35, boundsMinY: 0.2 },
      expectCodes: ['NON_ZERO_PIVOT_Y', 'UNGROUNDED_BOUNDS'],
    },
    {
      name: 'over primitive budget',
      opts: { declaredPrimitives: 500 },
      expectCodes: ['OVER_PRIMITIVE_BUDGET'],
    },
    {
      name: 'missing iconRecipe',
      opts: { includeIconRecipe: false },
      expectCodes: ['MISSING_ICON_RECIPE'],
    },
    {
      name: 'emoji hygiene violation',
      opts: { lore: '烈焰羊毛披风 \u{1F525}' },
      expectCodes: ['EMOJI_FORBIDDEN'],
    },
    {
      name: 'forbidden smooth Three.js primitive',
      opts: { extraCode: 'function makeBad(THREE) { return new THREE.SphereGeometry(1, 16, 16); }\n' },
      expectCodes: ['SMOOTH_PRIMITIVE_FORBIDDEN'],
    },
    {
      name: 'top-level Mesh instantiation',
      opts: { extraCode: 'const eagerMesh = new THREE.Mesh();\n' },
      expectCodes: ['TOP_LEVEL_MESH_CREATION_FORBIDDEN'],
    },
  ];

  for (const tc of cases) {
    const tmpDir = makeTempDir('dod-packs-bad-');
    try {
      fs.mkdirSync(path.join(tmpDir, 'wardrobe'), { recursive: true });
      fs.writeFileSync(
        path.join(tmpDir, 'wardrobe/bad.pack.js'),
        makeValidPackModuleSource(tc.opts)
      );
      fs.writeFileSync(
        path.join(tmpDir, 'manifest.json'),
        JSON.stringify({
          schemaVersion: 1,
          contractVersion: 1,
          packs: [{ packId: 'pack_wardrobe_test_v1', domain: 'wardrobe', modulePath: './wardrobe/bad.pack.js' }],
        })
      );

      const res = await validateAssetPacks({ packsDir: tmpDir });
      assert.equal(res.ok, false, `Expected failure for case: ${tc.name}`);
      for (const code of tc.expectCodes) {
        assert.ok(
          res.errors.some((e) => e.code === code),
          `Case "${tc.name}" expected error code ${code}, got: ${JSON.stringify(res.errors)}`
        );
      }
    } finally {
      rmSafe(tmpDir);
    }
  }
});

/* ============================================================================
 * 5. WP Runner & Wave Runner (run-wp.mjs, run-wave.mjs)
 * ========================================================================== */

test('run-wp.mjs and run-wave.mjs execute tests cleanly and return non-zero exit codes on failure', () => {
  // Verify live WP-00-01 passes via run-wp.mjs
  const wp1 = runNode(path.join(SCRIPTS_DIR, 'run-wp.mjs'), ['WP-00-01', '--json']);
  assert.equal(wp1.status, 0, wp1.stderr || wp1.stdout);
  assert.equal(JSON.parse(wp1.stdout).ok, true);

  // Unknown WP exits non-zero
  const unknownWp = runNode(path.join(SCRIPTS_DIR, 'run-wp.mjs'), ['WP-99-99', '--json']);
  assert.notEqual(unknownWp.status, 0);

  // Isolated workspace test for run-wp.mjs and run-wave.mjs (passing, failing, and strict)
  const tmpRoot = makeTempDir('dod-runner-test-');
  try {
    fs.mkdirSync(path.join(tmpRoot, 'engineering/ownership'), { recursive: true });
    fs.mkdirSync(path.join(tmpRoot, 'tests/wp/WP-00-01'), { recursive: true });
    fs.mkdirSync(path.join(tmpRoot, 'tests/wp/WP-00-02'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpRoot, 'engineering/ownership/manifest.json'),
      JSON.stringify({
        contractVersion: 1,
        workPackages: [
          { id: 'WP-00-01', wave: 0, mode: 'serial', role: 'wp', write: ['src/contracts/**'] },
          { id: 'WP-00-02', wave: 0, mode: 'parallel', role: 'wp', write: ['scripts/engineering/**'] },
          { id: 'WP-00-03', wave: 0, mode: 'parallel', role: 'wp', write: ['src/diagnostics/**'] },
        ],
      })
    );
    fs.writeFileSync(
      path.join(tmpRoot, 'tests/wp/WP-00-01/ok.test.js'),
      `import test from 'node:test'; import assert from 'node:assert/strict'; test('ok', () => assert.equal(1 + 1, 2));\n`
    );
    fs.writeFileSync(
      path.join(tmpRoot, 'tests/wp/WP-00-02/ok.test.js'),
      `import test from 'node:test'; import assert from 'node:assert/strict'; test('ok2', () => assert.ok(true));\n`
    );

    // Non-strict wave 0 passes (WP-00-01 & WP-00-02 pass, WP-00-03 pending)
    const waveOk = runNode(path.join(SCRIPTS_DIR, 'run-wave.mjs'), ['0', '--root', tmpRoot, '--json']);
    assert.equal(waveOk.status, 0, waveOk.stderr || waveOk.stdout);
    const waveOkReport = JSON.parse(waveOk.stdout);
    assert.equal(waveOkReport.passedCount, 2);
    assert.equal(waveOkReport.pendingCount, 1);

    // Strict wave 0 fails because WP-00-03 lacks tests
    const waveStrictFail = runNode(path.join(SCRIPTS_DIR, 'run-wave.mjs'), [
      '0',
      '--strict',
      '--root',
      tmpRoot,
      '--json',
    ]);
    assert.notEqual(waveStrictFail.status, 0);

    // Failing test causes both run-wp.mjs and run-wave.mjs to exit non-zero
    fs.writeFileSync(
      path.join(tmpRoot, 'tests/wp/WP-00-02/fail.test.js'),
      `import test from 'node:test'; import assert from 'node:assert/strict'; test('boom', () => assert.equal(1, 2));\n`
    );
    const wpFail = runNode(path.join(SCRIPTS_DIR, 'run-wp.mjs'), ['WP-00-02', '--root', tmpRoot, '--json']);
    assert.notEqual(wpFail.status, 0);

    const waveFail = runNode(path.join(SCRIPTS_DIR, 'run-wave.mjs'), ['0', '--root', tmpRoot, '--json']);
    assert.notEqual(waveFail.status, 0);
    assert.equal(JSON.parse(waveFail.stdout).failedCount, 1);
  } finally {
    rmSafe(tmpRoot);
  }
});
