/**
 * @file tests/wp/WP-04-04/svg-crest-glyphs.test.js
 * T(04-04): Automated verification suite for WP-04-04 (Track 1 Heraldic & UI Semantic SVG Glyphs,
 * GlyphRegistry, GlyphSpriteSheet, PolychromeIconLibrary compatibility bridge, CLI validator,
 * and 16/20/24/32px review contact sheets).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import {
  GLOBAL_GLYPH_REGISTRY,
  GLOBAL_GLYPH_SPRITE_SHEET,
  GlyphRegistry,
  HERALDIC_GLYPH_CATALOG,
  HERALDIC_GLYPH_CATEGORIES,
  exportGlyphManifest,
  hasGlyph,
  renderGlyphDataUrl,
  renderGlyphSvg,
  toGlyphIconRef,
} from '../../../src/ui/glyphs/index.js';
import * as PolychromeLib from '../../../src/ui/PolychromeIconLibrary.js';
import {
  PREVIEW_SIZES_PX,
  computeGlyphGeometrySignature,
  validateGlyphCatalogAndArtifacts,
  validateSingleGlyphSvg,
} from '../../../scripts/art/validate-glyphs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('T(04-04).1 CLI static validator scripts/art/validate-glyphs.mjs exits with code 0', () => {
  const proc = spawnSync(
    process.execPath,
    [path.join(REPO_ROOT, 'scripts/art/validate-glyphs.mjs'), '--check-only'],
    {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    }
  );
  assert.equal(proc.status, 0, `validate-glyphs.mjs failed:\n${proc.stdout}\n${proc.stderr}`);
  assert.match(proc.stdout, /\[validate-glyphs\] PASS:/);

  const report = validateGlyphCatalogAndArtifacts({ root: REPO_ROOT });
  assert.equal(report.ok, true, JSON.stringify(report.errors));
  assert.ok(report.stats.glyphCount >= 96);
  assert.equal(report.stats.uniqueSilhouettes, report.stats.glyphCount);
  assert.equal(report.stats.categoriesCovered, HERALDIC_GLYPH_CATEGORIES.length);
});

test('T(04-04).2 Per-glyph viewBox, stroke-width, safe-padding bounds, purity, and unique silhouette audit', () => {
  const glyphs = GLOBAL_GLYPH_REGISTRY.listGlyphs();
  assert.ok(glyphs.length >= 96, `Expected >= 96 glyphs, got ${glyphs.length}`);
  assert.equal(glyphs.length, HERALDIC_GLYPH_CATALOG.length);

  const signatures = new Map();
  for (const glyph of glyphs) {
    assert.ok(glyph.viewBox === 24 || glyph.viewBox === 32, `Invalid viewBox on ${glyph.id}`);
    assert.ok(glyph.strokeWidth === 1.5 || glyph.strokeWidth === 2, `Invalid strokeWidth on ${glyph.id}`);
    if (glyph.category === 'class_crest' || glyph.category === 'polity_crest') {
      assert.equal(glyph.viewBox, 32);
      assert.equal(glyph.strokeWidth, 2);
    } else {
      assert.equal(glyph.viewBox, 24);
      assert.equal(glyph.strokeWidth, 1.5);
    }

    const standalone = GLOBAL_GLYPH_REGISTRY.renderStandaloneSvgFile(glyph.id);
    const res = validateSingleGlyphSvg(standalone, glyph.id);
    assert.equal(res.ok, true, `${glyph.id} failed static SVG check: ${JSON.stringify(res.errors)}`);
    assert.ok(res.colorChannelCount >= 1 && res.colorChannelCount <= 2);

    const sig = computeGlyphGeometrySignature(glyph.bodySvg);
    assert.equal(
      signatures.has(sig),
      false,
      `Duplicate path silhouette between "${glyph.id}" and "${signatures.get(sig)}"`
    );
    signatures.set(sig, glyph.id);

    const iconRef = toGlyphIconRef(glyph.id);
    assert.deepEqual(iconRef, {
      track: 'glyph',
      glyphId: glyph.id,
      viewBox: glyph.viewBox,
      labelKey: glyph.labelKey,
    });
  }

  // Negative validator checks: verify prohibited tags, bad viewBox, bad stroke-width, margin overflow, and >2 colors fail
  const badViewBox = validateSingleGlyphSvg(
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 5L15 15"/></svg>'
  );
  assert.equal(badViewBox.ok, false);
  assert.ok(badViewBox.errors.some((e) => e.code === 'INVALID_VIEWBOX'));

  const badStroke = validateSingleGlyphSvg(
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M5 5L15 15"/></svg>'
  );
  assert.equal(badStroke.ok, false);
  assert.ok(badStroke.errors.some((e) => e.code === 'INVALID_STROKE_WIDTH'));

  const badMargin = validateSingleGlyphSvg(
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M0.5 12L23.5 12"/></svg>'
  );
  assert.equal(badMargin.ok, false);
  assert.ok(badMargin.errors.some((e) => e.code === 'SAFE_PADDING_VIOLATION'));

  const badTags = validateSingleGlyphSvg(
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">' +
      '<defs><filter id="f"><feGaussianBlur stdDeviation="2"/></filter><linearGradient id="g"/></defs>' +
      '<image href="data:image/png;base64,AAAA" x="4" y="4" width="16" height="16"/>' +
      '<script>alert(1)</script><path d="M5 5L19 19" onclick="evil()"/></svg>'
  );
  assert.equal(badTags.ok, false);
  for (const expectedCode of [
    'FORBIDDEN_FILTER_TAG',
    'FORBIDDEN_BLUR_TAG',
    'FORBIDDEN_LINEAR_GRADIENT',
    'FORBIDDEN_IMAGE_TAG',
    'FORBIDDEN_SCRIPT_TAG',
    'FORBIDDEN_INLINE_EVENT',
  ]) {
    assert.ok(badTags.errors.some((e) => e.code === expectedCode), `Expected ${expectedCode}`);
  }

  const badColors = validateSingleGlyphSvg(
    '<svg viewBox="0 0 24 24" fill="none" stroke="#ff0000" stroke-width="1.5">' +
      '<path d="M5 5L10 10" fill="#00ff00"/><circle cx="15" cy="15" r="3" fill="#0000ff"/></svg>'
  );
  assert.equal(badColors.ok, false);
  assert.ok(badColors.errors.some((e) => e.code === 'EXCESS_COLOR_CHANNELS'));
});

test('T(04-04).3 GlyphSpriteSheet single-injection <symbol>/<use> DOM reuse & missing-ID diagnostic alarm', () => {
  const warnings = [];
  const customReg = new GlyphRegistry({
    initialGlyphs: HERALDIC_GLYPH_CATALOG.slice(0, 6),
    onMissingGlyph: (msg) => warnings.push(msg),
  });

  assert.equal(customReg.hasGlyph('ui.map'), true);
  assert.equal(customReg.hasGlyph('icon_map'), true);
  assert.equal(customReg.hasGlyph('nonexistent.fake_glyph'), false);

  // Unknown glyph logs warning once, sets diagnostic attributes, and throws in strict mode
  const fallbackSvg = customReg.renderGlyphSvg('nonexistent.fake_glyph', { size: 20, autoMountSprite: false });
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /nonexistent\.fake_glyph/);
  assert.match(fallbackSvg, /data-glyph-missing="true"/);
  assert.match(fallbackSvg, /<use href="#cc-glyph-diagnostic-missing"\/>/);

  // Deduplicated warning check
  customReg.renderGlyphSvg('nonexistent.fake_glyph', { size: 20, autoMountSprite: false });
  assert.equal(warnings.length, 1);
  assert.throws(() => customReg.renderGlyphSvg('nonexistent.fake_glyph', { strict: true }), /Unknown glyph ID/);

  // Sprite <use> rendering contains zero duplicate <path> nodes inside individual icon instances
  const useInstance = renderGlyphSvg('polity.morningstar', {
    size: 24,
    nonScalingStroke: true,
    autoMountSprite: false,
  });
  assert.match(useInstance, /viewBox="0 0 32 32"/);
  assert.match(useInstance, /width="24" height="24"/);
  assert.match(useInstance, /vector-effect="non-scaling-stroke"/);
  assert.match(useInstance, /<use href="#cc-glyph-polity-morningstar"\/>/);
  assert.equal(useInstance.includes('<path'), false);

  // Mock minimal DOM document to verify single-injection mount/unmount idempotency
  const nodesById = new Map();
  const bodyChildren = [];
  const mockDoc = {
    body: {
      get firstChild() {
        return bodyChildren[0] || null;
      },
      insertBefore(el) {
        bodyChildren.unshift(el);
        if (el.id) nodesById.set(el.id, el);
      },
      appendChild(el) {
        bodyChildren.push(el);
        if (el.id) nodesById.set(el.id, el);
      },
      removeChild(el) {
        const idx = bodyChildren.indexOf(el);
        if (idx !== -1) bodyChildren.splice(idx, 1);
        if (el.id) nodesById.delete(el.id);
      },
    },
    getElementById(id) {
      return nodesById.get(id) || null;
    },
    createElementNS() {
      return {};
    },
    createElement() {
      const box = {
        _html: '',
        firstElementChild: null,
        set innerHTML(val) {
          this._html = val;
          const idMatch = val.match(/\bid="([^"]+)"/);
          const revMatch = val.match(/\bdata-glyph-revision="([^"]+)"/);
          const attrs = new Map();
          if (revMatch) attrs.set('data-glyph-revision', revMatch[1]);
          this.firstElementChild = {
            id: idMatch ? idMatch[1] : '',
            innerHTML: val,
            parentNode: mockDoc.body,
            getAttribute: (k) => attrs.get(k) || null,
            setAttribute: (k, v) => attrs.set(k, String(v)),
            remove() {
              mockDoc.body.removeChild(this);
            },
          };
        },
      };
      return box;
    },
  };

  assert.equal(customReg.spriteSheet.isMounted(mockDoc), false);
  const el1 = customReg.spriteSheet.mount(mockDoc);
  const el2 = customReg.spriteSheet.mount(mockDoc);
  assert.ok(el1);
  assert.equal(el1, el2);
  assert.equal(bodyChildren.length, 1);
  assert.equal(customReg.spriteSheet.isMounted(mockDoc), true);
  assert.equal(customReg.spriteSheet.unmount(mockDoc), true);
  assert.equal(bodyChildren.length, 0);
  assert.equal(customReg.spriteSheet.isMounted(mockDoc), false);
});

test('T(04-04).4 16/20/24/32px review contact sheets and Assets.d.ts IconManifest artifacts completeness', () => {
  const manifestObj = exportGlyphManifest();
  assert.equal(manifestObj.contractVersion, 1);
  assert.equal(Object.keys(manifestObj.glyphs).length, GLOBAL_GLYPH_REGISTRY.size);

  const htmlSheet = fs.readFileSync(path.join(REPO_ROOT, 'art/glyphs/contact-sheet.html'), 'utf8');
  const svgSheet = fs.readFileSync(path.join(REPO_ROOT, 'art/glyphs/contact-sheet.svg'), 'utf8');
  const spriteFile = fs.readFileSync(path.join(REPO_ROOT, 'art/glyphs/sprite.svg'), 'utf8');

  assert.ok(spriteFile.includes('<symbol id="cc-glyph-ui-map"'));
  for (const px of PREVIEW_SIZES_PX) {
    assert.ok(htmlSheet.includes(`data-preview-size="${px}"`), `Missing ${px}px in contact-sheet.html`);
  }

  for (const glyph of GLOBAL_GLYPH_REGISTRY.listGlyphs()) {
    assert.ok(
      htmlSheet.includes(`data-glyph-card="${glyph.id}"`),
      `contact-sheet.html missing ${glyph.id}`
    );
    assert.ok(
      svgSheet.includes(`data-sheet-glyph="${glyph.id}"`),
      `contact-sheet.svg missing ${glyph.id}`
    );
    assert.equal(
      fs.existsSync(path.join(REPO_ROOT, glyph.source)),
      true,
      `Missing standalone SVG source ${glyph.source}`
    );
  }
});

test('T(04-04).5 PolychromeIconLibrary 100% legacy export preservation & filter-free / bitmap-free bridging', () => {
  const requiredLegacyExports = [
    'ABILITY_MEDALLIONS',
    'ABILITY_VOXEL_MEDALLIONS',
    'ISEKAI_POLYCHROME_ICON_ALIASES',
    'ISEKAI_POLYCHROME_ICON_IDS',
    'ISEKAI_POLYCHROME_VECTOR_ICONS',
    'POLYCHROME_REGISTERED_ICON_KEYS',
    'UI_POLYCHROME_BADGES',
    'default',
    'getCategoryPolychromeIcon',
    'getPolychromeIconDataUrl',
    'getPolychromeSvgIcon',
    'renderAbilityMedallionSvg',
    'renderIsekaiPolychromeIconSvg',
    'renderPolychromeIcon',
    'renderPolychromeMasterDefsSvg',
    'renderPolychromeUiIcon',
    'resolveBakedOilIconUri',
    'resolvePolychromeVoxelIconId',
  ];

  for (const sym of requiredLegacyExports) {
    assert.ok(sym in PolychromeLib, `Missing legacy export "${sym}" on PolychromeIconLibrary.js`);
    if (sym !== 'default' && sym !== 'ABILITY_VOXEL_MEDALLIONS') {
      assert.ok(sym in PolychromeLib.default, `Missing "${sym}" on PolychromeIconLibrary default export`);
    }
  }

  const masterDefs = PolychromeLib.renderPolychromeMasterDefsSvg();
  assert.equal(masterDefs, GLOBAL_GLYPH_SPRITE_SHEET.renderSpriteSheetSvg());
  assert.equal(/<filter\b/i.test(masterDefs), false);
  assert.equal(/<linearGradient\b/i.test(masterDefs), false);
  assert.equal(/<image\b/i.test(masterDefs), false);

  assert.ok(PolychromeLib.POLYCHROME_REGISTERED_ICON_KEYS.length >= 2117);
  for (const key of PolychromeLib.POLYCHROME_REGISTERED_ICON_KEYS) {
    const resolvedGlyphId = PolychromeLib.resolvePolychromeGlyphId(key);
    assert.equal(
      hasGlyph(resolvedGlyphId),
      true,
      `Legacy key "${key}" resolved to unregistered glyph "${resolvedGlyphId}"`
    );
  }

  const sampleKeys = [
    'icon_close',
    'icon_gear',
    'icon_map',
    'icon_save',
    'icon_d20',
    'class_paladin',
    'melee_slash',
    'spell_fireball',
    'icon_weather_thunderstorm',
    'icon_guild_rank_sss',
    'icon_anvil',
    'icon_ship_anchor',
  ];
  for (const key of sampleKeys) {
    const html = PolychromeLib.renderPolychromeUiIcon(key, 20);
    assert.match(html, /^<svg\b/);
    assert.match(html, /<use href="#cc-glyph-/);
    assert.equal(/<filter\b/i.test(html), false);
    assert.equal(/<image\b/i.test(html), false);
    assert.equal(html.includes('2D-polygon'), false);

    const dataUrl = PolychromeLib.getPolychromeIconDataUrl(key, 24);
    assert.ok(dataUrl.startsWith('data:image/svg+xml;utf8,'));
  }

  const atlasRef = PolychromeLib.resolvePolychromeIconRef('wpn_longsword', { preferTrack: 'atlas' });
  assert.equal(atlasRef.track, 'atlas');
  assert.equal(atlasRef.assetId, 'wpn_longsword');

  const glyphRef = PolychromeLib.resolvePolychromeIconRef('icon_map');
  assert.equal(glyphRef.track, 'glyph');
  assert.equal(glyphRef.glyphId, 'ui.map');

  assert.ok(renderGlyphDataUrl('ui.compass').startsWith('data:image/svg+xml;utf8,'));
});

test('T(04-04).6 Strict text hygiene gate across all WP-04-04 source, script, test, handoff, and art files', () => {
  const filesToCheck = [
    'src/ui/PolychromeIconLibrary.js',
    'src/ui/glyphs/HeraldicGlyphCatalog.js',
    'src/ui/glyphs/GlyphSpriteSheet.js',
    'src/ui/glyphs/GlyphRegistry.js',
    'src/ui/glyphs/index.js',
    'scripts/art/validate-glyphs.mjs',
    'art/glyphs/manifest.json',
    'art/glyphs/sprite.svg',
    'art/glyphs/contact-sheet.html',
    'art/glyphs/contact-sheet.svg',
    'tests/wp/WP-04-04/svg-crest-glyphs.test.js',
  ];
  const handoffRel = 'docs/engineering/handoffs/WP-04-04.md';
  if (fs.existsSync(path.join(REPO_ROOT, handoffRel))) {
    filesToCheck.push(handoffRel);
  }

  for (const rel of filesToCheck) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const res = validateTextHygiene(text, rel);
    assert.equal(res.ok, true, `Hygiene violation in ${rel}: ${JSON.stringify(res.errors)}`);
  }
});
