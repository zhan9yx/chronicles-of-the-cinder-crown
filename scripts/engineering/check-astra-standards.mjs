#!/usr/bin/env node
/**
 * @file scripts/engineering/check-astra-standards.mjs
 * Automated anti-regression gate enforcing GPT 6.3 Astra High's UI, Lighting &
 * Performance Engineering Standards (`docs/ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md`).
 *
 * Modes:
 *   node scripts/engineering/check-astra-standards.mjs                 # Audit repo defaults (exit 1 on errors)
 *   node scripts/engineering/check-astra-standards.mjs --strict        # Also fail on warnings & expand text hygiene
 *   node scripts/engineering/check-astra-standards.mjs <path...>       # Audit specific file(s) or directory(ies)
 *   node scripts/engineering/check-astra-standards.mjs --root <dir>    # Override repository root directory
 *   node scripts/engineering/check-astra-standards.mjs --json          # Emit machine-readable JSON summary
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');

export const THEME_ENTRY_MAX_BYTES = 32 * 1024; // 32 KB hard ceiling (vs legacy 297 KB monolith)
export const THEME_ENTRY_WARN_BYTES = 24 * 1024; // 24 KB early-warning threshold

const EMOJI_PATTERN = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDLE_DOT_PATTERN = /\s\u00b7|\u00b7\s/;

const CSS_BLUR_OR_BACKDROP_PATTERN = /backdrop-filter|\bblur\s*\(/i;
const JS_CSS_BLUR_OR_BACKDROP_PATTERN =
  /backdrop-filter|(?:\bfilter\s*[:=][^\n;]*\bblur\s*\()|(?<![.\w])blur\s*\(\s*\d/i;
const VERBOSE_ESC_CLOSE_PATTERN =
  /合上(?:卷宗|手札|终卷|[\u4e00-\u9fff]{1,6})\s*\[Esc\]|关闭[\u4e00-\u9fff]{0,4}\s*\[Esc\]/i;
const CHECKLIST_LIT_UNLIT_PATTERN = /已点亮|未点亮/;
const RUNTIME_STYLE_CREATE_PATTERN = /createElement\s*\(\s*['"]style['"]\s*\)|<style\b/i;
const POINT_LIGHT_NEW_PATTERN = /\bnew\s+(?:THREE\.)?PointLight\b/;
const RAW_DPR_SET_PATTERN =
  /\bsetPixelRatio\s*\(\s*(?:window|globalThis)\.devicePixelRatio\s*\)/;

const AUTHORIZED_REDUCED_MOTION_PROPS = new Set([
  'animation-duration',
  'animation-iteration-count',
  'transition-duration',
  'scroll-behavior',
]);

function toPosix(relPath) {
  return String(relPath || '').split(path.sep).join('/');
}

/**
 * Replace CSS block comments with matching newlines so line numbers stay exact.
 */
export function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ' '));
}

/**
 * Strip JS single-line and block comments outside string/template literals while
 * preserving exact newline counts so reported line numbers remain accurate.
 */
