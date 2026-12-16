/**
 * @file scripts/engineering/lib/world-cost.mjs
 * Read-only bundle entry graph analyzer, isolated pack descriptor import prober,
 * GPU budget aggregator, meshing-path / telemetry availability reporter, and
 * baseline-vs-current comparison helper.
 *
 * Design notes:
 * - Never patches globals in production or in the caller process; `--pack` runs
 *   in a fresh Node child process and reuses `observe` from `./intake-catalog.mjs`.
 * - Computes static entry cost strictly from HTML `<script type="module">` tags
 *   and transitive static ESM `import` / `export ... from` edges (not a single
 *   hashed chunk size). Modulepreload-only chunks, stylesheets, and dynamic chunks
 *   are reported separately and deduplicated per entry.
 * - Explicitly tags values as `observed`, `estimated`, or `unknown` without
 *   fabricating runtime GPU telemetry in offline CLI runs.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

import {
  readSurfaceFrame,
  sameSurfaceFrame,
} from '../../../src/core/asset_runtime/SurfaceFrame.js';
import {
  DEFAULT_LONG_FRAME_THRESHOLD_MS,
  computePercentileSorted,
} from '../../../src/diagnostics/FrameProbe.js';
import {
  BUDGET_PROFILES,
  computeViewportBudget,
  getRenderQualityPreset,
  normalizeRenderQualityTier,
} from '../../../src/engine/RenderBudget.js';
import { SHADER_QUALITY_PRESETS } from '../../../src/engine/ShaderQuality.js';
import {
  STREAMING_FALLBACK_REASONS,
  STREAMING_TIER_LIMITS,
  streamingOptions,
} from '../../../src/workers/StreamingPolicy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_SCRIPT_PATH = path.resolve(__dirname, '../inspect-world-cost.mjs');
const REPO_ROOT = path.resolve(__dirname, '../../..');

export const WORLD_COST_SCHEMA_VERSION = 1;
export const PROBE_SENTINEL = '__WORLD_COST_PROBE__=';
export const DEFAULT_GZIP_LEVEL = 6;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const KNOWN_TIERS = new Set(['low', 'standard', 'balanced', 'medium', 'high']);
const TIER_TO_SHADER = Object.freeze({
  low: 'LOW',
  standard: 'MEDIUM',
  high: 'HIGH',
});
const KNOWN_STREAMING_FALLBACK_REASONS = new Set(Object.values(STREAMING_FALLBACK_REASONS));
const SORTED_STREAMING_FALLBACK_REASONS = Object.freeze(
  Array.from(KNOWN_STREAMING_FALLBACK_REASONS).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
);
const VALID_RUNTIME_ENGINES = new Set([
  'webkit_tauri', 'chromium', 'safari', 'node_headless', 'other',
]);
const VALID_CACHE_STATES = new Set(['cold', 'warm']);
const FORBIDDEN_GPU_TIMING_SOURCES = new Set([
  'cpu', 'cpu_render_submit', 'triangles', 'estimated', 'simulated', 'software', 'source_bytes',
]);
const SOFTWARE_RENDERER_RE = /\b(?:swiftshader|llvmpipe|softpipe|lavapipe|software|microsoft basic render|warp|subzero)\b/i;
const MAX_SOURCE_MODULE_ENTRIES = 1024;
const MAX_FRAME_SAMPLES = 100000;
const MAX_CHUNK_KEYS = 4096;
const MAX_EVIDENCE_FILES = 64;
const MAX_CAPABILITY_GAPS = 256;
const MAX_LEAKED_KEYS = 256;
const MAX_FALLBACK_KEYS = 256;
const MAX_JSON_DEPTH = 24;

const SOURCE_MODULE_ENTRY_KEYS = new Set(['label', 'modulePath']);
const SAMPLE_ALLOWED_KEYS = new Set([
  'label', 'variant', 'meta', 'surfaceFrame', 'frameProbe', 'cpuFrameMs',
  'cpuPercentiles', 'gpuTiming', 'plantBatch', 'plantBatchAfterRelease',
  'upload', 'batches', 'renderPass', 'transparentOverdraw', 'streaming',
  'fallbacks', 'capabilityGaps', 'shaderCompile', 'startup', 'postRelease',
  'lightingEvidence',
]);
const META_ALLOWED_KEYS = new Set([
  'device', 'machineModel', 'osVersion', 'runtimeEngine', 'runtimeVersion',
  'gpuRenderer', 'isSoftwareRenderer', 'cssWidth', 'cssHeight', 'dpr', 'viewport',
  'version', 'appVersion', 'commit', 'generatorVersion', 'contractVersion',
  'worldSeed', 'seed', 'cameraPose', 'camera', 'cameraId', 'viewpoint',
  'spawnCoords', 'qualityTier', 'tier', 'featureMask', 'shaderFeatures',
  'cacheState', 'scenarioId', 'chunks', 'regionKey', 'warmupFrames',
  'measuredFrames', 'replayId', 'capturedAtUtc', 'lightingCondition',
]);
const DEVICE_ALLOWED_KEYS = new Set([
  'id', 'machineModel', 'osVersion', 'runtimeEngine', 'runtimeVersion',
  'gpuRenderer', 'isSoftwareRenderer',
]);
const VIEWPORT_ALLOWED_KEYS = new Set(['width', 'height', 'dpr']);
const VERSION_ALLOWED_KEYS = new Set([
  'app', 'commit', 'generator', 'build', 'schema', 'contract', 'version',
]);
const CAMERA_ALLOWED_KEYS = new Set([
  'position', 'target', 'up', 'fov', 'near', 'far', 'presetId',
]);
const VEC3_KEYS = new Set(['x', 'y', 'z']);
const GPU_TIMING_ALLOWED_KEYS = new Set([
  'available', 'timerQueryExtension', 'disjoint', 'samplesMs', 'p50Ms',
  'p95Ms', 'p99Ms', 'maxMs', 'meanMs', 'lastMs', 'count', 'reason', 'source',
]);
const OVERDRAW_ALLOWED_KEYS = new Set([
  'status', 'measured', 'avgOverdrawRatio', 'maxOverdrawLayers',
  'overdrawPixelPct', 'transparentPassesUsed', 'transparentPassesSkipped',
  'alphaTestedDrawCalls', 'alphaTestedInstances', 'alphaTestCutoff',
  'doubleSidedDrawCalls', 'evidenceFiles', 'captureTool', 'note', 'reason',
]);
const POST_RELEASE_ALLOWED_KEYS = new Set([
  'disposed', 'unloadCycles', 'liveGeometries', 'liveMaterials', 'liveTextures',
  'livePrograms', 'liveBuffers', 'liveBytes', 'activeLeases', 'leasedGpuBytes',
  'pendingUploads', 'trackedHandles', 'asyncDispatched', 'retainedListeners',
  'jsHeapBytesBefore', 'jsHeapBytesAfter', 'jsHeapDeltaBytes', 'leakedKeys', 'note',
]);
const STARTUP_ALLOWED_KEYS = new Set([
  'firstInteractiveMs', 'coldBootTitleMs', 'worldReadyMs',
]);
const SHADER_COMPILE_ALLOWED_KEYS = new Set([
  'programCount', 'compileSamplesCount', 'totalCompileTimeMs',
  'perFrameDefineMutations', 'perFrameRecompiles', 'totalBlockedRecompiles',
  'cacheActiveCount', 'cacheHits', 'cacheMisses', 'cacheDisposedCount',
]);
const LIGHTING_EVIDENCE_ALLOWED_KEYS = new Set(['condition', 'viewPreset', 'files', 'note']);

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return', 'case', 'throw', 'in', 'of', 'instanceof', 'typeof',
  'void', 'delete', 'new', 'yield', 'await', 'else', 'do', 'export', 'default',
]);

const REGEX_PRECEDING_PUNCTS = new Set([
  '(', '[', '{', ',', ';', ':', '?', '!', '=', '&', '|', '^', '~',
  '+', '-', '*', '/', '%', '<', '>', '=>', '...', '&&', '||', '??',
  '==', '===', '!=', '!==', '<=', '>=', '+=', '-=', '*=', '/=', '%=',
  '**', '**=', '<<', '>>', '>>>',
]);

const EXTERNAL_SCHEME_RE = /^(?:https?:|data:|blob:|mailto:|javascript:|\/\/)/i;
const JS_EXT_RE = /\.(?:js|mjs|cjs)$/i;

export function toPosix(relPath) {
  return String(relPath || '').split(path.sep).join('/').replace(/^\.\//, '');
}

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function fail(reason, extra) {
  return Object.assign({ ok: false, reason }, extra || {});
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasDangerousKeysDeep(value, seen = new Set()) {
  if (!value || typeof value !== 'object') return false;
  if (seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      if (hasDangerousKeysDeep(value[i], seen)) return true;
    }
    return false;
  }
  const names = Object.getOwnPropertyNames(value);
  for (let i = 0; i < names.length; i += 1) {
    const key = names[i];
    if (DANGEROUS_KEYS.has(key)) return true;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || desc.get || desc.set) return true;
    if (hasDangerousKeysDeep(desc.value, seen)) return true;
  }
  return false;
}

export function observed(value, unit, source, note) {
  const rec = { value, unit, status: 'observed', source };
  if (note) rec.note = note;
  return rec;
}

export function estimated(value, unit, source, basis) {
  return { value, unit, status: 'estimated', source, basis };
}

export function unknown(unit, source, reason) {
  return { value: null, unit, status: 'unknown', source, reason };
}

function isIdentStart(code) {
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    code === 95 ||
    code === 36 ||
    code >= 128
  );
}

function isIdentPart(code) {
  return isIdentStart(code) || (code >= 48 && code <= 57);
}

function isWhitespace(code) {
  return (
    code === 32 || code === 9 || code === 10 ||
    code === 13 || code === 12 || code === 11 || code === 0xfeff
  );
}

function decodeEscape(source, pos, len) {
  if (pos >= len) return { char: '', next: pos };
  const ch = source[pos];
  if (ch === 'n') return { char: '\n', next: pos + 1 };
  if (ch === 'r') return { char: '\r', next: pos + 1 };
  if (ch === 't') return { char: '\t', next: pos + 1 };
  if (ch === 'b') return { char: '\b', next: pos + 1 };
  if (ch === 'f') return { char: '\f', next: pos + 1 };
  if (ch === 'v') return { char: '\v', next: pos + 1 };
  if (ch === '0') return { char: '\0', next: pos + 1 };
  if (ch === '\n') return { char: '', next: pos + 1 };
  if (ch === '\r') return { char: '', next: source[pos + 1] === '\n' ? pos + 2 : pos + 1 };
  if (ch === 'x' && pos + 2 < len) {
    const code = parseInt(source.slice(pos + 1, pos + 3), 16);
    if (Number.isFinite(code)) return { char: String.fromCharCode(code), next: pos + 3 };
  }
  if (ch === 'u' && pos + 1 < len) {
    if (source[pos + 1] === '{') {
      const end = source.indexOf('}', pos + 2);
      if (end > pos + 2) {
        const code = parseInt(source.slice(pos + 2, end), 16);
        if (Number.isFinite(code) && code >= 0 && code <= 0x10ffff) {
          return { char: String.fromCodePoint(code), next: end + 1 };
        }
      }
    } else if (pos + 4 < len) {
      const code = parseInt(source.slice(pos + 1, pos + 5), 16);
      if (Number.isFinite(code)) return { char: String.fromCharCode(code), next: pos + 5 };
    }
  }
  return { char: ch, next: pos + 1 };
}

function readStringLiteral(source, start, len) {
  const quote = source[start];
  let i = start + 1;
  let value = '';
  let hasEscape = false;
  while (i < len) {
    const ch = source[i];
    if (ch === '\\') {
      if (!hasEscape) {
        value = source.slice(start + 1, i);
        hasEscape = true;
      }
      const dec = decodeEscape(source, i + 1, len);
      value += dec.char;
      i = dec.next;
      continue;
    }
    if (ch === quote) {
      if (!hasEscape) value = source.slice(start + 1, i);
      return { value, end: i + 1 };
    }
    if (hasEscape) value += ch;
    i += 1;
  }
  if (!hasEscape) value = source.slice(start + 1, len);
  return { value, end: len };
}

function readNoSubTemplate(source, start, len) {
  let i = start + 1;
  let value = '';
  let hasEscape = false;
  while (i < len) {
    const ch = source[i];
    if (ch === '\\') {
      if (!hasEscape) {
        value = source.slice(start + 1, i);
        hasEscape = true;
      }
      const dec = decodeEscape(source, i + 1, len);
      value += dec.char;
      i = dec.next;
      continue;
    }
    if (ch === '$' && source[i + 1] === '{') {
      return null;
    }
    if (ch === '`') {
      if (!hasEscape) value = source.slice(start + 1, i);
      return { value, end: i + 1 };
    }
    if (hasEscape) value += ch;
    i += 1;
  }
  return null;
}

function skipTrivia(source, start, len) {
  let i = start;
  while (i < len) {
    const code = source.charCodeAt(i);
    if (isWhitespace(code)) {
      i += 1;
      continue;
    }
    if (code === 47) { // '/'
      const next = source.charCodeAt(i + 1);
      if (next === 47) {
        i += 2;
        while (i < len && source.charCodeAt(i) !== 10) i += 1;
        continue;
      }
      if (next === 42) {
        i += 2;
        while (i + 1 < len && !(source.charCodeAt(i) === 42 && source.charCodeAt(i + 1) === 47)) {
          i += 1;
        }
        i = i + 1 < len ? i + 2 : len;
        continue;
      }
    }
    break;
  }
  return i;
}

function skipRegexLiteral(source, start, len) {
  let i = start + 1;
  let inClass = false;
  while (i < len) {
    const ch = source[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '[') {
      inClass = true;
      i += 1;
      continue;
    }
    if (ch === ']') {
      inClass = false;
      i += 1;
      continue;
    }
    if (ch === '/' && !inClass) {
      i += 1;
      while (i < len && isIdentPart(source.charCodeAt(i))) i += 1;
      return i;
    }
    if (ch === '\n' || ch === '\r') return i;
    i += 1;
  }
  return len;
}

function skipTemplateChunk(source, start, len, templateStack) {
  let i = start;
  while (i < len) {
    const ch = source[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '`') {
      return { end: i + 1, closed: true };
    }
    if (ch === '$' && source[i + 1] === '{') {
      templateStack.push(0);
      return { end: i + 2, closed: false };
    }
    i += 1;
  }
  return { end: len, closed: true };
}

function canStartRegex(prevKind, prevValue) {
  if (prevKind === 'none' || prevKind === 'template_open') return true;
  if (prevKind === 'ident') return REGEX_PRECEDING_KEYWORDS.has(prevValue);
  if (prevKind === 'punct') return REGEX_PRECEDING_PUNCTS.has(prevValue);
  return false;
}

function readPunct(source, i, len) {
  const three = i + 2 < len ? source.slice(i, i + 3) : '';
  if (three === '===' || three === '!==' || three === '>>>' || three === '...' || three === '**=') {
    return three;
  }
  const two = i + 1 < len ? source.slice(i, i + 2) : '';
  if (
    two === '=>' || two === '&&' || two === '||' || two === '??' ||
    two === '==' || two === '!=' || two === '<=' || two === '>=' ||
    two === '++' || two === '--' || two === '+=' || two === '-=' ||
    two === '*=' || two === '/=' || two === '%=' || two === '**' ||
    two === '?.' || two === '<<' || two === '>>'
  ) {
    return two;
  }
  return source[i];
}

function skipBalancedBraces(source, openPos, len) {
  let i = openPos + 1;
  let depth = 1;
  while (i < len && depth > 0) {
    i = skipTrivia(source, i, len);
    if (i >= len) break;
    const ch = source[i];
    if (ch === "'" || ch === '"') {
      i = readStringLiteral(source, i, len).end;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    i += 1;
  }
  return i;
}

function tryReadFromClause(source, pos, len) {
  const j = skipTrivia(source, pos, len);
  if (
    source.slice(j, j + 4) === 'from' &&
    !isIdentPart(source.charCodeAt(j + 4))
  ) {
    const k = skipTrivia(source, j + 4, len);
    const q = source[k];
    if (q === "'" || q === '"') {
      const str = readStringLiteral(source, k, len);
      return { specifier: str.value, end: str.end };
    }
  }
  return null;
}

function parseDynamicImportArg(source, openParen, len) {
  const first = skipTrivia(source, openParen + 1, len);
  if (first >= len) return null;
  let literal = null;
  let afterLiteral = -1;
  const ch = source[first];
  if (ch === "'" || ch === '"') {
    const str = readStringLiteral(source, first, len);
    literal = str.value;
    afterLiteral = str.end;
  } else if (ch === '`') {
    const tpl = readNoSubTemplate(source, first, len);
    if (tpl) {
      literal = tpl.value;
      afterLiteral = tpl.end;
    }
  }
  if (literal !== null) {
    const next = skipTrivia(source, afterLiteral, len);
    const nc = source[next];
    if (nc === ')' || nc === ',') {
      return { kind: 'literal', specifier: literal, end: afterLiteral };
    }
  }

  // Non-literal dynamic import expression: locate matching ')' or top-level ','
  let i = first;
  let depth = 1;
  const tplStack = [];
  let pKind = 'punct';
  let pVal = '(';
  let firstArgEnd = -1;
  while (i < len && depth > 0) {
    i = skipTrivia(source, i, len);
    if (i >= len) break;
    const c = source[i];
    if (c === "'" || c === '"') {
      i = readStringLiteral(source, i, len).end;
      pKind = 'value';
      pVal = '';
      continue;
    }
    if (c === '`') {
      const r = skipTemplateChunk(source, i + 1, len, tplStack);
      i = r.end;
      pKind = r.closed ? 'value' : 'template_open';
      pVal = '';
      continue;
    }
    if (c === '/' && canStartRegex(pKind, pVal)) {
      i = skipRegexLiteral(source, i, len);
      pKind = 'value';
      pVal = '';
      continue;
    }
    if (c === '{') {
      if (tplStack.length > 0) tplStack[tplStack.length - 1] += 1;
      i += 1;
      pKind = 'punct';
      pVal = '{';
      continue;
    }
    if (c === '}') {
      if (tplStack.length > 0) {
        if (tplStack[tplStack.length - 1] === 0) {
          tplStack.pop();
          const r = skipTemplateChunk(source, i + 1, len, tplStack);
          i = r.end;
          pKind = r.closed ? 'value' : 'template_open';
          pVal = '';
          continue;
        }
        tplStack[tplStack.length - 1] -= 1;
      }
      i += 1;
      pKind = 'punct';
      pVal = '}';
      continue;
    }
    if (c === '(') {
      depth += 1;
      i += 1;
      pKind = 'punct';
      pVal = '(';
      continue;
    }
    if (c === ')') {
      depth -= 1;
      if (depth === 0 && firstArgEnd < 0) firstArgEnd = i;
      i += 1;
      pKind = 'punct';
      pVal = ')';
      continue;
    }
    if (c === ',' && depth === 1 && firstArgEnd < 0) {
      firstArgEnd = i;
    }
    if (isIdentStart(source.charCodeAt(i))) {
      const s = i;
      i += 1;
      while (i < len && isIdentPart(source.charCodeAt(i))) i += 1;
      pKind = 'ident';
      pVal = source.slice(s, i);
      continue;
    }
    const punct = readPunct(source, i, len);
    i += punct.length;
    pKind = 'punct';
    pVal = punct;
  }
  const end = firstArgEnd >= first ? firstArgEnd : i;
  const snippet = source.slice(first, end).replace(/\s+/g, ' ').trim().slice(0, 120);
  return { kind: 'expression', expression: snippet, end: i };
}

/**
 * Single-pass, low-allocation ESM import/export scanner suitable for both source
 * files and multi-megabyte minified Vite/Rollup chunks.
 *
 * @param {string} source
 * @returns {{
 *   staticImports: string[],
 *   dynamicImports: string[],
 *   dynamicExpressions: Array<{ expression: string }>,
 *   hasTopLevelAwait: boolean,
 * }}
 */
export function scanModuleImports(source) {
  const staticImports = [];
  const dynamicImports = [];
  const dynamicExpressions = [];
  let hasTopLevelAwait = false;

  const text = String(source || '');
  const len = text.length;
  let i = 0;
  if (len > 0 && text.charCodeAt(0) === 0xfeff) i += 1;
  if (text[i] === '#' && text[i + 1] === '!') {
    while (i < len && text.charCodeAt(i) !== 10) i += 1;
  }

  let braceDepth = 0;
  const templateStack = [];
  let prevKind = 'none';
  let prevValue = '';

  while (i < len) {
    i = skipTrivia(text, i, len);
    if (i >= len) break;

    const ch = text[i];
    const code = text.charCodeAt(i);

    if (ch === "'" || ch === '"') {
      i = readStringLiteral(text, i, len).end;
      prevKind = 'value';
      prevValue = '';
      continue;
    }

    if (ch === '`') {
      const r = skipTemplateChunk(text, i + 1, len, templateStack);
      i = r.end;
      prevKind = r.closed ? 'value' : 'template_open';
      prevValue = '';
      continue;
    }

    if (ch === '/' && canStartRegex(prevKind, prevValue)) {
      i = skipRegexLiteral(text, i, len);
      prevKind = 'value';
      prevValue = '';
      continue;
    }

    if (ch === '{') {
      if (templateStack.length > 0) templateStack[templateStack.length - 1] += 1;
      else braceDepth += 1;
      i += 1;
      prevKind = 'punct';
      prevValue = '{';
      continue;
    }

    if (ch === '}') {
      if (templateStack.length > 0) {
        if (templateStack[templateStack.length - 1] === 0) {
          templateStack.pop();
          const r = skipTemplateChunk(text, i + 1, len, templateStack);
          i = r.end;
          prevKind = r.closed ? 'value' : 'template_open';
          prevValue = '';
          continue;
        }
        templateStack[templateStack.length - 1] -= 1;
      } else if (braceDepth > 0) {
        braceDepth -= 1;
      }
      i += 1;
      prevKind = 'punct';
      prevValue = '}';
      continue;
    }

    if (isIdentStart(code)) {
      const start = i;
      i += 1;
      while (i < len && isIdentPart(text.charCodeAt(i))) i += 1;
      const ident = text.slice(start, i);

      const precededByMember = prevKind === 'punct' && (prevValue === '.' || prevValue === '?.');
      const nextPos = skipTrivia(text, i, len);
      const nextChar = nextPos < len ? text[nextPos] : '';
      const followedByColon = nextChar === ':';
      const atTopLevel = braceDepth === 0 && templateStack.length === 0;

      if (ident === 'await' && atTopLevel && !precededByMember && !followedByColon) {
        hasTopLevelAwait = true;
      } else if (ident === 'import' && !precededByMember && !followedByColon) {
        if (nextChar === '(') {
          const parsed = parseDynamicImportArg(text, nextPos, len);
          if (parsed) {
            if (parsed.kind === 'literal') dynamicImports.push(parsed.specifier);
            else dynamicExpressions.push({ expression: parsed.expression });
          }
          i = nextPos + 1;
          prevKind = 'punct';
          prevValue = '(';
          continue;
        }
        if (atTopLevel && nextChar !== '.') {
          if (nextChar === "'" || nextChar === '"') {
            const str = readStringLiteral(text, nextPos, len);
            staticImports.push(str.value);
            i = str.end;
            prevKind = 'value';
            prevValue = '';
            continue;
          }
          // Scan import clause up to `from '...'`
          let cursor = nextPos;
          let found = false;
          while (cursor < len) {
            cursor = skipTrivia(text, cursor, len);
            if (cursor >= len) break;
            const cc = text[cursor];
            if (cc === ';') {
              cursor += 1;
              break;
            }
            if (cc === '{') {
              cursor = skipBalancedBraces(text, cursor, len);
              continue;
            }
            if (cc === "'" || cc === '"') {
              cursor = readStringLiteral(text, cursor, len).end;
              continue;
            }
            if (isIdentStart(text.charCodeAt(cursor))) {
              const fromHit = tryReadFromClause(text, cursor, len);
              if (fromHit) {
                staticImports.push(fromHit.specifier);
                cursor = fromHit.end;
                found = true;
                break;
              }
              cursor += 1;
              while (cursor < len && isIdentPart(text.charCodeAt(cursor))) cursor += 1;
              continue;
            }
            cursor += 1;
          }
          if (found) {
            i = cursor;
            prevKind = 'value';
            prevValue = '';
            continue;
          }
        }
      } else if (ident === 'export' && atTopLevel && !precededByMember && !followedByColon) {
        if (nextChar === '*') {
          let cursor = skipTrivia(text, nextPos + 1, len);
          if (text.slice(cursor, cursor + 2) === 'as' && !isIdentPart(text.charCodeAt(cursor + 2))) {
            cursor = skipTrivia(text, cursor + 2, len);
            if (text[cursor] === "'" || text[cursor] === '"') {
              cursor = readStringLiteral(text, cursor, len).end;
            } else {
              while (cursor < len && isIdentPart(text.charCodeAt(cursor))) cursor += 1;
            }
          }
          const fromHit = tryReadFromClause(text, cursor, len);
          if (fromHit) {
            staticImports.push(fromHit.specifier);
            i = fromHit.end;
            prevKind = 'value';
            prevValue = '';
            continue;
          }
        } else if (nextChar === '{') {
          const afterBrace = skipBalancedBraces(text, nextPos, len);
          const fromHit = tryReadFromClause(text, afterBrace, len);
          if (fromHit) {
            staticImports.push(fromHit.specifier);
            i = fromHit.end;
            prevKind = 'value';
            prevValue = '';
            continue;
          }
        }
      }

      prevKind = 'ident';
      prevValue = ident;
      continue;
    }

    if (code >= 48 && code <= 57) {
      i += 1;
      while (i < len && (isIdentPart(text.charCodeAt(i)) || text[i] === '.')) i += 1;
      prevKind = 'value';
      prevValue = '';
      continue;
    }

    const punct = readPunct(text, i, len);
    i += punct.length;
    prevKind = 'punct';
    prevValue = punct;
  }

  return {
    staticImports,
    dynamicImports,
    dynamicExpressions,
    hasTopLevelAwait,
  };
}

