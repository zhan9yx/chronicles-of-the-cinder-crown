#!/usr/bin/env node
/**
 * @file scripts/engineering/check-asset-quality-regression.mjs
 * Read-only deterministic anti-degradation gate & static quality scanner for
 * Track C voxel assets (`docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`).
 *
 * Modes:
 *   node scripts/engineering/check-asset-quality-regression.mjs
 *       Fast static scan of p3b/p4s2/p5b/p4b/laXX buildings under src/content/packs
 *       (report mode; exits 1 with --strict).
 *   node scripts/engineering/check-asset-quality-regression.mjs --scan-buildings [--include-r18] [--json] [--strict]
 *   node scripts/engineering/check-asset-quality-regression.mjs --dir <path> [--json] [--strict]
 *   node scripts/engineering/check-asset-quality-regression.mjs --file <path> [--probe] [--baseline-ref <gitref> | --baseline-json <path>] [--entry <id>] [--json] [--strict]
 *       Exits 1 on any error (and on warnings when --strict is set).
 *   node scripts/engineering/check-asset-quality-regression.mjs --self-check [--json]
 *       Runs lightweight synthetic fixture verification (zero side effects).
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');

export const QUALITY_THRESHOLDS = Object.freeze({
  BUILDING_TARGET_VOXEL_M: 0.0625,
  BUILDING_MAX_VOXEL_M: 0.0625,
  BUILDING_VOXEL_EPS: 1e-6,
  BUILDING_SHOWCASE_MAX_VOXEL_M: 0.065,
  COMPLEX_MAX_VOXEL_M: 0.08,
  BUILDING_WARN_VERTICES: 335000,
  BUILDING_HARD_MAX_VERTICES: 340000,
  BUILDING_MIN_VERTICES_STANDARD: 95000,
  BUILDING_MIN_VERTICES_SMALL: 35000,
  BUILDING_MIN_UNIQUE_COLORS: 2000,
  MIN_VERTEX_RETENTION_RATIO: 0.85,
  MIN_COLOR_RETENTION_RATIO: 0.70,
  MAX_BOUNDS_DRIFT_RATIO: 0.08,
  COMPLEX_LOD_VOXELS_M: Object.freeze([0.1, 0.2, 0.25]),
});

export const PAINT_PRESETS = Object.freeze([
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'silk',
  'fur',
  'feather',
  'scale',
  'glaze',
]);

export const ARCHITECTURAL_RELIEF_EXPORTS = Object.freeze([
  'wallFrame',
  'archRing',
  'steppedPier',
]);

const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

const STRICT_OVERRIDE_PREFIX_RE = /^p(?:3b|4s2|5b|4b)_/i;
const LEGACY_REWORK_PREFIX_RE = /^r18_/i;
const MASTERCRAFT_LA_PREFIX_RE = /^la\d+_/i;
const DEFAULT_SCAN_PREFIX_RE = /^(?:p3b|p4s2|p5b|p4b|la\d+)_/i;
const INCLUDE_R18_SCAN_PREFIX_RE = /^(?:p3b|p4s2|p5b|p4b|r18|la\d+)_/i;

function toPosix(filePath) {
  return String(filePath || '').split(path.sep).join('/');
}

/**
 * Safe recursive-descent arithmetic evaluator (no eval / Function).
 * Supports finite decimal numbers, +, -, *, /, unary +/-, parentheses, whitespace.
 */
export function safeEvalArithmetic(rawExpr) {
  if (typeof rawExpr !== 'string') return null;
  const trimmed = rawExpr.trim();
  if (!trimmed || trimmed.length > 64) return null;
  if (!/^[0-9.+\-*/()\s]+$/.test(trimmed)) return null;

  let pos = 0;
  let depth = 0;

  function skipWs() {
    while (pos < trimmed.length && /\s/.test(trimmed[pos])) pos += 1;
  }

  function parseExpression() {
    let left = parseTerm();
    if (left === null) return null;
    while (true) {
      skipWs();
      const ch = trimmed[pos];
      if (ch !== '+' && ch !== '-') break;
      pos += 1;
      const right = parseTerm();
      if (right === null) return null;
      left = ch === '+' ? left + right : left - right;
      if (!Number.isFinite(left)) return null;
    }
    return left;
  }

  function parseTerm() {
    let left = parseUnary();
    if (left === null) return null;
    while (true) {
      skipWs();
      const ch = trimmed[pos];
      if (ch !== '*' && ch !== '/') break;
      pos += 1;
      const right = parseUnary();
      if (right === null) return null;
      if (ch === '/') {
        if (right === 0) return null;
        left /= right;
      } else {
        left *= right;
      }
      if (!Number.isFinite(left)) return null;
    }
    return left;
  }

  function parseUnary() {
    skipWs();
    const ch = trimmed[pos];
    if (ch === '+') {
      pos += 1;
      return parseUnary();
    }
    if (ch === '-') {
      pos += 1;
      const val = parseUnary();
      return val === null ? null : -val;
    }
    return parsePrimary();
  }

  function parsePrimary() {
    skipWs();
    if (trimmed[pos] === '(') {
      depth += 1;
      if (depth > 12) return null;
      pos += 1;
      const val = parseExpression();
      if (val === null) return null;
      skipWs();
      if (trimmed[pos] !== ')') return null;
      pos += 1;
      depth -= 1;
      return val;
    }
    const start = pos;
    let hasDigit = false;
    let hasDot = false;
    while (pos < trimmed.length) {
      const ch = trimmed[pos];
      if (ch >= '0' && ch <= '9') {
        hasDigit = true;
        pos += 1;
      } else if (ch === '.' && !hasDot) {
        hasDot = true;
        pos += 1;
      } else {
        break;
      }
    }
    if (!hasDigit) return null;
    const num = Number(trimmed.slice(start, pos));
    return Number.isFinite(num) ? num : null;
  }

  const result = parseExpression();
  skipWs();
  if (result === null || pos !== trimmed.length || !Number.isFinite(result)) return null;
  return result;
}

const JS_TOKEN_RE =
  /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\[\s\S]|[^'\\])*'|"(?:\\[\s\S]|[^"\\])*"|`(?:\\[\s\S]|[^`\\])*`/g;

function blankPreservingNewlines(text) {
  return text.includes('\n') ? text.replace(/[^\n]/g, ' ') : ' '.repeat(text.length);
}

/**
 * Single-pass comment (and optional string) stripper preserving newline counts
 * so reported line numbers remain exact.
 */
function maskJsSource(source, { maskStrings = false } = {}) {
  const src = String(source || '');
  return src.replace(JS_TOKEN_RE, (tok) => {
    const first = tok[0];
    if (first === '/') {
      return blankPreservingNewlines(tok);
    }
    return maskStrings ? blankPreservingNewlines(tok) : tok;
  });
}

function lineNumberAt(source, index) {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source[i] === '\n') line += 1;
  }
  return line;
}

/**
 * Extract `voxelSizeMeters` / `VS` / `VOXEL_SIZE` / `VOXEL_M` / `VOXEL` from JS
 * source without calling `eval`.
 */
