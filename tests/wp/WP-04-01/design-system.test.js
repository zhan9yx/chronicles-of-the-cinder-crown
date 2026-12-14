/**
 * @file tests/wp/WP-04-01/design-system.test.js
 * T(04-01): Comprehensive unit & static CSS verification suite for the 6-layer
 * Graphite-Bronze UI Design System and refactored SvgIconsAndTheme.css.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import {
  DESIGN_SYSTEM_VERSION,
  DESIGN_LAYER_FILES,
  Z_INDEX_BUDGET,
  DESIGN_TOKENS,
  resolveModalLayerZIndex,
  parseCssColorToRgb,
  computeRelativeLuminance,
  computeContrastRatio,
  auditDesignTokenContrast,
  applyRootDesignTokens,
  injectDesignSystemStyles,
} from '../../../src/ui/design/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const DESIGN_DIR = path.join(REPO_ROOT, 'src/ui/design');
const MAIN_CSS_PATH = path.join(REPO_ROOT, 'src/ui/SvgIconsAndTheme.css');

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function assertCssBalancedSyntax(css, label) {
  assert.equal(css.includes('/*') ? (css.match(/\/\*/g) || []).length === (css.match(/\*\//g) || []).length : true, true, `${label}: unclosed CSS comment`);
  const clean = stripCssComments(css);
  let braces = 0;
  let parens = 0;
  let brackets = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const prev = i > 0 ? clean[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble;
      continue;
    }
    if (inSingle || inDouble) continue;

    if (ch === '{') braces += 1;
    else if (ch === '}') braces -= 1;
    else if (ch === '(') parens += 1;
    else if (ch === ')') parens -= 1;
    else if (ch === '[') brackets += 1;
    else if (ch === ']') brackets -= 1;

    assert.ok(braces >= 0, `${label}: unexpected closing "}" at offset ${i}`);
    assert.ok(parens >= 0, `${label}: unexpected closing ")" at offset ${i}`);
    assert.ok(brackets >= 0, `${label}: unexpected closing "]" at offset ${i}`);
  }

  assert.equal(braces, 0, `${label}: unbalanced curly braces (${braces})`);
  assert.equal(parens, 0, `${label}: unbalanced parentheses (${parens})`);
  assert.equal(brackets, 0, `${label}: unbalanced square brackets (${brackets})`);
}

function parseRootCustomProperties(css) {
  const clean = stripCssComments(css);
  const props = new Map();
  const rootBlocks = clean.matchAll(/:root\s*\{([^}]*)\}/g);
  for (const match of rootBlocks) {
    const body = match[1];
    for (const decl of body.split(';')) {
      const colonIdx = decl.indexOf(':');
      if (colonIdx === -1) continue;
      const key = decl.slice(0, colonIdx).trim();
      const val = decl.slice(colonIdx + 1).trim();
      if (key.startsWith('--') && val) {
        props.set(key, val);
      }
    }
  }
  return props;
}

test('1. Six-layer Design System file completeness, @import cascade order, and CSS syntax balance', () => {
  assert.equal(DESIGN_SYSTEM_VERSION, 1);
  assert.deepEqual(DESIGN_LAYER_FILES, [
    'tokens.css',
    'typography.css',
    'components.css',
    'motion.css',
    'accessibility.css',
    'legacy-overrides.css',
  ]);

  for (const filename of DESIGN_LAYER_FILES) {
    const absPath = path.join(DESIGN_DIR, filename);
    assert.equal(fs.existsSync(absPath), true, `Missing design layer: ${filename}`);
    const content = fs.readFileSync(absPath, 'utf8');
    assert.ok(content.trim().length > 100, `Design layer ${filename} must be non-empty`);
    assertCssBalancedSyntax(content, filename);
  }

  const mainCss = fs.readFileSync(MAIN_CSS_PATH, 'utf8');
  assertCssBalancedSyntax(mainCss, 'SvgIconsAndTheme.css');

  const cleanMain = stripCssComments(mainCss).trimStart();
  const firstRulePos = cleanMain.indexOf(':root');
  assert.ok(firstRulePos > 0, 'Expected @import rules to precede :root in SvgIconsAndTheme.css');

  let lastImportIdx = -1;
  for (const filename of DESIGN_LAYER_FILES) {
    const importStmt = `@import "./design/${filename}";`;
    const pos = cleanMain.indexOf(importStmt);
    assert.ok(pos !== -1 && pos < firstRulePos, `Expected top-level ${importStmt} before style rules`);
    assert.ok(pos > lastImportIdx, `Expected ${filename} imported in canonical layer order`);
    lastImportIdx = pos;
  }
});

