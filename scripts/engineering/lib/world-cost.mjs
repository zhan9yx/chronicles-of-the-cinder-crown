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
  BUDGET_PROFILES,
  computeViewportBudget,
  getRenderQualityPreset,
  normalizeRenderQualityTier,
} from '../../../src/engine/RenderBudget.js';
import { SHADER_QUALITY_PRESETS } from '../../../src/engine/ShaderQuality.js';
import {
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
    const res = resolveAssetPath(rootAbs, rootReal, htmlRel, parsedHtml.moduleScripts[i], {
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
      const res = resolveAssetPath(rootAbs, rootReal, htmlRel, scanned.staticImports[j], {
        isHtml: false,
        allowExtensions,
      });
      if (res.kind === 'file') inlineStaticRoots.add(res.file);
      else recordIssue(label, res);
    }
    for (let j = 0; j < scanned.dynamicImports.length; j += 1) {
      const res = resolveAssetPath(rootAbs, rootReal, htmlRel, scanned.dynamicImports[j], {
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
    const res = resolveAssetPath(rootAbs, rootReal, htmlRel, parsedHtml.modulePreloads[i], {
      isHtml: true,
      allowExtensions,
    });
    if (res.kind === 'file') preloadRoots.add(res.file);
    else recordIssue(htmlRel, res);
  }

  for (let i = 0; i < parsedHtml.stylesheets.length; i += 1) {
    const res = resolveAssetPath(rootAbs, rootReal, htmlRel, parsedHtml.stylesheets[i], {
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
  if (!Array.isArray(moduleEntries) || moduleEntries.length === 0) {
    return fail('invalid_module_entries');
  }
  const rootAbs = path.resolve(rootDir);
  if (!fs.existsSync(rootAbs) || !fs.statSync(rootAbs).isDirectory()) {
    return fail('root_not_found', { dir: rootDir });
  }
  const rootReal = fs.realpathSync(rootAbs);
  const includeGzip = options.includeGzip !== false;
  const readInfo = createFileReader(rootAbs, includeGzip);
  const entries = [];

  for (let i = 0; i < moduleEntries.length; i += 1) {
    const item = typeof moduleEntries[i] === 'string'
      ? { label: moduleEntries[i], modulePath: moduleEntries[i] }
      : moduleEntries[i];
    if (!item || typeof item.modulePath !== 'string' || !item.modulePath.trim()) {
      return fail('invalid_module_entry');
    }
    const label = typeof item.label === 'string' && item.label.trim() ? item.label.trim() : item.modulePath;
    const src = item.modulePath.startsWith('/') || item.modulePath.startsWith('.')
      ? item.modulePath
      : `./${toPosix(item.modulePath)}`;
    const html = `<!doctype html><script type="module" src="${src.replace(/"/g, '&quot;')}"></script>`;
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

/**
 * Compare two world-cost reports generated under the same schema & scope.
 * Matches HTML entries by relative entry path (never by hashed chunk name).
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
  let distDiff = null;
  if (baseDist && currDist) {
    if (baseDist.scope !== currDist.scope) {
      return fail('scope_mismatch', { baselineScope: baseDist.scope, currentScope: currDist.scope });
    }
    if (baseDist.methodology !== currDist.methodology) {
      return fail('methodology_mismatch');
    }
    const baseByFile = new Map((baseDist.entries || []).map((e) => [e.file, e]));
    const currByFile = new Map((currDist.entries || []).map((e) => [e.file, e]));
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

    distDiff = {
      scope: currDist.scope,
      matchedEntryCount: entries.length,
      addedEntries,
      removedEntries,
      entries,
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

  return {
    ok: true,
    schemaVersion: WORLD_COST_SCHEMA_VERSION,
    dist: distDiff,
    packs: packDiffs,
  };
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
  const streamDefault = streamingOptions({ tier, enabled: false });
  const streamEnabledRef = streamingOptions(
    { tier, enabled: true },
    { hardwareConcurrency: 8, workers: true, webWorker: true, nodeWorkerThreads: false }
  );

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

  return { upload, instancing, renderPass, desktopBudget, gpuHardwareVram };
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

export function formatWorldCostText(report) {
  const lines = [];
  lines.push(`world-cost v${report.schemaVersion} | ok=${report.ok}`);
  if (!report.ok && report.reason) {
    lines.push(`error: ${report.reason}`);
  }
  if (report.dist) {
    const d = report.dist;
    lines.push(`dist (${d.scope}): ${d.dir} | entries=${d.entryCount} | method=${d.methodology}`);
    for (let i = 0; i < d.entries.length; i += 1) {
      const e = d.entries[i];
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
    if (d.diskSummary && d.diskSummary.status === 'observed') {
      lines.push(
        `  diskJs: total=${formatBytes(d.diskSummary.totalDiskJsBytes)} ` +
        `(${d.diskSummary.allJsFileCount} files, unreferenced=${d.diskSummary.unreferencedJsFileCount})`
      );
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
    if (cmp.dist) {
      lines.push(`comparison (${cmp.dist.scope}): matched=${cmp.dist.matchedEntryCount}`);
      for (let i = 0; i < cmp.dist.entries.length; i += 1) {
        const e = cmp.dist.entries[i];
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
    lines.push(
      `telemetry: upload=${t.upload.sample.status}, instancing=${t.instancing.sample.status}, ` +
      `renderPass=${t.renderPass.sample.status}, desktopBudget=${t.desktopBudget.sample.status}, ` +
      `vram=${t.gpuHardwareVram.sample.status}`
    );
  }
  return lines.join('\n');
}
