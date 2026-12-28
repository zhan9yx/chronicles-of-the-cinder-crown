/**
 * @file tests/showcase-liquid-glass-ui.test.js
 * Comprehensive automated verification suite for Track C3:
 *   1. Apple Liquid Glass CSS & radically simplified layout in `asset-viewer.html`
 *   2. 6-category player-facing taxonomy across all 109 packs / 2,801 entries
 *   3. Zero version/wave/internal prefix jargon + zero emoji / spaced middle-dot
 *   4. Adaptive light/dark glass tone synced to studio lighting presets
 *   5. Standalone `expressionSpec` & `hero_head_standard` expression switcher + eye blink
 *   6. 1-command showcase intake & deploy pipeline (`scripts/showcase/sync-and-deploy-pages.mjs`)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  SHOWCASE_TOP_CATEGORIES,
  SHOWCASE_TOP_CATEGORY_IDS,
  classifyTopCategory,
  getCleanAssetTag,
  matchesTopCategory,
  resolveGlassToneForPreset,
} from '../src/dev/showcase/ShowcaseTaxonomy.js';
import {
  ExpressionSpecController,
  resolveAssetExpressionSpec,
} from '../src/dev/showcase/ExpressionSpecController.js';
import {
  AssetMuseumViewer,
  convertHandleToThreeGroup,
  filterCatalogItems,
  parseViewerUrlParams,
} from '../src/dev/assetViewerApp.js';
import { attachLivingEyeController } from '../src/dev/showcase/Turn24ShowcaseExtensions.js';
import { packSources, readDescriptor } from '../src/core/asset_runtime/PackSources.js';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { readGalleryWorldTags } from '../scripts/build/gallery-world-tags.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import {
  preservePagesArtifacts,
  scanDescriptorMetricsStatus,
  verifyBuiltCatalogIndex,
} from '../scripts/showcase/sync-and-deploy-pages.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

test('Apple Liquid Glass HTML & CSS preserve all legacy IDs, simplify layout, and enforce zero jargon/emoji', () => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'asset-viewer.html'), 'utf8');
  const glassCss = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/liquidGlass.css'), 'utf8');

  // Modern Web Guidance color-scheme + Liquid Glass stylesheet + native popover
  assert.ok(html.includes('<meta name="color-scheme" content="light dark" />'));
  assert.ok(html.includes('/src/dev/showcase/liquidGlass.css'));
  assert.ok(html.includes('id="gallery-control-sheet" popover="auto"'));
  assert.ok(html.includes('id="top-category-bar"'));
  assert.ok(html.includes('id="expression-spec-bar"'));
  assert.ok(html.includes('id="bottom-utility-dock"'));
  assert.ok(html.includes('id="quick-light-group"'));
  assert.ok(html.includes('id="btn-dock-reset"'));
  assert.ok(html.includes('id="btn-dock-annotate"'));
  assert.ok(html.includes('id="world-category-filter"'));
  assert.ok(html.includes('id="world-role-filter"'));
  assert.ok(html.includes('id="world-scale-filter"'));

  // All 6 player-facing category pills present
  for (const cat of SHOWCASE_TOP_CATEGORIES) {
    assert.ok(html.includes(`data-top-category="${cat.id}"`), `Missing top category pill ${cat.id}`);
    assert.ok(html.includes(`>${cat.label}<`), `Missing top category label ${cat.label}`);
  }

  // Preserved legacy IDs tucked cleanly inside the single collapsible settings popover
  const sheetStart = html.indexOf('id="gallery-control-sheet"');
  assert.ok(sheetStart > 0);
  for (const id of [
    'id="capability-select"',
    'id="pack-select"',
    'id="btn-audit12"',
    'id="craft-filter-bar"',
    'id="domain-chips"',
    'id="advanced-settings"',
    'id="toggle-show-nonstandard"',
    'id="toggle-show-replaced"',
    'id="toggle-show-tech-ids"',
    'id="btn-gallery-clear-cache"',
  ]) {
    const pos = html.indexOf(id);
    assert.ok(pos > sheetStart, `${id} must sit cleanly inside #gallery-control-sheet popover`);
  }

  // The single-version policy removes the variant toggle from the UI.
  assert.ok(!html.includes('id="btn-filter-dual-variant"'));
  assert.ok(!html.includes('>主风格<'));
  assert.ok(!html.includes('>风格变体<'));

  // Zero forbidden version/wave/internal prefixes in visible body copy
  const body = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  const visibleText = body.replace(/<[^>]+>/g, ' ');
  assert.equal(/\b(?:v1|v2|v3|p3b|p4s2|p5b|r18|turn|wave)\b/i.test(visibleText), false, `Jargon leaked: ${visibleText}`);
  assert.equal(/版本\s*[12]/.test(visibleText), false, 'Visible UI must not expose 版本 1 / 版本 2');

  // Liquid Glass CSS core primitives & accessibility rules
  assert.ok(glassCss.includes('blur(22px) saturate(185%)'));
  assert.ok(glassCss.includes('backdrop-filter'));
  assert.ok(glassCss.includes('[data-glass-tone="light"]'));
  assert.ok(glassCss.includes('[data-glass-tone="dark"]'));
  assert.ok(glassCss.includes('@starting-style'));
  assert.ok(glassCss.includes('transition-behavior: allow-discrete'));
  assert.ok(glassCss.includes('@supports (position-area: block-end)'));
  assert.ok(glassCss.includes('prefers-reduced-transparency: reduce'));
  assert.ok(glassCss.includes('prefers-contrast: more'));
  assert.ok(glassCss.includes('forced-colors: active'));
  assert.equal(/!important/i.test(glassCss), false, 'liquidGlass.css must not use !important');

  // Balanced CSS braces in liquidGlass.css
  const strippedCss = glassCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal((strippedCss.match(/\{/g) || []).length, (strippedCss.match(/\}/g) || []).length);

  // Strict text hygiene & Copy/IP across all Track C3 new/modified files
  for (const rel of [
    'asset-viewer.html',
    'src/dev/showcase/liquidGlass.css',
    'src/dev/showcase/ShowcaseTaxonomy.js',
    'src/dev/showcase/ExpressionSpecController.js',
    'src/dev/showcase/VirtualAssetList.js',
    'src/dev/showcase/GalleryExperienceController.js',
    'scripts/showcase/sync-and-deploy-pages.mjs',
  ]) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(src, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`);
    assert.equal(src.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    const ipErrors = scanSourceForCopyAndIp(src, rel).filter((x) => x.severity === 'error');
    assert.equal(ipErrors.length, 0, `Copy/IP errors in ${rel}: ${JSON.stringify(ipErrors)}`);
  }
});

test('gallery shortcuts use controlled tags for all enabled packs without mutating underlying categories', async () => {
  assert.deepEqual([...SHOWCASE_TOP_CATEGORY_IDS], ['all', 'buildings', 'characters', 'props', 'gear', 'nature']);
  assert.equal(parseViewerUrlParams('?category=buildings').category, 'buildings');
  assert.equal(parseViewerUrlParams('?category=unknown').category, null);

  const counts = { buildings: 0, characters: 0, props: 0, gear: 0, nature: 0 };
  const worldTagsById = readGalleryWorldTags(REPO_ROOT, { includeWaveExpansion: true });
  const sampleItems = [];
  let total = 0;

  for (const rec of packSources()) {
    const pack = await readDescriptor(rec);
    for (const entry of pack.entries) {
      total += 1;
      const item = { entry, worldTags: worldTagsById.get(entry.id), domain: rec.domain, packId: rec.packId };
      assert.ok(item.worldTags, `Missing controlled tags for ${entry.id}`);
      const top = classifyTopCategory(item);
      assert.ok(Object.prototype.hasOwnProperty.call(counts, top), `Unexpected top category "${top}" for ${entry.id}`);
      counts[top] += 1;
      const tag = getCleanAssetTag(item);
      assert.ok(tag.length >= 2 && tag.length <= 4, `Clean tag for ${entry.id} should be 1 short word, got "${tag}"`);
      assert.equal(/pack_|v[123]|p3b|p4s2/i.test(tag), false, `Noisy tag "${tag}"`);
      if (sampleItems.length < 30 || rec.packId === 'pack_hero_avatar_exemplars') {
        sampleItems.push(item);
      }
    }
  }

  assert.equal(total, worldTagsById.size);
  for (const [key, count] of Object.entries(counts)) {
    assert.ok(count >= 100, `Expected substantial assets in top category "${key}", got ${count}`);
  }

  // The character shortcut includes the explicitly tagged calibration prop.
  const heroHead = sampleItems.find((x) => x.entry.id === 'hero_head_standard');
  assert.ok(heroHead);
  assert.equal(classifyTopCategory(heroHead), 'characters');
  assert.equal(heroHead.worldTags.showcaseGroup, 'prop/calibration');
  assert.equal(getCleanAssetTag(heroHead), '道具');
  assert.equal(classifyTopCategory({ ...heroHead, worldTags: null }), null);
  assert.equal(matchesTopCategory(heroHead, 'characters'), true);
  assert.equal(matchesTopCategory(heroHead, 'buildings'), false);

  // filterCatalogItems supports topCategory filtering cleanly
  const onlyChars = filterCatalogItems(sampleItems, { topCategory: 'characters' });
  assert.ok(onlyChars.length > 0 && onlyChars.every((x) => classifyTopCategory(x) === 'characters'));

  // Adaptive glass tone matches bright vs dusk/night sky presets
  assert.equal(resolveGlassToneForPreset('daylight_workshop'), 'light');
  assert.equal(resolveGlassToneForPreset('neutral_inspect'), 'light');
  assert.equal(resolveGlassToneForPreset('golden_dusk'), 'dark');
  assert.equal(resolveGlassToneForPreset('moonlight'), 'dark');
});

test('Standalone expressionSpec switcher works for hero_head_standard and declarative expressionSpec + eye blink trigger', async () => {
  // 1. Real hero_head_standard exemplar with handle.setExpression + facialExpressions
  const heroRec = packSources().find((r) => r.packId === 'pack_hero_avatar_exemplars');
  assert.ok(heroRec);
  const heroPack = await readDescriptor(heroRec);
  const headEntry = heroPack.entries.find((e) => e.id === 'hero_head_standard');
  assert.ok(headEntry);

  const headHandle = headEntry.buildVisual({ lodLevel: 1 });
  const headCv = convertHandleToThreeGroup(headHandle, false, 1, headEntry);
  try {
    const resolved = resolveAssetExpressionSpec({ entry: headEntry, handle: headHandle });
    assert.ok(resolved);
    assert.deepEqual(
      resolved.choices.map((c) => c.key),
      ['neutral', 'smile', 'angry', 'surprised', 'sleep']
    );

    const ctrl = new ExpressionSpecController({ entry: headEntry, handle: headHandle, converted: headCv });
    assert.equal(ctrl.isSupported(), true);
    const r1 = ctrl.setExpression('surprised');
    assert.equal(r1.ok, true);
    assert.equal(r1.appliedVia, 'handle.setExpression');
    assert.equal(headHandle.getExpression(), 'surprised');
    assert.ok(headHandle.joints.jaw.rotation.x > 0.2, 'Surprised must open hero head jaw');

    const r2 = ctrl.setExpression('angry');
    assert.equal(r2.ok, true);
    assert.ok(headHandle.joints.brow_L.rotation.z < -0.15, 'Angry must furrow hero head brow');
    ctrl.dispose();
  } finally {
    headCv.dispose();
    headHandle.dispose?.();
  }

  // 2. Declarative standalone `expressionSpec` (Skill 22 contract) drives bones and restores rest pose
  const root = new THREE.Group();
  const browL = new THREE.Group();
  browL.name = 'brow_L';
  const jaw = new THREE.Group();
  jaw.name = 'jaw';
  root.add(browL, jaw);

  const synthEntry = {
    id: 'skill22_hero_test',
    name: '星辉旅人',
    expressionSpec: {
      defaultExpression: 'neutral',
      presets: {
        neutral: { labelZh: '平静', bones: { brow_L: { rx: 0, rz: 0 }, jaw: { rx: 0 } } },
        happy: { labelZh: '喜悦', bones: { brow_L: { rx: -0.12, rz: 0.08 }, jaw: { rx: 0.16 } } },
        angry: { labelZh: '愤怒', bones: { brow_L: { rx: 0.14, rz: -0.25 }, jaw: { rx: 0.04 } } },
      },
    },
  };
  const declCtrl = new ExpressionSpecController({
    entry: synthEntry,
    handle: { object3D: root },
    converted: { group: root },
  });
  assert.equal(declCtrl.isSupported(), true);
  assert.deepEqual(
    declCtrl.getChoices().map((c) => [c.key, c.label]),
    [
      ['neutral', '平静'],
      ['happy', '喜悦'],
      ['angry', '愤怒'],
    ]
  );
  const happyRes = declCtrl.setExpression('happy');
  assert.equal(happyRes.ok, true);
  assert.equal(happyRes.appliedVia, 'declarative_pose');
  assert.ok(Math.abs(jaw.rotation.x - 0.16) < 1e-6);
  assert.ok(Math.abs(browL.rotation.z - 0.08) < 1e-6);

  declCtrl.dispose();
  assert.equal(jaw.rotation.x, 0, 'dispose() must restore rest jaw rotation');
  assert.equal(browL.rotation.z, 0, 'dispose() must restore rest brow rotation');

  // 3. LivingCreatureEyeController.triggerBlink closes eyelid on demand cleanly
  const coreRec = packSources().find((r) => r.packId === 'pack_fauna_creature_families_core');
  const corePack = await readDescriptor(coreRec);
  const wolfEntry = corePack.entries.find((e) => e.id === 'cfam_wolf_grey_pack');
  const wolfHandle = wolfEntry.buildVisual({ lodLevel: 1 });
  const wolfCv = convertHandleToThreeGroup(wolfHandle, false, 1, wolfEntry);
  try {
    const eyes = attachLivingEyeController(wolfCv.group, { entry: wolfEntry, handle: wolfHandle });
    assert.equal(eyes.mounted, true);
    assert.equal(eyes.triggerBlink(0.22), true);
    assert.ok(eyes.getState().blinkClosed >= 0.9, 'triggerBlink must visibly close eyelids');
    eyes.dispose();
  } finally {
    wolfCv.dispose();
    wolfHandle.dispose?.();
  }
});

test('1-command showcase:sync script wiring, stale detection, carry-forward preservation, and catalog verification', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['showcase:sync'], 'node scripts/showcase/sync-and-deploy-pages.mjs');

  // Live repo has 0 stale descriptorMetrics.json files
  const liveScan = scanDescriptorMetricsStatus({ root: REPO_ROOT });
  assert.ok(liveScan.totalEnabled >= 100);
  assert.ok(liveScan.trackedCount >= 25);
  assert.deepEqual(liveScan.stalePacks, [], 'Live repo should have 0 stale descriptorMetrics.json');

  // Isolated temp dir test for preservePagesArtifacts & verifyBuiltCatalogIndex
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-showcase-sync-test-'));
  try {
    const prevDir = path.join(tmp, 'prev');
    const outDir = path.join(tmp, 'out');
    fs.mkdirSync(path.join(prevDir, 'assets'), { recursive: true });
    fs.mkdirSync(path.join(prevDir, 'pilot-3d'), { recursive: true });
    fs.mkdirSync(path.join(outDir, 'assets'), { recursive: true });

    fs.writeFileSync(path.join(prevDir, 'assets/old-chunk.js'), 'export const a = 1;');
    fs.writeFileSync(path.join(prevDir, '3d-pilot-viewer.html'), '<html>pilot</html>');
    fs.writeFileSync(path.join(prevDir, 'pilot-3d/sample.glb'), 'glb-bytes');
    fs.writeFileSync(path.join(outDir, 'assets/new-chunk.js'), 'export const b = 2;');

    const carry = preservePagesArtifacts({ previousDir: prevDir, outDir, keep: 2 });
    assert.equal(carry.carriedCount, 1);
    assert.equal(fs.existsSync(path.join(outDir, 'assets/old-chunk.js')), true);
    assert.equal(fs.existsSync(path.join(outDir, '.nojekyll')), true);
    assert.equal(fs.existsSync(path.join(outDir, '3d-pilot-viewer.html')), true);
    assert.equal(fs.existsSync(path.join(outDir, 'pilot-3d/sample.glb')), true);

    // verifyBuiltCatalogIndex catches a silent pack drop accurately
    const fakeManifestPath = path.join(tmp, 'manifest.json');
    fs.writeFileSync(
      fakeManifestPath,
      JSON.stringify({
        schemaVersion: 1,
        contractVersion: 1,
        packs: [
          { packId: 'pack_ok', domain: 'flora', modulePath: './a/index.js', enabled: true },
          { packId: 'pack_dropped', domain: 'flora', modulePath: './b/index.js', enabled: true },
        ],
      })
    );
    fs.writeFileSync(
      path.join(outDir, 'asset-viewer.html'),
      '<meta name="cc-catalog-index" content="./assets/showcase-catalog-index-test.json" />'
    );
    fs.writeFileSync(
      path.join(outDir, 'assets/showcase-catalog-index-test.json'),
      JSON.stringify({
        v: 4,
        entryCount: 3,
        packs: [['pack_ok', 0, 3]],
      })
    );
    const badCheck = verifyBuiltCatalogIndex({ root: tmp, distDir: outDir, manifestPath: fakeManifestPath });
    assert.equal(badCheck.ok, false);
    assert.deepEqual(badCheck.missingPackIds, ['pack_dropped']);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