function parseHtmlAttributes(attrText) {
  const attrs = Object.create(null);
  const re = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = re.exec(attrText)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] !== undefined
      ? match[2]
      : match[3] !== undefined
        ? match[3]
        : match[4] !== undefined
          ? match[4]
          : '';
    attrs[key] = val;
  }
  return attrs;
}

/**
 * Extract module script tags, inline module scripts, modulepreload links, and
 * stylesheet links from an HTML document, ignoring HTML comments.
 */
export function parseHtmlEntry(htmlSource) {
  const stripped = String(htmlSource || '').replace(/<!--[\s\S]*?-->/g, '');
  const moduleScripts = [];
  const inlineModuleScripts = [];
  const modulePreloads = [];
  const stylesheets = [];

  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRe.exec(stripped)) !== null) {
    const attrs = parseHtmlAttributes(match[1]);
    if (String(attrs.type || '').trim().toLowerCase() !== 'module') continue;
    const src = typeof attrs.src === 'string' ? attrs.src.trim() : '';
    if (src) {
      moduleScripts.push(src);
    } else if (match[2] && match[2].trim().length > 0) {
      inlineModuleScripts.push(match[2]);
    }
  }

  const linkRe = /<link\b([^>]*?)\/?>/gi;
  while ((match = linkRe.exec(stripped)) !== null) {
    const attrs = parseHtmlAttributes(match[1]);
    const relTokens = new Set(
      String(attrs.rel || '')
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
    );
    const href = typeof attrs.href === 'string' ? attrs.href.trim() : '';
    if (!href) continue;
    if (relTokens.has('modulepreload')) modulePreloads.push(href);
    if (relTokens.has('stylesheet')) stylesheets.push(href);
  }

  return { moduleScripts, inlineModuleScripts, modulePreloads, stylesheets };
}

function isInsideRoot(rootReal, candidateAbs) {
  try {
    const candReal = fs.realpathSync(candidateAbs);
    const rel = path.relative(rootReal, candReal);
    return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
  } catch (_err) {
    return false;
  }
}

function resolveAssetPath(rootAbs, rootReal, fromRel, rawSpecifier, { isHtml, allowExtensions }) {
  const spec = String(rawSpecifier || '').trim();
  if (!spec) {
    return { kind: 'unresolved', specifier: rawSpecifier, reason: 'empty_specifier' };
  }
  if (EXTERNAL_SCHEME_RE.test(spec)) {
    return { kind: 'external', specifier: rawSpecifier };
  }
  const clean = spec.split('#')[0].split('?')[0];
  if (!clean) {
    return { kind: 'external', specifier: rawSpecifier };
  }

  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch (_err) {
    decoded = clean;
  }

  const isRelative = decoded.startsWith('./') || decoded.startsWith('../');
  const isRootAbs = decoded.startsWith('/');
  if (!isRelative && !isRootAbs && !isHtml) {
    return { kind: 'external', specifier: rawSpecifier };
  }

  const targetAbs = isRootAbs
    ? path.resolve(rootAbs, decoded.replace(/^\/+/, ''))
    : path.resolve(path.dirname(path.join(rootAbs, fromRel)), decoded);

  const lexicalRel = path.relative(rootAbs, targetAbs);
  if (lexicalRel.startsWith('..') || path.isAbsolute(lexicalRel)) {
    return { kind: 'outside_root', specifier: rawSpecifier, reason: 'path_traversal_rejected' };
  }

  const candidates = [targetAbs];
  if (allowExtensions && !path.extname(targetAbs)) {
    candidates.push(
      `${targetAbs}.js`,
      `${targetAbs}.mjs`,
      path.join(targetAbs, 'index.js'),
      path.join(targetAbs, 'index.mjs')
    );
  }

  for (let i = 0; i < candidates.length; i += 1) {
    const cand = candidates[i];
    try {
      if (!fs.existsSync(cand) || !fs.statSync(cand).isFile()) continue;
      if (!isInsideRoot(rootReal, cand)) {
        return { kind: 'outside_root', specifier: rawSpecifier, reason: 'symlink_outside_root' };
      }
      return {
        kind: 'file',
        file: toPosix(path.relative(rootAbs, cand)),
        absPath: cand,
      };
    } catch (_err) {
      // Ignore unreadable candidate and fall through.
    }
  }

  return { kind: 'missing', specifier: rawSpecifier, resolved: toPosix(lexicalRel) };
}

function walkFilesByPredicate(rootAbs, predicate, out = []) {
  const stack = [rootAbs];
  while (stack.length > 0) {
    const dir = stack.pop();
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(abs);
      } else if (entry.isFile() && predicate(entry.name, abs)) {
        out.push(toPosix(path.relative(rootAbs, abs)));
      }
    }
  }
  out.sort(compareStrings);
  return out;
}

/**
 * Find deterministic strongly connected components forming cycles (including
 * self-loops) among the supplied sorted node IDs.
 */
export function findStaticCycles(nodes, getNeighbors) {
  const nodeSet = new Set(nodes);
  const sorted = Array.from(nodeSet).sort(compareStrings);
  const indexByNode = new Map();
  const lowlinkByNode = new Map();
  const onStack = new Set();
  const stack = [];
  const cycles = [];
  let nextIndex = 0;

  function strongConnect(start) {
    const frames = [{
      node: start,
      neighbors: Array.from(new Set(getNeighbors(start))).filter((n) => nodeSet.has(n)).sort(compareStrings),
      cursor: 0,
    }];
    indexByNode.set(start, nextIndex);
    lowlinkByNode.set(start, nextIndex);
    nextIndex += 1;
    stack.push(start);
    onStack.add(start);

    while (frames.length > 0) {
      const top = frames[frames.length - 1];
      if (top.cursor < top.neighbors.length) {
        const w = top.neighbors[top.cursor];
        top.cursor += 1;
        if (!indexByNode.has(w)) {
          indexByNode.set(w, nextIndex);
          lowlinkByNode.set(w, nextIndex);
          nextIndex += 1;
          stack.push(w);
          onStack.add(w);
          frames.push({
            node: w,
            neighbors: Array.from(new Set(getNeighbors(w))).filter((n) => nodeSet.has(n)).sort(compareStrings),
            cursor: 0,
          });
        } else if (onStack.has(w)) {
          const cur = lowlinkByNode.get(top.node);
          const wi = indexByNode.get(w);
          if (wi < cur) lowlinkByNode.set(top.node, wi);
        }
      } else {
        frames.pop();
        if (frames.length > 0) {
          const parent = frames[frames.length - 1];
          const pl = lowlinkByNode.get(parent.node);
          const tl = lowlinkByNode.get(top.node);
          if (tl < pl) lowlinkByNode.set(parent.node, tl);
        }
        if (lowlinkByNode.get(top.node) === indexByNode.get(top.node)) {
          const scc = [];
          while (true) {
            const w = stack.pop();
            onStack.delete(w);
            scc.push(w);
            if (w === top.node) break;
          }
          if (scc.length > 1 || top.neighbors.includes(top.node)) {
            scc.sort(compareStrings);
            cycles.push(scc);
          }
        }
      }
    }
  }

  for (let i = 0; i < sorted.length; i += 1) {
    if (!indexByNode.has(sorted[i])) strongConnect(sorted[i]);
  }

  cycles.sort((a, b) => compareStrings(a.join('\0'), b.join('\0')));
  return cycles;
}

function gzipSize(buffer, includeGzip) {
  if (!includeGzip) return null;
  return zlib.gzipSync(buffer, { level: DEFAULT_GZIP_LEVEL }).byteLength;
}

function createFileReader(rootAbs, includeGzip) {
  const cache = new Map();
  return function readInfo(relFile, parseJs) {
    const cached = cache.get(relFile);
    if (cached && (!parseJs || cached.parsed !== undefined)) {
      return cached;
    }
    const absPath = path.join(rootAbs, relFile);
    const buf = cached ? cached.buffer : fs.readFileSync(absPath);
    const info = cached || {
      file: relFile,
      bytes: buf.byteLength,
      gzipBytes: gzipSize(buf, includeGzip),
      parsed: undefined,
      buffer: buf,
    };
    if (parseJs && info.parsed === undefined) {
      info.parsed = scanModuleImports(buf.toString('utf8'));
      info.buffer = null;
    }
    cache.set(relFile, info);
    return info;
  };
}

function summarizeFileList(files, readInfo) {
  const sorted = Array.from(files).sort(compareStrings);
  let bytes = 0;
  let gzipBytes = 0;
  let gzipComplete = true;
  let largest = null;
  const rows = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const info = readInfo(sorted[i], false);
    bytes += info.bytes;
    if (typeof info.gzipBytes === 'number') gzipBytes += info.gzipBytes;
    else gzipComplete = false;
    if (!largest || info.bytes > largest.bytes) {
      largest = { file: info.file, bytes: info.bytes };
    }
    rows.push({
      file: info.file,
      bytes: info.bytes,
      gzipBytes: info.gzipBytes,
    });
  }
  return {
    rows,
    bytes,
    gzipBytes: gzipComplete ? gzipBytes : null,
    largest,
  };
}

function analyzeSingleEntry(entrySpec, rootAbs, rootReal, readInfo, { scope, includeGzip }) {
  const allowExtensions = scope === 'source_unbundled';
  const htmlRel = entrySpec.file;
  const resolveFromRel = entrySpec.virtual ? '__virtual__.html' : htmlRel;
  const htmlBuffer = entrySpec.virtual
    ? Buffer.from(entrySpec.html, 'utf8')
    : fs.readFileSync(path.join(rootAbs, htmlRel));
  const htmlBytes = entrySpec.virtual ? 0 : htmlBuffer.byteLength;
  const htmlGzipBytes = entrySpec.virtual ? (includeGzip ? 0 : null) : gzipSize(htmlBuffer, includeGzip);
  const parsedHtml = parseHtmlEntry(htmlBuffer.toString('utf8'));

  const entryModules = new Set();
  const preloadRoots = new Set();
  const stylesheetFiles = new Set();
  const missing = [];
  const outsideRoot = [];
  const external = new Set();
  const externalSources = [];
  const seenExternal = new Set();
  const dynamicExpressions = [];
  const staticEdges = new Map();
  const dynamicEdges = new Map();
  const seenMissing = new Set();
  const seenOutside = new Set();

  function recordIssue(fromFile, res, isDynamicEdge) {
    if (res.kind === 'external') {
      external.add(res.specifier);
      const key = `${fromFile}\0${res.specifier}\0${isDynamicEdge ? 'd' : 's'}`;
      if (!seenExternal.has(key)) {
        seenExternal.add(key);
        externalSources.push({ from: fromFile, specifier: res.specifier, dynamic: Boolean(isDynamicEdge) });
      }
    } else if (res.kind === 'missing') {
      const key = `${fromFile}\0${res.specifier}`;
      if (!seenMissing.has(key)) {
        seenMissing.add(key);
        missing.push({ from: fromFile, specifier: res.specifier, resolved: res.resolved });
      }
    } else if (res.kind === 'outside_root') {
      const key = `${fromFile}\0${res.specifier}`;
      if (!seenOutside.has(key)) {
        seenOutside.add(key);
        outsideRoot.push({ from: fromFile, specifier: res.specifier, reason: res.reason });
      }
    }
  }

  for (let i = 0; i < parsedHtml.moduleScripts.length; i += 1) {
    const res = resolveAssetPath(rootAbs, rootReal, resolveFromRel, parsedHtml.moduleScripts[i], {
      isHtml: true,
      allowExtensions,
    });
    if (res.kind === 'file') entryModules.add(res.file);
    else recordIssue(htmlRel, res);
  }

  const inlineStaticRoots = new Set();
  const inlineDynamicRoots = new Set();
  for (let i = 0; i < parsedHtml.inlineModuleScripts.length; i += 1) {
    const scanned = scanModuleImports(parsedHtml.inlineModuleScripts[i]);
    const label = `${htmlRel}#inline-module-${i + 1}`;
    for (let j = 0; j < scanned.staticImports.length; j += 1) {
      const res = resolveAssetPath(rootAbs, rootReal, resolveFromRel, scanned.staticImports[j], {
        isHtml: false,
        allowExtensions,
      });
      if (res.kind === 'file') inlineStaticRoots.add(res.file);
      else recordIssue(label, res);
    }
    for (let j = 0; j < scanned.dynamicImports.length; j += 1) {
      const res = resolveAssetPath(rootAbs, rootReal, resolveFromRel, scanned.dynamicImports[j], {
        isHtml: false,
        allowExtensions,
      });
      if (res.kind === 'file') inlineDynamicRoots.add(res.file);
      else recordIssue(label, res, true);
    }
    for (let j = 0; j < scanned.dynamicExpressions.length; j += 1) {
      dynamicExpressions.push({ from: label, expression: scanned.dynamicExpressions[j].expression });
    }
  }

  for (let i = 0; i < parsedHtml.modulePreloads.length; i += 1) {
    const res = resolveAssetPath(rootAbs, rootReal, resolveFromRel, parsedHtml.modulePreloads[i], {
      isHtml: true,
      allowExtensions,
    });
    if (res.kind === 'file') preloadRoots.add(res.file);
    else recordIssue(htmlRel, res);
  }

  for (let i = 0; i < parsedHtml.stylesheets.length; i += 1) {
    const res = resolveAssetPath(rootAbs, rootReal, resolveFromRel, parsedHtml.stylesheets[i], {
      isHtml: true,
      allowExtensions: false,
    });
    if (res.kind === 'file') stylesheetFiles.add(res.file);
    else recordIssue(htmlRel, res);
  }

  function ensureEdges(file) {
    if (staticEdges.has(file)) return;
    const sOut = new Set();
    const dOut = new Set();
    staticEdges.set(file, sOut);
    dynamicEdges.set(file, dOut);
    if (!JS_EXT_RE.test(file)) return;
    const info = readInfo(file, true);
    for (let i = 0; i < info.parsed.staticImports.length; i += 1) {
      const res = resolveAssetPath(rootAbs, rootReal, file, info.parsed.staticImports[i], {
        isHtml: false,
        allowExtensions,
      });
      if (res.kind === 'file') sOut.add(res.file);
      else recordIssue(file, res);
    }
    for (let i = 0; i < info.parsed.dynamicImports.length; i += 1) {
      const res = resolveAssetPath(rootAbs, rootReal, file, info.parsed.dynamicImports[i], {
        isHtml: false,
        allowExtensions,
      });
      if (res.kind === 'file') dOut.add(res.file);
      else recordIssue(file, res, true);
    }
    for (let i = 0; i < info.parsed.dynamicExpressions.length; i += 1) {
      dynamicExpressions.push({ from: file, expression: info.parsed.dynamicExpressions[i].expression });
    }
  }

  function walkStatic(seeds) {
    const visited = new Set();
    const queue = Array.from(seeds).sort(compareStrings);
    while (queue.length > 0) {
      const file = queue.shift();
      if (visited.has(file)) continue;
      visited.add(file);
      ensureEdges(file);
      const next = Array.from(staticEdges.get(file)).sort(compareStrings);
      for (let i = 0; i < next.length; i += 1) {
        if (!visited.has(next[i])) queue.push(next[i]);
      }
    }
    return visited;
  }

  const staticSet = walkStatic(new Set([...entryModules, ...inlineStaticRoots]));
  const preloadSet = walkStatic(preloadRoots);
  const preloadOnlySet = new Set();
  for (const file of preloadSet) {
    if (!staticSet.has(file)) preloadOnlySet.add(file);
  }
  const initialSet = new Set([...staticSet, ...preloadOnlySet]);

  const directDynamicSet = new Set(inlineDynamicRoots);
  for (const file of initialSet) {
    ensureEdges(file);
    for (const target of dynamicEdges.get(file)) {
      directDynamicSet.add(target);
    }
  }

  const mixedSet = new Set();
  for (const target of directDynamicSet) {
    if (initialSet.has(target)) mixedSet.add(target);
  }

  const dynamicSet = new Set();
  const dynQueue = Array.from(directDynamicSet).filter((f) => !initialSet.has(f)).sort(compareStrings);
  while (dynQueue.length > 0) {
    const file = dynQueue.shift();
    if (dynamicSet.has(file) || initialSet.has(file)) continue;
    dynamicSet.add(file);
    ensureEdges(file);
    for (const target of staticEdges.get(file)) {
      if (!initialSet.has(target) && !dynamicSet.has(target)) dynQueue.push(target);
    }
    for (const target of dynamicEdges.get(file)) {
      if (initialSet.has(target)) {
        mixedSet.add(target);
      } else if (!dynamicSet.has(target)) {
        dynQueue.push(target);
      }
    }
  }

  const staticCycles = findStaticCycles(
    initialSet,
    (file) => Array.from(staticEdges.get(file) || [])
  );

  const staticSummary = summarizeFileList(staticSet, readInfo);
  const preloadOnlySummary = summarizeFileList(preloadOnlySet, readInfo);
  const dynamicSummary = summarizeFileList(dynamicSet, readInfo);
  const cssSummary = summarizeFileList(stylesheetFiles, readInfo);

  const initialJsBytes = staticSummary.bytes + preloadOnlySummary.bytes;
  const initialJsGzipBytes =
    typeof staticSummary.gzipBytes === 'number' && typeof preloadOnlySummary.gzipBytes === 'number'
      ? staticSummary.gzipBytes + preloadOnlySummary.gzipBytes
      : null;
  const initialTotalBytes = htmlBytes + cssSummary.bytes + initialJsBytes;
  const initialTotalGzipBytes =
    typeof htmlGzipBytes === 'number' &&
    typeof cssSummary.gzipBytes === 'number' &&
    typeof initialJsGzipBytes === 'number'
      ? htmlGzipBytes + cssSummary.gzipBytes + initialJsGzipBytes
      : null;

  const staticExternal = new Set();
  const dynamicExternal = new Set();
  for (let i = 0; i < externalSources.length; i += 1) {
    const item = externalSources[i];
    if (!item.dynamic && (initialSet.has(item.from) || item.from === htmlRel || item.from.startsWith(`${htmlRel}#`))) {
      staticExternal.add(item.specifier);
    } else {
      dynamicExternal.add(item.specifier);
    }
  }

  missing.sort((a, b) => compareStrings(`${a.from}\0${a.specifier}`, `${b.from}\0${b.specifier}`));
  outsideRoot.sort((a, b) => compareStrings(`${a.from}\0${a.specifier}`, `${b.from}\0${b.specifier}`));
  dynamicExpressions.sort((a, b) => compareStrings(`${a.from}\0${a.expression}`, `${b.from}\0${b.expression}`));

  return {
    file: htmlRel,
    virtual: Boolean(entrySpec.virtual),
    html: {
      bytes: htmlBytes,
      gzipBytes: htmlGzipBytes,
      inlineModuleScriptCount: parsedHtml.inlineModuleScripts.length,
    },
    entryModules: Array.from(entryModules).sort(compareStrings),
    modulePreloads: Array.from(preloadRoots).sort(compareStrings),
    staticModules: staticSummary.rows,
    preloadOnlyModules: preloadOnlySummary.rows,
    dynamicChunks: dynamicSummary.rows.map((row) => ({
      file: row.file,
      bytes: row.bytes,
      gzipBytes: row.gzipBytes,
      directFromInitial: directDynamicSet.has(row.file),
    })),
    mixedImportModules: Array.from(mixedSet).sort(compareStrings),
    stylesheets: cssSummary.rows,
    staticCycles,
    unresolved: {
      missing,
      outsideRoot,
      external: Array.from(external).sort(compareStrings),
      staticExternal: Array.from(staticExternal).sort(compareStrings),
      dynamicExternal: Array.from(dynamicExternal).sort(compareStrings),
      dynamicExpressions,
    },
    totals: {
      htmlBytes,
      htmlGzipBytes,
      cssBytes: cssSummary.bytes,
      cssGzipBytes: cssSummary.gzipBytes,
      stylesheetCount: cssSummary.rows.length,
      staticJsBytes: staticSummary.bytes,
      staticJsGzipBytes: staticSummary.gzipBytes,
      staticModuleCount: staticSummary.rows.length,
      preloadOnlyJsBytes: preloadOnlySummary.bytes,
      preloadOnlyJsGzipBytes: preloadOnlySummary.gzipBytes,
      preloadOnlyModuleCount: preloadOnlySummary.rows.length,
      initialJsBytes,
      initialJsGzipBytes,
      initialModuleCount: staticSummary.rows.length + preloadOnlySummary.rows.length,
      initialTotalBytes,
      initialTotalGzipBytes,
      dynamicJsBytes: dynamicSummary.bytes,
      dynamicJsGzipBytes: dynamicSummary.gzipBytes,
      dynamicChunkCount: dynamicSummary.rows.length,
      largestStaticModule: staticSummary.largest,
      largestDynamicChunk: dynamicSummary.largest,
    },
    provenance: {
      rawBytes: 'observed',
      gzipBytes: includeGzip ? 'estimated' : 'unknown',
      gzipBasis: includeGzip ? `zlib_gzip_level_${DEFAULT_GZIP_LEVEL}_not_live_cdn_transfer` : 'gzip_skipped',
      dynamicExpressionReachability: dynamicExpressions.length > 0 ? 'unknown' : 'observed',
      networkTransferBytes: 'unknown',
    },
    referencedJsFiles: new Set([...initialSet, ...dynamicSet]),
  };
}

/**
 * Inspect a built directory (or unbundled source root when `scope: 'source_unbundled'`)
 * strictly read-only, starting from HTML `<script type="module">` tags.
 */