export function stripJsComments(source) {
  const len = source.length;
  let out = '';
  let i = 0;
  let state = 'code'; // 'code' | 'single' | 'double' | 'template' | 'line_comment' | 'block_comment'

  while (i < len) {
    const ch = source[i];
    const next = i + 1 < len ? source[i + 1] : '';

    if (state === 'line_comment') {
      if (ch === '\n') {
        out += '\n';
        state = 'code';
      } else {
        out += ' ';
      }
      i += 1;
      continue;
    }

    if (state === 'block_comment') {
      if (ch === '*' && next === '/') {
        out += '  ';
        i += 2;
        state = 'code';
      } else {
        out += ch === '\n' ? '\n' : ' ';
        i += 1;
      }
      continue;
    }

    if (state === 'single' || state === 'double' || state === 'template') {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += next;
        i += 2;
        continue;
      }
      if (
        (state === 'single' && ch === "'") ||
        (state === 'double' && ch === '"') ||
        (state === 'template' && ch === '`')
      ) {
        state = 'code';
      }
      i += 1;
      continue;
    }

    // state === 'code'
    if (ch === '/' && next === '/') {
      out += '  ';
      i += 2;
      state = 'line_comment';
      continue;
    }
    if (ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      state = 'block_comment';
      continue;
    }
    if (ch === "'") {
      state = 'single';
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      state = 'double';
      out += ch;
      i += 1;
      continue;
    }
    if (ch === '`') {
      state = 'template';
      out += ch;
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Compute line ranges (1-based inclusive) covered by `@media (prefers-reduced-motion: reduce) { ... }`.
 */
function findReducedMotionLineRanges(strippedCss) {
  const ranges = [];
  const regex = /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{/gi;
  let match;
  while ((match = regex.exec(strippedCss)) !== null) {
    const startIdx = match.index;
    const openBraceIdx = strippedCss.indexOf('{', startIdx);
    if (openBraceIdx < 0) continue;
    let depth = 0;
    let endIdx = openBraceIdx;
    for (let i = openBraceIdx; i < strippedCss.length; i += 1) {
      const ch = strippedCss[i];
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          endIdx = i;
          break;
        }
      }
    }
    const startLine = strippedCss.slice(0, startIdx).split('\n').length;
    const endLine = strippedCss.slice(0, endIdx + 1).split('\n').length;
    ranges.push([startLine, endLine]);
  }
  return ranges;
}

/**
 * Extract the brace-balanced body of a function/method definition `methodName(...) { ... }`
 * from comment-stripped JS, skipping call sites and handling default `{}` parameters.
 */
function extractMethodBody(strippedJs, methodName) {
  const pattern = new RegExp(`(?:^|[\\n\\r;\\s])${methodName}\\s*\\(`, 'gm');
  let match;
  while ((match = pattern.exec(strippedJs)) !== null) {
    const parenOpenIdx = strippedJs.indexOf('(', match.index);
    if (parenOpenIdx < 0) continue;

    let pDepth = 0;
    let parenCloseIdx = -1;
    let inQuote = null;
    for (let i = parenOpenIdx; i < strippedJs.length; i += 1) {
      const ch = strippedJs[i];
      if (inQuote) {
        if (ch === '\\') {
          i += 1;
          continue;
        }
        if (ch === inQuote) inQuote = null;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') {
        inQuote = ch;
        continue;
      }
      if (ch === '(') pDepth += 1;
      else if (ch === ')') {
        pDepth -= 1;
        if (pDepth === 0) {
          parenCloseIdx = i;
          break;
        }
      }
    }
    if (parenCloseIdx < 0) continue;

    let openIdx = parenCloseIdx + 1;
    while (openIdx < strippedJs.length && /\s/.test(strippedJs[openIdx])) {
      openIdx += 1;
    }
    if (strippedJs[openIdx] !== '{') continue;

    let bDepth = 0;
    let endIdx = -1;
    inQuote = null;
    for (let i = openIdx; i < strippedJs.length; i += 1) {
      const ch = strippedJs[i];
      if (inQuote) {
        if (ch === '\\') {
          i += 1;
          continue;
        }
        if (ch === inQuote) inQuote = null;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') {
        inQuote = ch;
        continue;
      }
      if (ch === '{') bDepth += 1;
      else if (ch === '}') {
        bDepth -= 1;
        if (bDepth === 0) {
          endIdx = i;
          break;
        }
      }
    }
    if (endIdx < 0) continue;
    const startLine = strippedJs.slice(0, openIdx).split('\n').length;
    return {
      body: strippedJs.slice(openIdx, endIdx + 1),
      startLine,
    };
  }
  return null;
}

function makeIssue(file, line, ruleId, severity, message, match = '') {
  return {
    file: toPosix(file),
    line,
    ruleId,
    severity,
    match: String(match).slice(0, 80),
    message,
  };
}

/**
 * Audit text hygiene (zero Unicode emoji and zero spaced middle-dot) on raw file lines.
 */
export function auditTextHygiene(content, relPath) {
  const issues = [];
  const lines = content.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const emojiMatch = EMOJI_PATTERN.exec(line);
    if (emojiMatch) {
      issues.push(
        makeIssue(
          relPath,
          i + 1,
          'text_no_unicode_emoji',
          'error',
          'Unicode emoji characters are strictly forbidden under Astra standards',
          emojiMatch[0]
        )
      );
    }
    const dotMatch = SPACED_MIDDLE_DOT_PATTERN.exec(line);
    if (dotMatch) {
      issues.push(
        makeIssue(
          relPath,
          i + 1,
          'text_no_spaced_middle_dot',
          'error',
          'Spaced middle-dot separator is forbidden; use tight middle-dot without surrounding spaces',
          dotMatch[0]
        )
      );
    }
  }
  return issues;
}