test('2. Tokens & WCAG 2.1 AA contrast ratios (>= 4.5:1 body text, >= 3.0:1 borders/large headings)', () => {
  const tokensCss = fs.readFileSync(path.join(DESIGN_DIR, 'tokens.css'), 'utf8');
  const cssVars = parseRootCustomProperties(tokensCss);

  // Verify exact canonical color tokens
  assert.equal(cssVars.get('--cc-surface-0'), '#101316');
  assert.equal(cssVars.get('--cc-surface-1'), '#191D20');
  assert.equal(cssVars.get('--cc-surface-2'), '#22272C');
  assert.equal(cssVars.get('--cc-surface-elevated'), '#282E34');
  assert.equal(cssVars.get('--cc-border-bronze'), '#96734B');
  assert.equal(cssVars.get('--cc-accent-ember'), '#E2B86C');
  assert.equal(cssVars.get('--cc-accent-crimson'), '#A8382B');
  assert.equal(cssVars.get('--cc-text-primary'), '#EFE6D3');
  assert.equal(cssVars.get('--cc-text-secondary'), '#C6BBA8');
  assert.equal(cssVars.get('--cc-text-muted'), '#9E9484');
  assert.ok(cssVars.has('--cc-status-hp'));
  assert.ok(cssVars.has('--cc-status-mp'));
  assert.ok(cssVars.has('--cc-status-stamina'));

  // Verify WCAG 2.1 math reference identities (black vs white === 21:1, identical === 1:1)
  assert.equal(Number(computeContrastRatio('#FFFFFF', '#000000').toFixed(2)), 21.0);
  assert.equal(Number(computeContrastRatio('#191D20', '#191D20').toFixed(2)), 1.0);
  assert.equal(computeRelativeLuminance('#000000'), 0);
  assert.equal(computeRelativeLuminance('#FFFFFF'), 1);

  // Verify ALL text tokens against ALL 4 dark surfaces meet >= 4.5:1
  const report = auditDesignTokenContrast();
  assert.equal(report.ok, true, JSON.stringify(report.pairs.filter((p) => !p.ok)));
  assert.ok(
    report.minBodyContrast >= 4.5,
    `Expected min body contrast >= 4.5, got ${report.minBodyContrast}`
  );

  // Cross-check parsed CSS variables directly against computeContrastRatio
  const surfaceKeys = ['--cc-surface-0', '--cc-surface-1', '--cc-surface-2', '--cc-surface-elevated'];
  const textKeys = ['--cc-text-primary', '--cc-text-secondary', '--cc-text-muted', '--cc-accent-ember'];
  for (const tKey of textKeys) {
    for (const sKey of surfaceKeys) {
      const ratio = computeContrastRatio(cssVars.get(tKey), cssVars.get(sKey));
      assert.ok(
        ratio >= 4.5,
        `${tKey} (${cssVars.get(tKey)}) on ${sKey} (${cssVars.get(sKey)}) contrast ${ratio.toFixed(2)} < 4.5`
      );
    }
  }
});