export function inspectDist(distDir, options = {}) {
  if (typeof distDir !== 'string' || !distDir.trim()) {
    return fail('invalid_dist_dir');
  }
  const opts = isPlainObject(options) ? options : {};
  const scope = opts.scope === 'source_unbundled' ? 'source_unbundled' : 'built';
  const includeGzip = opts.includeGzip !== false;

  const rootAbs = path.resolve(distDir);
  if (!fs.existsSync(rootAbs)) {
    return fail('dist_not_found', { dir: distDir });
  }
  let stat;
  try {
    stat = fs.statSync(rootAbs);
  } catch (_err) {
    return fail('dist_unreadable', { dir: distDir });
  }
  if (!stat.isDirectory()) {
    return fail('dist_not_directory', { dir: distDir });
  }
  const rootReal = fs.realpathSync(rootAbs);

  let htmlFiles;
  if (Array.isArray(opts.entries) && opts.entries.length > 0) {
    htmlFiles = [];
    for (let i = 0; i < opts.entries.length; i += 1) {
      const raw = String(opts.entries[i] || '').trim();
      const candAbs = path.resolve(rootAbs, raw);
      const rel = path.relative(rootAbs, candAbs);
      if (!raw || rel.startsWith('..') || path.isAbsolute(rel)) {
        return fail('entry_outside_root', { entry: raw });
      }
      if (!fs.existsSync(candAbs) || !fs.statSync(candAbs).isFile() || !isInsideRoot(rootReal, candAbs)) {
        return fail('entry_not_found', { entry: raw });
      }
      htmlFiles.push(toPosix(rel));
    }
    htmlFiles = Array.from(new Set(htmlFiles)).sort(compareStrings);
  } else {
    htmlFiles = walkFilesByPredicate(rootAbs, (name) => name.toLowerCase().endsWith('.html'));
  }

  const readInfo = createFileReader(rootAbs, includeGzip);
  const referencedJs = new Set();
  const entries = [];
  for (let i = 0; i < htmlFiles.length; i += 1) {
    const analyzed = analyzeSingleEntry({ file: htmlFiles[i], virtual: false }, rootAbs, rootReal, readInfo, {
      scope,
      includeGzip,
    });
    for (const jsFile of analyzed.referencedJsFiles) referencedJs.add(jsFile);
    delete analyzed.referencedJsFiles;
    entries.push(analyzed);
  }

  const allJsFiles = scope === 'built'
    ? walkFilesByPredicate(rootAbs, (name) => JS_EXT_RE.test(name))
    : [];
  let totalDiskJsBytes = 0;
  let unreferencedJsBytes = 0;
  const unreferencedJsFiles = [];
  for (let i = 0; i < allJsFiles.length; i += 1) {
    const file = allJsFiles[i];
    const size = fs.statSync(path.join(rootAbs, file)).size;
    totalDiskJsBytes += size;
    if (!referencedJs.has(file)) {
      unreferencedJsFiles.push(file);
      unreferencedJsBytes += size;
    }
  }

  const warnings = [];
  if (entries.length === 0) warnings.push('no_html_entries_found');
  if (scope === 'source_unbundled') {
    warnings.push('source_unbundled_sizes_are_raw_source_not_built_bundle_bytes');
  }

  return {
    ok: true,
    dir: toPosix(path.relative(process.cwd(), rootAbs) || '.'),
    scope,
    methodology: 'html_module_tag_and_static_import_graph',
    includeGzip,
    entryCount: entries.length,
    entries,
    diskSummary: scope === 'built'
      ? {
          status: 'observed',
          allJsFileCount: allJsFiles.length,
          referencedJsFileCount: referencedJs.size,
          unreferencedJsFileCount: unreferencedJsFiles.length,
          unreferencedJsBytes,
          unreferencedJsFiles,
          totalDiskJsBytes,
        }
      : {
          status: 'unknown',
          reason: 'skipped_full_repo_disk_walk_in_source_unbundled_mode',
        },
    warnings,
  };
}

/**
 * Inspect one or more unbundled ES module entries inside `rootDir` using the
 * exact same static-reachability graph traversal as `inspectDist`.
 */
export function inspectSourceModules(rootDir, moduleEntries, options = {}) {
  if (typeof rootDir !== 'string' || !rootDir.trim()) {
    return fail('invalid_root_dir');
  }
  if (!Array.isArray(moduleEntries) || moduleEntries.length === 0 || moduleEntries.length > MAX_SOURCE_MODULE_ENTRIES) {
    return fail('invalid_module_entries');
  }
  if (options !== undefined && !isPlainObject(options)) {
    return fail('invalid_options');
  }
  const opts = options || {};
  const rootAbs = path.resolve(rootDir);
  if (!fs.existsSync(rootAbs) || !fs.statSync(rootAbs).isDirectory()) {
    return fail('root_not_found', { dir: rootDir });
  }
  const rootReal = fs.realpathSync(rootAbs);
  const includeGzip = opts.includeGzip !== false;
  const readInfo = createFileReader(rootAbs, includeGzip);
  const entries = [];
  const seenLabels = new Map();

  for (let i = 0; i < moduleEntries.length; i += 1) {
    if (!(i in moduleEntries)) return fail('invalid_module_entry');
    const rawEntry = moduleEntries[i];
    let rawModulePath;
    let rawLabel;
    if (typeof rawEntry === 'string') {
      rawModulePath = rawEntry;
      rawLabel = '';
    } else if (isPlainObject(rawEntry)) {
      if (hasDangerousKeysDeep(rawEntry)) return fail('dangerous_key');
      const keys = Reflect.ownKeys(rawEntry);
      for (let k = 0; k < keys.length; k += 1) {
        if (typeof keys[k] !== 'string' || !SOURCE_MODULE_ENTRY_KEYS.has(keys[k])) {
          return fail('invalid_module_entry');
        }
      }
      rawModulePath = rawEntry.modulePath;
      rawLabel = rawEntry.label === undefined ? '' : rawEntry.label;
      if (typeof rawLabel !== 'string') return fail('invalid_module_entry');
    } else {
      return fail('invalid_module_entry');
    }

    if (typeof rawModulePath !== 'string' || !rawModulePath.trim() || rawModulePath.includes('\0')) {
      return fail('invalid_module_entry');
    }
    const trimmedPath = rawModulePath.trim();
    const src = trimmedPath.startsWith('/') || trimmedPath.startsWith('.')
      ? trimmedPath
      : `./${toPosix(trimmedPath)}`;
    const resolved = resolveAssetPath(rootAbs, rootReal, '__virtual__.html', src, {
      isHtml: true,
      allowExtensions: true,
    });
    if (resolved.kind === 'outside_root') {
      return fail('module_outside_root', { modulePath: trimmedPath, detail: resolved.reason });
    }
    if (resolved.kind === 'missing') {
      return fail('module_not_found', { modulePath: trimmedPath, resolved: resolved.resolved });
    }
    if (resolved.kind !== 'file') {
      return fail('invalid_module_entry', { modulePath: trimmedPath });
    }

    const label = rawLabel.trim() ? rawLabel.trim() : resolved.file;
    if (seenLabels.has(label)) {
      if (seenLabels.get(label) !== resolved.file) {
        return fail('duplicate_module_label', { label });
      }
      continue;
    }
    seenLabels.set(label, resolved.file);

    const escapedSrc = `./${resolved.file}`.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    const html = `<!doctype html><script type="module" src="${escapedSrc}"></script>`;
    const analyzed = analyzeSingleEntry({ file: label, virtual: true, html }, rootAbs, rootReal, readInfo, {
      scope: 'source_unbundled',
      includeGzip,
    });
    delete analyzed.referencedJsFiles;
    entries.push(analyzed);
  }

  entries.sort((a, b) => compareStrings(a.file, b.file));
  return {
    ok: true,
    dir: toPosix(path.relative(process.cwd(), rootAbs) || '.'),
    scope: 'source_unbundled',
    methodology: 'html_module_tag_and_static_import_graph',
    includeGzip,
    entryCount: entries.length,
    entries,
    warnings: ['source_unbundled_sizes_are_raw_source_not_built_bundle_bytes'],
  };
}

function numericDelta(before, after) {
  if (typeof before !== 'number' || typeof after !== 'number') {
    return { before: before ?? null, after: after ?? null, delta: null, deltaPct: null };
  }
  const delta = after - before;
  const deltaPct = before === 0 ? null : Number(((delta / before) * 100).toFixed(2));
  return { before, after, delta, deltaPct };
}

function diffEntryGraphs(baseGraph, currGraph, expectedScope) {
  if (!isPlainObject(baseGraph) || !isPlainObject(currGraph)) {
    return fail('invalid_report');
  }
  if (expectedScope && (baseGraph.scope !== expectedScope || currGraph.scope !== expectedScope)) {
    return fail('scope_mismatch', { baselineScope: baseGraph.scope, currentScope: currGraph.scope });
  }
  if (baseGraph.scope !== currGraph.scope) {
    return fail('scope_mismatch', { baselineScope: baseGraph.scope, currentScope: currGraph.scope });
  }
  if (baseGraph.methodology !== currGraph.methodology) {
    return fail('methodology_mismatch');
  }
  const baseByFile = new Map((baseGraph.entries || []).map((e) => [e.file, e]));
  const currByFile = new Map((currGraph.entries || []).map((e) => [e.file, e]));
  const allFiles = Array.from(new Set([...baseByFile.keys(), ...currByFile.keys()])).sort(compareStrings);
  const addedEntries = [];
  const removedEntries = [];
  const entries = [];
  const fields = [
    'htmlBytes', 'cssBytes', 'staticJsBytes', 'staticJsGzipBytes', 'staticModuleCount',
    'preloadOnlyJsBytes', 'preloadOnlyJsGzipBytes', 'preloadOnlyModuleCount',
    'initialJsBytes', 'initialJsGzipBytes', 'initialTotalBytes', 'initialTotalGzipBytes',
    'dynamicJsBytes', 'dynamicJsGzipBytes', 'dynamicChunkCount',
  ];

  for (let i = 0; i < allFiles.length; i += 1) {
    const file = allFiles[i];
    const b = baseByFile.get(file);
    const c = currByFile.get(file);
    if (!b) {
      addedEntries.push(file);
      continue;
    }
    if (!c) {
      removedEntries.push(file);
      continue;
    }
    const metrics = {};
    for (let j = 0; j < fields.length; j += 1) {
      const key = fields[j];
      metrics[key] = numericDelta(b.totals?.[key], c.totals?.[key]);
    }
    entries.push({ file, metrics });
  }

  return {
    ok: true,
    scope: currGraph.scope,
    matchedEntryCount: entries.length,
    addedEntries,
    removedEntries,
    entries,
  };
}

/**
 * Compare two world-cost reports generated under the same schema & scope.
 * Matches HTML/module entries by relative entry path (never by hashed chunk name).
 */
export function compareWorldCostReports(baseline, current) {
  if (!isPlainObject(baseline) || !isPlainObject(current)) {
    return fail('invalid_report');
  }
  if (hasDangerousKeysDeep(baseline) || hasDangerousKeysDeep(current)) {
    return fail('dangerous_key');
  }
  if (
    baseline.schemaVersion !== WORLD_COST_SCHEMA_VERSION ||
    current.schemaVersion !== WORLD_COST_SCHEMA_VERSION
  ) {
    return fail('incompatible_report_schema');
  }

  const baseDist = baseline.dist || null;
  const currDist = current.dist || null;
  const baseSourceGraph = baseline.sourceGraph || null;
  const currSourceGraph = current.sourceGraph || null;
  const baseSourceModules = baseline.sourceModules || null;
  const currSourceModules = current.sourceModules || null;

  const baseHasSource = Boolean(baseSourceGraph || baseSourceModules);
  const currHasSource = Boolean(currSourceGraph || currSourceModules);
  if (baseDist && !currDist && !baseHasSource && currHasSource) {
    return fail('scope_mismatch', { baselineScope: baseDist.scope, currentScope: 'source_unbundled' });
  }
  if (!baseDist && currDist && baseHasSource && !currHasSource) {
    return fail('scope_mismatch', { baselineScope: 'source_unbundled', currentScope: currDist.scope });
  }

  let distDiff = null;
  if (baseDist && currDist) {
    const res = diffEntryGraphs(baseDist, currDist, null);
    if (!res.ok) return res;
    distDiff = {
      scope: res.scope,
      matchedEntryCount: res.matchedEntryCount,
      addedEntries: res.addedEntries,
      removedEntries: res.removedEntries,
      entries: res.entries,
    };
  }

  let sourceGraphDiff = null;
  if (baseSourceGraph && currSourceGraph) {
    const res = diffEntryGraphs(baseSourceGraph, currSourceGraph, 'source_unbundled');
    if (!res.ok) return res;
    sourceGraphDiff = {
      scope: res.scope,
      matchedEntryCount: res.matchedEntryCount,
      addedEntries: res.addedEntries,
      removedEntries: res.removedEntries,
      entries: res.entries,
    };
  }

  let sourceModulesDiff = null;
  if (baseSourceModules && currSourceModules) {
    const res = diffEntryGraphs(baseSourceModules, currSourceModules, 'source_unbundled');
    if (!res.ok) return res;
    sourceModulesDiff = {
      scope: res.scope,
      matchedEntryCount: res.matchedEntryCount,
      addedEntries: res.addedEntries,
      removedEntries: res.removedEntries,
      entries: res.entries,
    };
  }

  const basePacks = new Map((baseline.packs || []).map((p) => [p.packId, p]));
  const currPacks = new Map((current.packs || []).map((p) => [p.packId, p]));
  const packIds = Array.from(new Set([...basePacks.keys(), ...currPacks.keys()])).sort(compareStrings);
  const packDiffs = [];
  for (let i = 0; i < packIds.length; i += 1) {
    const packId = packIds[i];
    const b = basePacks.get(packId);
    const c = currPacks.get(packId);
    if (!b || !c || !b.ok || !c.ok) {
      packDiffs.push({ packId, status: !b ? 'added' : !c ? 'removed' : 'incomplete' });
      continue;
    }
    const bSites = new Set(b.sites || []);
    const cSites = new Set(c.sites || []);
    packDiffs.push({
      packId,
      status: 'matched',
      calls: numericDelta(b.calls, c.calls),
      durationMs: numericDelta(b.durationMs, c.durationMs),
      addedSites: Array.from(cSites).filter((s) => !bSites.has(s)).sort(compareStrings),
      removedSites: Array.from(bSites).filter((s) => !cSites.has(s)).sort(compareStrings),
    });
  }

  const out = {
    ok: true,
    schemaVersion: WORLD_COST_SCHEMA_VERSION,
    dist: distDiff,
    packs: packDiffs,
  };
  if (sourceGraphDiff) out.sourceGraph = sourceGraphDiff;
  if (sourceModulesDiff) out.sourceModules = sourceModulesDiff;
  return out;
}

/**
 * Measure a single pack descriptor import in the current process by reusing
 * `observe` from `./intake-catalog.mjs` (never copying the probe).
 * Production callers must NOT invoke this; use `inspectPackInSubprocess`.
 */
export async function probePackDescriptor(record, options = {}) {
  if (!record || typeof record !== 'object' || typeof record.packId !== 'string' || !record.packId.trim()) {
    return fail('invalid_pack_record');
  }
  const [{ observe }, { VoxelCraftGrid }] = await Promise.all([
    import('./intake-catalog.mjs'),
    import('../../../src/core/VoxelCraftKernel.js'),
  ]);

  const proto = VoxelCraftGrid.prototype;
  const originalMesh = proto.meshWithBakedAO;
  const startedAt = performance.now();
  let probeRestored = false;

  try {
    const result = await observe(record, options.loadDescriptor);
    probeRestored = proto.meshWithBakedAO === originalMesh;
    const durationMs = Number((performance.now() - startedAt).toFixed(3));
    if (!probeRestored) {
      return fail('probe_not_restored', {
        packId: record.packId,
        modulePath: record.modulePath ?? null,
        pid: process.pid,
        durationMs,
        probeRestored: false,
      });
    }
    return {
      ok: true,
      packId: result.descriptor?.packId ?? record.packId,
      domain: result.descriptor?.domain ?? record.domain ?? null,
      modulePath: record.modulePath ?? null,
      entryCount: Array.isArray(result.descriptor?.entries) ? result.descriptor.entries.length : 0,
      pid: process.pid,
      calls: result.calls,
      sites: result.sites,
      durationMs,
      probeRestored: true,
      instrumentedTarget: 'VoxelCraftGrid.prototype.meshWithBakedAO',
      scope: 'meshWithBakedAO_only',
      caveat: 'Only VoxelCraftGrid.prototype.meshWithBakedAO is instrumented via intake-catalog.observe; buildGreedyVoxelGeometry and fastBuildGreedyGeometry are not patched.',
      provenance: {
        calls: 'observed',
        sites: 'observed',
        durationMs: 'observed',
        entryCount: 'observed',
        buildGreedyVoxelGeometryCalls: 'unknown',
        fastBuildGreedyGeometryCalls: 'unknown',
      },
    };
  } catch (err) {
    probeRestored = proto.meshWithBakedAO === originalMesh;
    const durationMs = Number((performance.now() - startedAt).toFixed(3));
    return fail('descriptor_import_failed', {
      packId: record.packId,
      modulePath: record.modulePath ?? null,
      pid: process.pid,
      durationMs,
      probeRestored,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

/**
 * Probe a pack descriptor import in a fresh isolated Node child process so the
 * ESM cache starts clean and the parent process prototype is never touched.
 */
export function inspectPackInSubprocess(packId, options = {}) {
  if (typeof packId !== 'string' || !packId.trim() || /\s/.test(packId)) {
    return fail('invalid_pack_id', { packId });
  }
  const opts = isPlainObject(options) ? options : {};
  const args = [CLI_SCRIPT_PATH, '--internal-probe-pack', packId];
  if (typeof opts.manifestPath === 'string' && opts.manifestPath.trim()) {
    args.push('--manifest', path.resolve(opts.manifestPath));
  }
  const timeoutMs = Number.isFinite(opts.timeoutMs) && opts.timeoutMs > 0 ? opts.timeoutMs : 30000;
  const child = spawnSync(process.execPath, args, {
    cwd: opts.cwd || REPO_ROOT,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });

  if (child.error) {
    return fail('probe_subprocess_error', {
      packId,
      isolated: true,
      parentPid: process.pid,
      error: child.error.message,
    });
  }

  const lines = String(child.stdout || '').split(/\r?\n/);
  let payloadLine = null;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    if (lines[i].startsWith(PROBE_SENTINEL)) {
      payloadLine = lines[i].slice(PROBE_SENTINEL.length);
      break;
    }
  }
  if (!payloadLine) {
    return fail('probe_subprocess_failed', {
      packId,
      isolated: true,
      parentPid: process.pid,
      exitCode: child.status,
      signal: child.signal,
      stderr: String(child.stderr || '').trim().slice(0, 1000),
    });
  }

  let parsed;
  try {
    parsed = JSON.parse(payloadLine);
  } catch (err) {
    return fail('probe_output_invalid_json', {
      packId,
      isolated: true,
      parentPid: process.pid,
      error: err instanceof Error ? err.message : String(err),
    });
  }

  return Object.assign({}, parsed, {
    isolated: true,
    parentPid: process.pid,
    childPid: parsed.pid ?? null,
    sameProcess: parsed.pid === process.pid,
  });
}

export function parseViewportOption(raw) {
  if (raw === undefined || raw === null) return { ok: true, width: 1440, height: 900 };
  if (isPlainObject(raw)) {
    const w = Number(raw.width);
    const h = Number(raw.height);
    if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0) {
      return fail('invalid_viewport');
    }
    return { ok: true, width: w, height: h };
  }
  const m = /^(\d+)x(\d+)$/i.exec(String(raw).trim());
  if (!m) return fail('invalid_viewport');
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    return fail('invalid_viewport');
  }
  return { ok: true, width, height };
}

/**
 * Gather configured GPU, viewport, shader, desktop, and streaming budget ceilings
 * from the repository's existing budget modules, separating configured limits,
 * analytical estimates, and unknown live values.
 */
export async function collectGpuBudgetSnapshot(options = {}) {
  const opts = isPlainObject(options) ? options : {};
  const rawTier = opts.tier === undefined ? 'standard' : String(opts.tier).trim().toLowerCase();
  if (!KNOWN_TIERS.has(rawTier)) {
    return fail('invalid_tier', { tier: opts.tier });
  }
  const tier = normalizeRenderQualityTier(rawTier);

  const vp = parseViewportOption(opts.viewport);
  if (!vp.ok) return vp;

  const dpr = opts.dpr === undefined ? 2 : Number(opts.dpr);
  if (!Number.isFinite(dpr) || dpr <= 0) {
    return fail('invalid_dpr', { dpr: opts.dpr });
  }

  const profile = BUDGET_PROFILES[tier];
  const preset = getRenderQualityPreset(tier);
  const viewportBudget = computeViewportBudget(tier, vp.width, vp.height, dpr);
  const shaderKey = TIER_TO_SHADER[tier];
  const shaderPreset = SHADER_QUALITY_PRESETS[shaderKey];
  const streamDefault = streamingOptions({ enabled: false, budget: { tier } });
  const streamEnabledRef = streamingOptions({
    enabled: true,
    budget: { tier },
    capabilities: { hardwareConcurrency: 8, workers: true, webWorker: true, nodeWorkerThreads: false },
  });

  let desktop;
  try {
    const mod = await import('../../../src/core/asset_runtime/DesktopRenderBudgetManager.js');
    desktop = {
      status: 'observed',
      source: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#desktopProfiles',
      note: 'Configured static desktop caps; standard maps to balanced naming.',
      profiles: mod.desktopProfiles,
    };
  } catch (err) {
    desktop = {
      status: 'unknown',
      source: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#desktopProfiles',
      reason: 'desktop_budget_module_unavailable',
      detail: err instanceof Error ? err.message : String(err),
    };
  }

  return {
    ok: true,
    tier,
    shaderTier: shaderKey,
    renderBudget: {
      status: 'observed',
      source: 'src/engine/RenderBudget.js',
      note: 'Configured static tier limits and acceptance ceilings.',
      profile,
      preset: {
        id: preset.id,
        dpr: preset.dpr,
        pixelBudget: preset.pixelBudget,
        antialias: preset.antialias,
        shadowEnabled: preset.shadowEnabled,
        shadowMapSize: preset.shadowMapSize,
        shadowUpdatePolicy: preset.shadowUpdatePolicy,
        bloomEnabled: preset.bloomEnabled,
        maxDrawCalls: preset.maxDrawCalls,
        maxShadowCalls: preset.maxShadowCalls,
        maxTransparentPasses: preset.maxTransparentPasses,
        maxVisibleTriangles: preset.maxVisibleTriangles,
      },
    },
    viewportBudget: {
      cssWidth: viewportBudget.cssWidth,
      cssHeight: viewportBudget.cssHeight,
      devicePixelRatio: viewportBudget.devicePixelRatio,
      effectiveDpr: observed(viewportBudget.effectiveDpr, 'ratio', 'RenderBudget.computeViewportBudget'),
      internalWidth: observed(viewportBudget.internalWidth, 'px', 'RenderBudget.computeViewportBudget'),
      internalHeight: observed(viewportBudget.internalHeight, 'px', 'RenderBudget.computeViewportBudget'),
      internalPixels: observed(viewportBudget.internalPixels, 'px', 'RenderBudget.computeViewportBudget'),
      pixelBudgetClamped: observed(viewportBudget.pixelBudgetClamped, 'boolean', 'RenderBudget.computeViewportBudget'),
      shadowMapSize: observed(viewportBudget.shadowMapSize, 'px', 'RenderBudget.computeViewportBudget'),
      bloomEnabled: observed(viewportBudget.bloomEnabled, 'boolean', 'RenderBudget.computeViewportBudget'),
      estimatedFramebufferBytes: estimated(
        viewportBudget.estimatedFramebufferBytes,
        'bytes',
        'RenderBudget.computeViewportBudget',
        'analytical_swapchain_depth_shadow_and_optional_bloom_pyramid'
      ),
    },
    shaderQuality: {
      source: 'src/engine/ShaderQuality.js#SHADER_QUALITY_PRESETS',
      features: shaderPreset.features,
      costProfile: {
        status: 'estimated',
        basis: 'configured_relative_weights_not_gpu_timer_query',
        relativeGpuCost: shaderPreset.costProfile.relativeGpuCost,
        relativeCpuCost: shaderPreset.costProfile.relativeCpuCost,
        targetPrograms: shaderPreset.costProfile.targetPrograms,
      },
    },
    desktopProfiles: desktop,
    streamingPolicy: {
      status: 'observed',
      source: 'src/workers/StreamingPolicy.js',
      defaultEnabled: streamDefault.enabled,
      defaultUseWorkers: streamDefault.useWorkers,
      defaultReason: streamDefault.reason,
      tierLimits: STREAMING_TIER_LIMITS[tier],
      enabledReference8Core: {
        workerCount: streamEnabledRef.workerCount,
        maxInFlight: streamEnabledRef.maxInFlight,
        maxQueueDepth: streamEnabledRef.maxQueueDepth,
        maxUploadsPerFrame: streamEnabledRef.maxUploadsPerFrame,
        maxUploadBytesPerFrame: streamEnabledRef.maxUploadBytesPerFrame,
        maxGpuBytes: streamEnabledRef.maxGpuBytes,
      },
    },
  };
}

/**
 * Describe all three greedy meshing paths and promote caller-supplied live
 * samples from `unknown` to `observed`.
 */
export function describeMeshingPaths(runtimeSamples = null) {
  const samples = isPlainObject(runtimeSamples?.meshing) ? runtimeSamples.meshing : null;
  function sampleOrUnknown(key, source) {
    if (samples && isPlainObject(samples[key])) {
      return { status: 'observed', source, data: samples[key] };
    }
    return { status: 'unknown', source, reason: 'no_live_meshing_sample_supplied', data: null };
  }

  return [
    {
      id: 'meshWithBakedAO',
      source: 'src/core/VoxelCraftKernel.js',
      symbol: 'VoxelCraftGrid.prototype.meshWithBakedAO',
      exported: true,
      role: 'asset_baked_ao',
      outputKind: 'plain_buffers_and_stats',
      instrumentation: {
        importProbeAvailable: true,
        via: 'scripts/engineering/lib/intake-catalog.mjs#observe',
        runtimeCountersAvailable: false,
        reason: 'No global production counter; observed via per-call return stats or isolated CLI observe probe.',
      },
      metrics: sampleOrUnknown('meshWithBakedAO', 'VoxelCraftGrid.prototype.meshWithBakedAO'),
    },
    {
      id: 'buildGreedyVoxelGeometry',
      source: 'src/engine/VoxelMesherAndShaders.js',
      symbol: 'buildGreedyVoxelGeometry',
      exported: true,
      role: 'engine_voxel_volume_with_ao',
      outputKind: 'three_buffer_geometry_and_stats',
      instrumentation: {
        importProbeAvailable: false,
        runtimeCountersAvailable: false,
        reason: 'Exported ESM function binding; not patched by intake-catalog.observe and has no built-in global counter.',
      },
      metrics: sampleOrUnknown('buildGreedyVoxelGeometry', 'VoxelMesherAndShaders.buildGreedyVoxelGeometry'),
    },
    {
      id: 'fastBuildGreedyGeometry',
      source: 'src/world/MicroVoxelDioramaBuilder.js',
      symbol: 'fastBuildGreedyGeometry',
      exported: false,
      role: 'terrain_chunk_fast_preview',
      outputKind: 'three_buffer_geometry_and_stats',
      instrumentation: {
        importProbeAvailable: false,
        runtimeCountersAvailable: false,
        reason: 'Module-private (unexported) helper inside MicroVoxelDioramaBuilder.js; cannot be intercepted externally.',
      },
      metrics: sampleOrUnknown('fastBuildGreedyGeometry', 'MicroVoxelDioramaBuilder.fastBuildGreedyGeometry'),
    },
  ];
}

/**
 * Record availability and current status of upload, instancing, render pass,
 * desktop budget, and hardware VRAM metrics.
 */
export function summarizeTelemetryAvailability(runtimeSamples = null) {
  const s = isPlainObject(runtimeSamples) ? runtimeSamples : null;

  const upload = {
    source: 'src/workers/FrameUploadQueue.js#getStats',
    apiAvailable: true,
    leaseEstimatorAvailable: true,
    leaseEstimatorSource: 'src/workers/StreamingPolicy.js#estimateChunkGeometryBytes',
    bufferOwnershipGlobalCounterAvailable: false,
    fields: [
      'pendingCount', 'maxPendingUploads', 'maxUploadsPerFrame',
      'maxUploadBytesPerFrame', 'maxGpuBytes', 'leasedGpuBytes', 'activeLeases',
      'frameBudgetMs', 'hardFrameCapMs', 'enqueued', 'rejectedQueueFull',
      'uploadedChunks', 'uploadedBytesTotal', 'lastFlushBytes', 'maxFlushBytes',
      'droppedStaleChunks', 'cancelledChunks', 'budgetTruncations',
      'byteBudgetTruncations', 'oversizedUploads', 'memoryBudgetRejections',
      'peakLeasedGpuBytes', 'releasedLeases', 'totalFlushCalls',
      'lastFlushMs', 'maxFlushMs',
    ],
    sample: s && isPlainObject(s.upload)
      ? { status: 'observed', data: s.upload }
      : { status: 'unknown', reason: 'requires_live_frame_upload_queue_instance', data: null },
  };

  const instancing = {
    source: 'src/world/InstancedMicroFoliage3D.js#getStats',
    foliageStatsApiAvailable: true,
    subtreeCostApiAvailable: true,
    subtreeCostSource: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#measureRenderCost',
    sceneWideInstancingCounterAvailable: false,
    reason: 'No global registry aggregates all THREE.InstancedMesh instances across foliage, diorama backdrop, props, and structures; measureRenderCost deduplicates buffers per traversed Object3D subtree.',
    foliageFields: ['trackedChunks', 'drawCalls', 'maxDrawCalls', 'archetypeCount', 'totalInstances'],
    sample: s && isPlainObject(s.instancing)
      ? { status: 'observed', data: s.instancing }
      : { status: 'unknown', reason: 'requires_live_scene_or_foliage_instance', data: null },
  };

  const renderPass = {
    source: 'src/engine/RenderBudget.js#getSnapshot',
    shadowTrackerApiAvailable: true,
    liveWebglInfoAvailable: false,
    sample: s && isPlainObject(s.renderPass)
      ? { status: 'observed', data: s.renderPass }
      : { status: 'unknown', reason: 'requires_live_webgl_renderer_context', data: null },
  };

  const desktopBudget = {
    source: 'src/core/asset_runtime/DesktopRenderBudgetManager.js#update',
    apiAvailable: true,
    fields: [
      'vertices', 'triangles', 'calls', 'shadows', 'rigs', 'bytes',
      'lod0', 'lod1', 'lod2', 'culled', 'demoted', 'interiors', 'frozen',
    ],
    sample: s && isPlainObject(s.desktopBudget)
      ? { status: 'observed', data: s.desktopBudget }
      : { status: 'unknown', reason: 'requires_live_desktop_budget_manager_frame', data: null },
  };

  const gpuHardwareVram = {
    apiAvailable: false,
    sample: unknown(
      'bytes',
      'WebGLRenderer',
      'webgl_does_not_expose_exact_driver_vram_use_viewport_framebuffer_estimate_instead'
    ),
  };

  let gpuTimingSample = unknown(
    'ms',
    'EXT_disjoint_timer_query_webgl2',
    'requires_live_webgl2_disjoint_timer_query'
  );
  if (s && isPlainObject(s.gpuTiming) && s.gpuTiming.available === true && s.gpuTiming.disjoint !== true) {
    gpuTimingSample = { status: 'observed', data: s.gpuTiming };
  } else if (s && isPlainObject(s.gpuTiming) && s.gpuTiming.disjoint === true) {
    gpuTimingSample = unknown('ms', 'EXT_disjoint_timer_query_webgl2', 'gpu_timer_query_disjoint');
  }
  const gpuTiming = {
    source: 'EXT_disjoint_timer_query_webgl2',
    apiAvailable: false,
    sample: gpuTimingSample,
  };

  const streaming = {
    source: 'src/world/MicroVoxelDioramaBuilder.js#getStreamingStats',
    apiAvailable: true,
    knownFallbackReasons: SORTED_STREAMING_FALLBACK_REASONS,
    sample: s && isPlainObject(s.streaming)
      ? { status: 'observed', data: s.streaming }
      : { status: 'unknown', reason: 'requires_live_chunk_streamer_instance', data: null },
  };

  const plantBatch = {
    source: 'src/world/botany/PlantBatch.js#stats',
    apiAvailable: true,
    sample: s && isPlainObject(s.plantBatch)
      ? { status: 'observed', data: s.plantBatch }
      : { status: 'unknown', reason: 'requires_live_plant_batch_instance', data: null },
  };

  return {
    upload,
    instancing,
    renderPass,
    desktopBudget,
    gpuHardwareVram,
    gpuTiming,
    streaming,
    plantBatch,
  };
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function cleanZero(v) {
  return v === 0 ? 0 : v;
}

function round3(v) {
  return cleanZero(Number(v.toFixed(3)));
}

function round6(v) {
  return cleanZero(Number(v.toFixed(6)));
}

function deepFreeze(value, seen = new Set()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  Object.freeze(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
  } else {
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i += 1) deepFreeze(value[keys[i]], seen);
  }
  return value;
}

function inspectPureJson(value, depth = 0, stack = new Set(), verified = new Set()) {
  if (depth > MAX_JSON_DEPTH) return fail('max_depth_exceeded');
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return { ok: true };
  if (typeof value === 'number') {
    return Number.isFinite(value) ? { ok: true } : fail('non_finite_number');
  }
  if (typeof value === 'undefined') return { ok: true };
  if (typeof value === 'function' || typeof value === 'symbol' || typeof value === 'bigint') {
    return fail('non_pure_value');
  }
  if (stack.has(value)) return fail('circular_reference');
  if (verified.has(value)) return { ok: true };
  if (Array.isArray(value)) {
    stack.add(value);
    for (let i = 0; i < value.length; i += 1) {
      if (!(i in value)) {
        stack.delete(value);
        return fail('sparse_array');
      }
      if (value[i] === undefined) {
        stack.delete(value);
        return fail('non_pure_value');
      }
      const r = inspectPureJson(value[i], depth + 1, stack, verified);
      if (!r.ok) {
        stack.delete(value);
        return r;
      }
    }
    stack.delete(value);
    verified.add(value);
    return { ok: true };
  }
  if (!isPlainObject(value)) return fail('non_pure_value');
  stack.add(value);
  const keys = Reflect.ownKeys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (typeof key !== 'string') {
      stack.delete(value);
      return fail('invalid_key');
    }
    if (DANGEROUS_KEYS.has(key)) {
      stack.delete(value);
      return fail('dangerous_key', { key });
    }
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) {
      stack.delete(value);
      return fail('invalid_accessor', { key });
    }
    const r = inspectPureJson(desc.value, depth + 1, stack, verified);
    if (!r.ok) {
      stack.delete(value);
      return r;
    }
  }
  stack.delete(value);
  verified.add(value);
  return { ok: true };
}