/**
 * Audit CSS files for zero blur/backdrop-filter, zero unauthorized !important,
 * and theme entry modularity size ceiling.
 */
export function auditCssContent(content, relPath, options = {}) {
  const issues = [];
  const posixPath = toPosix(relPath);
  const baseName = path.basename(posixPath);
  const stripped = stripCssComments(content);
  const lines = stripped.split(/\r?\n/);
  const isAccessibilityCss = baseName === 'accessibility.css';
  const reducedMotionRanges = isAccessibilityCss ? findReducedMotionLineRanges(stripped) : [];

  for (let i = 0; i < lines.length; i += 1) {
    const lineNum = i + 1;
    const line = lines[i];

    const blurMatch = CSS_BLUR_OR_BACKDROP_PATTERN.exec(line);
    if (blurMatch) {
      issues.push(
        makeIssue(
          posixPath,
          lineNum,
          'css_no_blur_or_backdrop',
          'error',
          'CSS blur() and backdrop-filter are strictly forbidden; use opaque Freeport surfaces',
          blurMatch[0]
        )
      );
    }

    if (/!important\b/i.test(line)) {
      let authorized = false;
      if (isAccessibilityCss) {
        const insideReducedMotion = reducedMotionRanges.some(
          ([start, end]) => lineNum >= start && lineNum <= end
        );
        const propMatch = /^\s*([a-z-]+)\s*:/i.exec(line);
        if (insideReducedMotion && propMatch && AUTHORIZED_REDUCED_MOTION_PROPS.has(propMatch[1].toLowerCase())) {
          authorized = true;
        }
      }
      if (!authorized) {
        issues.push(
          makeIssue(
            posixPath,
            lineNum,
            'css_no_unauthorized_important',
            'error',
            'Unauthorized !important declaration forbidden outside accessibility.css reduced-motion safety net',
            line.trim()
          )
        );
      }
    }
  }

  if (baseName === 'SvgIconsAndTheme.css' || options.checkThemeEntrySize) {
    const byteLength = Buffer.byteLength(content, 'utf8');
    if (byteLength > THEME_ENTRY_MAX_BYTES) {
      issues.push(
        makeIssue(
          posixPath,
          1,
          'css_theme_entry_size_budget',
          'error',
          `SvgIconsAndTheme.css exceeds 32 KB modularity ceiling (${byteLength} B > ${THEME_ENTRY_MAX_BYTES} B); split feature styles into src/ui/design/*.css`,
          `${byteLength} B`
        )
      );
    } else if (byteLength > THEME_ENTRY_WARN_BYTES) {
      issues.push(
        makeIssue(
          posixPath,
          1,
          'css_theme_entry_size_warn',
          'warn',
          `SvgIconsAndTheme.css approaching 32 KB ceiling (${byteLength} B > ${THEME_ENTRY_WARN_BYTES} B); keep entry lean`,
          `${byteLength} B`
        )
      );
    }
  }

  return issues;
}

/**
 * Audit UI JavaScript files for verbose [Esc] close labels, lit/unlit checklist leaks,
 * unauthorized runtime <style> injection, and CSS blur/backdrop-filter strings.
 */