test('3. 4px/8px spacing ladder, chamfered radii, >=40px / >=44px control sizes, and 0..800 Z-Index budget enforcement', () => {
  const tokensCss = fs.readFileSync(path.join(DESIGN_DIR, 'tokens.css'), 'utf8');
  const cssVars = parseRootCustomProperties(tokensCss);

  // 4px / 8px spacing ladder (--cc-space-1 .. --cc-space-12)
  for (let step = 1; step <= 12; step += 1) {
    const expectedPx = `${step * 4}px`;
    assert.equal(cssVars.get(`--cc-space-${step}`), expectedPx);
    assert.equal(DESIGN_TOKENS.spacingPx[step], step * 4);
  }

  // Chamfered classical corner radii (2px / 4px / 6px)
  assert.equal(cssVars.get('--cc-radius-sm'), '2px');
  assert.equal(cssVars.get('--cc-radius-md'), '4px');
  assert.equal(cssVars.get('--cc-radius-lg'), '6px');

  // Interactive control & gamepad target minimums (>= 40px and >= 44px)
  assert.ok(parseInt(cssVars.get('--cc-control-height'), 10) >= 40);
  assert.ok(parseInt(cssVars.get('--cc-control-height-primary'), 10) >= 44);
  assert.ok(parseInt(cssVars.get('--cc-touch-target-min'), 10) >= 44);

  // Canonical 0..800 z-index ladder
  const expectedZ = [
    ['--cc-z-canvas', 0],
    ['--cc-z-world-markers', 100],
    ['--cc-z-hud', 200],
    ['--cc-z-panel', 300],
    ['--cc-z-modal-backdrop', 400],
    ['--cc-z-modal', 500],
    ['--cc-z-popover', 600],
    ['--cc-z-toast', 700],
    ['--cc-z-system-overlay', 800],
  ];
  for (const [key, expectedVal] of expectedZ) {
    assert.equal(Number(cssVars.get(key)), expectedVal, `${key} must equal ${expectedVal}`);
  }

  assert.equal(resolveModalLayerZIndex('modal'), 500);
  assert.equal(resolveModalLayerZIndex('confirm'), 550);
  assert.equal(resolveModalLayerZIndex('popover'), 600);
  assert.ok(Z_INDEX_BUDGET.systemOverlay <= 800);

  // Static scan across ALL 7 UI CSS files: zero literal z-index outside [0, 800] (no 4200 / 9999!)
  const allCssPaths = [
    MAIN_CSS_PATH,
    ...DESIGN_LAYER_FILES.map((f) => path.join(DESIGN_DIR, f)),
  ];
  for (const absPath of allCssPaths) {
    const clean = stripCssComments(fs.readFileSync(absPath, 'utf8'));
    const zDecls = [...clean.matchAll(/z-index\s*:\s*([^;{}]+)/gi)];
    for (const m of zDecls) {
      const rawVal = m[1].trim();
      if (rawVal.startsWith('var(') || rawVal === 'auto' || rawVal === 'inherit') continue;
      const num = Number(rawVal);
      assert.ok(
        Number.isFinite(num) && num >= 0 && num <= 800,
        `${path.basename(absPath)} contains out-of-budget z-index "${rawVal}" (must be within 0..800)`
      );
    }
  }
});

test('4. Components, Typography, Motion, and Accessibility structural contract verification', () => {
  const typographyCss = stripCssComments(
    fs.readFileSync(path.join(DESIGN_DIR, 'typography.css'), 'utf8')
  );
  const componentsCss = stripCssComments(
    fs.readFileSync(path.join(DESIGN_DIR, 'components.css'), 'utf8')
  );
  const motionCss = stripCssComments(
    fs.readFileSync(path.join(DESIGN_DIR, 'motion.css'), 'utf8')
  );
  const accessibilityCss = stripCssComments(
    fs.readFileSync(path.join(DESIGN_DIR, 'accessibility.css'), 'utf8')
  );

  // Typography: tabular numerals & anti-vertical-squeeze nowrap
  assert.ok(typographyCss.includes('tabular-nums'));
  assert.ok(typographyCss.includes('white-space: nowrap'));
  assert.ok(typographyCss.includes('writing-mode: horizontal-tb'));

  // Components: complete standard class inventory & >=40px / >=44px token bindings
  const requiredComponents = [
    '.cc-btn',
    '.cc-btn--primary',
    '.cc-btn--crimson',
    '.cc-panel',
    '.cc-modal-backdrop',
    '.cc-modal-shell',
    '.cc-popover',
    '.cc-toast',
    '.cc-tab-bar',
    '.cc-tab',
    '.cc-kv-row',
    '.cc-slot',
    '.cc-progress',
    '.cc-badge',
    '.cc-badge--missing-name',
    '.cc-input',
    '.cc-select',
  ];
  for (const selector of requiredComponents) {
    assert.ok(
      componentsCss.includes(selector),
      `components.css missing required component selector "${selector}"`
    );
  }
  assert.ok(componentsCss.includes('min-height: var(--cc-control-height)'));
  assert.ok(componentsCss.includes('min-height: var(--cc-control-height-primary)'));

  // Motion: GPU-only transform & opacity transitions + prefers-reduced-motion
  assert.ok(motionCss.includes('transform'));
  assert.ok(motionCss.includes('opacity'));
  assert.ok(motionCss.includes('prefers-reduced-motion: reduce'));
  assert.equal(/\btransition\s*:\s*all\b/i.test(motionCss), false, 'transition: all is forbidden in motion.css');

  // Accessibility: Ember-Gold :focus-visible outline + [inert] pointer lock
  assert.ok(accessibilityCss.includes(':focus-visible'));
  assert.ok(accessibilityCss.includes('outline: 2px solid var(--cc-accent-ember)'));
  assert.ok(accessibilityCss.includes('[inert]'));
  assert.ok(accessibilityCss.includes('pointer-events: none'));
});