function checkAllowedKeys(obj, allowed, reason, extra) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i += 1) {
    if (!allowed.has(keys[i])) {
      return fail(reason, Object.assign({ field: keys[i] }, extra || {}));
    }
  }
  return { ok: true };
}

function isTrimmedNonEmpty(value) {
  return typeof value === 'string' && value.length > 0 && value === value.trim() && !value.includes('\0');
}

function isNonNegFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isNonNegSafeInt(value) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function readOptionalNonNegFinite(obj, key, reason, extra) {
  if (!obj || obj[key] === undefined || obj[key] === null) return { ok: true, value: null };
  if (!isNonNegFinite(obj[key])) return fail(reason, Object.assign({ field: key }, extra || {}));
  return { ok: true, value: cleanZero(obj[key]) };
}

function readOptionalNonNegInt(obj, key, reason, extra) {
  if (!obj || obj[key] === undefined || obj[key] === null) return { ok: true, value: null };
  if (!isNonNegSafeInt(obj[key])) return fail(reason, Object.assign({ field: key }, extra || {}));
  return { ok: true, value: cleanZero(obj[key]) };
}

function readOptionalTrimmedString(obj, key, reason, extra) {
  if (!obj || obj[key] === undefined || obj[key] === null) return { ok: true, value: null };
  if (!isTrimmedNonEmpty(obj[key])) return fail(reason, Object.assign({ field: key }, extra || {}));
  return { ok: true, value: obj[key] };
}

function readVec3(value, reason, extra) {
  if (!isPlainObject(value)) return fail(reason, extra);
  const k = checkAllowedKeys(value, VEC3_KEYS, reason, extra);
  if (!k.ok) return k;
  if (
    typeof value.x !== 'number' || !Number.isFinite(value.x) ||
    typeof value.y !== 'number' || !Number.isFinite(value.y) ||
    typeof value.z !== 'number' || !Number.isFinite(value.z)
  ) {
    return fail(reason, extra);
  }
  return { ok: true, value: { x: cleanZero(value.x), y: cleanZero(value.y), z: cleanZero(value.z) } };
}

function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(typeof value === 'number' ? cleanZero(value) : value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort(compareStrings);
  const parts = [];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (value[k] === undefined) continue;
    parts.push(`${JSON.stringify(k)}:${canonicalJson(value[k])}`);
  }
  return `{${parts.join(',')}}`;
}

function metricDelta(baseRec, candRec, unit) {
  const bOk = baseRec && baseRec.status === 'observed' && typeof baseRec.value === 'number' && Number.isFinite(baseRec.value);
  const cOk = candRec && candRec.status === 'observed' && typeof candRec.value === 'number' && Number.isFinite(candRec.value);
  if (!bOk || !cOk) {
    return {
      status: 'unknown',
      unit,
      before: bOk ? baseRec.value : null,
      after: cOk ? candRec.value : null,
      delta: null,
      deltaPct: null,
    };
  }
  const delta = round6(candRec.value - baseRec.value);
  const deltaPct = baseRec.value === 0 ? null : Number(((delta / baseRec.value) * 100).toFixed(2));
  return {
    status: 'observed',
    unit,
    before: baseRec.value,
    after: candRec.value,
    delta,
    deltaPct,
  };
}

function readTierPair(raw, reason, extra) {
  if (typeof raw !== 'string' || !raw.trim()) return fail(reason, extra);
  const lower = raw.trim().toLowerCase();
  if (!KNOWN_TIERS.has(lower)) return fail(reason, Object.assign({ tier: raw }, extra || {}));
  const tier = normalizeRenderQualityTier(lower);
  return { ok: true, value: { tier, shaderTier: TIER_TO_SHADER[tier] } };
}

function normalizeRelativeFileList(raw, field, side) {
  if (raw === undefined || raw === null) return { ok: true, value: [] };
  if (!Array.isArray(raw) || raw.length > MAX_EVIDENCE_FILES) {
    return fail('invalid_evidence_files', { side, field });
  }
  const set = new Set();
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i];
    if (!isTrimmedNonEmpty(item)) return fail('invalid_evidence_files', { side, field });
    const posix = item.replace(/\\/g, '/');
    if (posix.startsWith('/') || /^[a-zA-Z]:/.test(posix) || posix.split('/').includes('..')) {
      return fail('invalid_evidence_path', { side, field, path: item });
    }
    set.add(posix);
  }
  return { ok: true, value: Array.from(set).sort(compareStrings) };
}

function normalizeSampleMeta(meta, side) {
  if (!isPlainObject(meta)) return fail('missing_meta', { side });
  const keyCheck = checkAllowedKeys(meta, META_ALLOWED_KEYS, 'unknown_meta_field', { side });
  if (!keyCheck.ok) return keyCheck;

  // 1. Device
  const flatDeviceKeys = ['machineModel', 'osVersion', 'runtimeEngine', 'runtimeVersion', 'gpuRenderer', 'isSoftwareRenderer'];
  const hasFlatDevice = flatDeviceKeys.some((k) => meta[k] !== undefined);
  let device;
  if (meta.device !== undefined) {
    if (hasFlatDevice) return fail('ambiguous_device_field', { side });
    if (isTrimmedNonEmpty(meta.device)) {
      device = {
        id: meta.device,
        machineModel: meta.device,
        osVersion: null,
        runtimeEngine: null,
        runtimeVersion: null,
        gpuRenderer: null,
        isSoftwareRenderer: false,
      };
    } else if (isPlainObject(meta.device)) {
      const dk = checkAllowedKeys(meta.device, DEVICE_ALLOWED_KEYS, 'invalid_device', { side });
      if (!dk.ok) return dk;
      const id = readOptionalTrimmedString(meta.device, 'id', 'invalid_device', { side });
      const mm = readOptionalTrimmedString(meta.device, 'machineModel', 'invalid_device', { side });
      const os = readOptionalTrimmedString(meta.device, 'osVersion', 'invalid_device', { side });
      const re = readOptionalTrimmedString(meta.device, 'runtimeEngine', 'invalid_device', { side });
      const rv = readOptionalTrimmedString(meta.device, 'runtimeVersion', 'invalid_device', { side });
      const gpu = readOptionalTrimmedString(meta.device, 'gpuRenderer', 'invalid_device', { side });
      if (!id.ok || !mm.ok || !os.ok || !re.ok || !rv.ok || !gpu.ok) {
        return fail('invalid_device', { side });
      }
      if (re.value !== null && !VALID_RUNTIME_ENGINES.has(re.value)) {
        return fail('invalid_runtime_engine', { side, runtimeEngine: re.value });
      }
      if (meta.device.isSoftwareRenderer !== undefined && typeof meta.device.isSoftwareRenderer !== 'boolean') {
        return fail('invalid_device', { side, field: 'isSoftwareRenderer' });
      }
      if (!id.value && !mm.value) return fail('missing_device', { side });
      device = {
        id: id.value,
        machineModel: mm.value ?? id.value,
        osVersion: os.value,
        runtimeEngine: re.value,
        runtimeVersion: rv.value,
        gpuRenderer: gpu.value,
        isSoftwareRenderer: Boolean(meta.device.isSoftwareRenderer),
      };
    } else {
      return fail('invalid_device', { side });
    }
  } else if (hasFlatDevice) {
    const mm = readOptionalTrimmedString(meta, 'machineModel', 'invalid_device', { side });
    const os = readOptionalTrimmedString(meta, 'osVersion', 'invalid_device', { side });
    const re = readOptionalTrimmedString(meta, 'runtimeEngine', 'invalid_device', { side });
    const rv = readOptionalTrimmedString(meta, 'runtimeVersion', 'invalid_device', { side });
    const gpu = readOptionalTrimmedString(meta, 'gpuRenderer', 'invalid_device', { side });
    if (!mm.ok || !os.ok || !re.ok || !rv.ok || !gpu.ok) return fail('invalid_device', { side });
    if (!mm.value) return fail('missing_device', { side });
    if (re.value !== null && !VALID_RUNTIME_ENGINES.has(re.value)) {
      return fail('invalid_runtime_engine', { side, runtimeEngine: re.value });
    }
    if (meta.isSoftwareRenderer !== undefined && typeof meta.isSoftwareRenderer !== 'boolean') {
      return fail('invalid_device', { side, field: 'isSoftwareRenderer' });
    }
    device = {
      id: null,
      machineModel: mm.value,
      osVersion: os.value,
      runtimeEngine: re.value,
      runtimeVersion: rv.value,
      gpuRenderer: gpu.value,
      isSoftwareRenderer: Boolean(meta.isSoftwareRenderer),
    };
  } else {
    return fail('missing_device', { side });
  }
  const isHeadless = device.runtimeEngine === 'node_headless';
  const softwareRendererDetected =
    device.isSoftwareRenderer === true ||
    (typeof device.gpuRenderer === 'string' && SOFTWARE_RENDERER_RE.test(device.gpuRenderer));
  const hardwareEligible = !isHeadless && !softwareRendererDetected;

  // 2. Viewport (optional, parity-checked when supplied)
  const hasFlatVp = meta.cssWidth !== undefined || meta.cssHeight !== undefined || meta.dpr !== undefined;
  let viewport = null;
  if (meta.viewport !== undefined && meta.viewport !== null) {
    if (hasFlatVp) return fail('ambiguous_viewport_field', { side });
    if (!isPlainObject(meta.viewport)) return fail('invalid_viewport', { side });
    const vk = checkAllowedKeys(meta.viewport, VIEWPORT_ALLOWED_KEYS, 'invalid_viewport', { side });
    if (!vk.ok) return vk;
    const w = meta.viewport.width;
    const h = meta.viewport.height;
    const dpr = meta.viewport.dpr === undefined ? null : meta.viewport.dpr;
    if (!isNonNegSafeInt(w) || !isNonNegSafeInt(h)) return fail('invalid_viewport', { side });
    if (dpr !== null && !isNonNegFinite(dpr)) return fail('invalid_viewport', { side });
    if (!isHeadless && (w <= 0 || h <= 0 || (dpr !== null && dpr <= 0))) {
      return fail('invalid_viewport', { side });
    }
    viewport = { width: w, height: h, dpr: dpr === null ? null : cleanZero(dpr) };
  } else if (hasFlatVp) {
    if (meta.cssWidth === undefined || meta.cssHeight === undefined) {
      return fail('invalid_viewport', { side });
    }
    const w = meta.cssWidth;
    const h = meta.cssHeight;
    const dpr = meta.dpr === undefined ? null : meta.dpr;
    if (!isNonNegSafeInt(w) || !isNonNegSafeInt(h)) return fail('invalid_viewport', { side });
    if (dpr !== null && !isNonNegFinite(dpr)) return fail('invalid_viewport', { side });
    if (!isHeadless && (w <= 0 || h <= 0 || (dpr !== null && dpr <= 0))) {
      return fail('invalid_viewport', { side });
    }
    viewport = { width: w, height: h, dpr: dpr === null ? null : cleanZero(dpr) };
  }

  // 3. Version
  const versionObj = {};
  if (meta.version !== undefined) {
    if (isTrimmedNonEmpty(meta.version)) {
      versionObj.version = meta.version;
    } else if (isPlainObject(meta.version)) {
      const vk = checkAllowedKeys(meta.version, VERSION_ALLOWED_KEYS, 'invalid_version', { side });
      if (!vk.ok) return vk;
      const vKeys = Object.keys(meta.version).sort(compareStrings);
      if (vKeys.length === 0) return fail('invalid_version', { side });
      for (let i = 0; i < vKeys.length; i += 1) {
        const k = vKeys[i];
        const v = meta.version[k];
        if (v === undefined) continue;
        if (!isTrimmedNonEmpty(v) && !isNonNegSafeInt(v)) {
          return fail('invalid_version', { side, field: k });
        }
        versionObj[k] = typeof v === 'number' ? cleanZero(v) : v;
      }
    } else {
      return fail('invalid_version', { side });
    }
  }
  const flatVersionMap = [
    ['appVersion', 'app'],
    ['commit', 'commit'],
    ['generatorVersion', 'generator'],
    ['contractVersion', 'contract'],
  ];
  for (let i = 0; i < flatVersionMap.length; i += 1) {
    const [srcKey, dstKey] = flatVersionMap[i];
    if (meta[srcKey] === undefined) continue;
    const val = meta[srcKey];
    if (!isTrimmedNonEmpty(val) && !isNonNegSafeInt(val)) {
      return fail('invalid_version', { side, field: srcKey });
    }
    const clean = typeof val === 'number' ? cleanZero(val) : val;
    if (hasOwn(versionObj, dstKey) && versionObj[dstKey] !== clean) {
      return fail('conflicting_version', { side, field: srcKey });
    }
    versionObj[dstKey] = clean;
  }
  if (Object.keys(versionObj).length === 0) return fail('missing_version', { side });

  // 4. Seed
  let seed = null;
  const hasWorldSeed = meta.worldSeed !== undefined;
  const hasSeed = meta.seed !== undefined;
  if (!hasWorldSeed && !hasSeed) return fail('missing_seed', { side });
  if (hasWorldSeed) {
    if (!isTrimmedNonEmpty(meta.worldSeed) && !Number.isSafeInteger(meta.worldSeed)) {
      return fail('invalid_seed', { side });
    }
    seed = typeof meta.worldSeed === 'number' ? cleanZero(meta.worldSeed) : meta.worldSeed;
  }
  if (hasSeed) {
    if (!isTrimmedNonEmpty(meta.seed) && !Number.isSafeInteger(meta.seed)) {
      return fail('invalid_seed', { side });
    }
    const alt = typeof meta.seed === 'number' ? cleanZero(meta.seed) : meta.seed;
    if (hasWorldSeed && alt !== seed) return fail('conflicting_seed', { side });
    seed = alt;
  }

  // 5. Camera
  if (meta.cameraPose !== undefined && meta.camera !== undefined) {
    return fail('conflicting_camera', { side });
  }
  const rawCam = meta.cameraPose !== undefined ? meta.cameraPose : meta.camera;
  if (rawCam === undefined) return fail('missing_camera', { side });
  if (!isPlainObject(rawCam)) return fail('invalid_camera', { side });
  const ck = checkAllowedKeys(rawCam, CAMERA_ALLOWED_KEYS, 'invalid_camera', { side });
  if (!ck.ok) return ck;
  const pos = readVec3(rawCam.position, 'invalid_camera', { side, field: 'position' });
  const tgt = readVec3(rawCam.target, 'invalid_camera', { side, field: 'target' });
  if (!pos.ok) return pos;
  if (!tgt.ok) return tgt;
  const camera = { position: pos.value, target: tgt.value };
  if (rawCam.up !== undefined) {
    const up = readVec3(rawCam.up, 'invalid_camera', { side, field: 'up' });
    if (!up.ok) return up;
    camera.up = up.value;
  }
  if (rawCam.fov !== undefined) {
    if (typeof rawCam.fov !== 'number' || !Number.isFinite(rawCam.fov) || rawCam.fov <= 0 || rawCam.fov >= 180) {
      return fail('invalid_camera', { side, field: 'fov' });
    }
    camera.fov = cleanZero(rawCam.fov);
  }
  if (rawCam.near !== undefined) {
    if (typeof rawCam.near !== 'number' || !Number.isFinite(rawCam.near) || rawCam.near <= 0) {
      return fail('invalid_camera', { side, field: 'near' });
    }
    camera.near = cleanZero(rawCam.near);
  }
  if (rawCam.far !== undefined) {
    const minFar = camera.near !== undefined ? camera.near : 0;
    if (typeof rawCam.far !== 'number' || !Number.isFinite(rawCam.far) || rawCam.far <= minFar) {
      return fail('invalid_camera', { side, field: 'far' });
    }
    camera.far = cleanZero(rawCam.far);
  }
  if (rawCam.presetId !== undefined) {
    if (!isTrimmedNonEmpty(rawCam.presetId)) return fail('invalid_camera', { side, field: 'presetId' });
    camera.presetId = rawCam.presetId;
  }

  // 6. Quality tier
  const hasQT = meta.qualityTier !== undefined;
  const hasT = meta.tier !== undefined;
  if (!hasQT && !hasT) return fail('missing_quality_tier', { side });
  let qualityTier = null;
  if (hasQT) {
    const r = readTierPair(meta.qualityTier, 'invalid_quality_tier', { side });
    if (!r.ok) return r;
    qualityTier = r.value;
  }
  if (hasT) {
    const r = readTierPair(meta.tier, 'invalid_quality_tier', { side });
    if (!r.ok) return r;
    if (qualityTier && qualityTier.tier !== r.value.tier) {
      return fail('conflicting_quality_tier', { side });
    }
    qualityTier = r.value;
  }

  let featureMask = null;
  if (meta.featureMask !== undefined && meta.featureMask !== null) {
    if (isNonNegSafeInt(meta.featureMask) && meta.featureMask <= 0x3f) {
      featureMask = `0x${meta.featureMask.toString(16).padStart(2, '0')}`;
    } else if (typeof meta.featureMask === 'string' && /^0x[0-9a-f]{1,2}$/i.test(meta.featureMask.trim())) {
      const parsed = Number.parseInt(meta.featureMask.trim(), 16);
      if (parsed > 0x3f) return fail('invalid_feature_mask', { side });
      featureMask = `0x${parsed.toString(16).padStart(2, '0')}`;
    } else {
      return fail('invalid_feature_mask', { side });
    }
  }

  let shaderFeatures = null;
  if (meta.shaderFeatures !== undefined && meta.shaderFeatures !== null) {
    if (!isPlainObject(meta.shaderFeatures)) return fail('invalid_shader_features', { side });
    shaderFeatures = {};
    const fKeys = Object.keys(meta.shaderFeatures).sort(compareStrings);
    if (fKeys.length > 64) return fail('invalid_shader_features', { side });
    for (let i = 0; i < fKeys.length; i += 1) {
      const k = fKeys[i];
      if (typeof meta.shaderFeatures[k] !== 'boolean') {
        return fail('invalid_shader_features', { side, field: k });
      }
      shaderFeatures[k] = meta.shaderFeatures[k];
    }
  }

  // 7. Cache state (cold / warm)
  if (meta.cacheState === undefined) return fail('missing_cache_state', { side });
  if (typeof meta.cacheState !== 'string' || !VALID_CACHE_STATES.has(meta.cacheState)) {
    return fail('invalid_cache_state', { side, cacheState: meta.cacheState });
  }

  // Optional parity context
  const scenarioId = readOptionalTrimmedString(meta, 'scenarioId', 'invalid_scenario_id', { side });
  const regionKey = readOptionalTrimmedString(meta, 'regionKey', 'invalid_region_key', { side });
  const cameraId = readOptionalTrimmedString(meta, 'cameraId', 'invalid_camera_id', { side });
  const viewpoint = readOptionalTrimmedString(meta, 'viewpoint', 'invalid_viewpoint', { side });
  const lightingCondition = readOptionalTrimmedString(meta, 'lightingCondition', 'invalid_lighting_condition', { side });
  if (!scenarioId.ok) return scenarioId;
  if (!regionKey.ok) return regionKey;
  if (!cameraId.ok) return cameraId;
  if (!viewpoint.ok) return viewpoint;
  if (!lightingCondition.ok) return lightingCondition;

  let spawnCoords = null;
  if (meta.spawnCoords !== undefined && meta.spawnCoords !== null) {
    const sc = readVec3(meta.spawnCoords, 'invalid_spawn_coords', { side });
    if (!sc.ok) return sc;
    spawnCoords = sc.value;
  }

  let chunks = null;
  if (meta.chunks !== undefined && meta.chunks !== null) {
    if (!Array.isArray(meta.chunks) || meta.chunks.length > MAX_CHUNK_KEYS) {
      return fail('invalid_chunks', { side });
    }
    const set = new Set();
    for (let i = 0; i < meta.chunks.length; i += 1) {
      const item = meta.chunks[i];
      if (isTrimmedNonEmpty(item)) {
        set.add(item);
      } else if (
        isPlainObject(item) &&
        Object.keys(item).length === 2 &&
        Number.isSafeInteger(item.cx) &&
        Number.isSafeInteger(item.cz)
      ) {
        set.add(`${cleanZero(item.cx)},${cleanZero(item.cz)}`);
      } else {
        return fail('invalid_chunks', { side });
      }
    }
    chunks = Array.from(set).sort(compareStrings);
  }

  const warmupFrames = readOptionalNonNegInt(meta, 'warmupFrames', 'invalid_meta_field', { side });
  const measuredFrames = readOptionalNonNegInt(meta, 'measuredFrames', 'invalid_meta_field', { side });
  const replayId = readOptionalTrimmedString(meta, 'replayId', 'invalid_meta_field', { side });
  const capturedAtUtc = readOptionalTrimmedString(meta, 'capturedAtUtc', 'invalid_meta_field', { side });
  if (!warmupFrames.ok) return warmupFrames;
  if (!measuredFrames.ok) return measuredFrames;
  if (!replayId.ok) return replayId;
  if (!capturedAtUtc.ok) return capturedAtUtc;

  return {
    ok: true,
    parity: {
      device,
      viewport,
      version: versionObj,
      seed,
      camera,
      cameraId: cameraId.value,
      viewpoint: viewpoint.value,
      qualityTier,
      featureMask,
      shaderFeatures,
      cacheState: meta.cacheState,
      scenarioId: scenarioId.value,
      regionKey: regionKey.value,
      chunks,
      lightingCondition: lightingCondition.value,
      spawnCoords,
    },
    runtime: {
      isHeadless,
      softwareRendererDetected,
      hardwareEligible,
    },
    info: {
      warmupFrames: warmupFrames.value,
      measuredFrames: measuredFrames.value,
      replayId: replayId.value,
      capturedAtUtc: capturedAtUtc.value,
    },
  };
}

