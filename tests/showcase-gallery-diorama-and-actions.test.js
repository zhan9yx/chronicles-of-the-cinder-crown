/**
 * @file tests/showcase-gallery-diorama-and-actions.test.js
 * Automated verification suite for the upgraded 3D Asset Gallery:
 *   1. Pre-baked static natural meadow diorama binary & manifest integrity,
 *      compact payload budget, determinism, flat r <= 14.5m clearing, and zero obstacles inside r < 15.5m
 *   2. Zero runtime procedural worldgen imports in assetViewerApp.js & GalleryBackdropDiorama.js,
 *      clean relative asset URL resolution for localhost + GitHub Pages, and large-building auto-clearance
 *   3. Bright natural sky & calibrated lighting presets preserving L10-04 labels
 *   4. External always-visible StageActionBar state machine (prev/next/wrap/pause/readout) & DOM placement
 *   5. Strict showcase hygiene (zero backdrop-filter, blur(), !important, emoji, spaced middle-dot, Copy/IP)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  GALLERY_DIORAMA_MAGIC,
  GALLERY_DIORAMA_VERSION,
  DEFAULT_CLEARING_FLOOR_Y,
  resolveGalleryDioramaAssetUrl,
  computeDioramaAutoClearanceScale,
  decodeGalleryDioramaBinary,
  buildDioramaMeshesFromDecoded,
} from '../src/dev/showcase/GalleryBackdropDiorama.js';
import { StageActionBarState } from '../src/dev/showcase/StageActionBar.js';
import { STUDIO_LIGHT_PRESETS, parseViewerUrlParams } from '../src/dev/assetViewerApp.js';
import { bakeGalleryDiorama } from '../scripts/showcase/bake-gallery-diorama.mjs';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const BIN_PATH = path.join(REPO_ROOT, 'public/art/gallery-diorama.bin');
const MANIFEST_PATH = path.join(REPO_ROOT, 'public/art/gallery-diorama.json');

function hexLuminance(hex) {
  const r = ((hex >>> 16) & 255) / 255;
  const g = ((hex >>> 8) & 255) / 255;
  const b = (hex & 255) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

test('Baked Gallery Diorama: static binary exists, compact payload, deterministic hash, flat clearing & obstacle-free core', () => {
  assert.equal(fs.existsSync(BIN_PATH), true, 'public/art/gallery-diorama.bin must exist');
  assert.equal(fs.existsSync(MANIFEST_PATH), true, 'public/art/gallery-diorama.json must exist');

  const binBuf = fs.readFileSync(BIN_PATH);
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

  assert.ok(binBuf.byteLength > 10_000, 'Baked binary should contain substantial geometry');
  assert.ok(binBuf.byteLength <= 500 * 1024, `Raw binary must be <= 500 KB (got ${binBuf.byteLength} bytes)`);

  const gzLen = zlib.gzipSync(binBuf, { level: 9 }).byteLength;
  assert.ok(gzLen <= 180 * 1024, `Gzip binary must be <= 180 KB (got ${gzLen} bytes)`);

  const actualSha = crypto.createHash('sha256').update(binBuf).digest('hex');
  assert.equal(actualSha, manifest.sha256, 'Manifest SHA-256 must match public/art/gallery-diorama.bin');
  assert.ok(Array.isArray(manifest.worldgenModulesReused) && manifest.worldgenModulesReused.length >= 4);

  // Determinism proof: offline re-bake matches disk binary byte-for-byte
  const rebaked = bakeGalleryDiorama({ writeFiles: false });
  assert.equal(rebaked.manifest.sha256, actualSha, 'Offline bake script must be bit-for-bit deterministic');
  assert.equal(rebaked.binary.byteLength, binBuf.byteLength);

  // Decode and assemble into 2 merged indexed Three.js draw calls
  const decoded = decodeGalleryDioramaBinary(binBuf);
  assert.equal(decoded.header.magic, GALLERY_DIORAMA_MAGIC);
  assert.equal(decoded.header.version, GALLERY_DIORAMA_VERSION);
  assert.ok(decoded.header.clearingFlatRadiusM >= 14.5);
  assert.ok(decoded.header.obstacleClearRadiusM >= 15.5);

  const built = buildDioramaMeshesFromDecoded(decoded);
  try {
    assert.ok(built.stats.drawCalls >= 1 && built.stats.drawCalls <= 2, 'Runtime diorama must stay within 1-2 draw calls');
    assert.ok(built.terrainMesh && built.propsMesh);
    assert.equal(built.terrainMesh.receiveShadow, true);

    // Verify flat central clearing (r <= 14.5m) at y = -0.025m
    const tPos = built.terrainMesh.geometry.getAttribute('position');
    let clearingVertCount = 0;
    let maxClearingDy = 0;
    for (let i = 0; i < tPos.count; i += 1) {
      const r = Math.hypot(tPos.getX(i), tPos.getZ(i));
      if (r <= 14.5 + 1e-3) {
        clearingVertCount += 1;
        const dy = Math.abs(tPos.getY(i) - DEFAULT_CLEARING_FLOOR_Y);
        if (dy > maxClearingDy) maxClearingDy = dy;
      }
    }
    assert.ok(clearingVertCount >= 300, 'Expected dense flat clearing vertices');
    assert.ok(maxClearingDy < 0.005, `Central clearing must remain flat at -0.025m (maxDy=${maxClearingDy})`);

    // Verify ZERO prop/obstacle vertices inside r < 15.5m
    const pPos = built.propsMesh.geometry.getAttribute('position');
    let minPropRadius = Infinity;
    for (let i = 0; i < pPos.count; i += 1) {
      const r = Math.hypot(pPos.getX(i), pPos.getZ(i));
      if (r < minPropRadius) minPropRadius = r;
    }
    assert.ok(
      minPropRadius >= 15.5,
      `ZERO obstacles/trees/rocks allowed inside r < 15.5m (found min radius ${minPropRadius.toFixed(3)}m)`
    );
  } finally {
    built.dispose();
  }
});

test('Zero Runtime Procedural Worldgen, Relative URL Resolution & Large-Building Auto-Clearance', () => {
  const loaderSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/GalleryBackdropDiorama.js'), 'utf8');
  const viewerSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewerApp.js'), 'utf8');

  for (const [label, src] of [
    ['GalleryBackdropDiorama.js', loaderSrc],
    ['assetViewerApp.js', viewerSrc],
  ]) {
    const clean = src.replace(/\/\*[\s\S]*?\*\//g, '');
    assert.equal(
      /from\s+['"][^'"]*\/world\//.test(clean),
      false,
      `${label} must NEVER import src/world/** procedural worldgen at runtime`
    );
  }

  // Relative asset URL resolution works identically on Vite dev & GitHub Pages subpath
  assert.equal(
    resolveGalleryDioramaAssetUrl('gallery-diorama.bin', 'http://localhost:1420/asset-viewer.html?asset=foo'),
    'http://localhost:1420/art/gallery-diorama.bin'
  );
  assert.equal(
    resolveGalleryDioramaAssetUrl(
      'gallery-diorama.bin',
      'https://zhan9yx.github.io/chronicles-of-the-cinder-crown/asset-viewer.html?asset=bar'
    ),
    'https://zhan9yx.github.io/chronicles-of-the-cinder-crown/art/gallery-diorama.bin'
  );

  // Auto-clearance scaling preserves exact floor elevation while pushing outer ring clear of huge buildings
  const small = computeDioramaAutoClearanceScale(6.0);
  assert.deepEqual(small, { scaleXZ: 1, scaleY: 1, offsetY: 0 });

  const boundary = computeDioramaAutoClearanceScale(13.0);
  assert.deepEqual(boundary, { scaleXZ: 1, scaleY: 1, offsetY: 0 });

  const grand = computeDioramaAutoClearanceScale(18.0, DEFAULT_CLEARING_FLOOR_Y);
  assert.equal(grand.scaleXZ, 1.5);
  assert.ok(grand.scaleY >= 1 && grand.scaleY <= 1.28);
  const worldFloorY = grand.offsetY + grand.scaleY * DEFAULT_CLEARING_FLOOR_Y;
  assert.ok(Math.abs(worldFloorY - DEFAULT_CLEARING_FLOOR_Y) < 1e-6, 'Scaled floor must remain pinned at -0.025m');
});

test('Bright Natural Lighting Presets & Scene URL Param', () => {
  assert.deepEqual(
    STUDIO_LIGHT_PRESETS.map((p) => p.label),
    ['白昼工坊', '暮金斜照', '夜间验窗', '中性检视']
  );

  const daylight = STUDIO_LIGHT_PRESETS[0];
  assert.equal(daylight.id, 'daylight_workshop');
  assert.equal(daylight.showDioramaDefault, true);
  assert.ok(hexLuminance(daylight.skyZenith) > 0.55, 'Daylight sky zenith must be bright clear blue');
  assert.ok(hexLuminance(daylight.skyHorizon) > 0.8, 'Daylight sky horizon must be sunlit pale azure');
  assert.ok(hexLuminance(daylight.bg) > 0.75, 'Daylight scene bg must no longer be pitch-black studio void');

  const neutral = STUDIO_LIGHT_PRESETS.find((p) => p.id === 'neutral_inspect');
  assert.equal(neutral.showDioramaDefault, false);
  assert.ok(hexLuminance(neutral.bg) > 0.8, 'Neutral inspect studio backdrop must be clean bright light grey');

  assert.equal(parseViewerUrlParams('?scene=0').scene, false);
  assert.equal(parseViewerUrlParams('?scene=1').scene, true);
  assert.equal(parseViewerUrlParams('').scene, null);
});

test('StageActionBarState: prev/next wrap, direct jump, pause/play toggle & zero spaced middle-dot', () => {
  const bar = new StageActionBarState();
  assert.equal(bar.isVisible(), false);

  const selectedLog = [];
  const actions = ['待机', '行走', '奔跑', '攻击', '特技', '咬击'].map((label, i) => ({
    id: `act_${i}`,
    label,
    resumesPlayback: true,
    onSelect: (item) => selectedLog.push(item.label),
  }));

  bar.configure({ mode: 'actions', items: actions, initialIndex: 0, canPause: true, paused: false });
  assert.equal(bar.isVisible(), true);
  assert.equal(bar.formatReadout().text, '待机 1/6');
  assert.equal(bar.formatReadout().text.includes(' \u00b7 '), false);
  assert.equal(bar.getPauseLabel(), '暂停');

  // Toggle pause -> 播放, stepping action resumes playback automatically
  assert.equal(bar.togglePause(), true);
  assert.equal(bar.getPauseLabel(), '播放');

  bar.next();
  assert.equal(bar.activeIndex, 1);
  assert.equal(bar.formatReadout().text, '行走 2/6');
  assert.equal(bar.paused, false);
  assert.equal(bar.getPauseLabel(), '暂停');

  // Prev wraps from index 0 to last item (index 5)
  bar.selectIndex(0);
  bar.prev();
  assert.equal(bar.activeIndex, 5);
  assert.equal(bar.formatReadout().text, '咬击 6/6');

  // Next wraps from last item back to index 0
  bar.next();
  assert.equal(bar.activeIndex, 0);
  assert.equal(bar.formatReadout().text, '待机 1/6');
  assert.deepEqual(selectedLog, ['行走', '待机', '咬击', '待机']);

  // Building view presets mode
  bar.configure({
    mode: 'views',
    items: [
      { id: 'v0', label: '外观' },
      { id: 'v1', label: '二层剖切' },
      { id: 'v2', label: '一层剖切' },
    ],
    initialIndex: 0,
    canPause: false,
  });
  assert.equal(bar.mode, 'views');
  assert.equal(bar.canPause, false);
  bar.next();
  assert.equal(bar.formatReadout().text, '二层剖切 2/3');

  // Clear hides cleanly for static props
  bar.clear();
  assert.equal(bar.isVisible(), false);
  assert.equal(bar.mode, 'hidden');
});

test('External StageActionBar DOM Placement & Strict Showcase Hygiene Across All New Files', () => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'asset-viewer.html'), 'utf8');

  // StageActionBar MUST sit OUTSIDE #gallery-control-sheet
  const sabPos = html.indexOf('id="stage-action-bar"');
  const sheetPos = html.indexOf('id="gallery-control-sheet"');
  assert.ok(sabPos > 0, 'asset-viewer.html must mount #stage-action-bar');
  assert.ok(sheetPos > 0, 'asset-viewer.html must keep #gallery-control-sheet');
  assert.ok(sabPos < sheetPos, '#stage-action-bar must be mounted directly on the viewport outside #gallery-control-sheet');

  for (const id of [
    'id="btn-action-prev"',
    'id="btn-action-next"',
    'id="btn-action-playpause"',
    'id="stage-action-current"',
    'id="stage-action-chips"',
    'id="btn-natural-scene"',
  ]) {
    assert.ok(html.includes(id), `asset-viewer.html missing external stage control: ${id}`);
  }

  for (const rel of [
    'src/dev/showcase/GalleryBackdropDiorama.js',
    'src/dev/showcase/StageActionBar.js',
    'scripts/showcase/bake-gallery-diorama.mjs',
  ]) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/backdrop-?filter/i.test(content), false, `Forbidden backdrop-filter in ${rel}`);
    assert.equal(/blur\s*\(/i.test(content), false, `Forbidden blur() in ${rel}`);
    assert.equal(/!important/i.test(content), false, `Forbidden !important in ${rel}`);
    assert.equal(content.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    assert.equal(/EffectComposer|UnrealBloomPass|ShaderPass/i.test(content), false, `Postprocessing forbidden in ${rel}`);

    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`);

    const ipIssues = scanSourceForCopyAndIp(content, rel);
    assert.equal(ipIssues.length, 0, `Copy/IP issues in ${rel}: ${JSON.stringify(ipIssues)}`);
  }
});