test('5. Static Hygiene Audit: ZERO blur/backdrop-filter, ZERO unauthorized !important, legacy class preservation, and 0 Emoji / 0 Spaced-Middle-Dot', () => {
  // 1. Strict 0 !important in tokens, typography, components, motion, legacy-overrides, AND SvgIconsAndTheme.css
  const zeroImportantFiles = [
    'src/ui/design/tokens.css',
    'src/ui/design/typography.css',
    'src/ui/design/components.css',
    'src/ui/design/motion.css',
    'src/ui/design/legacy-overrides.css',
    'src/ui/SvgIconsAndTheme.css',
  ];
  for (const rel of zeroImportantFiles) {
    const raw = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const impCount = (raw.match(/!important/gi) || []).length;
    assert.equal(impCount, 0, `Expected strictly 0 !important in ${rel}, found ${impCount}`);
  }

  // accessibility.css allows !important ONLY inside @media (prefers-reduced-motion: reduce)
  const accessRaw = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/design/accessibility.css'), 'utf8');
  const accessOutsideReducedMotion = stripCssComments(accessRaw).replace(
    /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{[\s\S]*$/i,
    ''
  );
  assert.equal((accessOutsideReducedMotion.match(/!important/gi) || []).length, 0);

  // 2. Strictly 0 `blur(` and 0 `backdrop-filter` across ALL 7 UI CSS files
  const allCssRel = [...zeroImportantFiles, 'src/ui/design/accessibility.css'];
  for (const rel of allCssRel) {
    const raw = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal((raw.match(/backdrop-filter/gi) || []).length, 0, `Forbidden backdrop-filter in ${rel}`);
    assert.equal((raw.match(/blur\s*\(/gi) || []).length, 0, `Forbidden blur( in ${rel}`);
  }

  // 3. Verify legacy class compatibility across SvgIconsAndTheme.css + legacy-overrides.css
  const combinedLegacyCss =
    fs.readFileSync(MAIN_CSS_PATH, 'utf8') +
    '\n' +
    fs.readFileSync(path.join(DESIGN_DIR, 'legacy-overrides.css'), 'utf8');
  const requiredLegacySelectors = [
    '.bg3-party-rail',
    '.bg3-corner-compass',
    '.bg3-action-deck',
    '.bg3-codex-modal',
    '.crpg-title-screen',
    '.crpg-brass-btn',
    '.v10-fullscreen-modal',
    '.v11-celestial-hud-capsule',
    '.v18-upper-right-safe-dock',
    '.v19-icon-grid',
    '.hud-panel',
    '.gfc-panel',
    '.modal-panel',
  ];
  for (const sel of requiredLegacySelectors) {
    assert.ok(combinedLegacyCss.includes(sel), `Legacy compatibility selector "${sel}" must remain defined`);
  }

  // 4. Programmatic DOM helper verification (mock document/element)
  const appliedProps = new Map();
  const mockRoot = {
    style: {
      setProperty(k, v) {
        appliedProps.set(k, v);
      },
    },
  };
  const applyRes = applyRootDesignTokens(mockRoot, { '--cc-accent-ember': '#E2B86C' });
  assert.equal(applyRes.applied, true);
  assert.equal(appliedProps.get('--cc-surface-0'), '#101316');

  const headNodes = [];
  const mockDoc = {
    head: {
      appendChild(node) {
        node.parentNode = this;
        headNodes.push(node);
      },
      removeChild(node) {
        const idx = headNodes.indexOf(node);
        if (idx !== -1) headNodes.splice(idx, 1);
        node.parentNode = null;
      },
    },
    getElementById(id) {
      return headNodes.find((n) => n.id === id) || null;
    },
    createElement(tag) {
      return { tagName: tag.toUpperCase(), id: '', rel: '', href: '', textContent: '', parentNode: null };
    },
  };
  const inj1 = injectDesignSystemStyles({ document: mockDoc });
  assert.equal(inj1.injected, true);
  assert.equal(headNodes.length, 1);
  const inj2 = injectDesignSystemStyles({ document: mockDoc });
  assert.equal(inj2.injected, false);
  assert.equal(headNodes.length, 1);
  inj1.dispose();
  assert.equal(headNodes.length, 0);

  // 5. Text Hygiene Gate (0 Unicode Emoji, 0 Spaced Middle-Dots) across ALL WP-04-01 owned files
  const allOwnedFiles = [
    ...allCssRel,
    'src/ui/design/DesignSystem.js',
    'src/ui/design/index.js',
    'tests/wp/WP-04-01/design-system.test.js',
    'docs/engineering/handoffs/WP-04-01.md',
  ];
  for (const rel of allOwnedFiles) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(text, rel);
    assert.equal(hygiene.ok, true, `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`);
  }
});