export function auditUiJsContent(content, relPath, options = {}) {
  const issues = [];
  const posixPath = toPosix(relPath);
  const baseName = path.basename(posixPath);
  const stripped = stripJsComments(content);
  const lines = stripped.split(/\r?\n/);
  const checkChecklist =
    options.checkChecklist !== undefined
      ? options.checkChecklist
      : posixPath.includes('src/ui/panels/') || posixPath.includes('/panels/');
  const allowLowLevelStyleHelper = baseName === 'DesignSystem.js';

  for (let i = 0; i < lines.length; i += 1) {
    const lineNum = i + 1;
    const line = lines[i];

    const escMatch = VERBOSE_ESC_CLOSE_PATTERN.exec(line);
    if (escMatch) {
      issues.push(
        makeIssue(
          posixPath,
          lineNum,
          'ui_no_verbose_esc_close',
          'error',
          'Verbose [Esc] close button label forbidden; use pure icon close medallion (crpg-close-medallion + aria-label="关闭")',
          escMatch[0]
        )
      );
    }

    if (checkChecklist) {
      const checklistMatch = CHECKLIST_LIT_UNLIT_PATTERN.exec(line);
      if (checklistMatch) {
        issues.push(
          makeIssue(
            posixPath,
            lineNum,
            'ui_no_checklist_lit_unlit',
            'error',
            'Checklist lit/unlit UI text forbidden; render only actually experienced entries',
            checklistMatch[0]
          )
        );
      }
    }

    const blurMatch = JS_CSS_BLUR_OR_BACKDROP_PATTERN.exec(line);
    if (blurMatch) {
      issues.push(
        makeIssue(
          posixPath,
          lineNum,
          'ui_no_js_blur_or_backdrop',
          'error',
          'CSS blur() or backdrop-filter in UI script is strictly forbidden',
          blurMatch[0]
        )
      );
    }

    if (!allowLowLevelStyleHelper) {
      const styleMatch = RUNTIME_STYLE_CREATE_PATTERN.exec(line);
      if (styleMatch) {
        issues.push(
          makeIssue(
            posixPath,
            lineNum,
            'ui_no_runtime_style_injection',
            'error',
            'Runtime <style> injection forbidden in UI modules; place CSS under src/ui/design/*.css and load via SvgIconsAndTheme.css or ThemeLink.js',
            styleMatch[0]
          )
        );
      }
    }
  }

  return issues;
}

/**
 * Audit engine JavaScript files for WarmLightPool, RenderBudget, SceneRenderer3D,
 * and raw devicePixelRatio regressions.
 */
