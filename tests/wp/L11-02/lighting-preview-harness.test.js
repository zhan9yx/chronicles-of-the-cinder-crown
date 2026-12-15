import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const HTML_PATH = path.join(REPO_ROOT, 'lighting-preview.html');
const APP_PATH = path.join(REPO_ROOT, 'src/dev/lightingPreviewApp.js');

const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;
const SPACED_MIDDOT_PATTERN = /\s\u00B7\s/;
const SMOOTH_PRIMITIVE_PATTERN =
  /\bnew\s+THREE\.(?:Sphere|Cylinder|Cone|Torus|TorusKnot|Capsule|Icosahedron|Dodecahedron|Octahedron)Geometry\b/;

test('L11-02 static hygiene: lighting-preview.html and lightingPreviewApp.js enforce strict Astra UI & shader hygiene', () => {
  assert.ok(fs.existsSync(HTML_PATH), 'lighting-preview.html must exist');
  assert.ok(fs.existsSync(APP_PATH), 'src/dev/lightingPreviewApp.js must exist');

  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const js = fs.readFileSync(APP_PATH, 'utf8');

  for (const [label, source] of [
    ['lighting-preview.html', html],
    ['src/dev/lightingPreviewApp.js', js],
  ]) {
    assert.ok(!/blur\s*\(/i.test(source), `${label} must contain zero blur()`);
    assert.ok(!/backdrop-?filter/i.test(source), `${label} must contain zero backdrop effects`);
    assert.ok(!/!important/i.test(source), `${label} must contain zero !important`);
    assert.ok(!EMOJI_PATTERN.test(source), `${label} must contain zero Unicode Emoji`);
    assert.ok(!SPACED_MIDDOT_PATTERN.test(source), `${label} must contain zero spaced middle-dot`);
    assert.ok(
      !SMOOTH_PRIMITIVE_PATTERN.test(source),
      `${label} must not construct smooth Three.js primitives`
    );
  }

  // Freeport deep sea-teal x vermilion x warm paper x apricot visual language
  assert.ok(html.includes('#0d1d24'), 'HTML must use Freeport deep sea-teal #0d1d24');
  assert.ok(html.includes('#c44d34'), 'HTML must use Freeport vermilion #c44d34');
  assert.ok(html.includes('#f2ead9'), 'HTML must use Freeport warm paper #f2ead9');
  assert.ok(html.includes('#f4c886'), 'HTML must use Freeport apricot #f4c886');

  // Required presets and A/B toggles present in HTML controls
  for (const preset of ['noon', 'dusk', 'night', 'rain']) {
    assert.ok(
      html.includes(`data-preset="${preset}"`),
      `HTML control dock must include preset button for "${preset}"`
    );
  }
  for (const controlId of ['btn-warm-lights', 'btn-shadows', 'btn-quality', 'metric-fps', 'metric-lamps', 'metric-shadows', 'metric-draws']) {
    assert.ok(html.includes(`id="${controlId}"`), `HTML must include #${controlId}`);
  }
  assert.ok(
    html.includes('src="/src/dev/lightingPreviewApp.js"'),
    'HTML must boot /src/dev/lightingPreviewApp.js as an ES module'
  );
});

test('L11-02 engine linkage & syntax check: imports real WarmLightPool, VoxelMesherAndShaders, SceneRenderer3D, VoxelCraftKernel, and PackLoader', () => {
  // Syntax check via node --check
  execFileSync(process.execPath, ['--check', APP_PATH], {
    cwd: REPO_ROOT,
    stdio: 'pipe',
  });

  const js = fs.readFileSync(APP_PATH, 'utf8');
  assert.ok(js.includes("from '../engine/SceneRenderer3D.js'"), 'Must import real SceneRenderer3D');
  assert.ok(js.includes("from '../engine/WarmLightPool.js'"), 'Must import real WarmLightPool');
  assert.ok(
    js.includes("from '../engine/VoxelMesherAndShaders.js'"),
    'Must import real VoxelMesherAndShaders'
  );
  assert.ok(
    js.includes("from '../core/VoxelCraftKernel.js'"),
    'Must import real VoxelCraftKernel'
  );
  assert.ok(
    js.includes("from '../engine/hybrid/HeightFogAndAtmosphereUpgrade.js'"),
    'Must import real HeightFogAndAtmosphereUpgrade'
  );
  assert.ok(js.includes("from '../content/packs/PackLoader.js'"), 'Must import real PackLoader');
  assert.ok(js.includes('createVoxelPBRMaterial'), 'Must use createVoxelPBRMaterial');
  assert.ok(js.includes('createVoxelEmissiveMaterial'), 'Must use createVoxelEmissiveMaterial');
});

test('L11-02 presets & URL parameter parsing support noon, dusk, night, rain, chrome=0, and A/B toggles', async () => {
  const mod = await import('../../../src/dev/lightingPreviewApp.js');
  const { LIGHTING_PRESETS, LIGHTING_PRESET_ORDER, parsePreviewUrlParams } = mod;

  assert.deepEqual(LIGHTING_PRESET_ORDER, ['noon', 'dusk', 'night', 'rain']);
  for (const id of LIGHTING_PRESET_ORDER) {
    const p = LIGHTING_PRESETS[id];
    assert.ok(p, `Preset "${id}" must exist`);
    assert.equal(p.id, id);
    assert.equal(p.sunDirection.length, 3);
    assert.ok(typeof p.sunIntensity === 'number' && p.sunIntensity > 0);
    assert.ok(typeof p.exposure === 'number' && p.exposure >= 0.9 && p.exposure <= 1.1);
  }

  assert.equal(LIGHTING_PRESETS.noon.warmLightStrength, 0);
  assert.ok(LIGHTING_PRESETS.dusk.warmLightStrength >= 0.85, 'Dusk must activate WarmLightPool');
  assert.ok(LIGHTING_PRESETS.night.warmLightStrength >= 0.95, 'Night must activate WarmLightPool at full strength');
  assert.ok(LIGHTING_PRESETS.rain.wetness >= 0.8, 'Post-rain must drive high surface wetness gloss');
  assert.ok(LIGHTING_PRESETS.rain.warmLightStrength >= 0.65, 'Post-rain must activate warm street lantern reflections');

  assert.deepEqual(parsePreviewUrlParams('?preset=noon&chrome=0&warm=0&shadows=0&quality=high&orbit=1'), {
    preset: 'noon',
    chrome: false,
    warmLights: false,
    shadows: false,
    qualityTier: 'high',
    autoOrbit: true,
  });
  assert.equal(parsePreviewUrlParams('?preset=dusk').preset, 'dusk');
  assert.equal(parsePreviewUrlParams('?preset=night').preset, 'night');
  assert.equal(parsePreviewUrlParams('?preset=rain').preset, 'rain');
  assert.equal(parsePreviewUrlParams('').preset, 'dusk');
  assert.equal(parsePreviewUrlParams('').chrome, true);
});

test('L11-02 diorama voxel geometry builders produce Baked-AO craft meshes, 1.75m hero, and WarmLightPool anchors', async () => {
  const [appMod, mesherMod, warmMod, packMod] = await Promise.all([
    import('../../../src/dev/lightingPreviewApp.js'),
    import('../../../src/engine/VoxelMesherAndShaders.js'),
    import('../../../src/engine/WarmLightPool.js'),
    import('../../../src/content/packs/PackLoader.js'),
  ]);

  // 1. Cobblestone plaza MicroVoxelVolume with aCavity & aMetal
  const plazaSpec = appMod.buildPlazaMicroVoxelVolume();
  const plazaMeshed = mesherMod.buildGreedyVoxelGeometry(
    plazaSpec.volume,
    plazaSpec.voxelSize,
    plazaSpec.originOffset
  );
  assert.ok(plazaMeshed.geometry.getAttribute('position').count > 1000, 'Plaza must generate rich voxel geometry');
  assert.ok(plazaMeshed.geometry.getAttribute('aCavity'), 'Plaza geometry must carry aCavity AO attribute');
  assert.ok(plazaMeshed.geometry.getAttribute('aMetal'), 'Plaza geometry must carry aMetal attribute');
  plazaMeshed.geometry.dispose();

  // 2. VoxelCraftKernel Baked-AO stone fountain & arch
  const fountainMeshed = appMod.buildBakedAoFountainGrid().meshWithBakedAO({ aoStrength: 1.0 });
  assert.equal(fountainMeshed.stats.hasBakedAO, true);
  assert.ok(
    fountainMeshed.stats.aoModulatedVertexRatio > 0.3,
    `Fountain must exhibit strong Baked AO modulation (got ${fountainMeshed.stats.aoModulatedVertexRatio})`
  );
  assert.ok(fountainMeshed.stats.vertexCount > 1500, 'Fountain should be richly sculpted');

  // 3. VoxelCraftKernel Baked-AO layered harbor tree
  const treeMeshed = appMod.buildBakedAoHarborTreeGrid().meshWithBakedAO({ aoStrength: 1.0 });
  assert.equal(treeMeshed.stats.hasBakedAO, true);
  assert.ok(
    treeMeshed.stats.aoModulatedVertexRatio > 0.3,
    `Tree must exhibit strong Baked AO modulation (got ${treeMeshed.stats.aoModulatedVertexRatio})`
  );
  const treeHeight = treeMeshed.bounds.max.y - treeMeshed.bounds.min.y;
  assert.ok(treeHeight >= 4.5 && treeHeight <= 6.2, `Tree height should be ~5.3m (got ${treeHeight.toFixed(2)}m)`);

  // 4. Exact 1.75m hero traveler silhouette
  const heroMeshed = appMod.buildHeroSilhouetteGrid().meshWithBakedAO({ aoStrength: 1.0 });
  const heroHeight = heroMeshed.bounds.max.y - heroMeshed.bounds.min.y;
  assert.ok(
    Math.abs(heroHeight - 1.75) < 0.06,
    `Hero silhouette height must be 1.75m (got ${heroHeight.toFixed(3)}m)`
  );

  // 5. Micro-voxel street lantern registers warm anchor(s) in WarmLightPool.bakeLampAnchors
  const lanternSpec = appMod.buildStreetLanternVolume();
  const lanternMeshed = mesherMod.buildGreedyVoxelGeometry(
    lanternSpec.volume,
    lanternSpec.voxelSize,
    lanternSpec.originOffset
  );
  assert.ok(lanternMeshed.emissiveGeometry, 'Street lantern must produce emissiveGeometry');
  const anchors = warmMod.bakeLampAnchors(lanternMeshed.emissiveGeometry);
  assert.ok(anchors.length >= 3, 'Street lantern emissive geometry must register >= 1 WarmLightPool anchor');
  assert.equal(appMod.STREET_LANTERN_PLACEMENTS.length, 4, 'Diorama must place 4 street lanterns for all 4 pool slots');
  lanternMeshed.geometry.dispose();
  lanternMeshed.emissiveGeometry.dispose();

  // 6. Track C PackLoader loads Freeport landmark pack and builds both showcase buildings cleanly
  const loader = new packMod.PackLoader({ sessionId: 'test-lighting-preview' });
  try {
    const rec = await loader.loadPack(appMod.FREEPORT_SHOWCASE_PACK_ID);
    const dummyMaterials = { pbr: null, emissive: null };
    for (const placement of appMod.LANDMARK_PLACEMENTS) {
      const entry = rec.entries.find((e) => e.id === placement.entryId);
      assert.ok(entry, `Landmark "${placement.entryId}" must exist in ${appMod.FREEPORT_SHOWCASE_PACK_ID}`);
      const full = entry.buildVisual({ variantSeed: 909 });
      const live = appMod.convertLandmark(full, dummyMaterials);
      assert.ok(live.geometries.length > 0);
      assert.equal(live.geometries.length, full.object3D.buffers.length);
      assert.equal(live.geometries.reduce((n,g)=>n+g.attributes.position.count,0), full.stats.vertexCount);
      for (const g of live.geometries) g.dispose();
      full.dispose();

      const handle = entry.buildVisual({ variantSeed: 909, contractBudget:true });
      const converted = appMod.convertLandmark(handle, dummyMaterials);
      assert.ok(converted.geometries.length >= 3, `Landmark "${placement.entryId}" must convert multiple submeshes`);
      for (const g of converted.geometries) g.dispose();
      handle.dispose();
    }
  } finally {
    loader.dispose();
  }
});

test('L11-02 engineering gates: scan-modules (--no-write) and copy/IP scanner pass cleanly', () => {
  const scanOut = execFileSync(
    process.execPath,
    ['scripts/engineering/scan-modules.mjs', '--no-write', '--json'],
    { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }
  );
  const report = JSON.parse(scanOut);
  const circularCount = Array.isArray(report.circularDependencies)
    ? report.circularDependencies.length
    : Number(report.summary?.circularDependencyCount ?? 0);
  assert.equal(circularCount, 0, 'scan-modules must report zero circular dependencies');

  const modEntry =
    report.modules && typeof report.modules === 'object'
      ? report.modules['src/dev/lightingPreviewApp.js']
      : null;
  assert.ok(modEntry, 'scan-modules must index src/dev/lightingPreviewApp.js');
  assert.ok(
    Array.isArray(modEntry.staticImports) &&
      modEntry.staticImports.includes('src/engine/WarmLightPool.js') &&
      modEntry.staticImports.includes('src/engine/VoxelMesherAndShaders.js') &&
      modEntry.staticImports.includes('src/core/VoxelCraftKernel.js'),
    'scan-modules staticImports must include WarmLightPool, VoxelMesherAndShaders, and VoxelCraftKernel'
  );
  const unresolvedForPreview = (report.unresolvedImports || []).filter(
    (entry) => entry?.from === 'src/dev/lightingPreviewApp.js'
  );
  assert.equal(unresolvedForPreview.length, 0, 'lightingPreviewApp.js must have zero unresolved imports');

  execFileSync(
    process.execPath,
    ['scripts/engineering/check-copy-and-ip.mjs', '--strict', 'src/dev/lightingPreviewApp.js'],
    { cwd: REPO_ROOT, stdio: 'pipe' }
  );
});

test('L11-02 Vite transform verification: /src/dev/lightingPreviewApp.js transforms cleanly', async () => {
  const { createServer } = await import('vite');
  const server = await createServer({
    root: REPO_ROOT,
    configFile: false,
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    server: {
      middlewareMode: true,
      hmr: false,
      watch: null,
    },
  });
  try {
    const transformed = await server.transformRequest('/src/dev/lightingPreviewApp.js');
    assert.ok(transformed && typeof transformed.code === 'string', 'Vite must transform lightingPreviewApp.js');
    assert.ok(transformed.code.includes('LightingPreviewApp'), 'Transformed code must export LightingPreviewApp');
    assert.ok(transformed.code.includes('WarmLightPool'), 'Transformed code must retain WarmLightPool reference');
  } finally {
    await server.close();
  }
});