function summarizeDurationArray(arr, source, longThresholdMs) {
  const sorted = new Float64Array(arr.length);
  let sum = 0;
  let longFrames = 0;
  for (let i = 0; i < arr.length; i += 1) {
    const v = cleanZero(arr[i]);
    sorted[i] = v;
    sum += v;
    if (v > longThresholdMs) longFrames += 1;
  }
  sorted.sort();
  return {
    status: 'observed',
    source,
    count: arr.length,
    minMs: observed(round3(sorted[0]), 'ms', source),
    p50Ms: observed(round3(computePercentileSorted(sorted, 0.50)), 'ms', source),
    p95Ms: observed(round3(computePercentileSorted(sorted, 0.95)), 'ms', source),
    p99Ms: observed(round3(computePercentileSorted(sorted, 0.99)), 'ms', source),
    maxMs: observed(round3(sorted[sorted.length - 1]), 'ms', source),
    meanMs: observed(round3(sum / arr.length), 'ms', source),
    longFramesOver50Ms: observed(longFrames, 'frames', source),
  };
}

function normalizeCpuFrameMetrics(sample, side) {
  const rawArr = sample.cpuFrameMs;
  const rawPct = sample.cpuPercentiles !== undefined
    ? sample.cpuPercentiles
    : (isPlainObject(sample.frameProbe) ? sample.frameProbe.percentiles : undefined);

  if (rawArr !== undefined) {
    if (!Array.isArray(rawArr) || rawArr.length === 0 || rawArr.length > MAX_FRAME_SAMPLES) {
      return fail('invalid_cpu_frame_samples', { side });
    }
    for (let i = 0; i < rawArr.length; i += 1) {
      if (!isNonNegFinite(rawArr[i])) return fail('invalid_cpu_frame_samples', { side });
    }
    return {
      ok: true,
      value: summarizeDurationArray(rawArr, 'sample.cpuFrameMs', DEFAULT_LONG_FRAME_THRESHOLD_MS),
    };
  }

  if (rawPct !== undefined && rawPct !== null) {
    if (!isPlainObject(rawPct)) return fail('invalid_cpu_percentiles', { side });
    const src = sample.cpuPercentiles !== undefined ? 'sample.cpuPercentiles' : 'sample.frameProbe.percentiles';
    const count = readOptionalNonNegInt(rawPct, 'count', 'invalid_cpu_percentiles', { side });
    const p50 = readOptionalNonNegFinite(rawPct, 'p50Ms', 'invalid_cpu_percentiles', { side });
    const p95 = readOptionalNonNegFinite(rawPct, 'p95Ms', 'invalid_cpu_percentiles', { side });
    const p99 = readOptionalNonNegFinite(rawPct, 'p99Ms', 'invalid_cpu_percentiles', { side });
    const min = readOptionalNonNegFinite(rawPct, 'minMs', 'invalid_cpu_percentiles', { side });
    const max = readOptionalNonNegFinite(rawPct, 'maxMs', 'invalid_cpu_percentiles', { side });
    const mean = readOptionalNonNegFinite(rawPct, 'meanMs', 'invalid_cpu_percentiles', { side });
    const lfKey = rawPct.longFramesOver50Ms !== undefined ? 'longFramesOver50Ms' : 'longFrames';
    const lf = readOptionalNonNegInt(rawPct, lfKey, 'invalid_cpu_percentiles', { side });
    if (!count.ok || !p50.ok || !p95.ok || !p99.ok || !min.ok || !max.ok || !mean.ok || !lf.ok) {
      return fail('invalid_cpu_percentiles', { side });
    }
    const anyObserved = p50.value !== null || p95.value !== null || p99.value !== null;
    if (p50.value !== null && p95.value !== null && p50.value > p95.value) {
      return fail('invalid_cpu_percentile_order', { side });
    }
    if (p95.value !== null && p99.value !== null && p95.value > p99.value) {
      return fail('invalid_cpu_percentile_order', { side });
    }
    return {
      ok: true,
      value: {
        status: anyObserved ? 'observed' : 'unknown',
        source: src,
        count: count.value ?? 0,
        minMs: min.value !== null ? observed(round3(min.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        p50Ms: p50.value !== null ? observed(round3(p50.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        p95Ms: p95.value !== null ? observed(round3(p95.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        p99Ms: p99.value !== null ? observed(round3(p99.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        maxMs: max.value !== null ? observed(round3(max.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        meanMs: mean.value !== null ? observed(round3(mean.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        longFramesOver50Ms: lf.value !== null ? observed(lf.value, 'frames', src) : unknown('frames', src, 'metric_not_supplied'),
        reason: anyObserved ? null : 'no_cpu_frame_samples_supplied',
      },
    };
  }

  const src = 'sample.cpuFrameMs';
  return {
    ok: true,
    value: {
      status: 'unknown',
      source: src,
      count: 0,
      minMs: unknown('ms', src, 'no_cpu_frame_samples_supplied'),
      p50Ms: unknown('ms', src, 'no_cpu_frame_samples_supplied'),
      p95Ms: unknown('ms', src, 'no_cpu_frame_samples_supplied'),
      p99Ms: unknown('ms', src, 'no_cpu_frame_samples_supplied'),
      maxMs: unknown('ms', src, 'no_cpu_frame_samples_supplied'),
      meanMs: unknown('ms', src, 'no_cpu_frame_samples_supplied'),
      longFramesOver50Ms: unknown('frames', src, 'no_cpu_frame_samples_supplied'),
      reason: 'no_cpu_frame_samples_supplied',
    },
  };
}

function unknownGpuTiming(available, disjoint, ext, reason, source = 'EXT_disjoint_timer_query_webgl2') {
  return {
    available,
    status: 'unknown',
    disjoint,
    timerQueryExtension: ext,
    hardwareVerified: false,
    count: 0,
    minMs: unknown('ms', source, reason),
    p50Ms: unknown('ms', source, reason),
    p95Ms: unknown('ms', source, reason),
    p99Ms: unknown('ms', source, reason),
    maxMs: unknown('ms', source, reason),
    meanMs: unknown('ms', source, reason),
    lastMs: unknown('ms', source, reason),
    reason,
  };
}

function normalizeGpuTiming(sample, runtime, side) {
  if (isPlainObject(sample.plantBatch) && sample.plantBatch.gpuTimeMs !== undefined && sample.plantBatch.gpuTimeMs !== 'unknown') {
    return fail('invalid_plant_batch_gpu_time', { side });
  }
  const raw = sample.gpuTiming;
  const probeGpu = isPlainObject(sample.frameProbe) ? sample.frameProbe.gpuTimeMs : undefined;
  if (probeGpu !== undefined && probeGpu !== null) {
    if (!isNonNegFinite(probeGpu)) return fail('invalid_gpu_timing', { side, field: 'frameProbe.gpuTimeMs' });
    if (!runtime.hardwareEligible) {
      return fail('fabricated_gpu_timing_on_non_hardware_runtime', { side });
    }
  }

  if (raw !== undefined) {
    if (!isPlainObject(raw)) return fail('invalid_gpu_timing', { side });
    const k = checkAllowedKeys(raw, GPU_TIMING_ALLOWED_KEYS, 'invalid_gpu_timing', { side });
    if (!k.ok) return k;
    if (typeof raw.available !== 'boolean') return fail('invalid_gpu_timing', { side, field: 'available' });
    if (raw.disjoint !== undefined && typeof raw.disjoint !== 'boolean') {
      return fail('invalid_gpu_timing', { side, field: 'disjoint' });
    }
    const ext = readOptionalTrimmedString(raw, 'timerQueryExtension', 'invalid_gpu_timing', { side });
    const reason = readOptionalTrimmedString(raw, 'reason', 'invalid_gpu_timing', { side });
    const srcTag = readOptionalTrimmedString(raw, 'source', 'invalid_gpu_timing', { side });
    if (!ext.ok || !reason.ok || !srcTag.ok) return fail('invalid_gpu_timing', { side });

    if (
      (srcTag.value && FORBIDDEN_GPU_TIMING_SOURCES.has(srcTag.value.toLowerCase())) ||
      (ext.value && FORBIDDEN_GPU_TIMING_SOURCES.has(ext.value.toLowerCase()))
    ) {
      return fail('fabricated_gpu_timing', { side });
    }

    const numericFields = ['p50Ms', 'p95Ms', 'p99Ms', 'maxMs', 'meanMs', 'lastMs'];
    const parsedNums = {};
    let hasNumeric = false;
    for (let i = 0; i < numericFields.length; i += 1) {
      const nf = numericFields[i];
      const r = readOptionalNonNegFinite(raw, nf, 'invalid_gpu_timing', { side });
      if (!r.ok) return r;
      parsedNums[nf] = r.value;
      if (r.value !== null) hasNumeric = true;
    }
    let hasSamples = false;
    if (raw.samplesMs !== undefined && raw.samplesMs !== null) {
      if (!Array.isArray(raw.samplesMs) || raw.samplesMs.length > MAX_FRAME_SAMPLES) {
        return fail('invalid_gpu_timing', { side, field: 'samplesMs' });
      }
      for (let i = 0; i < raw.samplesMs.length; i += 1) {
        if (!isNonNegFinite(raw.samplesMs[i])) {
          return fail('invalid_gpu_timing', { side, field: 'samplesMs' });
        }
      }
      hasSamples = raw.samplesMs.length > 0;
    }
    const countRes = readOptionalNonNegInt(raw, 'count', 'invalid_gpu_timing', { side });
    if (!countRes.ok) return countRes;

    const src = srcTag.value || ext.value || 'EXT_disjoint_timer_query_webgl2';
    if (!raw.available) {
      if (hasNumeric || hasSamples || (probeGpu !== undefined && probeGpu !== null)) {
        return fail('inconsistent_gpu_timing', { side });
      }
      return { ok: true, value: unknownGpuTiming(false, Boolean(raw.disjoint), ext.value, reason.value || 'gpu_timer_unavailable', src) };
    }
    if (!runtime.hardwareEligible) {
      return fail('fabricated_gpu_timing_on_non_hardware_runtime', { side });
    }
    if (raw.disjoint === true) {
      return { ok: true, value: unknownGpuTiming(true, true, ext.value, reason.value || 'gpu_timer_query_disjoint', src) };
    }
    if (hasSamples) {
      const stats = summarizeDurationArray(raw.samplesMs, src, DEFAULT_LONG_FRAME_THRESHOLD_MS);
      return {
        ok: true,
        value: {
          available: true,
          status: 'observed',
          disjoint: false,
          timerQueryExtension: ext.value,
          hardwareVerified: true,
          count: stats.count,
          minMs: stats.minMs,
          p50Ms: stats.p50Ms,
          p95Ms: stats.p95Ms,
          p99Ms: stats.p99Ms,
          maxMs: stats.maxMs,
          meanMs: stats.meanMs,
          lastMs: observed(round3(raw.samplesMs[raw.samplesMs.length - 1]), 'ms', src),
          reason: null,
        },
      };
    }
    if (!hasNumeric) {
      return { ok: true, value: unknownGpuTiming(true, false, ext.value, reason.value || 'gpu_timer_no_completed_samples', src) };
    }
    if (parsedNums.p50Ms !== null && parsedNums.p95Ms !== null && parsedNums.p50Ms > parsedNums.p95Ms) {
      return fail('invalid_gpu_timing', { side });
    }
    if (parsedNums.p95Ms !== null && parsedNums.p99Ms !== null && parsedNums.p95Ms > parsedNums.p99Ms) {
      return fail('invalid_gpu_timing', { side });
    }
    return {
      ok: true,
      value: {
        available: true,
        status: 'observed',
        disjoint: false,
        timerQueryExtension: ext.value,
        hardwareVerified: true,
        count: countRes.value ?? (parsedNums.lastMs !== null ? 1 : 0),
        minMs: unknown('ms', src, 'metric_not_supplied'),
        p50Ms: parsedNums.p50Ms !== null ? observed(round3(parsedNums.p50Ms), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        p95Ms: parsedNums.p95Ms !== null ? observed(round3(parsedNums.p95Ms), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        p99Ms: parsedNums.p99Ms !== null ? observed(round3(parsedNums.p99Ms), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        maxMs: parsedNums.maxMs !== null ? observed(round3(parsedNums.maxMs), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        meanMs: parsedNums.meanMs !== null ? observed(round3(parsedNums.meanMs), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        lastMs: parsedNums.lastMs !== null ? observed(round3(parsedNums.lastMs), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
        reason: null,
      },
    };
  }

  if (probeGpu !== undefined && probeGpu !== null) {
    if (!isNonNegFinite(probeGpu)) return fail('invalid_gpu_timing', { side, field: 'frameProbe.gpuTimeMs' });
    if (!runtime.hardwareEligible) {
      return fail('fabricated_gpu_timing_on_non_hardware_runtime', { side });
    }
    const src = 'sample.frameProbe.gpuTimeMs';
    return {
      ok: true,
      value: {
        available: true,
        status: 'observed',
        disjoint: false,
        timerQueryExtension: 'EXT_disjoint_timer_query_webgl2',
        hardwareVerified: true,
        count: 1,
        minMs: unknown('ms', src, 'single_sample_only'),
        p50Ms: unknown('ms', src, 'single_sample_only'),
        p95Ms: unknown('ms', src, 'single_sample_only'),
        p99Ms: unknown('ms', src, 'single_sample_only'),
        maxMs: unknown('ms', src, 'single_sample_only'),
        meanMs: unknown('ms', src, 'single_sample_only'),
        lastMs: observed(round3(probeGpu), 'ms', src),
        reason: null,
      },
    };
  }

  return {
    ok: true,
    value: unknownGpuTiming(false, false, null, 'gpu_timer_unavailable_or_not_supplied'),
  };
}

function normalizePlantBank(raw, side, name) {
  if (raw === undefined || raw === null) {
    return {
      ok: true,
      value: { instances: 0, capacity: 0, triangles: 0, vertices: 0, drawCalls: 0, shadowDrawCalls: 0, bytes: 0 },
    };
  }
  if (!isPlainObject(raw)) return fail('invalid_plant_batch', { side, field: `banks.${name}` });
  const keys = ['instances', 'capacity', 'triangles', 'vertices', 'drawCalls', 'shadowDrawCalls', 'bytes'];
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const r = readOptionalNonNegInt(raw, keys[i], 'invalid_plant_batch', { side });
    if (!r.ok) return r;
    out[keys[i]] = r.value ?? 0;
  }
  return { ok: true, value: out };
}

function normalizePlantBatch(raw, expectedShaderTier, side, fieldLabel) {
  if (raw === undefined || raw === null) return { ok: true, value: null };
  if (!isPlainObject(raw)) return fail('invalid_plant_batch', { side, field: fieldLabel });
  const mode = raw.mode === undefined ? null : raw.mode;
  if (mode !== null && mode !== 'legacy' && mode !== 'hybrid') {
    return fail('invalid_plant_batch', { side, field: `${fieldLabel}.mode` });
  }
  if (raw.disposed !== undefined && typeof raw.disposed !== 'boolean') {
    return fail('invalid_plant_batch', { side, field: `${fieldLabel}.disposed` });
  }
  let tier = null;
  if (raw.tier !== undefined && raw.tier !== null) {
    const t = readTierPair(raw.tier, 'invalid_plant_batch', { side, field: `${fieldLabel}.tier` });
    if (!t.ok) return t;
    tier = t.value.shaderTier;
    if (expectedShaderTier && tier !== expectedShaderTier) {
      return fail('sample_internal_tier_mismatch', {
        side,
        field: fieldLabel,
        metaShaderTier: expectedShaderTier,
        actualShaderTier: tier,
      });
    }
  }
  const intFields = [
    'instances', 'triangles', 'vertices', 'drawCalls', 'shadowDrawCalls',
    'syncs', 'syncsSkipped', 'repackedRows', 'cachedRows', 'updates', 'updatesSkipped',
    'uploads', 'uniformUploads', 'uploadedBytes', 'allocations', 'releases',
    'materialsCreated', 'materialsDisposed', 'liveGeometries', 'liveMaterials', 'liveBytes',
    'brushCapacity', 'activeBrushes', 'brushesFilteredDomain', 'brushesTruncated',
  ];
  const nums = {};
  for (let i = 0; i < intFields.length; i += 1) {
    const r = readOptionalNonNegInt(raw, intFields[i], 'invalid_plant_batch', { side });
    if (!r.ok) return r;
    nums[intFields[i]] = r.value;
  }
  if (
    nums.allocations !== null && nums.releases !== null && nums.liveGeometries !== null &&
    nums.allocations - nums.releases !== nums.liveGeometries
  ) {
    return fail('inconsistent_plant_batch_counters', { side, field: fieldLabel });
  }
  if (
    nums.materialsCreated !== null && nums.materialsDisposed !== null && nums.liveMaterials !== null &&
    nums.materialsCreated - nums.materialsDisposed !== nums.liveMaterials
  ) {
    return fail('inconsistent_plant_batch_counters', { side, field: fieldLabel });
  }
  const alphaTest = readOptionalNonNegFinite(raw, 'alphaTest', 'invalid_plant_batch', { side });
  if (!alphaTest.ok || (alphaTest.value !== null && alphaTest.value > 1)) {
    return fail('invalid_plant_batch', { side, field: `${fieldLabel}.alphaTest` });
  }
  if (raw.overdrawRequiresHardwareCheck !== undefined && typeof raw.overdrawRequiresHardwareCheck !== 'boolean') {
    return fail('invalid_plant_batch', { side, field: `${fieldLabel}.overdrawRequiresHardwareCheck` });
  }

  let banks = null;
  if (raw.banks !== undefined && raw.banks !== null) {
    if (!isPlainObject(raw.banks)) return fail('invalid_plant_batch', { side, field: `${fieldLabel}.banks` });
    const solid = normalizePlantBank(raw.banks.solid, side, 'solid');
    const foliage = normalizePlantBank(raw.banks.foliage, side, 'foliage');
    const blade = normalizePlantBank(raw.banks.blade, side, 'blade');
    if (!solid.ok) return solid;
    if (!foliage.ok) return foliage;
    if (!blade.ok) return blade;
    banks = { solid: solid.value, foliage: foliage.value, blade: blade.value };
  }

  return {
    ok: true,
    value: {
      mode,
      disposed: raw.disposed === undefined ? null : raw.disposed,
      tier,
      instances: nums.instances,
      triangles: nums.triangles,
      vertices: nums.vertices,
      drawCalls: nums.drawCalls,
      shadowDrawCalls: nums.shadowDrawCalls,
      banks,
      syncs: nums.syncs,
      syncsSkipped: nums.syncsSkipped,
      repackedRows: nums.repackedRows,
      cachedRows: nums.cachedRows,
      updates: nums.updates,
      updatesSkipped: nums.updatesSkipped,
      uploads: nums.uploads,
      uniformUploads: nums.uniformUploads,
      uploadedBytes: nums.uploadedBytes,
      allocations: nums.allocations,
      releases: nums.releases,
      materialsCreated: nums.materialsCreated,
      materialsDisposed: nums.materialsDisposed,
      liveGeometries: nums.liveGeometries,
      liveMaterials: nums.liveMaterials,
      liveBytes: nums.liveBytes,
      brushCapacity: nums.brushCapacity,
      activeBrushes: nums.activeBrushes,
      brushesFilteredDomain: nums.brushesFilteredDomain,
      brushesTruncated: nums.brushesTruncated,
      alphaTest: alphaTest.value,
      overdraw: raw.overdraw === undefined ? 'unknown' : String(raw.overdraw),
      gpuTimeMs: 'unknown',
      overdrawRequiresHardwareCheck: Boolean(
        raw.overdrawRequiresHardwareCheck === true ||
        (mode === 'hybrid' && banks && (banks.foliage.instances > 0 || banks.blade.instances > 0))
      ),
    },
  };
}

function normalizeUploads(sample, plantBatch, side) {
  const rawQueue = sample.upload !== undefined
    ? sample.upload
    : (isPlainObject(sample.streaming) && isPlainObject(sample.streaming.uploadQueue) ? sample.streaming.uploadQueue : null);
  let queue;
  const qSrc = 'FrameUploadQueue.getStats';
  if (rawQueue !== null) {
    if (!isPlainObject(rawQueue)) return fail('invalid_upload_sample', { side });
    const fields = [
      'uploadedBytesTotal', 'uploadedChunks', 'lastFlushBytes', 'maxFlushBytes',
      'pendingCount', 'leasedGpuBytes', 'peakLeasedGpuBytes', 'activeLeases',
      'releasedLeases', 'rejectedQueueFull', 'memoryBudgetRejections',
      'oversizedUploads', 'droppedStaleChunks', 'cancelledChunks',
      'budgetTruncations', 'byteBudgetTruncations',
    ];
    const q = {};
    for (let i = 0; i < fields.length; i += 1) {
      const r = readOptionalNonNegInt(rawQueue, fields[i], 'invalid_upload_sample', { side });
      if (!r.ok) return r;
      q[fields[i]] = r.value;
    }
    const metricOrUnk = (v, u) => (v !== null ? observed(v, u, qSrc) : unknown(u, qSrc, 'metric_not_supplied'));
    queue = {
      status: 'observed',
      uploadedBytesTotal: metricOrUnk(q.uploadedBytesTotal, 'bytes'),
      uploadedChunks: metricOrUnk(q.uploadedChunks, 'chunks'),
      lastFlushBytes: metricOrUnk(q.lastFlushBytes, 'bytes'),
      maxFlushBytes: metricOrUnk(q.maxFlushBytes, 'bytes'),
      pendingCount: metricOrUnk(q.pendingCount, 'chunks'),
      leasedGpuBytes: metricOrUnk(q.leasedGpuBytes, 'bytes'),
      peakLeasedGpuBytes: metricOrUnk(q.peakLeasedGpuBytes, 'bytes'),
      activeLeases: metricOrUnk(q.activeLeases, 'leases'),
      releasedLeases: metricOrUnk(q.releasedLeases, 'leases'),
      rejections: {
        queueFull: q.rejectedQueueFull ?? 0,
        memoryBudget: q.memoryBudgetRejections ?? 0,
        oversized: q.oversizedUploads ?? 0,
        staleDropped: q.droppedStaleChunks ?? 0,
        cancelled: q.cancelledChunks ?? 0,
        budgetTruncations: q.budgetTruncations ?? 0,
        byteBudgetTruncations: q.byteBudgetTruncations ?? 0,
      },
    };
  } else {
    queue = {
      status: 'unknown',
      uploadedBytesTotal: unknown('bytes', qSrc, 'no_upload_queue_sample_supplied'),
      uploadedChunks: unknown('chunks', qSrc, 'no_upload_queue_sample_supplied'),
      lastFlushBytes: unknown('bytes', qSrc, 'no_upload_queue_sample_supplied'),
      maxFlushBytes: unknown('bytes', qSrc, 'no_upload_queue_sample_supplied'),
      pendingCount: unknown('chunks', qSrc, 'no_upload_queue_sample_supplied'),
      leasedGpuBytes: unknown('bytes', qSrc, 'no_upload_queue_sample_supplied'),
      peakLeasedGpuBytes: unknown('bytes', qSrc, 'no_upload_queue_sample_supplied'),
      activeLeases: unknown('leases', qSrc, 'no_upload_queue_sample_supplied'),
      releasedLeases: unknown('leases', qSrc, 'no_upload_queue_sample_supplied'),
      rejections: null,
    };
  }

  const pSrc = 'PlantBatch.stats';
  const plantUpload = plantBatch && (plantBatch.uploadedBytes !== null || plantBatch.uploads !== null)
    ? {
        status: 'observed',
        uploads: plantBatch.uploads !== null ? observed(plantBatch.uploads, 'uploads', pSrc) : unknown('uploads', pSrc, 'metric_not_supplied'),
        uniformUploads: plantBatch.uniformUploads !== null ? observed(plantBatch.uniformUploads, 'uploads', pSrc) : unknown('uploads', pSrc, 'metric_not_supplied'),
        uploadedBytes: plantBatch.uploadedBytes !== null ? observed(plantBatch.uploadedBytes, 'bytes', pSrc) : unknown('bytes', pSrc, 'metric_not_supplied'),
        liveBytes: plantBatch.liveBytes !== null ? observed(plantBatch.liveBytes, 'bytes', pSrc) : unknown('bytes', pSrc, 'metric_not_supplied'),
      }
    : {
        status: 'unknown',
        uploads: unknown('uploads', pSrc, 'no_plant_batch_sample_supplied'),
        uniformUploads: unknown('uploads', pSrc, 'no_plant_batch_sample_supplied'),
        uploadedBytes: unknown('bytes', pSrc, 'no_plant_batch_sample_supplied'),
        liveBytes: unknown('bytes', pSrc, 'no_plant_batch_sample_supplied'),
      };

  const sources = [];
  let sumBytes = 0;
  if (queue.uploadedBytesTotal.status === 'observed') {
    sumBytes += queue.uploadedBytesTotal.value;
    sources.push('queue');
  }
  if (plantUpload.uploadedBytes.status === 'observed') {
    sumBytes += plantUpload.uploadedBytes.value;
    sources.push('plantBatch');
  }
  const totalUploadedBytes = sources.length > 0
    ? observed(sumBytes, 'bytes', sources.join('+'), sources.length === 1 ? 'partial_single_source_sum' : undefined)
    : unknown('bytes', 'sample.upload', 'no_upload_sample_supplied');

  return {
    ok: true,
    value: {
      status: sources.length > 0 || queue.status === 'observed' || plantUpload.status === 'observed' ? 'observed' : 'unknown',
      sources,
      complete: sources.includes('queue') && sources.includes('plantBatch'),
      totalUploadedBytes,
      queue,
      plantBatch: plantUpload,
    },
  };
}

function normalizeBatches(sample, plantBatch, gpuTiming, qualityTier, side) {
  const raw = sample.batches;
  if (raw !== undefined && raw !== null && !isPlainObject(raw)) {
    return fail('invalid_batches_sample', { side });
  }
  const probe = isPlainObject(sample.frameProbe) ? sample.frameProbe : null;
  const rp = isPlainObject(sample.renderPass) ? sample.renderPass : null;
  if (sample.renderPass !== undefined && sample.renderPass !== null && !rp) {
    return fail('invalid_render_pass_sample', { side });
  }

  function pickInt(candidates, unit) {
    for (let i = 0; i < candidates.length; i += 1) {
      const [obj, key, src] = candidates[i];
      if (!obj || obj[key] === undefined || obj[key] === null) continue;
      if (!isNonNegSafeInt(obj[key])) {
        return fail('invalid_batches_sample', { side, field: `${src}.${key}` });
      }
      return { ok: true, value: observed(cleanZero(obj[key]), unit, src) };
    }
    return { ok: true, value: unknown(unit, 'sample.batches', 'metric_not_supplied') };
  }

  const drawCalls = pickInt([
    [raw, 'drawCalls', 'sample.batches'],
    [probe, 'calls', 'sample.frameProbe'],
    [plantBatch, 'drawCalls', 'plantBatch_only'],
  ], 'calls');
  const shadowCalls = pickInt([
    [raw, 'shadowCalls', 'sample.batches'],
    [probe, 'shadowCalls', 'sample.frameProbe'],
    [plantBatch, 'shadowDrawCalls', 'plantBatch_only'],
  ], 'calls');
  const triangles = pickInt([
    [raw, 'triangles', 'sample.batches'],
    [probe, 'triangles', 'sample.frameProbe'],
    [plantBatch, 'triangles', 'plantBatch_only'],
  ], 'triangles');
  const vertices = pickInt([
    [raw, 'vertices', 'sample.batches'],
    [plantBatch, 'vertices', 'plantBatch_only'],
  ], 'vertices');
  const instances = pickInt([
    [raw, 'instances', 'sample.batches'],
    [plantBatch, 'instances', 'plantBatch_only'],
  ], 'instances');
  const geometries = pickInt([
    [raw, 'geometries', 'sample.batches'],
    [probe, 'geometries', 'sample.frameProbe'],
    [plantBatch, 'liveGeometries', 'plantBatch_only'],
  ], 'count');
  const textures = pickInt([
    [raw, 'textures', 'sample.batches'],
    [probe, 'textures', 'sample.frameProbe'],
  ], 'count');
  const programs = pickInt([
    [raw, 'programs', 'sample.batches'],
    [probe, 'programs', 'sample.frameProbe'],
  ], 'count');
  const transparentPassesUsed = pickInt([
    [raw, 'transparentPassesUsed', 'sample.batches'],
    [rp, 'transparentPassesUsed', 'sample.renderPass'],
  ], 'passes');
  const transparentPassesSkipped = pickInt([
    [raw, 'transparentPassesSkipped', 'sample.batches'],
    [rp, 'transparentPassesSkipped', 'sample.renderPass'],
  ], 'passes');

  const all = [
    drawCalls, shadowCalls, triangles, vertices, instances,
    geometries, textures, programs, transparentPassesUsed, transparentPassesSkipped,
  ];
  for (let i = 0; i < all.length; i += 1) {
    if (!all[i].ok) return all[i];
  }

  const preset = getRenderQualityPreset(qualityTier.tier);
  const hasScene = Boolean(raw || probe);
  const scope = hasScene ? 'scene' : (plantBatch ? 'plant_batch_only' : 'unknown');

  const exceeded = [];
  if (drawCalls.value.status === 'observed' && drawCalls.value.value > preset.maxDrawCalls) {
    exceeded.push({ metric: 'drawCalls', value: drawCalls.value.value, ceiling: preset.maxDrawCalls });
  }
  if (shadowCalls.value.status === 'observed' && shadowCalls.value.value > preset.maxShadowCalls) {
    exceeded.push({ metric: 'shadowCalls', value: shadowCalls.value.value, ceiling: preset.maxShadowCalls });
  }
  if (triangles.value.status === 'observed' && triangles.value.value > preset.maxVisibleTriangles) {
    exceeded.push({ metric: 'triangles', value: triangles.value.value, ceiling: preset.maxVisibleTriangles });
  }
  if (transparentPassesUsed.value.status === 'observed' && transparentPassesUsed.value.value > preset.maxTransparentPasses) {
    exceeded.push({ metric: 'transparentPassesUsed', value: transparentPassesUsed.value.value, ceiling: preset.maxTransparentPasses });
  }
  const anyChecked =
    drawCalls.value.status === 'observed' ||
    shadowCalls.value.status === 'observed' ||
    triangles.value.status === 'observed' ||
    transparentPassesUsed.value.status === 'observed';

  return {
    ok: true,
    value: {
      scope,
      drawCalls: drawCalls.value,
      shadowCalls: shadowCalls.value,
      triangles: triangles.value,
      vertices: vertices.value,
      instances: instances.value,
      geometries: geometries.value,
      textures: textures.value,
      programs: programs.value,
      transparentPassesUsed: transparentPassesUsed.value,
      transparentPassesSkipped: transparentPassesSkipped.value,
      plantBatch,
      ceilings: {
        tier: qualityTier.tier,
        maxDrawCalls: preset.maxDrawCalls,
        maxShadowCalls: preset.maxShadowCalls,
        maxVisibleTriangles: preset.maxVisibleTriangles,
        maxTransparentPasses: preset.maxTransparentPasses,
      },
      withinBudget: anyChecked ? exceeded.length === 0 : null,
      exceeded,
      note: gpuTiming.status === 'unknown'
        ? 'geometry_and_draw_call_counts_do_not_substitute_for_gpu_time'
        : null,
    },
  };
}

function normalizeOverdraw(sample, plantBatch, batches, runtime, side) {
  const raw = sample.transparentOverdraw;
  if (raw !== undefined && raw !== null && !isPlainObject(raw)) {
    return fail('invalid_overdraw_evidence', { side });
  }
  if (raw) {
    const k = checkAllowedKeys(raw, OVERDRAW_ALLOWED_KEYS, 'invalid_overdraw_evidence', { side });
    if (!k.ok) return k;
    if (raw.measured !== undefined && typeof raw.measured !== 'boolean') {
      return fail('invalid_overdraw_evidence', { side, field: 'measured' });
    }
    if (
      raw.status !== undefined &&
      raw.status !== 'observed' &&
      raw.status !== 'unknown' &&
      raw.status !== 'not_applicable'
    ) {
      return fail('invalid_overdraw_evidence', { side, field: 'status' });
    }
  }
  const avg = readOptionalNonNegFinite(raw, 'avgOverdrawRatio', 'invalid_overdraw_evidence', { side });
  const maxL = readOptionalNonNegFinite(raw, 'maxOverdrawLayers', 'invalid_overdraw_evidence', { side });
  const pct = readOptionalNonNegFinite(raw, 'overdrawPixelPct', 'invalid_overdraw_evidence', { side });
  const tpUsed = readOptionalNonNegInt(raw, 'transparentPassesUsed', 'invalid_overdraw_evidence', { side });
  const tpSkip = readOptionalNonNegInt(raw, 'transparentPassesSkipped', 'invalid_overdraw_evidence', { side });
  const atCalls = readOptionalNonNegInt(raw, 'alphaTestedDrawCalls', 'invalid_overdraw_evidence', { side });
  const atInst = readOptionalNonNegInt(raw, 'alphaTestedInstances', 'invalid_overdraw_evidence', { side });
  const atCut = readOptionalNonNegFinite(raw, 'alphaTestCutoff', 'invalid_overdraw_evidence', { side });
  const dsCalls = readOptionalNonNegInt(raw, 'doubleSidedDrawCalls', 'invalid_overdraw_evidence', { side });
  const tool = readOptionalTrimmedString(raw, 'captureTool', 'invalid_overdraw_evidence', { side });
  const note = readOptionalTrimmedString(raw, 'note', 'invalid_overdraw_evidence', { side });
  const reason = readOptionalTrimmedString(raw, 'reason', 'invalid_overdraw_evidence', { side });
  const files = normalizeRelativeFileList(raw?.evidenceFiles, 'transparentOverdraw.evidenceFiles', side);
  if (
    !avg.ok || !maxL.ok || !pct.ok || !tpUsed.ok || !tpSkip.ok ||
    !atCalls.ok || !atInst.ok || !atCut.ok || !dsCalls.ok ||
    !tool.ok || !note.ok || !reason.ok
  ) {
    return fail('invalid_overdraw_evidence', { side });
  }
  if (!files.ok) return files;
  if (pct.value !== null && pct.value > 100) {
    return fail('invalid_overdraw_evidence', { side, field: 'overdrawPixelPct' });
  }
  if (atCut.value !== null && atCut.value > 1) {
    return fail('invalid_overdraw_evidence', { side, field: 'alphaTestCutoff' });
  }

  const hasRatioOrLayers = avg.value !== null || maxL.value !== null || pct.value !== null;
  const claimedMeasured = raw?.measured === true || raw?.status === 'observed';
  if ((claimedMeasured || hasRatioOrLayers) && !runtime.hardwareEligible) {
    return fail('invalid_overdraw_evidence_for_runtime', { side });
  }
  const measurementStatus = claimedMeasured && hasRatioOrLayers ? 'observed' : 'unknown';

  const derivedAtInst = atInst.value !== null
    ? atInst.value
    : (plantBatch?.banks ? plantBatch.banks.foliage.instances + plantBatch.banks.blade.instances : null);
  const derivedAtCalls = atCalls.value !== null
    ? atCalls.value
    : (plantBatch?.banks ? plantBatch.banks.foliage.drawCalls + plantBatch.banks.blade.drawCalls : null);
  const derivedAtCut = atCut.value !== null ? atCut.value : (plantBatch ? plantBatch.alphaTest : null);
  const derivedTpUsed = tpUsed.value !== null
    ? observed(tpUsed.value, 'passes', 'sample.transparentOverdraw')
    : batches.transparentPassesUsed;
  const derivedTpSkip = tpSkip.value !== null
    ? observed(tpSkip.value, 'passes', 'sample.transparentOverdraw')
    : batches.transparentPassesSkipped;

  const requiresHardwareCheck = Boolean(
    measurementStatus !== 'observed' && (
      plantBatch?.overdrawRequiresHardwareCheck === true ||
      (derivedAtInst !== null && derivedAtInst > 0) ||
      (derivedTpUsed.status === 'observed' && derivedTpUsed.value > 0)
    )
  );
  const src = tool.value || 'sample.transparentOverdraw';
  const unmeasuredReason = reason.value || (
    claimedMeasured && !hasRatioOrLayers
      ? 'overdraw_measured_without_numeric_metrics'
      : (requiresHardwareCheck ? 'requires_hardware_overdraw_capture' : 'no_overdraw_measurement_supplied')
  );

  return {
    ok: true,
    value: {
      measurementStatus,
      requiresHardwareCheck,
      captureTool: tool.value,
      avgOverdrawRatio: measurementStatus === 'observed' && avg.value !== null
        ? observed(round3(avg.value), 'ratio', src)
        : unknown('ratio', src, unmeasuredReason),
      maxOverdrawLayers: measurementStatus === 'observed' && maxL.value !== null
        ? observed(round3(maxL.value), 'layers', src)
        : unknown('layers', src, unmeasuredReason),
      overdrawPixelPct: measurementStatus === 'observed' && pct.value !== null
        ? observed(round3(pct.value), 'pct', src)
        : unknown('pct', src, unmeasuredReason),
      transparentPassesUsed: derivedTpUsed,
      transparentPassesSkipped: derivedTpSkip,
      alphaTestedDrawCalls: derivedAtCalls !== null
        ? observed(derivedAtCalls, 'calls', atCalls.value !== null ? src : 'PlantBatch.stats')
        : unknown('calls', src, 'metric_not_supplied'),
      alphaTestedInstances: derivedAtInst !== null
        ? observed(derivedAtInst, 'instances', atInst.value !== null ? src : 'PlantBatch.stats')
        : unknown('instances', src, 'metric_not_supplied'),
      alphaTestCutoff: derivedAtCut,
      doubleSidedDrawCalls: dsCalls.value !== null
        ? observed(dsCalls.value, 'calls', src)
        : unknown('calls', src, 'metric_not_supplied'),
      evidenceFiles: files.value,
      evidenceProvenance: files.value.length > 0 ? 'caller_referenced_path' : 'none',
      note: note.value,
      reason: measurementStatus === 'observed' ? null : unmeasuredReason,
    },
  };
}

function readCountMap(raw, reason, side, field) {
  if (raw === undefined || raw === null) return { ok: true, value: null, sum: 0 };
  if (!isPlainObject(raw)) return fail(reason, { side, field });
  const keys = Object.keys(raw).sort(compareStrings);
  if (keys.length > MAX_FALLBACK_KEYS) return fail(reason, { side, field });
  const map = Object.create(null);
  let sum = 0;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (!isTrimmedNonEmpty(k)) return fail(reason, { side, field });
    const v = raw[k];
    if (!isNonNegSafeInt(v)) return fail(reason, { side, field: `${field}.${k}` });
    map[k] = cleanZero(v);
    sum += map[k];
  }
  return { ok: true, value: map, sum };
}

function normalizeFallbacks(sample, side) {
  const streaming = sample.streaming;
  const fallbacks = sample.fallbacks;
  const rawGaps = sample.capabilityGaps;
  if (streaming !== undefined && streaming !== null && !isPlainObject(streaming)) {
    return fail('invalid_streaming_sample', { side });
  }
  if (fallbacks !== undefined && fallbacks !== null && !isPlainObject(fallbacks)) {
    return fail('invalid_fallbacks_sample', { side });
  }

  const sFb = readCountMap(streaming?.fallbackCounts, 'invalid_streaming_sample', side, 'streaming.fallbackCounts');
  const sRej = readCountMap(streaming?.rejectedUploadCounts, 'invalid_streaming_sample', side, 'streaming.rejectedUploadCounts');
  const fFb = readCountMap(fallbacks?.counts, 'invalid_fallbacks_sample', side, 'fallbacks.counts');
  const fRej = readCountMap(fallbacks?.rejectedUploadCounts, 'invalid_fallbacks_sample', side, 'fallbacks.rejectedUploadCounts');
  if (!sFb.ok) return sFb;
  if (!sRej.ok) return sRej;
  if (!fFb.ok) return fFb;
  if (!fRej.ok) return fRej;

  const sFbTotal = readOptionalNonNegInt(streaming, 'fallbackTotal', 'invalid_streaming_sample', { side });
  const sRejTotal = readOptionalNonNegInt(streaming, 'rejectedUploadTotal', 'invalid_streaming_sample', { side });
  const backpressure = readOptionalNonNegInt(streaming, 'backpressureCount', 'invalid_streaming_sample', { side });
  const asyncDisp = readOptionalNonNegInt(streaming, 'asyncDispatched', 'invalid_streaming_sample', { side });
  const disabledReason = readOptionalTrimmedString(streaming, 'disabledReason', 'invalid_streaming_sample', { side });
  if (!sFbTotal.ok || !sRejTotal.ok || !backpressure.ok || !asyncDisp.ok || !disabledReason.ok) {
    return fail('invalid_streaming_sample', { side });
  }
  if (streaming && streaming.enabled !== undefined && typeof streaming.enabled !== 'boolean') {
    return fail('invalid_streaming_sample', { side, field: 'enabled' });
  }
  if (sFb.value !== null && sFbTotal.value !== null && sFbTotal.value !== sFb.sum) {
    return fail('inconsistent_fallback_total', { side, expected: sFb.sum, actual: sFbTotal.value });
  }
  if (sRej.value !== null && sRejTotal.value !== null && sRejTotal.value !== sRej.sum) {
    return fail('inconsistent_rejected_upload_total', { side, expected: sRej.sum, actual: sRejTotal.value });
  }

  const mergedFb = Object.create(null);
  if (sFb.value) {
    for (const k of Object.keys(sFb.value)) mergedFb[k] = sFb.value[k];
  }
  if (fFb.value) {
    for (const k of Object.keys(fFb.value)) {
      if (hasOwn(mergedFb, k)) return fail('duplicate_fallback_reason', { side, reasonKey: k });
      mergedFb[k] = fFb.value[k];
    }
  }
  const mergedRej = Object.create(null);
  if (sRej.value) {
    for (const k of Object.keys(sRej.value)) mergedRej[k] = sRej.value[k];
  }
  if (fRej.value) {
    for (const k of Object.keys(fRej.value)) {
      if (hasOwn(mergedRej, k)) return fail('duplicate_rejected_upload_reason', { side, reasonKey: k });
      mergedRej[k] = fRej.value[k];
    }
  }

  const gapSet = new Set();
  const gapSources = [rawGaps, fallbacks?.capabilityGaps];
  for (let g = 0; g < gapSources.length; g += 1) {
    const list = gapSources[g];
    if (list === undefined || list === null) continue;
    if (!Array.isArray(list) || list.length > MAX_CAPABILITY_GAPS) {
      return fail('invalid_capability_gaps', { side });
    }
    for (let i = 0; i < list.length; i += 1) {
      const item = list[i];
      if (isTrimmedNonEmpty(item)) {
        gapSet.add(item);
      } else if (isPlainObject(item) && isTrimmedNonEmpty(item.id)) {
        gapSet.add(item.id);
      } else {
        return fail('invalid_capability_gaps', { side });
      }
    }
  }
  if (gapSet.size > MAX_CAPABILITY_GAPS) return fail('invalid_capability_gaps', { side });

  const hasFallbackData = Boolean(
    streaming || fallbacks || (rawGaps !== undefined && rawGaps !== null)
  );
  if (!hasFallbackData) {
    return {
      ok: true,
      value: {
        status: 'unknown',
        streamingEnabled: null,
        disabledReason: null,
        fallbackTotal: unknown('count', 'sample.fallbacks', 'no_fallback_sample_supplied'),
        fallbackCounts: {},
        byReason: [],
        rejectedUploadTotal: unknown('count', 'sample.streaming', 'no_fallback_sample_supplied'),
        rejectedUploadCounts: {},
        rejectedByReason: [],
        backpressureCount: null,
        asyncDispatched: null,
        capabilityGaps: [],
        reason: 'no_fallback_sample_supplied',
      },
    };
  }

  const fbKeys = Object.keys(mergedFb).sort(compareStrings);
  const fbCountsObj = {};
  const byReason = [];
  let fbTotalVal = 0;
  for (let i = 0; i < fbKeys.length; i += 1) {
    const k = fbKeys[i];
    fbCountsObj[k] = mergedFb[k];
    fbTotalVal += mergedFb[k];
    byReason.push({
      reason: k,
      count: mergedFb[k],
      knownStreamingReason: KNOWN_STREAMING_FALLBACK_REASONS.has(k),
    });
  }
  if (sFb.value === null && fFb.value === null && sFbTotal.value !== null) {
    fbTotalVal = sFbTotal.value;
  }

  const rejKeys = Object.keys(mergedRej).sort(compareStrings);
  const rejCountsObj = {};
  const rejectedByReason = [];
  let rejTotalVal = 0;
  for (let i = 0; i < rejKeys.length; i += 1) {
    const k = rejKeys[i];
    rejCountsObj[k] = mergedRej[k];
    rejTotalVal += mergedRej[k];
    rejectedByReason.push({
      reason: k,
      count: mergedRej[k],
      knownStreamingReason: KNOWN_STREAMING_FALLBACK_REASONS.has(k),
    });
  }
  if (sRej.value === null && fRej.value === null && sRejTotal.value !== null) {
    rejTotalVal = sRejTotal.value;
  }

  return {
    ok: true,
    value: {
      status: 'observed',
      streamingEnabled: streaming?.enabled === undefined ? null : streaming.enabled,
      disabledReason: disabledReason.value,
      fallbackTotal: observed(fbTotalVal, 'count', streaming ? 'ChunkStreamer3D.getStreamingStats' : 'sample.fallbacks'),
      fallbackCounts: fbCountsObj,
      byReason,
      rejectedUploadTotal: (sRej.value !== null || fRej.value !== null || sRejTotal.value !== null || streaming)
        ? observed(rejTotalVal, 'count', 'ChunkStreamer3D.getStreamingStats', 'tracked_separately_from_fallbackCounts')
        : unknown('count', 'sample.streaming', 'metric_not_supplied'),
      rejectedUploadCounts: rejCountsObj,
      rejectedByReason,
      backpressureCount: backpressure.value,
      asyncDispatched: asyncDisp.value,
      capabilityGaps: Array.from(gapSet).sort(compareStrings),
      reason: null,
    },
  };
}

function normalizePostRelease(sample, plantAfter, side) {
  const raw = sample.postRelease;
  if (raw !== undefined && raw !== null) {
    if (!isPlainObject(raw)) return fail('invalid_post_release_sample', { side });
    const k = checkAllowedKeys(raw, POST_RELEASE_ALLOWED_KEYS, 'invalid_post_release_sample', { side });
    if (!k.ok) return k;
    if (raw.disposed !== undefined && typeof raw.disposed !== 'boolean') {
      return fail('invalid_post_release_sample', { side, field: 'disposed' });
    }
  }
  if (!raw && !plantAfter) {
    return {
      ok: true,
      value: {
        status: 'unknown',
        disposed: null,
        unloadCycles: unknown('cycles', 'sample.postRelease', 'no_post_release_sample_supplied'),
        hasResidual: null,
        residualFields: [],
        leakedKeys: [],
        counters: {},
        jsHeapDeltaBytes: unknown('bytes', 'sample.postRelease', 'no_post_release_sample_supplied'),
        note: null,
        reason: 'no_post_release_sample_supplied',
      },
    };
  }

  let disposed = null;
  if (raw && raw.disposed !== undefined) disposed = raw.disposed;
  if (plantAfter && plantAfter.disposed !== null) {
    if (disposed !== null && disposed !== plantAfter.disposed) {
      return fail('conflicting_post_release_field', { side, field: 'disposed' });
    }
    disposed = plantAfter.disposed;
  }

  const specs = [
    ['liveGeometries', 'count', plantAfter?.liveGeometries ?? null],
    ['liveMaterials', 'count', plantAfter?.liveMaterials ?? null],
    ['liveTextures', 'count', null],
    ['livePrograms', 'count', null],
    ['liveBuffers', 'count', null],
    ['liveBytes', 'bytes', plantAfter?.liveBytes ?? null],
    ['activeLeases', 'leases', null],
    ['leasedGpuBytes', 'bytes', null],
    ['pendingUploads', 'chunks', null],
    ['trackedHandles', 'handles', null],
    ['asyncDispatched', 'count', null],
    ['retainedListeners', 'count', null],
  ];
  const counters = {};
  const residualFields = [];
  let observedCount = 0;
  for (let i = 0; i < specs.length; i += 1) {
    const [field, unit, fromPlant] = specs[i];
    const fromRaw = readOptionalNonNegInt(raw, field, 'invalid_post_release_sample', { side });
    if (!fromRaw.ok) return fromRaw;
    if (fromRaw.value !== null && fromPlant !== null && fromRaw.value !== fromPlant) {
      return fail('conflicting_post_release_field', { side, field });
    }
    const val = fromRaw.value !== null ? fromRaw.value : fromPlant;
    const src = fromRaw.value !== null ? 'sample.postRelease' : 'sample.plantBatchAfterRelease';
    if (val !== null) {
      observedCount += 1;
      counters[field] = observed(val, unit, src);
      if (val > 0) residualFields.push({ field, value: val, unit });
    } else {
      counters[field] = unknown(unit, 'sample.postRelease', 'metric_not_supplied');
    }
  }
  residualFields.sort((a, b) => compareStrings(a.field, b.field));

  const unloadCyclesRes = readOptionalNonNegInt(raw, 'unloadCycles', 'invalid_post_release_sample', { side });
  if (!unloadCyclesRes.ok) return unloadCyclesRes;

  const leakedSet = new Set();
  if (raw && raw.leakedKeys !== undefined && raw.leakedKeys !== null) {
    if (!Array.isArray(raw.leakedKeys) || raw.leakedKeys.length > MAX_LEAKED_KEYS) {
      return fail('invalid_post_release_sample', { side, field: 'leakedKeys' });
    }
    for (let i = 0; i < raw.leakedKeys.length; i += 1) {
      if (!isTrimmedNonEmpty(raw.leakedKeys[i])) {
        return fail('invalid_post_release_sample', { side, field: 'leakedKeys' });
      }
      leakedSet.add(raw.leakedKeys[i]);
    }
  }
  const leakedKeys = Array.from(leakedSet).sort(compareStrings);

  const heapBefore = readOptionalNonNegFinite(raw, 'jsHeapBytesBefore', 'invalid_post_release_sample', { side });
  const heapAfter = readOptionalNonNegFinite(raw, 'jsHeapBytesAfter', 'invalid_post_release_sample', { side });
  if (!heapBefore.ok || !heapAfter.ok) return fail('invalid_post_release_sample', { side });
  let jsHeapDeltaBytes = unknown('bytes', 'sample.postRelease', 'metric_not_supplied');
  if (heapBefore.value !== null && heapAfter.value !== null) {
    jsHeapDeltaBytes = observed(
      round3(heapAfter.value - heapBefore.value),
      'bytes',
      'sample.postRelease',
      'js_heap_subject_to_gc_non_determinism'
    );
  } else if (raw && raw.jsHeapDeltaBytes !== undefined && raw.jsHeapDeltaBytes !== null) {
    if (typeof raw.jsHeapDeltaBytes !== 'number' || !Number.isFinite(raw.jsHeapDeltaBytes)) {
      return fail('invalid_post_release_sample', { side, field: 'jsHeapDeltaBytes' });
    }
    jsHeapDeltaBytes = observed(
      round3(raw.jsHeapDeltaBytes),
      'bytes',
      'sample.postRelease',
      'js_heap_subject_to_gc_non_determinism'
    );
  }

  const note = readOptionalTrimmedString(raw, 'note', 'invalid_post_release_sample', { side });
  if (!note.ok) return note;

  let hasResidual = null;
  if (residualFields.length > 0 || leakedKeys.length > 0 || disposed === false) {
    hasResidual = true;
  } else if (observedCount > 0 || disposed === true) {
    hasResidual = false;
  }

  return {
    ok: true,
    value: {
      status: observedCount > 0 || disposed !== null || leakedKeys.length > 0 ? 'observed' : 'unknown',
      disposed,
      unloadCycles: unloadCyclesRes.value !== null
        ? observed(unloadCyclesRes.value, 'cycles', 'sample.postRelease')
        : unknown('cycles', 'sample.postRelease', 'metric_not_supplied'),
      hasResidual,
      residualFields,
      leakedKeys,
      counters,
      jsHeapDeltaBytes,
      note: note.value,
      reason: observedCount > 0 || disposed !== null || leakedKeys.length > 0
        ? null
        : 'no_resource_residual_counters_supplied',
    },
  };
}

function normalizeOptionalStartup(raw, side) {
  const src = 'sample.startup';
  if (raw === undefined || raw === null) {
    return {
      ok: true,
      value: {
        status: 'unknown',
        firstInteractiveMs: unknown('ms', src, 'metric_not_supplied'),
        coldBootTitleMs: unknown('ms', src, 'metric_not_supplied'),
        worldReadyMs: unknown('ms', src, 'metric_not_supplied'),
      },
    };
  }
  if (!isPlainObject(raw)) return fail('invalid_startup_sample', { side });
  const k = checkAllowedKeys(raw, STARTUP_ALLOWED_KEYS, 'invalid_startup_sample', { side });
  if (!k.ok) return k;
  const fi = readOptionalNonNegFinite(raw, 'firstInteractiveMs', 'invalid_startup_sample', { side });
  const cb = readOptionalNonNegFinite(raw, 'coldBootTitleMs', 'invalid_startup_sample', { side });
  const wr = readOptionalNonNegFinite(raw, 'worldReadyMs', 'invalid_startup_sample', { side });
  if (!fi.ok || !cb.ok || !wr.ok) return fail('invalid_startup_sample', { side });
  const any = fi.value !== null || cb.value !== null || wr.value !== null;
  return {
    ok: true,
    value: {
      status: any ? 'observed' : 'unknown',
      firstInteractiveMs: fi.value !== null ? observed(round3(fi.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
      coldBootTitleMs: cb.value !== null ? observed(round3(cb.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
      worldReadyMs: wr.value !== null ? observed(round3(wr.value), 'ms', src) : unknown('ms', src, 'metric_not_supplied'),
    },
  };
}

function normalizeOptionalShaderCompile(raw, side) {
  const src = 'sample.shaderCompile';
  if (raw === undefined || raw === null) {
    return {
      ok: true,
      value: {
        status: 'unknown',
        programCount: unknown('count', src, 'metric_not_supplied'),
        compileSamplesCount: unknown('count', src, 'metric_not_supplied'),
        totalCompileTimeMs: unknown('ms', src, 'metric_not_supplied'),
        perFrameDefineMutations: unknown('count', src, 'metric_not_supplied'),
        perFrameRecompiles: unknown('count', src, 'metric_not_supplied'),
        cacheActiveCount: unknown('count', src, 'metric_not_supplied'),
        cacheHits: unknown('count', src, 'metric_not_supplied'),
        cacheMisses: unknown('count', src, 'metric_not_supplied'),
        cacheDisposedCount: unknown('count', src, 'metric_not_supplied'),
      },
    };
  }
  if (!isPlainObject(raw)) return fail('invalid_shader_compile_sample', { side });
  const k = checkAllowedKeys(raw, SHADER_COMPILE_ALLOWED_KEYS, 'invalid_shader_compile_sample', { side });
  if (!k.ok) return k;
  const ints = [
    'programCount', 'compileSamplesCount', 'perFrameDefineMutations',
    'perFrameRecompiles', 'cacheActiveCount', 'cacheHits', 'cacheMisses', 'cacheDisposedCount',
  ];
  const out = { status: 'unknown' };
  let any = false;
  for (let i = 0; i < ints.length; i += 1) {
    const r = readOptionalNonNegInt(raw, ints[i], 'invalid_shader_compile_sample', { side });
    if (!r.ok) return r;
    if (r.value !== null) {
      out[ints[i]] = observed(r.value, 'count', src);
      any = true;
    } else {
      out[ints[i]] = unknown('count', src, 'metric_not_supplied');
    }
  }
  const timeRes = readOptionalNonNegFinite(raw, 'totalCompileTimeMs', 'invalid_shader_compile_sample', { side });
  if (!timeRes.ok) return timeRes;
  if (timeRes.value !== null) {
    out.totalCompileTimeMs = observed(round3(timeRes.value), 'ms', src);
    any = true;
  } else {
    out.totalCompileTimeMs = unknown('ms', src, 'metric_not_supplied');
  }
  out.status = any ? 'observed' : 'unknown';
  return { ok: true, value: out };
}

function normalizeSingleRenderSample(raw, side) {
  if (!isPlainObject(raw)) return fail('invalid_sample', { side });
  const pure = inspectPureJson(raw);
  if (!pure.ok) return Object.assign({}, pure, { side });
  const keyCheck = checkAllowedKeys(raw, SAMPLE_ALLOWED_KEYS, 'unknown_sample_field', { side });
  if (!keyCheck.ok) return keyCheck;
  if (raw.frameProbe !== undefined && raw.frameProbe !== null && !isPlainObject(raw.frameProbe)) {
    return fail('invalid_frame_probe', { side });
  }

  const metaRes = normalizeSampleMeta(raw.meta, side);
  if (!metaRes.ok) return metaRes;

  let sf = null;
  if (raw.surfaceFrame !== undefined && raw.surfaceFrame !== null) {
    const parsedSf = readSurfaceFrame(raw.surfaceFrame);
    if (parsedSf.ok === false) return fail(parsedSf.reason, { side, field: 'surfaceFrame' });
    if (parsedSf.tier !== metaRes.parity.qualityTier.shaderTier) {
      return fail('surface_frame_tier_mismatch', {
        side,
        metaShaderTier: metaRes.parity.qualityTier.shaderTier,
        surfaceFrameTier: parsedSf.tier,
      });
    }
    sf = parsedSf;
  }

  let lightingEvidence = null;
  if (raw.lightingEvidence !== undefined && raw.lightingEvidence !== null) {
    if (!isPlainObject(raw.lightingEvidence)) return fail('invalid_lighting_evidence', { side });
    const lk = checkAllowedKeys(raw.lightingEvidence, LIGHTING_EVIDENCE_ALLOWED_KEYS, 'invalid_lighting_evidence', { side });
    if (!lk.ok) return lk;
    const cond = readOptionalTrimmedString(raw.lightingEvidence, 'condition', 'invalid_lighting_evidence', { side });
    const preset = readOptionalTrimmedString(raw.lightingEvidence, 'viewPreset', 'invalid_lighting_evidence', { side });
    const note = readOptionalTrimmedString(raw.lightingEvidence, 'note', 'invalid_lighting_evidence', { side });
    const files = normalizeRelativeFileList(raw.lightingEvidence.files, 'lightingEvidence.files', side);
    if (!cond.ok || !preset.ok || !note.ok) return fail('invalid_lighting_evidence', { side });
    if (!files.ok) return files;
    lightingEvidence = { condition: cond.value, viewPreset: preset.value, files: files.value, note: note.value };
    if (cond.value && metaRes.parity.lightingCondition && cond.value !== metaRes.parity.lightingCondition) {
      return fail('conflicting_lighting_condition', { side });
    }
    if (cond.value && !metaRes.parity.lightingCondition) {
      metaRes.parity.lightingCondition = cond.value;
    }
  }

  const labelRes = readOptionalTrimmedString(raw, 'label', 'invalid_sample_label', { side });
  const variantRes = readOptionalTrimmedString(raw, 'variant', 'invalid_sample_variant', { side });
  if (!labelRes.ok) return labelRes;
  if (!variantRes.ok) return variantRes;

  const plantRes = normalizePlantBatch(raw.plantBatch, metaRes.parity.qualityTier.shaderTier, side, 'plantBatch');
  if (!plantRes.ok) return plantRes;
  const plantAfterRes = normalizePlantBatch(
    raw.plantBatchAfterRelease,
    metaRes.parity.qualityTier.shaderTier,
    side,
    'plantBatchAfterRelease'
  );
  if (!plantAfterRes.ok) return plantAfterRes;

  const cpuRes = normalizeCpuFrameMetrics(raw, side);
  if (!cpuRes.ok) return cpuRes;
  const gpuRes = normalizeGpuTiming(raw, metaRes.runtime, side);
  if (!gpuRes.ok) return gpuRes;
  const uploadRes = normalizeUploads(raw, plantRes.value, side);
  if (!uploadRes.ok) return uploadRes;
  const batchRes = normalizeBatches(raw, plantRes.value, gpuRes.value, metaRes.parity.qualityTier, side);
  if (!batchRes.ok) return batchRes;
  const overdrawRes = normalizeOverdraw(raw, plantRes.value, batchRes.value, metaRes.runtime, side);
  if (!overdrawRes.ok) return overdrawRes;
  const fbRes = normalizeFallbacks(raw, side);
  if (!fbRes.ok) return fbRes;
  const postRes = normalizePostRelease(raw, plantAfterRes.value, side);
  if (!postRes.ok) return postRes;
  const startupRes = normalizeOptionalStartup(raw.startup, side);
  if (!startupRes.ok) return startupRes;
  const shaderRes = normalizeOptionalShaderCompile(raw.shaderCompile, side);
  if (!shaderRes.ok) return shaderRes;

  return {
    ok: true,
    parity: Object.assign({}, metaRes.parity, { surfaceFrame: sf }),
    runtime: metaRes.runtime,
    record: {
      side,
      label: labelRes.value || side,
      variant: variantRes.value || plantRes.value?.mode || null,
      info: metaRes.info,
      runtime: metaRes.runtime,
      cpuFrameMs: cpuRes.value,
      gpuTiming: gpuRes.value,
      uploads: uploadRes.value,
      batches: batchRes.value,
      transparentOverdraw: overdrawRes.value,
      fallbacks: fbRes.value,
      postRelease: postRes.value,
      startup: startupRes.value,
      shaderCompile: shaderRes.value,
      lightingEvidence,
    },
  };
}

function collectBudgetExceeded(record, tier) {
  const profile = BUDGET_PROFILES[tier];
  const out = record.batches.exceeded.slice();
  if (record.cpuFrameMs.p95Ms.status === 'observed' && record.cpuFrameMs.p95Ms.value > profile.p95FrameMaxMs) {
    out.push({ metric: 'cpuFrameMs.p95Ms', value: record.cpuFrameMs.p95Ms.value, ceiling: profile.p95FrameMaxMs });
  }
  if (record.cpuFrameMs.p99Ms.status === 'observed' && record.cpuFrameMs.p99Ms.value > profile.p99FrameMaxMs) {
    out.push({ metric: 'cpuFrameMs.p99Ms', value: record.cpuFrameMs.p99Ms.value, ceiling: profile.p99FrameMaxMs });
  }
  if (record.gpuTiming.p95Ms.status === 'observed' && record.gpuTiming.p95Ms.value > profile.gpuFrameMaxMs) {
    out.push({ metric: 'gpuTiming.p95Ms', value: record.gpuTiming.p95Ms.value, ceiling: profile.gpuFrameMaxMs });
  }
  if (record.startup.coldBootTitleMs.status === 'observed' && record.startup.coldBootTitleMs.value > profile.coldBootTitleMaxMs) {
    out.push({ metric: 'startup.coldBootTitleMs', value: record.startup.coldBootTitleMs.value, ceiling: profile.coldBootTitleMaxMs });
  }
  if (record.startup.worldReadyMs.status === 'observed' && record.startup.worldReadyMs.value > profile.worldReadyMaxMs) {
    out.push({ metric: 'startup.worldReadyMs', value: record.startup.worldReadyMs.value, ceiling: profile.worldReadyMaxMs });
  }
  out.sort((a, b) => compareStrings(a.metric, b.metric));
  return out;
}

/**
 * Validate and compare a paired baseline vs candidate world-render capture
 * (e.g. legacy box vs hybrid foliage). Verifies parity across device, version,
 * seed, camera, quality tier, cold/warm cache state, and optional shared context.
 * Never fabricates unavailable GPU timing or overdraw measurements.
 *
 * Returns a deeply frozen pure-data result object, or frozen `{ ok: false, reason }`.
 */
export function comparePairedRenderSamples(baseline, candidate) {
  const base = normalizeSingleRenderSample(baseline, 'baseline');
  if (!base.ok) return deepFreeze(base);
  const cand = normalizeSingleRenderSample(candidate, 'candidate');
  if (!cand.ok) return deepFreeze(cand);

  const parityChecks = [
    ['cacheState', 'cache_state_mismatch'],
    ['camera', 'camera_mismatch'],
    ['cameraId', 'camera_id_mismatch'],
    ['chunks', 'chunks_mismatch'],
    ['device', 'device_mismatch'],
    ['featureMask', 'feature_mask_mismatch'],
    ['lightingCondition', 'lighting_condition_mismatch'],
    ['qualityTier', 'quality_tier_mismatch'],
    ['regionKey', 'region_mismatch'],
    ['scenarioId', 'scenario_mismatch'],
    ['seed', 'seed_mismatch'],
    ['shaderFeatures', 'shader_features_mismatch'],
    ['spawnCoords', 'spawn_coords_mismatch'],
    ['version', 'version_mismatch'],
    ['viewport', 'viewport_mismatch'],
    ['viewpoint', 'viewpoint_mismatch'],
  ];

  const mismatches = [];
  for (let i = 0; i < parityChecks.length; i += 1) {
    const [field, reason] = parityChecks[i];
    const bv = base.parity[field];
    const cv = cand.parity[field];
    if (canonicalJson(bv) !== canonicalJson(cv)) {
      mismatches.push({ field, reason, baseline: bv, candidate: cv });
    }
  }
  const baseSf = base.parity.surfaceFrame;
  const candSf = cand.parity.surfaceFrame;
  if ((baseSf !== null || candSf !== null) && (!baseSf || !candSf || !sameSurfaceFrame(baseSf, candSf))) {
    mismatches.push({
      field: 'surfaceFrame',
      reason: 'surface_frame_mismatch',
      baseline: baseSf,
      candidate: candSf,
    });
  }
  mismatches.sort((a, b) => compareStrings(a.field, b.field));

  if (mismatches.length > 0) {
    return deepFreeze(fail('paired_sample_mismatch', {
      mismatchCount: mismatches.length,
      mismatchFields: mismatches.map((m) => m.field),
      mismatches,
      deltas: null,
    }));
  }

  const b = base.record;
  const c = cand.record;
  const tier = base.parity.qualityTier.tier;

  const bothFbObserved = b.fallbacks.status === 'observed' && c.fallbacks.status === 'observed';
  const fallbackKeys = Array.from(new Set([
    ...Object.keys(b.fallbacks.fallbackCounts),
    ...Object.keys(c.fallbacks.fallbackCounts),
  ])).sort(compareStrings);
  const fallbackByReasonDiff = [];
  for (let i = 0; i < fallbackKeys.length; i += 1) {
    const k = fallbackKeys[i];
    const bv = b.fallbacks.status === 'observed'
      ? (hasOwn(b.fallbacks.fallbackCounts, k) ? b.fallbacks.fallbackCounts[k] : 0)
      : null;
    const cv = c.fallbacks.status === 'observed'
      ? (hasOwn(c.fallbacks.fallbackCounts, k) ? c.fallbacks.fallbackCounts[k] : 0)
      : null;
    fallbackByReasonDiff.push({
      reason: k,
      knownStreamingReason: KNOWN_STREAMING_FALLBACK_REASONS.has(k),
      before: bv,
      after: cv,
      delta: bothFbObserved ? cv - bv : null,
    });
  }

  const bothRejObserved =
    b.fallbacks.rejectedUploadTotal.status === 'observed' &&
    c.fallbacks.rejectedUploadTotal.status === 'observed';
  const rejKeys = Array.from(new Set([
    ...Object.keys(b.fallbacks.rejectedUploadCounts),
    ...Object.keys(c.fallbacks.rejectedUploadCounts),
  ])).sort(compareStrings);
  const rejectedByReasonDiff = [];
  for (let i = 0; i < rejKeys.length; i += 1) {
    const k = rejKeys[i];
    const bv = b.fallbacks.rejectedUploadTotal.status === 'observed'
      ? (hasOwn(b.fallbacks.rejectedUploadCounts, k) ? b.fallbacks.rejectedUploadCounts[k] : 0)
      : null;
    const cv = c.fallbacks.rejectedUploadTotal.status === 'observed'
      ? (hasOwn(c.fallbacks.rejectedUploadCounts, k) ? c.fallbacks.rejectedUploadCounts[k] : 0)
      : null;
    rejectedByReasonDiff.push({
      reason: k,
      knownStreamingReason: KNOWN_STREAMING_FALLBACK_REASONS.has(k),
      before: bv,
      after: cv,
      delta: bothRejObserved ? cv - bv : null,
    });
  }

  const pbDiff = b.batches.plantBatch && c.batches.plantBatch
    ? {
        drawCalls: numericDelta(b.batches.plantBatch.drawCalls, c.batches.plantBatch.drawCalls),
        shadowDrawCalls: numericDelta(b.batches.plantBatch.shadowDrawCalls, c.batches.plantBatch.shadowDrawCalls),
        instances: numericDelta(b.batches.plantBatch.instances, c.batches.plantBatch.instances),
        triangles: numericDelta(b.batches.plantBatch.triangles, c.batches.plantBatch.triangles),
        vertices: numericDelta(b.batches.plantBatch.vertices, c.batches.plantBatch.vertices),
        liveBytes: numericDelta(b.batches.plantBatch.liveBytes, c.batches.plantBatch.liveBytes),
        solidInstances: b.batches.plantBatch.banks && c.batches.plantBatch.banks
          ? numericDelta(b.batches.plantBatch.banks.solid.instances, c.batches.plantBatch.banks.solid.instances)
          : null,
        foliageInstances: b.batches.plantBatch.banks && c.batches.plantBatch.banks
          ? numericDelta(b.batches.plantBatch.banks.foliage.instances, c.batches.plantBatch.banks.foliage.instances)
          : null,
        bladeInstances: b.batches.plantBatch.banks && c.batches.plantBatch.banks
          ? numericDelta(b.batches.plantBatch.banks.blade.instances, c.batches.plantBatch.banks.blade.instances)
          : null,
      }
    : null;

  const deltas = {
    cpuFrameMs: {
      p50Ms: metricDelta(b.cpuFrameMs.p50Ms, c.cpuFrameMs.p50Ms, 'ms'),
      p95Ms: metricDelta(b.cpuFrameMs.p95Ms, c.cpuFrameMs.p95Ms, 'ms'),
      p99Ms: metricDelta(b.cpuFrameMs.p99Ms, c.cpuFrameMs.p99Ms, 'ms'),
      maxMs: metricDelta(b.cpuFrameMs.maxMs, c.cpuFrameMs.maxMs, 'ms'),
      meanMs: metricDelta(b.cpuFrameMs.meanMs, c.cpuFrameMs.meanMs, 'ms'),
    },
    gpuTiming: {
      p50Ms: metricDelta(b.gpuTiming.p50Ms, c.gpuTiming.p50Ms, 'ms'),
      p95Ms: metricDelta(b.gpuTiming.p95Ms, c.gpuTiming.p95Ms, 'ms'),
      p99Ms: metricDelta(b.gpuTiming.p99Ms, c.gpuTiming.p99Ms, 'ms'),
      maxMs: metricDelta(b.gpuTiming.maxMs, c.gpuTiming.maxMs, 'ms'),
      lastMs: metricDelta(b.gpuTiming.lastMs, c.gpuTiming.lastMs, 'ms'),
    },
    uploads: {
      totalUploadedBytes: metricDelta(b.uploads.totalUploadedBytes, c.uploads.totalUploadedBytes, 'bytes'),
      queueUploadedBytesTotal: metricDelta(b.uploads.queue.uploadedBytesTotal, c.uploads.queue.uploadedBytesTotal, 'bytes'),
      queueUploadedChunks: metricDelta(b.uploads.queue.uploadedChunks, c.uploads.queue.uploadedChunks, 'chunks'),
      plantBatchUploads: metricDelta(b.uploads.plantBatch.uploads, c.uploads.plantBatch.uploads, 'uploads'),
      plantBatchUploadedBytes: metricDelta(b.uploads.plantBatch.uploadedBytes, c.uploads.plantBatch.uploadedBytes, 'bytes'),
    },
    batches: {
      scopeMatch: b.batches.scope === c.batches.scope,
      drawCalls: b.batches.scope === c.batches.scope
        ? metricDelta(b.batches.drawCalls, c.batches.drawCalls, 'calls')
        : { status: 'unknown', unit: 'calls', before: null, after: null, delta: null, deltaPct: null },
      shadowCalls: b.batches.scope === c.batches.scope
        ? metricDelta(b.batches.shadowCalls, c.batches.shadowCalls, 'calls')
        : { status: 'unknown', unit: 'calls', before: null, after: null, delta: null, deltaPct: null },
      triangles: b.batches.scope === c.batches.scope
        ? metricDelta(b.batches.triangles, c.batches.triangles, 'triangles')
        : { status: 'unknown', unit: 'triangles', before: null, after: null, delta: null, deltaPct: null },
      instances: b.batches.scope === c.batches.scope
        ? metricDelta(b.batches.instances, c.batches.instances, 'instances')
        : { status: 'unknown', unit: 'instances', before: null, after: null, delta: null, deltaPct: null },
      transparentPassesUsed: metricDelta(b.batches.transparentPassesUsed, c.batches.transparentPassesUsed, 'passes'),
      transparentPassesSkipped: metricDelta(b.batches.transparentPassesSkipped, c.batches.transparentPassesSkipped, 'passes'),
    },
    plantBatch: pbDiff,
    transparentOverdraw: {
      avgOverdrawRatio: metricDelta(b.transparentOverdraw.avgOverdrawRatio, c.transparentOverdraw.avgOverdrawRatio, 'ratio'),
      maxOverdrawLayers: metricDelta(b.transparentOverdraw.maxOverdrawLayers, c.transparentOverdraw.maxOverdrawLayers, 'layers'),
      overdrawPixelPct: metricDelta(b.transparentOverdraw.overdrawPixelPct, c.transparentOverdraw.overdrawPixelPct, 'pct'),
    },
    fallbacks: {
      fallbackTotal: metricDelta(b.fallbacks.fallbackTotal, c.fallbacks.fallbackTotal, 'count'),
      rejectedUploadTotal: metricDelta(b.fallbacks.rejectedUploadTotal, c.fallbacks.rejectedUploadTotal, 'count'),
      byReason: fallbackByReasonDiff,
      rejectedByReason: rejectedByReasonDiff,
    },
    postRelease: {
      liveGeometries: metricDelta(b.postRelease.counters.liveGeometries, c.postRelease.counters.liveGeometries, 'count'),
      liveMaterials: metricDelta(b.postRelease.counters.liveMaterials, c.postRelease.counters.liveMaterials, 'count'),
      liveTextures: metricDelta(b.postRelease.counters.liveTextures, c.postRelease.counters.liveTextures, 'count'),
      liveBytes: metricDelta(b.postRelease.counters.liveBytes, c.postRelease.counters.liveBytes, 'bytes'),
      activeLeases: metricDelta(b.postRelease.counters.activeLeases, c.postRelease.counters.activeLeases, 'leases'),
      leasedGpuBytes: metricDelta(b.postRelease.counters.leasedGpuBytes, c.postRelease.counters.leasedGpuBytes, 'bytes'),
    },
    startup: {
      firstInteractiveMs: metricDelta(b.startup.firstInteractiveMs, c.startup.firstInteractiveMs, 'ms'),
      coldBootTitleMs: metricDelta(b.startup.coldBootTitleMs, c.startup.coldBootTitleMs, 'ms'),
      worldReadyMs: metricDelta(b.startup.worldReadyMs, c.startup.worldReadyMs, 'ms'),
    },
    shaderCompile: {
      totalCompileTimeMs: metricDelta(b.shaderCompile.totalCompileTimeMs, c.shaderCompile.totalCompileTimeMs, 'ms'),
      compileSamplesCount: metricDelta(b.shaderCompile.compileSamplesCount, c.shaderCompile.compileSamplesCount, 'count'),
      perFrameRecompiles: metricDelta(b.shaderCompile.perFrameRecompiles, c.shaderCompile.perFrameRecompiles, 'count'),
      cacheActiveCount: metricDelta(b.shaderCompile.cacheActiveCount, c.shaderCompile.cacheActiveCount, 'count'),
    },
  };

  const gpuMeasuredOnBoth = b.gpuTiming.status === 'observed' && c.gpuTiming.status === 'observed';
  const hardwareVerified = base.runtime.hardwareEligible && cand.runtime.hardwareEligible;
  const overdrawMeasuredOnBoth =
    b.transparentOverdraw.measurementStatus === 'observed' &&
    c.transparentOverdraw.measurementStatus === 'observed';
  const overdrawRequiresHardwareCheck =
    b.transparentOverdraw.requiresHardwareCheck || c.transparentOverdraw.requiresHardwareCheck;
  const postReleaseClean =
    b.postRelease.hasResidual === false && c.postRelease.hasResidual === false
      ? true
      : (b.postRelease.hasResidual === true || c.postRelease.hasResidual === true ? false : null);

  const baseExceeded = collectBudgetExceeded(b, tier);
  const candExceeded = collectBudgetExceeded(c, tier);
  const blockingGaps = [];
  if (!gpuMeasuredOnBoth) blockingGaps.push('gpu_timing_unknown');
  if (!hardwareVerified) blockingGaps.push('software_or_headless_runtime');
  if (overdrawRequiresHardwareCheck) blockingGaps.push('overdraw_requires_hardware_check');
  if (postReleaseClean === null) blockingGaps.push('post_release_not_measured');
  if (postReleaseClean === false) blockingGaps.push('post_release_residual_detected');
  if (candExceeded.length > 0) blockingGaps.push('candidate_exceeds_budget');
  if (
    (b.shaderCompile.perFrameRecompiles.status === 'observed' && b.shaderCompile.perFrameRecompiles.value > 0) ||
    (c.shaderCompile.perFrameRecompiles.status === 'observed' && c.shaderCompile.perFrameRecompiles.value > 0)
  ) {
    blockingGaps.push('per_frame_shader_recompile_detected');
  }
  if (b.batches.scope !== c.batches.scope) blockingGaps.push('batch_scope_mismatch');
  blockingGaps.sort(compareStrings);

  return deepFreeze({
    ok: true,
    parity: base.parity,
    baseline: b,
    candidate: c,
    deltas,
    evidenceSummary: {
      parityVerified: true,
      hardwareVerified,
      gpuMeasuredOnBoth,
      canConcludeGpuSpeedup: gpuMeasuredOnBoth && hardwareVerified,
      overdrawMeasuredOnBoth,
      overdrawRequiresHardwareCheck,
      postReleaseClean,
      budgetExceeded: {
        baseline: baseExceeded,
        candidate: candExceeded,
      },
      blockingGaps,
    },
  });
}

function formatBytes(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 'unknown';
  if (n < 1024) return `${n} B`;
  const kib = n / 1024;
  if (kib < 1024) return `${kib.toFixed(1)} KiB`;
  return `${(kib / 1024).toFixed(2)} MiB`;
}

function formatDelta(metric) {
  if (!metric || metric.delta === null) return 'n/a';
  const sign = metric.delta > 0 ? '+' : '';
  const pct = metric.deltaPct === null ? '' : ` (${sign}${metric.deltaPct}%)`;
  return `${sign}${metric.delta} B${pct}`;
}

function formatEntryGraphLines(label, graph, lines) {
  const tag = graph.scope === 'source_unbundled'
    ? 'source_unbundled, NOT built artifact'
    : graph.scope;
  lines.push(`${label} (${tag}): ${graph.dir} | entries=${graph.entryCount} | method=${graph.methodology}`);
  for (let i = 0; i < graph.entries.length; i += 1) {
    const e = graph.entries[i];
    const t = e.totals;
    lines.push(
      `  ${e.file}: staticJs=${formatBytes(t.staticJsBytes)} [observed] ` +
      `(gzip=${formatBytes(t.staticJsGzipBytes)} [${e.provenance.gzipBytes}], mods=${t.staticModuleCount}), ` +
      `preloadOnly=${formatBytes(t.preloadOnlyJsBytes)} (mods=${t.preloadOnlyModuleCount}), ` +
      `css=${formatBytes(t.cssBytes)}, ` +
      `dynamicJs=${formatBytes(t.dynamicJsBytes)} (chunks=${t.dynamicChunkCount}), ` +
      `cycles=${e.staticCycles.length}, missing=${e.unresolved.missing.length}, ` +
      `dynExpr=${e.unresolved.dynamicExpressions.length}`
    );
  }
  if (graph.diskSummary && graph.diskSummary.status === 'observed') {
    lines.push(
      `  diskJs: total=${formatBytes(graph.diskSummary.totalDiskJsBytes)} ` +
      `(${graph.diskSummary.allJsFileCount} files, unreferenced=${graph.diskSummary.unreferencedJsFileCount})`
    );
  }
}

function formatMsRecord(rec) {
  if (!rec || rec.status !== 'observed' || typeof rec.value !== 'number') return 'unknown';
  return `${rec.value}ms`;
}

function formatMetricDeltaValue(rec, unitSuffix) {
  if (!rec || rec.status !== 'observed' || rec.delta === null) return 'unknown';
  const sign = rec.delta > 0 ? '+' : '';
  const pct = rec.deltaPct === null ? '' : ` (${sign}${rec.deltaPct}%)`;
  return `${sign}${rec.delta}${unitSuffix}${pct}`;
}

export function formatWorldCostText(report) {
  const lines = [];
  lines.push(`world-cost v${report.schemaVersion} | ok=${report.ok}`);
  if (!report.ok && report.reason) {
    lines.push(`error: ${report.reason}`);
    if (Array.isArray(report.mismatches)) {
      for (let i = 0; i < report.mismatches.length; i += 1) {
        const m = report.mismatches[i];
        lines.push(`  mismatch[${m.field}]: ${m.reason}`);
      }
    }
  }
  if (report.dist) {
    formatEntryGraphLines('dist', report.dist, lines);
  }
  if (report.sourceGraph) {
    formatEntryGraphLines('sourceGraph', report.sourceGraph, lines);
  }
  if (report.sourceModules) {
    formatEntryGraphLines('sourceModules', report.sourceModules, lines);
  }
  if (report.pairedSamples && report.pairedSamples.ok) {
    const ps = report.pairedSamples;
    const p = ps.parity;
    const b = ps.baseline;
    const c = ps.candidate;
    const es = ps.evidenceSummary;
    lines.push(
      `pairedSamples: ${b.label} vs ${c.label} | tier=${p.qualityTier.tier}/${p.qualityTier.shaderTier} | ` +
      `seed=${p.seed} | cache=${p.cacheState} | parity=ok`
    );
    lines.push(
      `  cpuFrameMs: base p50/p95/p99=${formatMsRecord(b.cpuFrameMs.p50Ms)}/${formatMsRecord(b.cpuFrameMs.p95Ms)}/${formatMsRecord(b.cpuFrameMs.p99Ms)} | ` +
      `cand p50/p95/p99=${formatMsRecord(c.cpuFrameMs.p50Ms)}/${formatMsRecord(c.cpuFrameMs.p95Ms)}/${formatMsRecord(c.cpuFrameMs.p99Ms)} | ` +
      `delta p95=${formatMetricDeltaValue(ps.deltas.cpuFrameMs.p95Ms, 'ms')}`
    );
    lines.push(
      `  gpuTiming: base=${b.gpuTiming.status} (${b.gpuTiming.status === 'observed' ? formatMsRecord(b.gpuTiming.p95Ms) : b.gpuTiming.reason}) | ` +
      `cand=${c.gpuTiming.status} (${c.gpuTiming.status === 'observed' ? formatMsRecord(c.gpuTiming.p95Ms) : c.gpuTiming.reason}) | ` +
      `canConcludeGpuSpeedup=${es.canConcludeGpuSpeedup}`
    );
    lines.push(
      `  uploads: base=${formatBytes(b.uploads.totalUploadedBytes.value)} [${b.uploads.totalUploadedBytes.status}] | ` +
      `cand=${formatBytes(c.uploads.totalUploadedBytes.value)} [${c.uploads.totalUploadedBytes.status}] | ` +
      `delta=${formatMetricDeltaValue(ps.deltas.uploads.totalUploadedBytes, ' B')}`
    );
    lines.push(
      `  batches (${b.batches.scope}/${c.batches.scope}): ` +
      `base calls=${b.batches.drawCalls.value ?? 'unknown'} tris=${b.batches.triangles.value ?? 'unknown'} | ` +
      `cand calls=${c.batches.drawCalls.value ?? 'unknown'} tris=${c.batches.triangles.value ?? 'unknown'}`
    );
    lines.push(
      `  transparentOverdraw: base=${b.transparentOverdraw.measurementStatus} | ` +
      `cand=${c.transparentOverdraw.measurementStatus} | ` +
      `requiresHardwareCheck=${es.overdrawRequiresHardwareCheck}`
    );
    lines.push(
      `  fallbacks: base=${b.fallbacks.fallbackTotal.value ?? 'unknown'} | ` +
      `cand=${c.fallbacks.fallbackTotal.value ?? 'unknown'} | ` +
      `rejectedUploads=${b.fallbacks.rejectedUploadTotal.value ?? 'unknown'}/${c.fallbacks.rejectedUploadTotal.value ?? 'unknown'}`
    );
    lines.push(
      `  postRelease: base=${b.postRelease.status} (residual=${b.postRelease.hasResidual ?? 'unknown'}) | ` +
      `cand=${c.postRelease.status} (residual=${c.postRelease.hasResidual ?? 'unknown'})`
    );
    if (es.blockingGaps.length > 0) {
      lines.push(`  blockingGaps: ${es.blockingGaps.join(', ')}`);
    }
  }
  if (Array.isArray(report.packs) && report.packs.length > 0) {
    lines.push(`packs (isolated subprocess via intake-catalog.observe): ${report.packs.length}`);
    for (let i = 0; i < report.packs.length; i += 1) {
      const p = report.packs[i];
      if (!p.ok) {
        lines.push(`  ${p.packId}: FAILED (${p.reason}) restored=${p.probeRestored}`);
      } else {
        lines.push(
          `  ${p.packId}: calls=${p.calls} [observed], durationMs=${p.durationMs} [observed], ` +
          `entries=${p.entryCount}, sites=${p.sites.length}, restored=${p.probeRestored}, pid=${p.childPid}`
        );
        for (let j = 0; j < p.sites.length; j += 1) {
          lines.push(`    site: ${p.sites[j]}`);
        }
      }
    }
  }
  if (report.comparison) {
    const cmp = report.comparison;
    const diffSections = [
      ['comparison', cmp.dist],
      ['comparison.sourceGraph', cmp.sourceGraph],
      ['comparison.sourceModules', cmp.sourceModules],
    ];
    for (let s = 0; s < diffSections.length; s += 1) {
      const [heading, section] = diffSections[s];
      if (!section) continue;
      lines.push(`${heading} (${section.scope}): matched=${section.matchedEntryCount}`);
      for (let i = 0; i < section.entries.length; i += 1) {
        const e = section.entries[i];
        lines.push(
          `  ${e.file}: staticJs ${formatDelta(e.metrics.staticJsBytes)}, ` +
          `initialJs ${formatDelta(e.metrics.initialJsBytes)}, ` +
          `dynamicJs ${formatDelta(e.metrics.dynamicJsBytes)}`
        );
      }
    }
  }
  if (report.budgets && report.budgets.ok) {
    const b = report.budgets;
    lines.push(
      `budgets (${b.tier}, ${b.viewportBudget.cssWidth}x${b.viewportBudget.cssHeight}@${b.viewportBudget.devicePixelRatio}): ` +
      `maxDrawCalls=${b.renderBudget.profile.maxDrawCalls} [observed], ` +
      `maxGpuMib=${b.renderBudget.profile.maxEstimatedGpuMib} [observed], ` +
      `fbEst=${formatBytes(b.viewportBudget.estimatedFramebufferBytes.value)} [estimated], ` +
      `shaderRelGpu=${b.shaderQuality.costProfile.relativeGpuCost} [estimated], ` +
      `workersDefault=${b.streamingPolicy.defaultEnabled}`
    );
  }
  if (Array.isArray(report.meshingPaths)) {
    const summary = report.meshingPaths
      .map((m) => `${m.id}(probe=${m.instrumentation.importProbeAvailable},live=${m.metrics.status})`)
      .join(', ');
    lines.push(`meshingPaths: ${summary}`);
  }
  if (report.telemetry) {
    const t = report.telemetry;
    const gpuT = t.gpuTiming?.sample?.status ?? 'unknown';
    const streamT = t.streaming?.sample?.status ?? 'unknown';
    lines.push(
      `telemetry: upload=${t.upload.sample.status}, instancing=${t.instancing.sample.status}, ` +
      `renderPass=${t.renderPass.sample.status}, desktopBudget=${t.desktopBudget.sample.status}, ` +
      `vram=${t.gpuHardwareVram.sample.status}, gpuTiming=${gpuT}, streaming=${streamT}`
    );
  }
  return lines.join('\n');
}