export function auditEngineJsContent(content, relPath) {
  const issues = [];
  const posixPath = toPosix(relPath);
  const baseName = path.basename(posixPath);
  const stripped = stripJsComments(content);
  const lines = stripped.split(/\r?\n/);

  // Global engine check: never bypass RenderBudget with raw window.devicePixelRatio
  for (let i = 0; i < lines.length; i += 1) {
    const dprMatch = RAW_DPR_SET_PATTERN.exec(lines[i]);
    if (dprMatch) {
      issues.push(
        makeIssue(
          posixPath,
          i + 1,
          'engine_no_raw_dpr_bypass',
          'error',
          'Direct setPixelRatio(window.devicePixelRatio) bypasses RenderBudget pixelBudget ceiling; use effectiveDpr from RenderBudget',
          dprMatch[0]
        )
      );
    }
  }

  // 1. WarmLightPool.js invariants
  if (baseName === 'WarmLightPool.js') {
    for (let i = 0; i < lines.length; i += 1) {
      const plMatch = POINT_LIGHT_NEW_PATTERN.exec(lines[i]);
      if (plMatch) {
        issues.push(
          makeIssue(
            posixPath,
            i + 1,
            'engine_warm_light_pool_no_point_light',
            'error',
            'WarmLightPool must never instantiate THREE.PointLight; keep 4-slot Float32Array(16) uLocalFires uniform pool',
            plMatch[0]
          )
        );
      }
    }

    const requiredSymbols = [
      'class WarmLightPool',
      'bakeLampAnchors',
      'collectLampMesh',
      'bindLanternReceiver',
      'patchLanternReceiver',
      'uLocalFires[4]',
    ];
    for (const sym of requiredSymbols) {
      if (!stripped.includes(sym)) {
        issues.push(
          makeIssue(
            posixPath,
            1,
            'engine_warm_light_pool_contract',
            'error',
            `WarmLightPool missing required contract symbol "${sym}"`,
            sym
          )
        );
      }
    }
  }

  // 2. RenderBudget.js invariants
  if (baseName === 'RenderBudget.js') {
    const dprFn = extractMethodBody(stripped, 'resolveEffectiveDpr');
    if (!dprFn) {
      issues.push(
        makeIssue(
          posixPath,
          1,
          'engine_render_budget_pixel_ceiling',
          'error',
          'RenderBudget.js missing resolveEffectiveDpr function'
        )
      );
    } else {
      if (!/Math\.sqrt\s*\(\s*pixelBudget\s*\//.test(dprFn.body)) {
        issues.push(
          makeIssue(
            posixPath,
            dprFn.startLine,
            'engine_render_budget_pixel_ceiling',
            'error',
            'resolveEffectiveDpr must enforce Math.sqrt(pixelBudget / cssPixels) pixel ceiling'
          )
        );
      }
      const floorOverrideMatch =
        /Math\.max\s*\(\s*(?:floorDpr|preset\.minDpr|minDpr)\s*,\s*budgetMaxDpr\s*\)/.exec(dprFn.body);
      if (floorOverrideMatch) {
        issues.push(
          makeIssue(
            posixPath,
            dprFn.startLine,
            'engine_render_budget_pixel_ceiling',
            'error',
            'resolveEffectiveDpr must not let minDpr/floorDpr override the hard pixelBudget ceiling on 5K/6K Retina displays',
            floorOverrideMatch[0]
          )
        );
      }
    }

    if (!stripped.includes('class DirtyShadowTracker') || !stripped.includes('movementInterval')) {
      issues.push(
        makeIssue(
          posixPath,
          1,
          'engine_render_budget_dirty_shadow_tracker',
          'error',
          'RenderBudget.js must preserve DirtyShadowTracker with movementInterval coalescing'
        )
      );
    }
  }

  // 3. SceneRenderer3D.js invariants
  if (baseName === 'SceneRenderer3D.js') {
    const trackFn = extractMethodBody(stripped, 'updateShadowFrustumTracking');
    if (!trackFn) {
      issues.push(
        makeIssue(
          posixPath,
          1,
          'engine_scene_renderer_texel_snapping',
          'error',
          'SceneRenderer3D.js missing updateShadowFrustumTracking method'
        )
      );
    } else {
      const requiredSnapTokens = ['_shadowLightRight', '_shadowLightUp', '_shadowLightDir', 'shadowTexelSize', 'Math.round'];
      for (const tok of requiredSnapTokens) {
        if (!trackFn.body.includes(tok)) {
          issues.push(
            makeIssue(
              posixPath,
              trackFn.startLine,
              'engine_scene_renderer_texel_snapping',
              'error',
              `updateShadowFrustumTracking must preserve Light-View-Space texel snapping token "${tok}"`,
              tok
            )
          );
        }
      }
      if (/\.shadow\.updateMatrices\s*\(/.test(trackFn.body)) {
        issues.push(
          makeIssue(
            posixPath,
            trackFn.startLine,
            'engine_scene_renderer_atomic_shadow_commit',
            'error',
            'updateShadowFrustumTracking must NOT call shadow.updateMatrices directly; commit matrices atomically with depth map in _commitSunShadow()',
            'shadow.updateMatrices('
          )
        );
      }
    }

    const commitFn = extractMethodBody(stripped, '_commitSunShadow');
    if (!commitFn || !/updateMatrices\s*\(/.test(commitFn.body)) {
      issues.push(
        makeIssue(
          posixPath,
          commitFn?.startLine || 1,
          'engine_scene_renderer_atomic_shadow_commit',
          'error',
          'SceneRenderer3D.js must preserve _commitSunShadow() calling shadow.updateMatrices(this.sunLight)'
        )
      );
    }

    const evalFn = extractMethodBody(stripped, '_evaluateDirtyShadowUpdate');
    if (!evalFn) {
      issues.push(
        makeIssue(
          posixPath,
          1,
          'engine_scene_renderer_dirty_shadow_policy',
          'error',
          'SceneRenderer3D.js missing _evaluateDirtyShadowUpdate method'
        )
      );
    } else {
      if (!evalFn.body.includes('shadowTracker.evaluateAndCommit')) {
        issues.push(
          makeIssue(
            posixPath,
            evalFn.startLine,
            'engine_scene_renderer_dirty_shadow_policy',
            'error',
            '_evaluateDirtyShadowUpdate must delegate to renderBudget.shadowTracker.evaluateAndCommit'
          )
        );
      }
      if (!/shadowMap\.autoUpdate\s*=\s*false\b/.test(evalFn.body)) {
        issues.push(
          makeIssue(
            posixPath,
            evalFn.startLine,
            'engine_scene_renderer_dirty_shadow_policy',
            'error',
            '_evaluateDirtyShadowUpdate must enforce shadowMap.autoUpdate = false on dirty tier'
          )
        );
      }
    }

    // Ensure no unconditional `shadowMap.autoUpdate = true` outside `shadowUpdatePolicy === 'always'`
    for (let i = 0; i < lines.length; i += 1) {
      if (/shadowMap\.autoUpdate\s*=\s*true\b/.test(lines[i])) {
        const contextWindow = lines.slice(Math.max(0, i - 4), i + 1).join('\n');
        if (!/shadowUpdatePolicy\s*===\s*['"]always['"]/.test(contextWindow)) {
          issues.push(
            makeIssue(
              posixPath,
              i + 1,
              'engine_scene_renderer_no_forced_shadow_autoupdate',
              'error',
              'Unconditional shadowMap.autoUpdate = true forbidden on dirty tier; only allowed inside shadowUpdatePolicy === "always" guard',
              lines[i].trim()
            )
          );
        }
      }
    }
  }

  return issues;
}

function walkFiles(targetAbs, exts) {
  const out = [];
  if (!fs.existsSync(targetAbs)) return out;
  const stat = fs.statSync(targetAbs);
  if (stat.isFile()) {
    return exts.some((ext) => targetAbs.endsWith(ext)) ? [targetAbs] : [];
  }
  const stack = [targetAbs];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile() && exts.some((ext) => entry.name.endsWith(ext))) {
        out.push(full);
      }
    }
  }
  return out.sort();
}

function classifyPath(posixPath, explicitTargetMode) {
  const baseName = path.basename(posixPath);
  const isCss = posixPath.endsWith('.css');
  const isJs = posixPath.endsWith('.js') || posixPath.endsWith('.mjs');
  const isDesign = posixPath.startsWith('src/ui/design/') || posixPath.includes('/ui/design/');
  const isPanels = posixPath.startsWith('src/ui/panels/') || posixPath.includes('/ui/panels/');
  const isUi = posixPath.startsWith('src/ui/') || posixPath.includes('/ui/');
  const isEngine =
    posixPath.startsWith('src/engine/') ||
    posixPath.includes('/engine/') ||
    baseName === 'WarmLightPool.js' ||
    baseName === 'RenderBudget.js' ||
    baseName === 'SceneRenderer3D.js';

  return {
    baseName,
    isCss,
    isJs,
    isDesign,
    isPanels,
    isUi: isUi || (explicitTargetMode && isJs && !isEngine),
    isEngine,
    isThemeEntry: baseName === 'SvgIconsAndTheme.css',
  };
}

/**
 * Run the full Astra UI, Lighting & Performance anti-regression audit.
 */
export function auditAstraStandards({
  rootDir = DEFAULT_REPO_ROOT,
  targets = [],
  strict = false,
} = {}) {
  const absRoot = path.resolve(rootDir);
  const explicitTargetMode = Array.isArray(targets) && targets.length > 0;
  const issues = [];
  const scannedSet = new Set();

  let fileList = [];
  if (explicitTargetMode) {
    for (const rawTarget of targets) {
      const targetAbs = path.isAbsolute(rawTarget) ? rawTarget : path.resolve(absRoot, rawTarget);
      if (!fs.existsSync(targetAbs)) {
        issues.push(
          makeIssue(
            rawTarget,
            1,
            'target_not_found',
            'error',
            `Target path does not exist: ${rawTarget}`,
            rawTarget
          )
        );
        continue;
      }
      fileList.push(...walkFiles(targetAbs, ['.css', '.js', '.mjs']));
    }
  } else {
    const defaultDirs = ['src/ui', 'src/engine'];
    for (const rel of defaultDirs) {
      fileList.push(...walkFiles(path.join(absRoot, rel), ['.css', '.js', '.mjs']));
    }

    // Verify critical baseline files exist in full repo audit mode
    const requiredFiles = [
      'src/ui/SvgIconsAndTheme.css',
      'src/engine/WarmLightPool.js',
      'src/engine/RenderBudget.js',
      'src/engine/SceneRenderer3D.js',
    ];
    for (const reqRel of requiredFiles) {
      const reqAbs = path.join(absRoot, reqRel);
      if (!fs.existsSync(reqAbs)) {
        issues.push(
          makeIssue(
            reqRel,
            1,
            'required_file_missing',
            'error',
            `Required Astra baseline file is missing: ${reqRel}`,
            reqRel
          )
        );
      }
    }
  }

  // Deduplicate while maintaining deterministic sort order
  fileList = Array.from(new Set(fileList)).sort();

  for (const absPath of fileList) {
    const relPath = toPosix(path.relative(absRoot, absPath));
    const displayPath = relPath.startsWith('..') ? toPosix(absPath) : relPath;
    scannedSet.add(absPath);

    const content = fs.readFileSync(absPath, 'utf8');
    const cls = classifyPath(displayPath, explicitTargetMode);

    if (cls.isCss && (cls.isDesign || cls.isThemeEntry || explicitTargetMode)) {
      issues.push(
        ...auditCssContent(content, displayPath, {
          checkThemeEntrySize: cls.isThemeEntry,
        })
      );
    }

    if (cls.isJs && cls.isUi) {
      issues.push(
        ...auditUiJsContent(content, displayPath, {
          checkChecklist: cls.isPanels || explicitTargetMode,
        })
      );
    }

    if (cls.isJs && cls.isEngine) {
      issues.push(...auditEngineJsContent(content, displayPath));
    }

    const needsTextHygiene =
      cls.isDesign ||
      cls.isPanels ||
      cls.isThemeEntry ||
      cls.baseName === 'WarmLightPool.js' ||
      explicitTargetMode ||
      strict;
    if (needsTextHygiene) {
      issues.push(...auditTextHygiene(content, displayPath));
    }
  }

  const errorCount = issues.filter((x) => x.severity === 'error').length;
  const warnCount = issues.filter((x) => x.severity === 'warn').length;
  const byRule = {};
  for (const issue of issues) {
    byRule[issue.ruleId] = (byRule[issue.ruleId] || 0) + 1;
  }

  const ok = strict ? errorCount === 0 && warnCount === 0 : errorCount === 0;

  return {
    ok,
    strict,
    filesScanned: scannedSet.size,
    errorCount,
    warnCount,
    byRule,
    issues,
  };
}

function parseCliArgs(argv) {
  let strict = false;
  let jsonMode = false;
  let rootDir = DEFAULT_REPO_ROOT;
  const targets = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--strict') {
      strict = true;
    } else if (arg === '--json') {
      jsonMode = true;
    } else if (arg === '--root' && i + 1 < argv.length) {
      rootDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg.startsWith('--root=')) {
      rootDir = path.resolve(arg.slice('--root='.length));
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node scripts/engineering/check-astra-standards.mjs [--strict] [--json] [--root <dir>] [paths...]'
      );
      process.exit(0);
    } else if (!arg.startsWith('--')) {
      targets.push(arg);
    }
  }

  return { strict, jsonMode, rootDir, targets };
}

function main() {
  const { strict, jsonMode, rootDir, targets } = parseCliArgs(process.argv.slice(2));
  const result = auditAstraStandards({ rootDir, targets, strict });

  if (jsonMode) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    const statusLabel = result.ok ? 'PASS' : 'FAIL';
    console.log(
      `[check-astra-standards] ${statusLabel} scanned=${result.filesScanned} files, errors=${result.errorCount}, warnings=${result.warnCount}, strict=${result.strict}`
    );
    if (result.issues.length > 0) {
      for (const issue of result.issues) {
        const snippet = issue.match ? ` (${issue.match})` : '';
        console.log(
          `  [${issue.severity.toUpperCase()}] ${issue.file}:${issue.line} [${issue.ruleId}] ${issue.message}${snippet}`
        );
      }
    }
  }

  if (!result.ok) {
    process.exitCode = 1;
  }
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isCli) {
  main();
}