export function parseVoxelSizeFromSource(source, maskedCode = null) {
  const code = maskedCode ?? maskJsSource(source, { maskStrings: true });

  const constPatterns = [
    /\b(?:const|let|var)\s+(?:VS|VOXEL_SIZE|VOXEL_SIZE_M|VOXEL_SIZE_METERS|VOXEL_M|VOXEL|voxelSizeMeters)\s*=\s*([^;,\n}]+)/g,
    /\bvoxelSizeMeters\s*:\s*([^,;}\n]+)/g,
    /\b(?:new\s+VoxelCraftGrid|grid)\s*\([^,()]+,[^,()]+,[^,()]+,\s*([^,)\n]+)/g,
  ];

  const candidateIdentifiers = [];

  for (let p = 0; p < constPatterns.length; p += 1) {
    const re = constPatterns[p];
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(code)) !== null) {
      const raw = match[1].trim();
      const val = safeEvalArithmetic(raw);
      if (val !== null && val > 0) {
        return { value: val, raw };
      }
      if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(raw)) {
        candidateIdentifiers.push(raw);
      }
    }
  }

  // One-hop identifier alias fallback (e.g. `voxelSizeMeters: STEP`).
  for (const ident of candidateIdentifiers) {
    const escaped = ident.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b(?:const|let|var)\\s+${escaped}\\s*=\\s*([^;,\\n}]+)`);
    const match = re.exec(code);
    if (match) {
      const raw = match[1].trim();
      const val = safeEvalArithmetic(raw);
      if (val !== null && val > 0) {
        return { value: val, raw: `${ident} = ${raw}` };
      }
    }
  }

  return { value: null, raw: null };
}

/**
 * Find synchronous top-level calls to `build(`, `buildVisual(`,
 * `meshWithBakedAO(`, or `new VoxelCraftGrid(` at brace depth 0.
 */
export function findTopLevelEagerCalls(source, maskedCode = null) {
  const code = maskedCode ?? maskJsSource(source, { maskStrings: true });
  const findings = [];
  const depthAt = new Int32Array(code.length);
  let depth = 0;
  for (let i = 0; i < code.length; i += 1) {
    const ch = code[i];
    if (ch === '{') {
      depthAt[i] = depth;
      depth += 1;
    } else if (ch === '}') {
      depth = Math.max(0, depth - 1);
      depthAt[i] = depth;
    } else {
      depthAt[i] = depth;
    }
  }

  const targetRe = /\b(?:new\s+VoxelCraftGrid|meshWithBakedAO|buildVisual|build)\s*\(/g;
  let match;
  while ((match = targetRe.exec(code)) !== null) {
    const idx = match.index;
    if (depthAt[idx] !== 0) continue;

    const token = match[0].replace(/\s*\($/, '').replace(/\s+/g, ' ');
    const lineStart = code.lastIndexOf('\n', idx) + 1;
    const stmtStart = Math.max(code.lastIndexOf(';', idx) + 1, lineStart);
    const before = code.slice(stmtStart, idx);

    // Ignore function declarations (`function build(...)` / `export async function build(...)`).
    if (/\bfunction\s*\*?\s*$/.test(before)) continue;
    // Ignore concise arrow function bodies (`const fn = () => build(...)`).
    if (/=>\s*(?:await\s+)?$/.test(before)) continue;
    // Ignore member declarations/calls only if preceded by `?.` or `.` unless meshWithBakedAO.
    if (token === 'build' || token === 'buildVisual') {
      if (/\.\s*$/.test(before)) continue;
    }

    findings.push({
      code: 'top_level_eager_build',
      severity: 'error',
      line: lineNumberAt(code, idx),
      call: token,
      message: `Top-level synchronous call \`${token}(...)\` breaks lazy loading`,
    });
  }

  return findings;
}

/**
 * Scan raw source text for forbidden spaced middle-dot or Unicode emoji.
 */
export function checkTextHygiene(source) {
  const lines = String(source || '').split(/\r?\n/);
  const issues = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (SPACED_MIDDLE_DOT_RE.test(line)) {
      issues.push({
        code: 'spaced_middle_dot',
        severity: 'error',
        line: i + 1,
        message: 'Forbidden spaced middle-dot character (U+00B7 with adjacent whitespace)',
      });
    }
    if (EMOJI_RE.test(line)) {
      issues.push({
        code: 'emoji_character',
        severity: 'error',
        line: i + 1,
        message: 'Forbidden Unicode emoji / pictographic character',
      });
    }
  }
  return issues;
}

export function classifyBuildingBucket(filePath) {
  const base = path.basename(String(filePath || ''));
  if (/^p3b_/i.test(base)) return 'p3b';
  if (/^p4s2_/i.test(base)) return 'p4s2';
  if (/^p5b_/i.test(base)) return 'p5b';
  if (/^p4b_/i.test(base)) return 'p4b';
  if (/^r18_/i.test(base)) return 'r18';
  if (/^la\d+_/i.test(base)) return 'la';
  return 'other';
}

function parseImportedBindings(codeNoComments, moduleFragment) {
  const escaped = moduleFragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const namedRe = new RegExp(
    `\\bimport\\s*\\{([^}]*)\\}\\s*from\\s*['"][^'"]*${escaped}(?:\\.m?js)?['"]`,
    'g'
  );
  const bindings = new Map(); // importedName -> localName
  let match;
  let imported = false;
  while ((match = namedRe.exec(codeNoComments)) !== null) {
    imported = true;
    const parts = match[1].split(',');
    for (const part of parts) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      const alias = cleaned.match(/^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/);
      if (alias) bindings.set(alias[1], alias[2]);
      else if (/^[A-Za-z_$][\w$]*$/.test(cleaned)) bindings.set(cleaned, cleaned);
    }
  }
  const nsRe = new RegExp(
    `\\bimport\\s*\\*\\s*as\\s+([A-Za-z_$][\\w$]*)\\s*from\\s*['"][^'"]*${escaped}(?:\\.m?js)?['"]`,
    'g'
  );
  const namespaces = [];
  while ((match = nsRe.exec(codeNoComments)) !== null) {
    imported = true;
    namespaces.push(match[1]);
  }
  return { imported, bindings, namespaces };
}

function countFlatColorBoxes(codeNoStrings) {
  const callRe = /\b[A-Za-z_$][\w$]*\.box\s*\(([^;]{1,220})\)/g;
  let flatBoxCount = 0;
  let largeFlatBoxCount = 0;
  let match;
  while ((match = callRe.exec(codeNoStrings)) !== null) {
    const args = match[1].split(',').map((a) => a.trim());
    if (args.length < 7) continue;
    const colorArg = args[6];
    const isFlatHex = /^0x[0-9a-fA-F]{6}$/.test(colorArg);
    const isFlatPal = /^PAL(?:\.[A-Za-z_$][\w$]*)?$/.test(colorArg) && colorArg.includes('.');
    if (!isFlatHex && !isFlatPal) continue;
    flatBoxCount += 1;

    const coords = args.slice(0, 6).map((a) => safeEvalArithmetic(a));
    if (coords.every((n) => n !== null)) {
      const dims = [
        Math.abs(coords[3] - coords[0]) + 1,
        Math.abs(coords[4] - coords[1]) + 1,
        Math.abs(coords[5] - coords[2]) + 1,
      ].sort((a, b) => b - a);
      if (dims[0] >= 16 && dims[1] >= 8) {
        largeFlatBoxCount += 1;
      }
    }
  }
  return { flatBoxCount, largeFlatBoxCount };
}

function extractNamedExportsFromSource(codeNoStrings) {
  const names = new Set();
  for (const m of codeNoStrings.matchAll(
    /\bexport\s+(?:default\s+)?(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/g
  )) {
    names.add(m[1]);
  }
  for (const m of codeNoStrings.matchAll(/\bexport\s*\{([^}]*)\}/g)) {
    for (const part of m[1].split(',')) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      const alias = cleaned.match(/^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/);
      if (alias) names.add(alias[2]);
      else if (/^[A-Za-z_$][\w$]*$/.test(cleaned)) names.add(cleaned);
    }
  }
  return Array.from(names).sort();
}

