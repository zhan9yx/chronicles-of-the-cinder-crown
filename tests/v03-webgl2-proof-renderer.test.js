import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  parseCliArgs,
  resolveRepoRoots,
  resolveThreeRoot,
  resolveAssetPath,
  resolveViewmodelGlbs,
  resolvePlaywrightRuntime,
  buildDemoCourtyardScene,
  renderDesktopFpProof,
} from '../scripts/engineering/render-desktop-fp-proof.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const DELIVERABLE_FILES = [
  'scripts/engineering/render-desktop-fp-proof.mjs',
  'scripts/engineering/lib/webgl2-proof-template.html',
  'scripts/engineering/lib/freeport-hud-overlay.css',
  'tests/v03-webgl2-proof-renderer.test.js',
];

function readPngHeader(pngPath) {
  const buf = fs.readFileSync(pngPath);
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < sig.length; i += 1) {
    assert.equal(buf[i], sig[i], `PNG signature byte ${i} mismatch`);
  }
  return {
    bytes: buf.byteLength,
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function buildMinimalGodotDump(tmpDir, glbAbsPath) {
  // Build a valid binary meshes.bin with 4 quads (CapitalTerraceMesh, SeedTerrainStreamer,
  // HarborBayWaterSurface, HydroWaterfallVolume) using Godot CW triangle indices.
  const chunks = [];
  let offset = 0;
  const pushF32 = (arr) => {
    const f = new Float32Array(arr);
    const b = Buffer.from(f.buffer, f.byteOffset, f.byteLength);
    const ref = { off: offset, count: f.length };
    chunks.push(b);
    offset += b.byteLength;
    return ref;
  };
  const pushU32 = (arr) => {
    const u = new Uint32Array(arr);
    const b = Buffer.from(u.buffer, u.byteOffset, u.byteLength);
    const ref = { off: offset, count: u.length };
    chunks.push(b);
    offset += b.byteLength;
    return ref;
  };

  const makeQuadSurface = (verts, nrm, color, uv, translucent = false) => ({
    pos: pushF32(verts),
    nrm: pushF32(nrm),
    uv: pushF32(uv),
    col: pushF32([...color, ...color, ...color, ...color]),
    idx: pushU32([0, 2, 1, 0, 3, 2]), // Godot CW winding
    mat: { color: [...color, 1.0], use_vcol: true, translucent, double_sided: false },
  });

  const idXform = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  const dump = {
    array_meshes: [
      {
        tag: 'capital',
        name: 'CapitalTerraceMesh',
        xform: idXform,
        bounds_min: [-12, -1, -24],
        bounds_max: [12, 1, 6],
        surfaces: [
          makeQuadSurface(
            [-12, 0, 6, 12, 0, 6, 12, 0, -24, -12, 0, -24],
            [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
            [0.58, 0.52, 0.44],
            [2, 0.25, 2, 0.25, 2, 0.25, 2, 0.25],
            false
          ),
        ],
      },
      {
        tag: 'terrain',
        name: 'SeedTerrainStreamer_Chunk_0_0',
        xform: idXform,
        bounds_min: [-30, 0, -60],
        bounds_max: [30, 12, -24],
        surfaces: [
          makeQuadSurface(
            [-30, 0, -24, 30, 0, -24, 30, 12, -60, -30, 12, -60],
            [0, 0.85, 0.52, 0, 0.85, 0.52, 0, 0.85, 0.52, 0, 0.85, 0.52],
            [0.34, 0.48, 0.25],
            [0, 0, 1, 0, 1, 1, 0, 1],
            false
          ),
        ],
      },
      {
        tag: 'water',
        name: 'HarborBayWaterSurface',
        xform: idXform,
        bounds_min: [-8, 0.2, -20],
        bounds_max: [-4, 0.4, 2],
        surfaces: [
          makeQuadSurface(
            [-8, 0.25, 2, -4, 0.25, 2, -4, 0.25, -20, -8, 0.25, -20],
            [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
            [0.14, 0.54, 0.64],
            [0, 0, 1, 0, 1, 1, 0, 1],
            true
          ),
        ],
      },
      {
        tag: 'waterfall',
        name: 'HydroWaterfallVolume',
        xform: idXform,
        bounds_min: [-7.5, 0, -20.5],
        bounds_max: [-4.5, 6, -19.5],
        surfaces: [
          makeQuadSurface(
            [-7.5, 6, -20, -4.5, 6, -20, -4.5, 0, -20, -7.5, 0, -20],
            [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
            [0.85, 0.94, 0.98],
            [0, 0, 1, 0, 1, 1, 0, 1],
            true
          ),
        ],
      },
    ],
    multimeshes: [],
    hydrated_assets: glbAbsPath
      ? [{ glb_abs_path: glbAbsPath, root_transform: [1, 0, 0, 0, 1, 0, 0, 0, 1, 1.5, 0, -14.0] }]
      : [],
    shots: [
      {
        filename: 'scene_dump_proof.png',
        camPos: [0.0, 1.62, 2.0],
        camTarget: [-1.5, 1.8, -16.0],
        fovDeg: 72,
        hudOverrides: {
          district_name_zh: '水磨坊',
          active_slot: 2,
          bucket_liters: 18.0,
          prompt_text: '[E] 倾倒清水 - 驱动水磨坊石槽',
        },
      },
    ],
  };

  const dumpJsonPath = path.join(tmpDir, 'scene.json');
  const dumpBinPath = path.join(tmpDir, 'meshes.bin');
  fs.writeFileSync(dumpJsonPath, JSON.stringify(dump));
  fs.writeFileSync(dumpBinPath, Buffer.concat(chunks));
  return { dumpJsonPath, dumpBinPath };
}

test('Freeport at Sundown CSS invariants: zero blur, zero !important, authentic tokens', () => {
  const cssPath = path.join(REPO_ROOT, 'scripts/engineering/lib/freeport-hud-overlay.css');
  const css = fs.readFileSync(cssPath, 'utf8');
  const tokensCss = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/design/tokens.css'), 'utf8');

  assert.equal(/backdrop-filter\s*:/i.test(css), false, 'Must have strictly ZERO backdrop-filter');
  assert.equal(/\bblur\s*\(/i.test(css), false, 'Must have strictly ZERO CSS blur()');
  assert.equal(/!important/i.test(css), false, 'Must have strictly ZERO !important');

  const plate = css.match(/^\s*--hud-plate\s*:\s*([^;]+);/m)?.[1].trim();
  assert.ok(plate, 'Expected the HUD plate color declaration');
  const rgba = plate.match(/^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d*\.?\d+)\s*\)$/i);
  if (rgba) {
    const [red, green, blue, alpha] = rgba.slice(1).map(Number);
    assert.deepEqual([red, green, blue, Math.round(alpha * 255)], [7, 28, 37, 0xed]);
  } else {
    assert.equal(plate.toLowerCase(), '#071c25ed');
  }
  assert.match(css, /background:\s*var\(--hud-plate\)\s*;/);

  const declaredTokens = new Set(Array.from(tokensCss.matchAll(/^\s*(--cc-[\w-]+)\s*:/gm), ([, token]) => token));
  const overlayTokens = new Set(Array.from(css.matchAll(/var\(\s*(--cc-[\w-]+)\s*[),]/g), ([, token]) => token));
  const requiredOverlayTokens = [
    '--cc-night',
    '--cc-ink',
    '--cc-rust',
    '--cc-flame',
    '--cc-ochre',
    '--cc-salt',
    '--cc-mist',
    '--cc-verdigris',
    '--cc-display',
    '--cc-copy',
  ];
  for (const token of requiredOverlayTokens) {
    assert.ok(overlayTokens.has(token), `Expected the Freeport HUD to use ${token}`);
  }
  for (const token of [
    ...overlayTokens,
    '--cc-sea',
    '--cc-paper',
    '--cc-hairline',
    '--cc-rule',
    '--cc-lift',
  ]) {
    assert.ok(declaredTokens.has(token), `Expected ${token} in the shared Freeport theme`);
  }
});

test('WebGL2 template includes PBR GLTFLoader, shadows, sky dome, FogExp2, CrownMark, and all 4 custom shaders', () => {
  const htmlPath = path.join(REPO_ROOT, 'scripts/engineering/lib/webgl2-proof-template.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  for (const marker of [
    '/tokens.css',
    '/freeport-hud-overlay.css',
    'GLTFLoader',
    'PCFSoftShadowMap',
    'FogExp2',
    'HemisphereLight',
    'createSkyDome',
    'createCobbleReliefMaterial',
    'createTriplanarTerrainMaterial',
    'createWaterSurfaceMaterial',
    'createWaterfallVolumeMaterial',
    'patchVoxelAtlasMaterial',
    'pruneToSingleLod',
    'crownMarkSvg',
    'auditFreeportHud',
    'window.__seedProofRenderShot',
  ]) {
    assert.ok(html.includes(marker), `Missing expected WebGL2 template symbol: ${marker}`);
  }
});

test('Character hygiene: 0 spaced middle dots and 0 Unicode emoji across all deliverable files', () => {
  const spacedDot = ' \u00b7 ';
  const emojiRe = /\p{Extended_Pictographic}/u;

  for (const rel of DELIVERABLE_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    assert.equal(content.includes(spacedDot), false, `${rel} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(content), false, `${rel} must not contain Unicode emoji`);
  }
});

test('CLI arg parser maintains full compatibility (--scene, --dump-json, --demo, --width, --height, --slot, --out)', () => {
  const a = parseCliArgs(['--demo', '--width', '1280', '--height', '720', '--slot', '2', '--out', '/tmp/a.png']);
  assert.equal(a.demo, true);
  assert.equal(a.width, 1280);
  assert.equal(a.height, 720);
  assert.equal(a.slot, 2);
  assert.equal(a.outFile, '/tmp/a.png');

  const b = parseCliArgs(['--scene', '/tmp/s.json', '--dump-bin', '/tmp/m.bin', '--out', '/tmp/b.png', '--backend', 'webgl2']);
  assert.equal(b.demo, false);
  assert.equal(b.dumpJson, '/tmp/s.json');
  assert.equal(b.dumpBin, '/tmp/m.bin');
  assert.equal(b.outFile, '/tmp/b.png');
  assert.equal(b.backend, 'webgl2');
});

test('Worktree/main-repo resolution locates Three.js and real catalog .glb viewmodels', () => {
  const roots = resolveRepoRoots();
  assert.ok(roots.length >= 1);
  const threeRoot = resolveThreeRoot(roots);
  assert.ok(threeRoot && fs.existsSync(path.join(threeRoot, 'build', 'three.module.js')), 'Three.js module must resolve');

  const vms = resolveViewmodelGlbs(roots);
  assert.ok(vms.sword && vms.sword.endsWith('c9_wpn_dawn_giltridge_longsword.glb'), 'Sword GLB must resolve');
  assert.ok(vms.bucket && vms.bucket.endsWith('pi_item_wooden_bucket.glb'), 'Bucket GLB must resolve');

  const demo = buildDemoCourtyardScene(roots);
  assert.ok(demo.demoBoxes.length >= 10, 'Demo scene should include cobble, water, waterfall, and terrain meshes');
  assert.ok(demo.dump.hydrated_assets.length >= 5, 'Demo scene should place real catalog/sample GLBs');
});

test('End-to-end strictly headless Chromium WebGL2 demo render produces PBR + shadows + Freeport HUD with 0 overflow and 0 blur', async () => {
  const pw = resolvePlaywrightRuntime();
  assert.equal(pw.available, true, 'Headless Playwright Python runtime must be available');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-v03-webgl2-demo-'));
  const outPath = path.join(tmpDir, 'demo_proof.png');
  try {
    const res = await renderDesktopFpProof({
      demo: true,
      outFile: outPath,
      width: 1280,
      height: 720,
      slot: 1,
      backend: 'webgl2',
    });

    assert.equal(res.backend, 'webgl2');
    assert.equal(res.consoleErrors.length, 0, `Expected 0 console errors, got: ${res.consoleErrors.join('; ')}`);
    assert.equal(res.results.length, 1);

    const meta = res.results[0].meta;
    assert.equal(meta.webgl.isWebGL2, true, 'Must render via real WebGL2 context');
    assert.ok(meta.glbCount >= 5, `Expected >= 5 real GLBs rendered, got ${meta.glbCount}`);
    assert.ok(meta.tris > 50000, `Expected rich PBR geometry (>50k tris), got ${meta.tris}`);
    assert.ok(meta.shaderCounts.cobble >= 1, 'Cobble shader must be active');
    assert.ok(meta.shaderCounts.terrain >= 1, 'Terrain shader must be active');
    assert.ok(meta.shaderCounts.water >= 1, 'Water shader must be active');
    assert.ok(meta.shaderCounts.waterfall >= 1, 'Waterfall shader must be active');
    assert.equal(meta.viewmodel.slotId, 'sword');
    assert.ok(meta.viewmodel.loadedViewmodelGlbs.length >= 1, 'Real 1P sword GLB must be loaded');

    assert.equal(meta.hudAudit.overflowCount, 0, `HUD text overflow detected: ${JSON.stringify(meta.hudAudit.overflows)}`);
    assert.equal(meta.hudAudit.blurViolations, 0, 'Strictly ZERO backdrop-filter / blur violations allowed');
    assert.equal(meta.hudAudit.overlapCount, 0, 'HUD islands must have 0 pairwise overlaps');
    assert.equal(meta.hudAudit.folioBg, 'rgb(241, 230, 202)', 'Quest folio must use Freeport warm-paper #f1e6ca');
    assert.ok(meta.hudAudit.plateBg.startsWith('rgba(7, 28, 37'), `Vitals plate must use deep-teal #071c25ed, got ${meta.hudAudit.plateBg}`);

    const hdr = readPngHeader(outPath);
    assert.equal(hdr.width, 1280);
    assert.equal(hdr.height, 720);
    assert.ok(hdr.bytes > 100000, `Rendered WebGL2 PNG should be rich (>100KB), got ${hdr.bytes}B`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('End-to-end --scene dump mode hydrates Godot ArrayMeshes, custom shaders, hydrated GLBs, and Slot 2 bucket GLB', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-v03-webgl2-dump-'));
  try {
    const fountainGlb = resolveAssetPath('c9_blp_fountain_atrium_courtyard.glb');
    const { dumpJsonPath, dumpBinPath } = buildMinimalGodotDump(tmpDir, fountainGlb);
    const outPath = path.join(tmpDir, 'scene_dump_out.png');

    const res = await renderDesktopFpProof(parseCliArgs([
      '--scene', dumpJsonPath,
      '--dump-bin', dumpBinPath,
      '--out', outPath,
      '--width', '1280',
      '--height', '720',
      '--slot', '2',
      '--backend', 'webgl2',
    ]));

    assert.equal(res.backend, 'webgl2');
    assert.equal(res.consoleErrors.length, 0);
    const meta = res.results[0].meta;
    assert.equal(meta.shaderCounts.cobble, 1);
    assert.equal(meta.shaderCounts.terrain, 1);
    assert.equal(meta.shaderCounts.water, 1);
    assert.equal(meta.shaderCounts.waterfall, 1);
    assert.equal(meta.glbCount, fountainGlb ? 1 : 0);
    assert.equal(meta.viewmodel.slotId, 'bucket');
    assert.ok(meta.viewmodel.loadedViewmodelGlbs.length >= 1, 'Real 1P wooden bucket GLB must load for slot 2');
    assert.equal(meta.hudAudit.overflowCount, 0);
    assert.equal(meta.hudAudit.blurViolations, 0);

    const hdr = readPngHeader(outPath);
    assert.equal(hdr.width, 1280);
    assert.equal(hdr.height, 720);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Graceful CPU fallback backend (--backend cpu) still renders valid PNG', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-v03-cpu-fallback-'));
  const outPath = path.join(tmpDir, 'cpu_fallback.png');
  try {
    const res = await renderDesktopFpProof({
      demo: true,
      outFile: outPath,
      width: 640,
      height: 360,
      backend: 'cpu',
    });
    assert.equal(res.backend, 'cpu-fallback');
    const hdr = readPngHeader(outPath);
    assert.equal(hdr.width, 640);
    assert.equal(hdr.height, 360);
    assert.ok(hdr.bytes > 1000);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