function extractEntryIdFromSource(codeNoComments) {
  const direct = codeNoComments.match(/\bexport\s+const\s+entryId\s*=\s*['"]([^'"]+)['"]/);
  if (direct) return direct[1];
  const alt = codeNoComments.match(/\bexport\s+const\s+id\s*=\s*['"]([^'"]+)['"]/);
  if (alt) return alt[1];
  const specBlock = codeNoComments.match(/\bexport\s+const\s+spec\s*=\s*(?:Object\.freeze\s*\()?\s*\{([\s\S]{0,300})/);
  if (specBlock) {
    const idMatch = specBlock[1].match(/\bid\s*:\s*['"]([a-z0-9_]+)['"]/);
    if (idMatch) return idMatch[1];
  }
  return null;
}

function detectLegacySurfaceKeys(codeNoComments) {
  const findings = [];
  const blockRe = /\b(?:glassPanes|clothParts)\s*[:=]\s*(?:Object\.freeze\s*\()?\s*\[([\s\S]{0,16000}?)\]/g;
  let match;
  while ((match = blockRe.exec(codeNoComments)) !== null) {
    const body = match[1];
    const baseLine = lineNumberAt(codeNoComments, match.index);
    for (const key of ['rotationY', 'rotY', 'pinnedEdge']) {
      const keyRe = new RegExp(`\\b${key}\\s*:`);
      if (keyRe.test(body)) {
        findings.push({
          code: 'legacy_surface_key',
          severity: 'warning',
          line: baseLine,
          message: `Legacy surface field \`${key}\` found; prefer standard \`rotation\` / \`pin\` / \`tint\``,
        });
      }
    }
  }
  return findings;
}

function isIdentCalled(codeNoStrings, ident) {
  const escaped = ident.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![.\\w$])${escaped}\\s*\\(`).test(codeNoStrings);
}

/**
 * Static quality check of a single asset source file (or in-memory source).
 */
export function inspectStaticAssetFile(filePath, options = {}) {
  const absPath = filePath ? path.resolve(filePath) : '<memory>.js';
  const relPath = options.root ? toPosix(path.relative(options.root, absPath)) : toPosix(absPath);
  const baseName = path.basename(absPath);
  const source = typeof options.source === 'string' ? options.source : fs.readFileSync(absPath, 'utf8');

  const bucket = classifyBuildingBucket(baseName);
  const codeNoComments = maskJsSource(source, { maskStrings: false });
  const codeNoStrings = maskJsSource(source, { maskStrings: true });

  const isComplexPrototype =
    relPath.includes('complex_prototypes/') || /^cx_/i.test(baseName);
  const isComplex =
    isComplexPrototype ||
    /\bcategory\s*:\s*['"]complex['"]/.test(codeNoComments);
  const isBuilding =
    typeof options.isBuilding === 'boolean'
      ? options.isBuilding
      : bucket !== 'other' || isComplexPrototype;

  const entryId = extractEntryIdFromSource(codeNoComments);
  const parsedVs = parseVoxelSizeFromSource(source, codeNoStrings);

  // ArchitecturalRelief import & calls
  const arInfo = parseImportedBindings(codeNoComments, 'ArchitecturalRelief');
  const architecturalReliefCalls = [];
  for (const exp of ARCHITECTURAL_RELIEF_EXPORTS) {
    const local = arInfo.bindings.get(exp);
    if (local && isIdentCalled(codeNoStrings, local)) {
      architecturalReliefCalls.push(exp);
      continue;
    }
    for (const ns of arInfo.namespaces) {
      if (new RegExp(`\\b${ns}\\.${exp}\\s*\\(`).test(codeNoStrings)) {
        architecturalReliefCalls.push(exp);
        break;
      }
    }
  }
  const hasArchitecturalRelief = arInfo.imported && architecturalReliefCalls.length > 0;

  // VoxelV3SurfaceCraft.paint import & call
  const craftInfo = parseImportedBindings(codeNoComments, 'VoxelV3SurfaceCraft');
  const paintLocal = craftInfo.bindings.get('paint') || null;
  let hasPaintCall = false;
  if (paintLocal && isIdentCalled(codeNoStrings, paintLocal)) {
    hasPaintCall = true;
  } else {
    for (const ns of craftInfo.namespaces) {
      if (new RegExp(`\\b${ns}\\.paint\\s*\\(`).test(codeNoStrings)) {
        hasPaintCall = true;
        break;
      }
    }
  }
  const hasPaintImport = Boolean(paintLocal) || craftInfo.namespaces.length > 0;
  const hasPaint = hasPaintImport && hasPaintCall;

  const hasProceduralColorFn =
    hasPaint ||
    /\b(?:shadeColorHex|lerpColorHex)\s*\(/.test(codeNoStrings) ||
    /\bfunction\s+[A-Za-z_$][\w$]*\s*\(\s*[a-zA-Z_]\w*\s*,\s*[a-zA-Z_]\w*\s*,\s*[a-zA-Z_]\w*\s*\)/.test(
      codeNoStrings
    ) ||
    /\(\s*x\s*,\s*y\s*,\s*z\s*\)\s*=>/.test(codeNoStrings);

  const { flatBoxCount, largeFlatBoxCount } = countFlatColorBoxes(codeNoStrings);
  const topLevelEagerCalls = findTopLevelEagerCalls(source, codeNoStrings);
  const hygieneIssues = checkTextHygiene(source);
  const legacySurfaceFindings = detectLegacySurfaceKeys(codeNoComments);
  const namedExports = extractNamedExportsFromSource(codeNoStrings);

  const errors = [];
  const warnings = [];

  for (const issue of topLevelEagerCalls) errors.push(issue);
  for (const issue of hygieneIssues) errors.push(issue);
  for (const issue of legacySurfaceFindings) warnings.push(issue);

  if (isBuilding && !isComplexPrototype) {
    if (parsedVs.value === null) {
      warnings.push({
        code: 'missing_voxel_size',
        severity: 'warning',
        message: 'Could not statically parse voxelSizeMeters / VS declaration',
      });
    } else {
      const limit = isComplex
        ? QUALITY_THRESHOLDS.COMPLEX_MAX_VOXEL_M
        : QUALITY_THRESHOLDS.BUILDING_MAX_VOXEL_M;
      if (parsedVs.value > limit + QUALITY_THRESHOLDS.BUILDING_VOXEL_EPS) {
        errors.push({
          code: 'voxel_too_coarse',
          severity: 'error',
          message: `voxelSizeMeters ${parsedVs.value}m exceeds ${limit}m limit`,
        });
      }
    }

    if (!hasArchitecturalRelief) {
      errors.push({
        code: 'missing_architectural_relief',
        severity: 'error',
        message: arInfo.imported
          ? 'Imports ArchitecturalRelief but calls none of wallFrame/archRing/steppedPier'
          : 'Missing ArchitecturalRelief import and usage (wallFrame/archRing/steppedPier)',
      });
    }

    if (!hasPaint) {
      errors.push({
        code: 'missing_paint',
        severity: 'error',
        message: hasPaintImport
          ? 'Imports paint from VoxelV3SurfaceCraft but never calls paint(...)'
          : 'Missing paint(...) import and usage from VoxelV3SurfaceCraft',
      });
    }

    if (largeFlatBoxCount > 0) {
      warnings.push({
        code: 'large_flat_color_box',
        severity: 'warning',
        count: largeFlatBoxCount,
        totalFlatBoxes: flatBoxCount,
        message: `Found ${largeFlatBoxCount} large flat-color g.box() calls (${flatBoxCount} total flat hex/PAL boxes)`,
      });
    }

    // Silent override collision check against existing laXX mastercraft main IDs.
    const mastercraftOwners = options.existingMastercraftOwners;
    if (
      mastercraftOwners &&
      entryId &&
      bucket !== 'la' &&
      (STRICT_OVERRIDE_PREFIX_RE.test(baseName) || LEGACY_REWORK_PREFIX_RE.test(baseName))
    ) {
      const ownerPath = mastercraftOwners instanceof Map
        ? mastercraftOwners.get(entryId)
        : mastercraftOwners instanceof Set && mastercraftOwners.has(entryId)
          ? '<mastercraft>'
          : null;
      if (ownerPath && path.basename(ownerPath) !== baseName) {
        errors.push({
          code: 'silent_mastercraft_override',
          severity: 'error',
          message: `Module ${baseName} claims entryId \`${entryId}\` already owned by mastercraft ${path.basename(ownerPath)}; keep Variant B under a distinct variant ID`,
        });
      }
    }
  }

  return {
    file: relPath,
    absPath,
    baseName,
    bucket,
    entryId,
    isBuilding,
    isComplex,
    isComplexPrototype,
    voxelSizeMeters: parsedVs.value,
    voxelSizeRaw: parsedVs.raw,
    hasArchitecturalReliefImport: arInfo.imported,
    architecturalReliefCalls,
    hasArchitecturalRelief,
    hasPaintImport,
    hasPaintCall,
    hasPaint,
    hasProceduralColorFn,
    flatBoxCount,
    largeFlatBoxCount,
    namedExports,
    errors,
    warnings,
    ok: errors.length === 0,
  };
}

function walkJsFiles(dir, predicate = null, out = []) {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
      walkJsFiles(abs, predicate, out);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      if (!predicate || predicate(abs, entry.name)) out.push(abs);
    }
  }
  return out;
}

/**
 * Build a Map<entryId, absFilePath> for all `laXX_*.js` mastercraft buildings.
 */
export function collectMastercraftOwners(root = DEFAULT_REPO_ROOT) {
  const packsDir = path.join(path.resolve(root), 'src/content/packs');
  const owners = new Map();
  const laFiles = walkJsFiles(packsDir, (_, name) => MASTERCRAFT_LA_PREFIX_RE.test(name));
  for (const abs of laFiles) {
    let src;
    try {
      src = fs.readFileSync(abs, 'utf8');
    } catch {
      continue;
    }
    const id = extractEntryIdFromSource(maskJsSource(src, { maskStrings: false }));
    if (id && !owners.has(id)) owners.set(id, abs);
  }
  return owners;
}

/**
 * Fast static quality scan used by `scripts/build/showcase-index.mjs` to mark
 * currently active non-standard building overrides (e.g. coarse p3b/p4s2/p5b/r18)
 * without importing pack chunks or modifying PreviewCapabilities schema.
 */
export function collectPackQualityIndex(root = DEFAULT_REPO_ROOT, { onlyPackIds = null } = {}) {
  const absRoot = path.resolve(root);
  const manifestPath = path.join(absRoot, 'src/content/packs/manifest.json');
  const nonStandardIds = new Set();
  const byBucket = { p3b: 0, p4s2: 0, p5b: 0, p4b: 0, r18: 0, other: 0 };
  const details = new Map();

  if (!fs.existsSync(manifestPath)) {
    return { nonStandardIds, byBucket, details };
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const fileCache = new Map();
  const inspectCached = (absFile) => {
    let res = fileCache.get(absFile);
    if (!res) {
      res = inspectStaticAssetFile(absFile, { root: absRoot, isBuilding: true });
      fileCache.set(absFile, res);
    }
    return res;
  };

  for (const pack of manifest.packs || []) {
    if (pack.enabled === false) continue;
    if (onlyPackIds && !onlyPackIds.has(pack.packId)) continue;
    const idxPath = path.resolve(absRoot, 'src/content/packs', pack.modulePath);
    if (!fs.existsSync(idxPath)) continue;
    const idxSrc = fs.readFileSync(idxPath, 'utf8');
    if (!idxSrc.includes('applyPhase2Pack')) continue;

    const imports = new Map();
    for (const m of idxSrc.matchAll(
      /\bimport\s+\*\s+as\s+([A-Za-z_$][\w$]*)\s+from\s+['"](\.[^'"]+\.js)['"]/g
    )) {
      imports.set(m[1], path.resolve(path.dirname(idxPath), m[2]));
    }

    const overrideRe =
      /^\s*['"]?([a-z0-9_]+)['"]?\s*:\s*Object\.freeze\(\{\s*mod:\s*(?:[A-Za-z_$][\w$]*\(\s*)?([A-Za-z_$][\w$]*)[\s\S]{0,160}?vs:\s*([0-9.]+)/gm;
    let match;
    while ((match = overrideRe.exec(idxSrc)) !== null) {
      const entryId = match[1];
      const varName = match[2];
      const declaredVs = Number(match[3]);
      const targetAbs = imports.get(varName);
      if (!targetAbs || !fs.existsSync(targetAbs)) continue;

      const base = path.basename(targetAbs);
      const isStrictOverride = STRICT_OVERRIDE_PREFIX_RE.test(base);
      const isLegacyRework = LEGACY_REWORK_PREFIX_RE.test(base);
      if (!isStrictOverride && !isLegacyRework) continue;

      const report = inspectCached(targetAbs);
      const vs = report.voxelSizeMeters ?? (Number.isFinite(declaredVs) ? declaredVs : null);

      let isNonStandard = false;
      if (isStrictOverride) {
        isNonStandard = !(
          vs !== null &&
          vs <= QUALITY_THRESHOLDS.BUILDING_SHOWCASE_MAX_VOXEL_M &&
          report.hasArchitecturalRelief &&
          report.hasPaint
        );
      } else if (isLegacyRework) {
        const limit = report.isComplex
          ? QUALITY_THRESHOLDS.COMPLEX_MAX_VOXEL_M + QUALITY_THRESHOLDS.BUILDING_VOXEL_EPS
          : QUALITY_THRESHOLDS.BUILDING_SHOWCASE_MAX_VOXEL_M;
        isNonStandard = vs !== null && vs > limit;
      }

      if (isNonStandard) {
        nonStandardIds.add(entryId);
        const bKey = Object.prototype.hasOwnProperty.call(byBucket, report.bucket)
          ? report.bucket
          : 'other';
        byBucket[bKey] += 1;
        details.set(entryId, {
          packId: pack.packId,
          bucket: bKey,
          voxelSizeMeters: vs,
          hasArchitecturalRelief: report.hasArchitecturalRelief,
          hasPaint: report.hasPaint,
        });
      }
    }
  }

  return { nonStandardIds, byBucket, details };
}

/**
 * Scan building modules under `root/src/content/packs` and produce bucket totals.
 */
export function scanBuildingModules(root = DEFAULT_REPO_ROOT, options = {}) {
  const absRoot = path.resolve(root);
  const packsDir = options.dir ? path.resolve(options.dir) : path.join(absRoot, 'src/content/packs');
  const pattern = options.includeR18 ? INCLUDE_R18_SCAN_PREFIX_RE : DEFAULT_SCAN_PREFIX_RE;
  const files = options.dir
    ? walkJsFiles(packsDir)
    : walkJsFiles(packsDir, (_, name) => pattern.test(name));

  const mastercraftOwners = options.checkOverrideCollision === false
    ? null
    : collectMastercraftOwners(absRoot);

  const buckets = {};
  const ensureBucket = (name) => {
    if (!buckets[name]) {
      buckets[name] = {
        total: 0,
        pass: 0,
        fail: 0,
        fineVoxel: 0,
        coarseVoxel: 0,
        hasArchitecturalRelief: 0,
        hasPaint: 0,
        hasProceduralColorFn: 0,
        errorCodes: {},
        warningCodes: {},
      };
    }
    return buckets[name];
  };

  for (const name of ['p3b', 'p4s2', 'p5b', 'p4b', 'la']) ensureBucket(name);
  if (options.includeR18) ensureBucket('r18');

  const results = [];
  let totalErrors = 0;
  let totalWarnings = 0;

  for (const abs of files) {
    const rep = inspectStaticAssetFile(abs, {
      root: absRoot,
      isBuilding: options.dir ? undefined : true,
      existingMastercraftOwners: mastercraftOwners,
    });
    results.push(rep);
    totalErrors += rep.errors.length;
    totalWarnings += rep.warnings.length;

    const b = ensureBucket(rep.bucket);
    b.total += 1;
    if (rep.ok) b.pass += 1;
    else b.fail += 1;
    if (rep.voxelSizeMeters !== null) {
      if (rep.voxelSizeMeters <= QUALITY_THRESHOLDS.BUILDING_MAX_VOXEL_M + QUALITY_THRESHOLDS.BUILDING_VOXEL_EPS) {
        b.fineVoxel += 1;
      } else {
        b.coarseVoxel += 1;
      }
    }
    if (rep.hasArchitecturalRelief) b.hasArchitecturalRelief += 1;
    if (rep.hasPaint) b.hasPaint += 1;
    if (rep.hasProceduralColorFn) b.hasProceduralColorFn += 1;
    for (const err of rep.errors) {
      b.errorCodes[err.code] = (b.errorCodes[err.code] || 0) + 1;
    }
    for (const warn of rep.warnings) {
      b.warningCodes[warn.code] = (b.warningCodes[warn.code] || 0) + 1;
    }
  }

  return {
    root: toPosix(absRoot),
    scannedCount: results.length,
    passCount: results.filter((r) => r.ok).length,
    failCount: results.filter((r) => !r.ok).length,
    totalErrors,
    totalWarnings,
    buckets,
    results,
  };
}

function quantizeColorTriplet(r, g, b, isFloat) {
  const scale = isFloat ? 255 : 1;
  const ri = Math.max(0, Math.min(255, Math.round(r * scale)));
  const gi = Math.max(0, Math.min(255, Math.round(g * scale)));
  const bi = Math.max(0, Math.min(255, Math.round(b * scale)));
  return ((ri << 16) | (gi << 8) | bi) >>> 0;
}

/**
 * Measure vertices, unique quantized RGB colors, and bounds of a built asset handle.
 */
export function measureBuiltHandle(handle, inspectedGrid = null) {
  let vertices = 0;
  const colors = new Set();
  const seenBuffers = new Set();
  const seenObjects = new Set();
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const consumePositions = (arr, count) => {
    if (!arr || count <= 0) return;
    vertices += count;
    for (let i = 0; i < count * 3; i += 3) {
      const x = arr[i];
      const y = arr[i + 1];
      const z = arr[i + 2];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
  };

  const consumeColors = (arr, itemSize = 3) => {
    if (!arr || arr.length === 0) return;
    let maxVal = 0;
    const sampleLen = Math.min(arr.length, 300);
    for (let i = 0; i < sampleLen; i += 1) {
      if (arr[i] > maxVal) maxVal = arr[i];
    }
    const isFloat = maxVal <= 1.01;
    const stride = itemSize >= 4 ? 4 : 3;
    for (let i = 0; i + 2 < arr.length; i += stride) {
      colors.add(quantizeColorTriplet(arr[i], arr[i + 1], arr[i + 2], isFloat));
    }
  };

  const visitBuffer = (buf) => {
    if (!buf || typeof buf !== 'object' || seenBuffers.has(buf)) return;
    seenBuffers.add(buf);
    if (buf.positions && buf.positions.length) {
      const count = Math.floor(buf.positions.length / 3);
      consumePositions(buf.positions, count);
      if (buf.colors) {
        const stride = count > 0 && buf.colors.length === count * 4 ? 4 : 3;
        consumeColors(buf.colors, stride);
      }
    }
  };

  const visitNode = (node) => {
    if (!node || typeof node !== 'object' || seenObjects.has(node)) return;
    seenObjects.add(node);
    if (Array.isArray(node.buffers)) {
      for (const buf of node.buffers) visitBuffer(buf);
    }
    const geom = node.geometry;
    if (geom && typeof geom === 'object' && !seenBuffers.has(geom)) {
      seenBuffers.add(geom);
      const posAttr = geom.attributes?.position;
      if (posAttr?.array && posAttr.count > 0) {
        consumePositions(posAttr.array, posAttr.count);
      }
      const colAttr = geom.attributes?.color;
      if (colAttr?.array) {
        consumeColors(colAttr.array, colAttr.itemSize || 3);
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) visitNode(child);
    }
  };

  const root = handle?.object3D || handle?.root || handle?.group || handle;
  visitNode(root);

  let bounds = null;
  const declaredBounds = handle?.bounds || root?.bounds || null;
  if (Number.isFinite(minX) && Number.isFinite(maxX)) {
    bounds = {
      min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
      max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
      size: {
        x: +(maxX - minX).toFixed(4),
        y: +(maxY - minY).toFixed(4),
        z: +(maxZ - minZ).toFixed(4),
      },
    };
  } else if (declaredBounds?.min && declaredBounds?.max) {
    bounds = {
      min: { ...declaredBounds.min },
      max: { ...declaredBounds.max },
      size: {
        x: +(declaredBounds.max.x - declaredBounds.min.x).toFixed(4),
        y: +(declaredBounds.max.y - declaredBounds.min.y).toFixed(4),
        z: +(declaredBounds.max.z - declaredBounds.min.z).toFixed(4),
      },
    };
  }

  const voxelSizeMeters =
    typeof inspectedGrid?.voxelSizeMeters === 'number'
      ? inspectedGrid.voxelSizeMeters
      : typeof handle?.stats?.voxelSizeMeters === 'number'
        ? handle.stats.voxelSizeMeters
        : typeof root?.stats?.voxelSizeMeters === 'number'
          ? root.stats.voxelSizeMeters
          : null;

  return {
    vertices,
    uniqueColors: colors.size,
    voxelSizeMeters,
    bounds,
  };
}

function collectMetadataIds(mod, handle) {
  const kineticNodes = new Set();
  for (const list of [mod?.kineticParts, handle?.kineticParts]) {
    if (!Array.isArray(list)) continue;
    for (const part of list) {
      if (part && typeof part.node === 'string' && part.node) kineticNodes.add(part.node);
    }
  }

  const socketIds = new Set();
  for (const list of [
    mod?.furnishingMeta?.interactionSockets,
    mod?.interactionSockets,
    handle?.furnishingMeta?.interactionSockets,
    handle?.interactionSockets,
  ]) {
    if (!Array.isArray(list)) continue;
    for (const sock of list) {
      if (sock && typeof sock.id === 'string' && sock.id) socketIds.add(sock.id);
    }
  }

  const atomicPortIds = new Set();
  for (const spec of [mod?.atomicSpec, handle?.atomicSpec]) {
    const ports = Array.isArray(spec?.ports) ? spec.ports : [];
    for (const port of ports) {
      if (port && typeof port.id === 'string' && port.id) atomicPortIds.add(port.id);
    }
  }

  return {
    kineticPartNodes: Array.from(kineticNodes).sort(),
    interactionSocketIds: Array.from(socketIds).sort(),
    atomicPortIds: Array.from(atomicPortIds).sort(),
  };
}

/**
 * Dynamically import and build a module at LOD0, collecting metrics & disposing.
 */
export async function probeAssetModule(filePath, options = {}) {
  const absPath = path.resolve(filePath);
  const url = `${pathToFileURL(absPath).href}?probe=${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const mod = await import(url);
  const namedExports = Object.keys(mod).filter((k) => k !== 'default').sort();

  let buildFn = null;
  let buildId = options.entryId || mod.entryId || mod.spec?.id || path.basename(absPath, '.js');
  let targetEntry = null;

  if (options.entryId) {
    const list = mod.entries || mod.pack?.entries || mod.default?.entries;
    if (Array.isArray(list)) {
      targetEntry = list.find((e) => e?.id === options.entryId) || null;
      if (targetEntry && typeof targetEntry.buildVisual === 'function') {
        buildFn = (ctx) => targetEntry.buildVisual(ctx);
      }
    }
  }
  if (!buildFn && typeof mod.build === 'function') {
    buildFn = (ctx) => mod.build(buildId, ctx);
  } else if (!buildFn && typeof mod.buildVisual === 'function') {
    buildFn = (ctx) => mod.buildVisual(ctx);
  } else if (!buildFn && typeof mod.default?.build === 'function') {
    buildFn = (ctx) => mod.default.build(buildId, ctx);
  }

  if (!buildFn) {
    throw new Error(`No build() / buildVisual() export found in ${absPath}`);
  }

  let inspectedGrid = null;
  const ctx = {
    lodLevel: 0,
    inspectGrid(g, tag) {
      if (!inspectedGrid || tag === 'root') {
        inspectedGrid = g;
      }
    },
  };

  let handle = null;
  try {
    handle = await buildFn(ctx);
    const measured = measureBuiltHandle(handle, inspectedGrid);
    const meta = collectMetadataIds(targetEntry || mod, handle);
    return {
      entryId: buildId,
      voxelSizeMeters: measured.voxelSizeMeters ?? mod.spec?.voxelSizeMeters ?? null,
      vertices: measured.vertices,
      uniqueColors: measured.uniqueColors,
      bounds: measured.bounds,
      namedExports,
      ...meta,
    };
  } finally {
    try {
      handle?.dispose?.();
    } catch {
      // Ignore disposal errors during probe cleanup.
    }
  }
}

/**
 * Compare candidate probe metrics against unified thresholds and optional baseline.
 */
export function compareProbeMetrics(candidate, baseline = null, options = {}) {
  const isBuilding = options.isBuilding !== false;
  const isComplex = Boolean(options.isComplex);
  const isSmallBuilding = Boolean(options.isSmallBuilding);
  const errors = [];
  const warnings = [];

  if (isBuilding && !isComplex && typeof candidate.voxelSizeMeters === 'number') {
    if (candidate.voxelSizeMeters > QUALITY_THRESHOLDS.BUILDING_MAX_VOXEL_M + QUALITY_THRESHOLDS.BUILDING_VOXEL_EPS) {
      errors.push({
        code: 'voxel_too_coarse',
        severity: 'error',
        message: `Probed voxelSizeMeters ${candidate.voxelSizeMeters}m exceeds ${QUALITY_THRESHOLDS.BUILDING_MAX_VOXEL_M}m`,
      });
    }
  }

  if (
    baseline &&
    typeof baseline.voxelSizeMeters === 'number' &&
    typeof candidate.voxelSizeMeters === 'number' &&
    candidate.voxelSizeMeters > baseline.voxelSizeMeters + QUALITY_THRESHOLDS.BUILDING_VOXEL_EPS
  ) {
    errors.push({
      code: 'voxel_coarsened',
      severity: 'error',
      message: `voxelSizeMeters coarsened from ${baseline.voxelSizeMeters}m to ${candidate.voxelSizeMeters}m`,
    });
  }

  if (isBuilding && typeof candidate.vertices === 'number') {
    if (candidate.vertices > QUALITY_THRESHOLDS.BUILDING_HARD_MAX_VERTICES) {
      errors.push({
        code: 'vertices_over_hard_cap',
        severity: 'error',
        message: `LOD0 vertices ${candidate.vertices} exceed hard cap ${QUALITY_THRESHOLDS.BUILDING_HARD_MAX_VERTICES}`,
      });
    } else if (candidate.vertices > QUALITY_THRESHOLDS.BUILDING_WARN_VERTICES) {
      warnings.push({
        code: 'vertices_over_warn_cap',
        severity: 'warning',
        message: `LOD0 vertices ${candidate.vertices} exceed target cap ${QUALITY_THRESHOLDS.BUILDING_WARN_VERTICES}`,
      });
    }

    const minFloor = isSmallBuilding
      ? QUALITY_THRESHOLDS.BUILDING_MIN_VERTICES_SMALL
      : QUALITY_THRESHOLDS.BUILDING_MIN_VERTICES_STANDARD;
    if (candidate.vertices < minFloor) {
      warnings.push({
        code: 'vertices_below_floor',
        severity: 'warning',
        message: `LOD0 vertices ${candidate.vertices} below recommended floor ${minFloor}`,
      });
    }
  }

  if (baseline && typeof baseline.vertices === 'number' && baseline.vertices > 0 && typeof candidate.vertices === 'number') {
    const ratio = candidate.vertices / baseline.vertices;
    if (ratio < QUALITY_THRESHOLDS.MIN_VERTEX_RETENTION_RATIO) {
      errors.push({
        code: 'vertices_regression',
        severity: 'error',
        message: `LOD0 vertices dropped from ${baseline.vertices} to ${candidate.vertices} (${(ratio * 100).toFixed(1)}% < ${QUALITY_THRESHOLDS.MIN_VERTEX_RETENTION_RATIO * 100}%)`,
      });
    }
  }

  if (isBuilding && typeof candidate.uniqueColors === 'number') {
    if (candidate.uniqueColors < QUALITY_THRESHOLDS.BUILDING_MIN_UNIQUE_COLORS) {
      warnings.push({
        code: 'colors_below_floor',
        severity: 'warning',
        message: `Unique vertex colors ${candidate.uniqueColors} below recommended floor ${QUALITY_THRESHOLDS.BUILDING_MIN_UNIQUE_COLORS}`,
      });
    }
  }

  if (
    baseline &&
    typeof baseline.uniqueColors === 'number' &&
    baseline.uniqueColors > 0 &&
    typeof candidate.uniqueColors === 'number'
  ) {
    const ratio = candidate.uniqueColors / baseline.uniqueColors;
    if (ratio < QUALITY_THRESHOLDS.MIN_COLOR_RETENTION_RATIO) {
      errors.push({
        code: 'colors_regression',
        severity: 'error',
        message: `Unique colors dropped from ${baseline.uniqueColors} to ${candidate.uniqueColors} (${(ratio * 100).toFixed(1)}% < ${QUALITY_THRESHOLDS.MIN_COLOR_RETENTION_RATIO * 100}%)`,
      });
    }
  }

  const checkMissing = (baseList, candList, code, label) => {
    if (!Array.isArray(baseList) || baseList.length === 0) return;
    const candSet = new Set(Array.isArray(candList) ? candList : []);
    for (const item of baseList) {
      if (!candSet.has(item)) {
        errors.push({
          code,
          severity: 'error',
          message: `Missing baseline ${label} \`${item}\``,
        });
      }
    }
  };

  if (baseline) {
    checkMissing(baseline.namedExports, candidate.namedExports, 'missing_named_export', 'named export');
    checkMissing(baseline.kineticPartNodes, candidate.kineticPartNodes, 'missing_kinetic_node', 'kineticParts node');
    checkMissing(baseline.interactionSocketIds, candidate.interactionSocketIds, 'missing_interaction_socket', 'interactionSocket ID');
    checkMissing(baseline.atomicPortIds, candidate.atomicPortIds, 'missing_atomic_port', 'atomicSpec port ID');

    if (baseline.bounds?.size && candidate.bounds?.size) {
      for (const axis of ['x', 'y', 'z']) {
        const baseLen = Number(baseline.bounds.size[axis]);
        const candLen = Number(candidate.bounds.size[axis]);
        if (baseLen > 0.05 && Number.isFinite(candLen)) {
          const drift = Math.abs(candLen - baseLen) / baseLen;
          if (drift > QUALITY_THRESHOLDS.MAX_BOUNDS_DRIFT_RATIO) {
            errors.push({
              code: 'bounds_drift_rewrite',
              severity: 'error',
              message: `Bounds ${axis.toUpperCase()} drifted from ${baseLen}m to ${candLen}m (${(drift * 100).toFixed(1)}% > ${QUALITY_THRESHOLDS.MAX_BOUNDS_DRIFT_RATIO * 100}%)`,
            });
          }
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}

function rewriteRelativeImportsToFileUrls(source, origDir) {
  return source.replace(
    /(\b(?:import|export)\s+(?:[^'"`;]{0,4000}?\s+from\s+)?|\bimport\s*\(\s*)(['"])(\.\.?\/[^'"]+)\2/g,
    (full, prefix, quote, spec) => {
      const resolved = path.resolve(origDir, spec);
      return `${prefix}${quote}${pathToFileURL(resolved).href}${quote}`;
    }
  );
}

async function loadBaselineFromGitRef(root, absFile, gitRef, entryId) {
  const relPosix = toPosix(path.relative(root, absFile));
  const rawSource = execFileSync('git', ['show', `${gitRef}:${relPosix}`], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-quality-base-'));
  try {
    fs.writeFileSync(path.join(tmpDir, 'package.json'), '{"type":"module"}\n', 'utf8');
    const repoNodeModules = path.join(path.resolve(root), 'node_modules');
    if (fs.existsSync(repoNodeModules)) {
      fs.symlinkSync(repoNodeModules, path.join(tmpDir, 'node_modules'));
    }
    const tmpFile = path.join(tmpDir, path.basename(absFile));
    const rewritten = rewriteRelativeImportsToFileUrls(rawSource, path.dirname(absFile));
    fs.writeFileSync(tmpFile, rewritten, 'utf8');
    return await probeAssetModule(tmpFile, { entryId });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/**
 * Lightweight synthetic fixture self-check verifying both pass and reject paths.
 */
export async function runSelfCheck() {
  const cases = [];
  const check = (name, cond, detail = '') => {
    cases.push({ name, ok: Boolean(cond), detail });
  };

  // 1. Safe arithmetic evaluator
  check('arith_fraction', Math.abs(safeEvalArithmetic('1 / 16') - 0.0625) < 1e-12);
  check('arith_five_64', Math.abs(safeEvalArithmetic('5 / 64') - 0.078125) < 1e-12);
  check('arith_decimal', safeEvalArithmetic('0.08') === 0.08);
  check('arith_reject_div0', safeEvalArithmetic('1 / 0') === null);
  check('arith_reject_code', safeEvalArithmetic('process.exit(1)') === null);

  const goodSource = [
    "import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';",
    "import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';",
    "export const entryId = 'demo_good_house';",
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

  const goodRep = inspectStaticAssetFile('la99_demo_good_house.js', { source: goodSource, isBuilding: true });
  check('static_good_pass', goodRep.ok && goodRep.errors.length === 0, JSON.stringify(goodRep.errors));

  const coarseRep = inspectStaticAssetFile('p3b_demo_coarse.js', {
    source: goodSource.replace('1 / 16', '0.08'),
    isBuilding: true,
  });
  check('static_coarse_reject', coarseRep.errors.some((e) => e.code === 'voxel_too_coarse'));

  const noArRep = inspectStaticAssetFile('la99_no_ar.js', {
    source: goodSource
      .replace(/import \{ wallFrame.*\n/, '')
      .replace(/  const w = wallFrame.*\n/, '')
      .replace(/  steppedPier.*\n/, '')
      .replace(/  archRing.*\n/, ''),
    isBuilding: true,
  });
  check('static_missing_ar_reject', noArRep.errors.some((e) => e.code === 'missing_architectural_relief'));

  const noPaintRep = inspectStaticAssetFile('la99_no_paint.js', {
    source: goodSource
      .replace('grid, paint, finish', 'grid, finish')
      .replace("  const stone = paint('ashlar', 0x7a7670);\n", '  const stone = 0x7a7670;\n')
      .replace('g.box(2, 0, 2, 29, 20, 29, stone);', 'g.box(2, 0, 2, 29, 20, 29, 0x7a7670);'),
    isBuilding: true,
  });
  check('static_missing_paint_reject', noPaintRep.errors.some((e) => e.code === 'missing_paint'));
  check('static_large_flat_box_warn', noPaintRep.warnings.some((w) => w.code === 'large_flat_color_box'));

  const eagerRep = inspectStaticAssetFile('la99_eager.js', {
    source: `${goodSource}\nconst cached = build();\n`,
    isBuilding: true,
  });
  check('static_eager_build_reject', eagerRep.errors.some((e) => e.code === 'top_level_eager_build'));

  const arrowNotEager = inspectStaticAssetFile('la99_arrow.js', {
    source: `${goodSource}\nexport const lazy = (ctx) => build(entryId, ctx);\n`,
    isBuilding: true,
  });
  check('static_arrow_not_eager', !arrowNotEager.errors.some((e) => e.code === 'top_level_eager_build'));

  const dirtyRep = inspectStaticAssetFile('la99_dirty.js', {
    source: `${goodSource}\n// bad \u00b7 dot and \u{1F525}\n`,
    isBuilding: true,
  });
  check('static_hygiene_dot_reject', dirtyRep.errors.some((e) => e.code === 'spaced_middle_dot'));
  check('static_hygiene_emoji_reject', dirtyRep.errors.some((e) => e.code === 'emoji_character'));

  const owners = new Map([['demo_good_house', '/repo/la99_demo_good_house.js']]);
  const collideRep = inspectStaticAssetFile('p3b_demo_good_house.js', {
    source: goodSource,
    isBuilding: true,
    existingMastercraftOwners: owners,
  });
  check('static_silent_override_reject', collideRep.errors.some((e) => e.code === 'silent_mastercraft_override'));

  // 2. Probe regression comparison
  const baseMetrics = {
    voxelSizeMeters: 0.0625,
    vertices: 140000,
    uniqueColors: 4200,
    bounds: { size: { x: 10, y: 8, z: 10 } },
    namedExports: ['entryId', 'spec', 'build', 'atomicSpec'],
    kineticPartNodes: ['mill_wheel'],
    interactionSocketIds: ['sock_front_door'],
    atomicPortIds: ['port_lever'],
  };

  const okCmp = compareProbeMetrics({ ...baseMetrics, vertices: 138000, uniqueColors: 4100 }, baseMetrics);
  check('probe_good_pass', okCmp.ok, JSON.stringify(okCmp.errors));

  const badCmp = compareProbeMetrics(
    {
      voxelSizeMeters: 0.1,
      vertices: 90000,
      uniqueColors: 1200,
      bounds: { size: { x: 11.5, y: 8, z: 10 } },
      namedExports: ['entryId', 'build'],
      kineticPartNodes: [],
      interactionSocketIds: [],
      atomicPortIds: [],
    },
    baseMetrics
  );
  const badCodes = new Set(badCmp.errors.map((e) => e.code));
  for (const code of [
    'voxel_too_coarse',
    'voxel_coarsened',
    'vertices_regression',
    'colors_regression',
    'missing_named_export',
    'missing_kinetic_node',
    'missing_interaction_socket',
    'missing_atomic_port',
    'bounds_drift_rewrite',
  ]) {
    check(`probe_reject_${code}`, badCodes.has(code), JSON.stringify([...badCodes]));
  }

  const capCmp = compareProbeMetrics({ ...baseMetrics, vertices: 345000 }, baseMetrics);
  check('probe_reject_hard_cap', capCmp.errors.some((e) => e.code === 'vertices_over_hard_cap'));

  // 3. Real zero-dependency VoxelCraftGrid measure round-trip
  const { VoxelCraftGrid, buildCraftAssetHandle } = await import('../../src/core/VoxelCraftKernel.js');
  const g = new VoxelCraftGrid(8, 8, 8, { voxelSizeMeters: 1 / 16 });
  g.box(1, 0, 1, 6, 5, 6, 0x807870);
  const handle = buildCraftAssetHandle('self_check_box', g, { lodLevel: 0 });
  const measured = measureBuiltHandle(handle, g);
  handle.dispose();
  check('probe_real_grid_measure', measured.vertices > 0 && measured.voxelSizeMeters === 0.0625 && measured.bounds.size.x > 0);

  const failed = cases.filter((c) => !c.ok);
  return {
    ok: failed.length === 0,
    passed: cases.length - failed.length,
    total: cases.length,
    failed,
    cases,
  };
}

function parseCliArgs(argv) {
  const args = {
    root: DEFAULT_REPO_ROOT,
    file: null,
    dir: null,
    scanBuildings: false,
    includeR18: false,
    probe: false,
    baselineRef: null,
    baselineJson: null,
    entry: null,
    json: false,
    strict: false,
    selfCheck: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--json') args.json = true;
    else if (tok === '--strict') args.strict = true;
    else if (tok === '--probe') args.probe = true;
    else if (tok === '--scan-buildings') args.scanBuildings = true;
    else if (tok === '--include-r18') args.includeR18 = true;
    else if (tok === '--self-check') args.selfCheck = true;
    else if (tok === '--help' || tok === '-h') args.help = true;
    else if (tok === '--file') args.file = argv[++i] || null;
    else if (tok === '--dir') args.dir = argv[++i] || null;
    else if (tok === '--root') args.root = path.resolve(argv[++i] || DEFAULT_REPO_ROOT);
    else if (tok === '--baseline-ref') args.baselineRef = argv[++i] || null;
    else if (tok === '--baseline-json') args.baselineJson = argv[++i] || null;
    else if (tok === '--entry') args.entry = argv[++i] || null;
  }
  return args;
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      'Usage: node scripts/engineering/check-asset-quality-regression.mjs [--self-check | --file <path> [--probe] [--baseline-ref <ref> | --baseline-json <path>] [--entry <id>] | --dir <path> | --scan-buildings [--include-r18]] [--json] [--strict]'
    );
    return;
  }

  if (args.selfCheck) {
    const res = await runSelfCheck();
    if (args.json) console.log(JSON.stringify(res, null, 2));
    else {
      console.log(`[self-check] ${res.passed}/${res.total} passed`);
      for (const f of res.failed) console.log(`  FAIL ${f.name}: ${f.detail}`);
    }
    if (!res.ok) process.exitCode = 1;
    return;
  }

  if (args.file) {
    const absFile = path.resolve(args.file);
    const owners = collectMastercraftOwners(args.root);
    const staticReport = inspectStaticAssetFile(absFile, {
      root: args.root,
      existingMastercraftOwners: owners,
    });

    let probeReport = null;
    let baselineMetrics = null;
    let probeCompare = null;

    if (args.probe) {
      probeReport = await probeAssetModule(absFile, { entryId: args.entry || staticReport.entryId });
      if (args.baselineJson) {
        const raw = JSON.parse(fs.readFileSync(path.resolve(args.baselineJson), 'utf8'));
        baselineMetrics = raw[staticReport.entryId] || raw[staticReport.file] || raw;
      } else if (args.baselineRef) {
        baselineMetrics = await loadBaselineFromGitRef(
          args.root,
          absFile,
          args.baselineRef,
          args.entry || staticReport.entryId
        );
      }
      probeCompare = compareProbeMetrics(probeReport, baselineMetrics, {
        isBuilding: staticReport.isBuilding,
        isComplex: staticReport.isComplex,
      });
    }

    const errors = [...staticReport.errors, ...(probeCompare?.errors || [])];
    const warnings = [...staticReport.warnings, ...(probeCompare?.warnings || [])];
    const ok = errors.length === 0 && (!args.strict || warnings.length === 0);
    const payload = { ok, static: staticReport, probe: probeReport, baseline: baselineMetrics, errors, warnings };

    if (args.json) {
      console.log(JSON.stringify(payload, null, 2));
    } else {
      console.log(
        `[${ok ? 'PASS' : 'FAIL'}] ${staticReport.file} (bucket=${staticReport.bucket}, vs=${staticReport.voxelSizeMeters}, AR=${staticReport.hasArchitecturalRelief}, paint=${staticReport.hasPaint}, errors=${errors.length}, warnings=${warnings.length})`
      );
      for (const e of errors) console.log(`  ERROR [${e.code}]${e.line ? ` L${e.line}` : ''}: ${e.message}`);
      for (const w of warnings) console.log(`  WARN  [${w.code}]${w.line ? ` L${w.line}` : ''}: ${w.message}`);
    }
    if (!ok) process.exitCode = 1;
    return;
  }

  const scan = scanBuildingModules(args.root, {
    dir: args.dir,
    includeR18: args.includeR18,
  });

  if (args.json) {
    console.log(JSON.stringify(scan, null, 2));
  } else {
    console.log(
      `[asset-quality-scan] scanned=${scan.scannedCount} pass=${scan.passCount} fail=${scan.failCount} errors=${scan.totalErrors} warnings=${scan.totalWarnings}`
    );
    for (const [name, b] of Object.entries(scan.buckets)) {
      if (b.total === 0 && name !== 'p4b') continue;
      console.log(
        `  ${name.padEnd(6)} total=${String(b.total).padStart(3)} pass=${String(b.pass).padStart(3)} fail=${String(b.fail).padStart(3)} fine<=0.0625=${String(b.fineVoxel).padStart(3)} AR=${String(b.hasArchitecturalRelief).padStart(3)} paint=${String(b.hasPaint).padStart(3)} procColor=${String(b.hasProceduralColorFn).padStart(3)} errors=${JSON.stringify(b.errorCodes)}`
      );
    }
  }

  if (args.strict && (scan.totalErrors > 0 || scan.totalWarnings > 0)) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error(`[check-asset-quality-regression] ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
