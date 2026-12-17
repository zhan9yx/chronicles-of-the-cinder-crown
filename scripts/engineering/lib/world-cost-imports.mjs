/**
 * @file scripts/engineering/lib/world-cost-imports.mjs
 * Read-only HTML/ESM module scanner, built/source entry reachability analyzer,
 * cycle detector, and explicit Worker/artifact dependency auditor (`checkWorkerImports`).
 *
 * Design notes:
 * - Strictly read-only (zero filesystem writes).
 * - Zero dependencies on Three.js, DOM globals, or sibling `world-cost*.mjs` modules.
 * - `scanModuleImports`, `parseHtmlEntry`, `findStaticCycles`, `inspectDist`, and
 *   `inspectSourceModules` preserve the exact legacy contracts previously exposed
 *   directly by `world-cost.mjs`.
 * - `checkWorkerImports` walks every HTML and JS artifact under `distDir` (including
 *   unreferenced/orphan files), verifying static imports/re-exports, dynamic literal
 *   imports, `importScripts`, `new Worker`/`new SharedWorker`, `new URL`, and
 *   `import.meta.resolve` across relative bases (`import.meta.url`, `document.baseURI`,
 *   `self.location`, `window.location`, HTML `<base href>`, and configured `base`)
 *   while allowing legal external URLs and Node-guarded `node:*` dynamic imports.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export const DEFAULT_GZIP_LEVEL = 6;

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SOURCE_MODULE_ENTRY_KEYS = new Set(['label', 'modulePath']);
const MAX_SOURCE_MODULE_ENTRIES = 1024;
const WORKER_CHECK_ALLOWED_OPTIONS = new Set([
  'base',
  'requireWorkerEntry',
  'strictOrphans',
  'strictDynamicBases',
]);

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
const ARTIFACT_EXTERNAL_SCHEME_RE = /^(?:https?:|data:|blob:|mailto:|javascript:|wss?:|tel:|about:)/i;
const NODE_BUILTIN_RE = /^node:/i;
const JS_EXT_RE = /\.(?:js|mjs|cjs)$/i;
const WORKER_STEM_LOWER_RE = /(?:^|[-_.])worker(?:[-_.]|$)/i;
const WORKER_STEM_CAMEL_RE = /[a-z0-9]Worker(?:[-_.]|$)/;
const GLOBAL_RECEIVERS = new Set(['globalThis', 'window', 'self']);
const SIMPLE_IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const VITE_IGNORE_RE = /@vite-ignore/;

export function toPosix(relPath) {
  return String(relPath || '').split(path.sep).join('/').replace(/^\.\//, '');
}

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function fail(reason, extra) {
  return Object.assign({ ok: false, reason }, extra || {});
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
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

function offsetToLine(text, offset) {
  if (!Number.isFinite(offset) || offset <= 0) return 1;
  const limit = Math.min(offset, text.length);
  let line = 1;
  for (let i = 0; i < limit; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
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
      return { value, end: i + 1, closed: true };
    }
    if (hasEscape) value += ch;
    i += 1;
  }
  if (!hasEscape) value = source.slice(start + 1, len);
  return { value, end: len, closed: false };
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
    if (code === 47) {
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
      return { specifier: str.value, end: str.end, offset: k };
    }
  }
  return null;
}

function stripCommentsAndTrim(raw) {
  const text = String(raw || '');
  const len = text.length;
  let i = 0;
  let out = '';
  const tplStack = [];
  let pKind = 'none';
  let pVal = '';
  while (i < len) {
    const code = text.charCodeAt(i);
    if (code === 47) {
      const next = text.charCodeAt(i + 1);
      if (next === 47) {
        i += 2;
        while (i < len && text.charCodeAt(i) !== 10) i += 1;
        out += ' ';
        continue;
      }
      if (next === 42) {
        i += 2;
        while (i + 1 < len && !(text.charCodeAt(i) === 42 && text.charCodeAt(i + 1) === 47)) {
          i += 1;
        }
        i = i + 1 < len ? i + 2 : len;
        out += ' ';
        continue;
      }
      if (canStartRegex(pKind, pVal)) {
        const end = skipRegexLiteral(text, i, len);
        out += text.slice(i, end);
        i = end;
        pKind = 'value';
        pVal = '';
        continue;
      }
    }
    const ch = text[i];
    if (ch === "'" || ch === '"') {
      const str = readStringLiteral(text, i, len);
      out += text.slice(i, str.end);
      i = str.end;
      pKind = 'value';
      pVal = '';
      continue;
    }
    if (ch === '`') {
      const r = skipTemplateChunk(text, i + 1, len, tplStack);
      out += text.slice(i, r.end);
      i = r.end;
      pKind = r.closed ? 'value' : 'template_open';
      pVal = '';
      continue;
    }
    if (ch === '{' && tplStack.length > 0) {
      tplStack[tplStack.length - 1] += 1;
      out += ch;
      i += 1;
      pKind = 'punct';
      pVal = '{';
      continue;
    }
    if (ch === '}' && tplStack.length > 0) {
      if (tplStack[tplStack.length - 1] === 0) {
        tplStack.pop();
        const r = skipTemplateChunk(text, i + 1, len, tplStack);
        out += '}' + text.slice(i + 1, r.end);
        i = r.end;
        pKind = r.closed ? 'value' : 'template_open';
        pVal = '';
        continue;
      }
      tplStack[tplStack.length - 1] -= 1;
      out += ch;
      i += 1;
      pKind = 'punct';
      pVal = '}';
      continue;
    }
    if (isWhitespace(code)) {
      out += ' ';
      i += 1;
      continue;
    }
    if (isIdentStart(code)) {
      const s = i;
      i += 1;
      while (i < len && isIdentPart(text.charCodeAt(i))) i += 1;
      const ident = text.slice(s, i);
      out += ident;
      pKind = 'ident';
      pVal = ident;
      continue;
    }
    const punct = readPunct(text, i, len);
    out += punct;
    i += punct.length;
    pKind = 'punct';
    pVal = punct;
  }
  return out.replace(/\s+/g, ' ').trim();
}

function collapseSpacesOutsideStrings(expr) {
  const cleaned = stripCommentsAndTrim(expr);
  const len = cleaned.length;
  let i = 0;
  let out = '';
  while (i < len) {
    const ch = cleaned[i];
    if (ch === "'" || ch === '"') {
      const str = readStringLiteral(cleaned, i, len);
      out += cleaned.slice(i, str.end);
      i = str.end;
      continue;
    }
    if (ch === '`') {
      const tpl = readNoSubTemplate(cleaned, i, len);
      if (tpl) {
        out += cleaned.slice(i, tpl.end);
        i = tpl.end;
        continue;
      }
    }
    if (ch === ' ') {
      const prev = out.length > 0 ? out.charCodeAt(out.length - 1) : 0;
      const next = i + 1 < len ? cleaned.charCodeAt(i + 1) : 0;
      if (isIdentPart(prev) && isIdentPart(next)) out += ' ';
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function tryEvalStaticStringExpr(expr) {
  const text = stripCommentsAndTrim(expr);
  const len = text.length;
  if (len === 0) return null;
  let i = 0;
  let parenDepth = 0;
  let value = '';
  let expectOperand = true;
  let sawString = false;

  while (i < len) {
    i = skipTrivia(text, i, len);
    if (i >= len) break;
    const ch = text[i];
    if (expectOperand) {
      if (ch === '(') {
        parenDepth += 1;
        i += 1;
        continue;
      }
      if (ch === "'" || ch === '"') {
        const str = readStringLiteral(text, i, len);
        if (!str.closed) return null;
        value += str.value;
        i = str.end;
        sawString = true;
        expectOperand = false;
        continue;
      }
      if (ch === '`') {
        const tpl = readNoSubTemplate(text, i, len);
        if (!tpl) return null;
        value += tpl.value;
        i = tpl.end;
        sawString = true;
        expectOperand = false;
        continue;
      }
      return null;
    }
    if (ch === ')') {
      if (parenDepth === 0) return null;
      parenDepth -= 1;
      i += 1;
      continue;
    }
    if (ch === '+') {
      i += 1;
      expectOperand = true;
      continue;
    }
    return null;
  }
  if (!sawString || expectOperand || parenDepth !== 0) return null;
  return { ok: true, value };
}

function parseCallArgs(source, openParen, len) {
  const args = [];
  let i = openParen + 1;
  let argStart = i;
  let parenDepth = 1;
  let bracketDepth = 0;
  let braceDepth = 0;
  const tplStack = [];
  let pKind = 'punct';
  let pVal = '(';

  function pushArg(endPos) {
    const raw = source.slice(argStart, endPos);
    const trimmed = stripCommentsAndTrim(raw);
    if (trimmed.length === 0) return;
    args.push({
      start: argStart,
      end: endPos,
      raw,
      trimmed,
      hasViteIgnore: VITE_IGNORE_RE.test(raw),
    });
  }

  while (i < len && parenDepth > 0) {
    const nextNonTrivia = skipTrivia(source, i, len);
    if (nextNonTrivia !== i) {
      i = nextNonTrivia;
      if (i >= len) break;
    }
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
      else braceDepth += 1;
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
      } else if (braceDepth > 0) {
        braceDepth -= 1;
      }
      i += 1;
      pKind = 'punct';
      pVal = '}';
      continue;
    }
    if (c === '[') {
      bracketDepth += 1;
      i += 1;
      pKind = 'punct';
      pVal = '[';
      continue;
    }
    if (c === ']') {
      if (bracketDepth > 0) bracketDepth -= 1;
      i += 1;
      pKind = 'punct';
      pVal = ']';
      continue;
    }
    if (c === '(') {
      parenDepth += 1;
      i += 1;
      pKind = 'punct';
      pVal = '(';
      continue;
    }
    if (c === ')') {
      parenDepth -= 1;
      if (parenDepth === 0) {
        pushArg(i);
        return { args, closeParen: i + 1 };
      }
      i += 1;
      pKind = 'punct';
      pVal = ')';
      continue;
    }
    if (c === ',' && parenDepth === 1 && bracketDepth === 0 && braceDepth === 0 && tplStack.length === 0) {
      pushArg(i);
      argStart = i + 1;
      i += 1;
      pKind = 'punct';
      pVal = ',';
      continue;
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
  return { args, closeParen: len };
}

function parseDynamicImportArg(source, openParen, len) {
  const first = skipTrivia(source, openParen + 1, len);
  if (first >= len) return null;
  const leadingTrivia = source.slice(openParen + 1, first);
  const hasViteIgnore = VITE_IGNORE_RE.test(leadingTrivia);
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
      return { kind: 'literal', specifier: literal, end: afterLiteral, hasViteIgnore };
    }
  }

  const parsed = parseCallArgs(source, openParen, len);
  const firstArg = parsed.args[0];
  if (!firstArg) return null;
  const snippet = firstArg.raw.replace(/\s+/g, ' ').trim().slice(0, 120);
  return {
    kind: 'expression',
    expression: snippet,
    trimmed: firstArg.trimmed,
    hasViteIgnore: hasViteIgnore || firstArg.hasViteIgnore,
    end: parsed.closeParen,
  };
}

function tryMatchMemberChain(text, startPos, len, chain) {
  let cursor = startPos;
  for (let i = 0; i < chain.length; i += 1) {
    cursor = skipTrivia(text, cursor, len);
    if (text[cursor] !== '.') return -1;
    cursor = skipTrivia(text, cursor + 1, len);
    const part = chain[i];
    if (text.slice(cursor, cursor + part.length) !== part) return -1;
    if (isIdentPart(text.charCodeAt(cursor + part.length))) return -1;
    cursor += part.length;
  }
  return cursor;
}

function tryMatchNewTarget(text, afterNew, len, targetNames) {
  const p0 = skipTrivia(text, afterNew, len);
  if (p0 >= len || !isIdentStart(text.charCodeAt(p0))) return null;
  let e0 = p0 + 1;
  while (e0 < len && isIdentPart(text.charCodeAt(e0))) e0 += 1;
  const id0 = text.slice(p0, e0);
  if (targetNames.has(id0)) {
    const open = skipTrivia(text, e0, len);
    if (text[open] === '(') return { name: id0, openParen: open };
  }
  if (GLOBAL_RECEIVERS.has(id0)) {
    const dot = skipTrivia(text, e0, len);
    if (text[dot] === '.') {
      const p1 = skipTrivia(text, dot + 1, len);
      if (p1 < len && isIdentStart(text.charCodeAt(p1))) {
        let e1 = p1 + 1;
        while (e1 < len && isIdentPart(text.charCodeAt(e1))) e1 += 1;
        const id1 = text.slice(p1, e1);
        if (targetNames.has(id1)) {
          const open = skipTrivia(text, e1, len);
          if (text[open] === '(') return { name: id1, openParen: open };
        }
      }
    }
  }
  return null;
}

function findAssignedIdentBefore(text, pos) {
  const windowStart = Math.max(0, pos - 96);
  const prefix = text.slice(windowStart, pos);
  const stripped = stripCommentsAndTrim(prefix);
  const match = /(?:^|[;,{}()[\]])\s*(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:(?:\(\s*)*(?:(?:""|''|``)\s*\+\s*|String\s*\(\s*)*)?$/.exec(stripped);
  return match ? match[1] : null;
}

function findNearestConstStringBefore(text, pos, varName) {
  if (!SIMPLE_IDENT_RE.test(varName)) return null;
  const windowStart = Math.max(0, pos - 512);
  const slice = text.slice(windowStart, pos);
  const declRe = new RegExp(`(?:^|[;,{}\\n\\r])\\s*(?:const|let|var)\\s+${varName.replace(/\$/g, '\\$')}\\s*=\\s*`, 'g');
  let lastMatch = null;
  let m;
  while ((m = declRe.exec(slice)) !== null) {
    lastMatch = m;
  }
  if (!lastMatch) return null;
  const rhsStart = lastMatch.index + lastMatch[0].length;
  let scan = rhsStart;
  while (scan < slice.length) {
    const ch = slice[scan];
    if (ch === ';' || ch === ',' || ch === '\n' || ch === '\r' || ch === '}' || ch === ')') break;
    if (ch === "'" || ch === '"') {
      scan = readStringLiteral(slice, scan, slice.length).end;
      continue;
    }
    if (ch === '`') {
      const tpl = readNoSubTemplate(slice, scan, slice.length);
      if (!tpl) return null;
      scan = tpl.end;
      continue;
    }
    scan += 1;
  }
  const between = slice.slice(scan);
  const reassignRe = new RegExp(`\\b${varName.replace(/\$/g, '\\$')}\\s*=(?!=)`);
  if (reassignRe.test(between)) return null;
  const evaluated = tryEvalStaticStringExpr(slice.slice(rhsStart, scan));
  return evaluated ? evaluated.value : null;
}

function isSimpleUrlWrapper(outerArgRaw, innerRaw, innerStartRel, innerEndRel) {
  const before = stripCommentsAndTrim(outerArgRaw.slice(0, innerStartRel)).replace(/\s+/g, '');
  const after = stripCommentsAndTrim(outerArgRaw.slice(innerEndRel)).replace(/\s+/g, '');
  if (
    before === '' ||
    before === '""+' ||
    before === "''+" ||
    before === '``+' ||
    before === 'String(' ||
    before === '(' ||
    before === '""+(' ||
    before === "''+("
  ) {
    if (
      after === '' ||
      after === '.href' ||
      after === '.toString()' ||
      after === ')' ||
      after === '.href)' ||
      after === '.toString())' ||
      after === '+""' ||
      after === "+''" ||
      after === '.href+""' ||
      after === ".href+''"
    ) {
      return Boolean(innerRaw);
    }
  }
  return false;
}

function extractWorkerType(arg1) {
  if (!arg1) return 'classic';
  const compact = collapseSpacesOutsideStrings(arg1.trimmed);
  const m = /\btype\s*:\s*(['"`])([a-zA-Z0-9_-]+)\1/.exec(compact);
  return m ? m[2] : 'unknown';
}

function classifyUrlBase(arg1) {
  if (!arg1) return { baseKind: 'none' };
  const trimmed = arg1.trimmed;
  const compact = collapseSpacesOutsideStrings(trimmed);
  const lit = tryEvalStaticStringExpr(trimmed);
  if (lit) return { baseKind: 'literal', baseLiteral: lit.value };

  if (
    compact === 'import.meta.url' ||
    compact === 'import.meta.url.toString()' ||
    compact === 'String(import.meta.url)'
  ) {
    return { baseKind: 'import_meta_url' };
  }
  if (
    compact === 'self.location.href' ||
    compact === 'self.location' ||
    compact === 'self.location.toString()' ||
    compact === 'String(self.location)'
  ) {
    return { baseKind: 'self_location' };
  }
  if (
    compact === 'self.location.origin' ||
    compact === 'window.location.origin' ||
    compact === 'location.origin' ||
    compact === 'globalThis.location.origin'
  ) {
    return { baseKind: 'origin' };
  }
  if (
    compact === 'document.baseURI' ||
    compact === 'document.URL' ||
    compact === 'window.location.href' ||
    compact === 'window.location' ||
    compact === 'location.href' ||
    compact === 'location' ||
    compact === 'globalThis.location.href' ||
    compact === 'globalThis.location' ||
    compact === 'String(location)' ||
    compact === 'String(window.location)' ||
    (compact.includes('document.currentScript') && compact.includes('document.baseURI'))
  ) {
    return { baseKind: 'document_base' };
  }

  // Nested `new URL('<rel>', <base>)` used as the base argument.
  const nestedMatch = /^new (?:(?:globalThis|window|self)\.)?URL\(([\s\S]*)\)(?:\.href|\.toString\(\))?$/.exec(compact);
  if (nestedMatch) {
    const innerParsed = parseCallArgs(trimmed, trimmed.indexOf('('), trimmed.length);
    if (innerParsed.args.length === 2) {
      const subLit = tryEvalStaticStringExpr(innerParsed.args[0].trimmed);
      const innerBase = classifyUrlBase(innerParsed.args[1]);
      if (subLit && innerBase.baseKind === 'import_meta_url') {
        return { baseKind: 'import_meta_url_sub', baseSubPath: subLit.value };
      }
      if (subLit && innerBase.baseKind === 'document_base') {
        return { baseKind: 'document_base_sub', baseSubPath: subLit.value };
      }
      if (subLit && innerBase.baseKind === 'self_location') {
        return { baseKind: 'self_location_sub', baseSubPath: subLit.value };
      }
      if (subLit && innerBase.baseKind === 'literal') {
        try {
          return { baseKind: 'literal', baseLiteral: new URL(subLit.value, innerBase.baseLiteral).href };
        } catch (_err) {
          // Fall through to expression
        }
      }
    }
  }

  return { baseKind: 'expression', baseExpression: trimmed.slice(0, 120) };
}

function scanModuleGraph(source, { includeUrls = false } = {}) {
  const staticImports = [];
  const staticImportEntries = [];
  const dynamicImports = [];
  const dynamicImportEntries = [];
  const dynamicExpressions = [];
  const urlCalls = [];
  const workerCalls = [];
  const importMetaResolves = [];
  const importScriptsCalls = [];
  const constStringBindings = new Map();
  const ambiguousStringBindings = new Set();
  const indicatorFlags = {
    workerGlobalScope: false,
    attachChunkWorkerEndpoint: false,
    selfOnMessage: false,
    selfPostMessage: false,
    importScripts: false,
    parentPort: false,
    isNodeRuntimeGuard: false,
  };
  let hasTopLevelAwait = false;
  let sawProcessVersionsNode = false;
  let sawTypeofWindowUndefined = false;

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
  let prevPrevKind = 'none';
  let prevPrevValue = '';

  const URL_TARGETS = new Set(['URL']);
  const WORKER_TARGETS = new Set(['Worker', 'SharedWorker']);

  function setPrev(kind, value) {
    prevPrevKind = prevKind;
    prevPrevValue = prevValue;
    prevKind = kind;
    prevValue = value;
  }

  while (i < len) {
    i = skipTrivia(text, i, len);
    if (i >= len) break;

    const ch = text[i];
    const code = text.charCodeAt(i);

    if (ch === "'" || ch === '"') {
      i = readStringLiteral(text, i, len).end;
      setPrev('value', '');
      continue;
    }

    if (ch === '`') {
      const r = skipTemplateChunk(text, i + 1, len, templateStack);
      i = r.end;
      setPrev(r.closed ? 'value' : 'template_open', '');
      continue;
    }

    if (ch === '/' && canStartRegex(prevKind, prevValue)) {
      i = skipRegexLiteral(text, i, len);
      setPrev('value', '');
      continue;
    }

    if (ch === '{') {
      if (templateStack.length > 0) templateStack[templateStack.length - 1] += 1;
      else braceDepth += 1;
      i += 1;
      setPrev('punct', '{');
      continue;
    }

    if (ch === '}') {
      if (templateStack.length > 0) {
        if (templateStack[templateStack.length - 1] === 0) {
          templateStack.pop();
          const r = skipTemplateChunk(text, i + 1, len, templateStack);
          i = r.end;
          setPrev(r.closed ? 'value' : 'template_open', '');
          continue;
        }
        templateStack[templateStack.length - 1] -= 1;
      } else if (braceDepth > 0) {
        braceDepth -= 1;
      }
      i += 1;
      setPrev('punct', '}');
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

      if (includeUrls && !precededByMember) {
        if (ident === 'WorkerGlobalScope') indicatorFlags.workerGlobalScope = true;
        else if (ident === 'attachChunkWorkerEndpoint') indicatorFlags.attachChunkWorkerEndpoint = true;
        else if (ident === 'parentPort') indicatorFlags.parentPort = true;
        else if (ident === 'isNodeRuntime') indicatorFlags.isNodeRuntimeGuard = true;
        else if (ident === 'process') {
          if (tryMatchMemberChain(text, i, len, ['versions', 'node']) > 0) {
            sawProcessVersionsNode = true;
          }
        } else if (ident === 'typeof') {
          const wPos = skipTrivia(text, i, len);
          if (text.slice(wPos, wPos + 6) === 'window' && !isIdentPart(text.charCodeAt(wPos + 6))) {
            sawTypeofWindowUndefined = true;
          }
        } else if ((ident === 'self' || ident === 'globalThis') && nextChar === '.') {
          const mPos = skipTrivia(text, nextPos + 1, len);
          if (text.slice(mPos, mPos + 9) === 'onmessage' && !isIdentPart(text.charCodeAt(mPos + 9))) {
            const eq = skipTrivia(text, mPos + 9, len);
            if (text[eq] === '=' && text[eq + 1] !== '=') indicatorFlags.selfOnMessage = true;
          } else if (text.slice(mPos, mPos + 11) === 'postMessage' && !isIdentPart(text.charCodeAt(mPos + 11))) {
            const op = skipTrivia(text, mPos + 11, len);
            if (text[op] === '(') indicatorFlags.selfPostMessage = true;
          } else if (text.slice(mPos, mPos + 17) === 'WorkerGlobalScope' && !isIdentPart(text.charCodeAt(mPos + 17))) {
            indicatorFlags.workerGlobalScope = true;
          }
        } else if (ident === 'const' || ident === 'let' || ident === 'var') {
          // Track unambiguous simple string bindings like `const spec = 'node:' + 'worker_threads'`
          if (isIdentStart(text.charCodeAt(nextPos))) {
            let idEnd = nextPos + 1;
            while (idEnd < len && isIdentPart(text.charCodeAt(idEnd))) idEnd += 1;
            const varName = text.slice(nextPos, idEnd);
            const eqPos = skipTrivia(text, idEnd, len);
            if (text[eqPos] === '=' && text[eqPos + 1] !== '=') {
              const rhsStart = skipTrivia(text, eqPos + 1, len);
              const rc = text[rhsStart];
              if (rc === "'" || rc === '"' || rc === '`') {
                let scan = rhsStart;
                while (scan < len) {
                  const sc = text[scan];
                  if (sc === ';' || sc === ',' || sc === '\n' || sc === '\r' || sc === '}' || sc === ')') break;
                  if (sc === "'" || sc === '"') {
                    scan = readStringLiteral(text, scan, len).end;
                    continue;
                  }
                  if (sc === '`') {
                    const tpl = readNoSubTemplate(text, scan, len);
                    if (!tpl) {
                      scan = rhsStart;
                      break;
                    }
                    scan = tpl.end;
                    continue;
                  }
                  scan += 1;
                }
                const evaluated = scan > rhsStart ? tryEvalStaticStringExpr(text.slice(rhsStart, scan)) : null;
                if (evaluated && !ambiguousStringBindings.has(varName)) {
                  if (constStringBindings.has(varName) && constStringBindings.get(varName) !== evaluated.value) {
                    constStringBindings.delete(varName);
                    ambiguousStringBindings.add(varName);
                  } else {
                    constStringBindings.set(varName, evaluated.value);
                  }
                } else {
                  constStringBindings.delete(varName);
                  ambiguousStringBindings.add(varName);
                }
              } else {
                constStringBindings.delete(varName);
                ambiguousStringBindings.add(varName);
              }
            }
          }
        }
      }

      if (ident === 'await' && atTopLevel && !precededByMember && !followedByColon) {
        hasTopLevelAwait = true;
      } else if (ident === 'new' && includeUrls && !precededByMember && !followedByColon) {
        const urlHit = tryMatchNewTarget(text, i, len, URL_TARGETS);
        if (urlHit) {
          const parsed = parseCallArgs(text, urlHit.openParen, len);
          urlCalls.push({
            start,
            end: parsed.closeParen,
            openParen: urlHit.openParen,
            args: parsed.args,
          });
        } else {
          const workerHit = tryMatchNewTarget(text, i, len, WORKER_TARGETS);
          if (workerHit) {
            const parsed = parseCallArgs(text, workerHit.openParen, len);
            workerCalls.push({
              start,
              end: parsed.closeParen,
              ctor: workerHit.name,
              args: parsed.args,
            });
          }
        }
      } else if (
        includeUrls &&
        ident === 'importScripts' &&
        nextChar === '(' &&
        !followedByColon &&
        (!precededByMember || (prevPrevKind === 'ident' && (prevPrevValue === 'self' || prevPrevValue === 'globalThis')))
      ) {
        indicatorFlags.importScripts = true;
        const parsed = parseCallArgs(text, nextPos, len);
        importScriptsCalls.push({ start, end: parsed.closeParen, args: parsed.args });
      } else if (ident === 'import' && !precededByMember && !followedByColon) {
        if (nextChar === '(') {
          const parsed = parseDynamicImportArg(text, nextPos, len);
          if (parsed) {
            if (parsed.kind === 'literal') {
              dynamicImports.push(parsed.specifier);
              if (includeUrls) {
                dynamicImportEntries.push({
                  specifier: parsed.specifier,
                  offset: start,
                  hasViteIgnore: parsed.hasViteIgnore,
                  via: 'literal',
                });
              }
            } else {
              dynamicExpressions.push({
                expression: parsed.expression,
                ...(includeUrls ? { trimmed: parsed.trimmed, hasViteIgnore: parsed.hasViteIgnore, offset: start } : {}),
              });
            }
          }
          i = nextPos + 1;
          setPrev('punct', '(');
          continue;
        }
        if (includeUrls && nextChar === '.') {
          const resEnd = tryMatchMemberChain(text, i, len, ['meta', 'resolve']);
          if (resEnd > 0) {
            const op = skipTrivia(text, resEnd, len);
            if (text[op] === '(') {
              const parsed = parseCallArgs(text, op, len);
              importMetaResolves.push({ start, end: parsed.closeParen, args: parsed.args });
            }
          }
        }
        if (atTopLevel && nextChar !== '.') {
          if (nextChar === "'" || nextChar === '"') {
            const str = readStringLiteral(text, nextPos, len);
            staticImports.push(str.value);
            if (includeUrls) staticImportEntries.push({ specifier: str.value, offset: start });
            i = str.end;
            setPrev('value', '');
            continue;
          }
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
                if (includeUrls) staticImportEntries.push({ specifier: fromHit.specifier, offset: fromHit.offset });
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
            setPrev('value', '');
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
            if (includeUrls) staticImportEntries.push({ specifier: fromHit.specifier, offset: fromHit.offset });
            i = fromHit.end;
            setPrev('value', '');
            continue;
          }
        } else if (nextChar === '{') {
          const afterBrace = skipBalancedBraces(text, nextPos, len);
          const fromHit = tryReadFromClause(text, afterBrace, len);
          if (fromHit) {
            staticImports.push(fromHit.specifier);
            if (includeUrls) staticImportEntries.push({ specifier: fromHit.specifier, offset: fromHit.offset });
            i = fromHit.end;
            setPrev('value', '');
            continue;
          }
        }
      }

      setPrev('ident', ident);
      continue;
    }

    if (code >= 48 && code <= 57) {
      i += 1;
      while (i < len && (isIdentPart(text.charCodeAt(i)) || text[i] === '.')) i += 1;
      setPrev('value', '');
      continue;
    }

    const punct = readPunct(text, i, len);
    i += punct.length;
    setPrev('punct', punct);
  }

  if (!includeUrls) {
    return {
      staticImports,
      dynamicImports,
      dynamicExpressions,
      hasTopLevelAwait,
    };
  }

  if (sawProcessVersionsNode && sawTypeofWindowUndefined) {
    indicatorFlags.isNodeRuntimeGuard = true;
  }

  // Promote static string concat / unambiguous const `node:*` bindings in dynamic import expressions.
  const unresolvedDynamicExpressions = [];
  for (let idx = 0; idx < dynamicExpressions.length; idx += 1) {
    const item = dynamicExpressions[idx];
    const trimmed = item.trimmed || item.expression;
    const evalLit = tryEvalStaticStringExpr(trimmed);
    if (evalLit) {
      dynamicImportEntries.push({
        specifier: evalLit.value,
        offset: item.offset,
        hasViteIgnore: Boolean(item.hasViteIgnore),
        via: 'static_concat',
      });
      continue;
    }
    const compact = collapseSpacesOutsideStrings(trimmed);
    if (SIMPLE_IDENT_RE.test(compact)) {
      const bound = constStringBindings.has(compact)
        ? constStringBindings.get(compact)
        : findNearestConstStringBefore(text, item.offset, compact);
      if (bound !== null && NODE_BUILTIN_RE.test(bound)) {
        dynamicImportEntries.push({
          specifier: bound,
          offset: item.offset,
          hasViteIgnore: Boolean(item.hasViteIgnore),
          via: 'const_binding',
        });
        continue;
      }
    }
    unresolvedDynamicExpressions.push({
      expression: item.expression,
      hasViteIgnore: Boolean(item.hasViteIgnore),
      offset: item.offset,
    });
  }

  // Analyze nesting among `new URL(...)` calls.
  for (let idx = 0; idx < urlCalls.length; idx += 1) {
    const call = urlCalls[idx];
    call.inWorkerCtor = false;
    call.consumedByWorkerVar = false;
    call.isBaseSubUrl = false;
    call.isWrapperAround = null;
    call.specLit = call.args[0] ? tryEvalStaticStringExpr(call.args[0].trimmed) : null;
    call.baseInfo = classifyUrlBase(call.args[1]);
  }
  for (let a = 0; a < urlCalls.length; a += 1) {
    const outer = urlCalls[a];
    const outerArg0 = outer.args[0];
    const outerArg1 = outer.args[1];
    for (let b = 0; b < urlCalls.length; b += 1) {
      if (a === b) continue;
      const inner = urlCalls[b];
      if (outerArg1 && inner.start >= outerArg1.start && inner.end <= outerArg1.end) {
        inner.isBaseSubUrl = true;
      }
      if (
        outerArg0 &&
        !outer.specLit &&
        inner.start >= outerArg0.start &&
        inner.end <= outerArg0.end &&
        isSimpleUrlWrapper(
          outerArg0.raw,
          text.slice(inner.start, inner.end),
          inner.start - outerArg0.start,
          inner.end - outerArg0.start
        )
      ) {
        outer.isWrapperAround = inner;
      }
    }
  }

  function unwrapUrlCall(call) {
    let cur = call;
    const seen = new Set();
    while (cur && cur.isWrapperAround && !seen.has(cur)) {
      seen.add(cur);
      cur = cur.isWrapperAround;
    }
    return cur;
  }

  // Map unambiguous `const u = new URL(...)` bindings for `new Worker(u)`.
  const varToUrlCall = new Map();
  const ambiguousUrlVars = new Set();
  for (let idx = 0; idx < urlCalls.length; idx += 1) {
    const call = urlCalls[idx];
    if (call.isBaseSubUrl) continue;
    const ident = findAssignedIdentBefore(text, call.start);
    if (!ident || ambiguousUrlVars.has(ident)) continue;
    if (varToUrlCall.has(ident)) {
      varToUrlCall.delete(ident);
      ambiguousUrlVars.add(ident);
    } else {
      varToUrlCall.set(ident, call);
    }
  }

  // Resolve `new Worker(...)` and `new SharedWorker(...)`.
  const workerRefs = [];
  const dynamicWorkerExpressions = [];
  for (let idx = 0; idx < workerCalls.length; idx += 1) {
    const wc = workerCalls[idx];
    const workerType = extractWorkerType(wc.args[1]);
    const arg0 = wc.args[0];
    if (!arg0) {
      dynamicWorkerExpressions.push({ expression: '', workerType, offset: wc.start });
      continue;
    }
    const lit = tryEvalStaticStringExpr(arg0.trimmed);
    if (lit) {
      workerRefs.push({
        ctor: wc.ctor,
        kind: 'worker_string',
        specifier: lit.value,
        baseInfo: { baseKind: 'worker_string_base' },
        workerType,
        offset: wc.start,
      });
      continue;
    }

    const innerCalls = [];
    for (let u = 0; u < urlCalls.length; u += 1) {
      const uc = urlCalls[u];
      if (uc.start >= arg0.start && uc.end <= arg0.end) {
        uc.inWorkerCtor = true;
        if (!uc.isWrapperAround && !uc.isBaseSubUrl) {
          innerCalls.push(uc);
        }
      }
    }
    if (innerCalls.length > 0) {
      let emittedLiteral = false;
      for (let k = 0; k < innerCalls.length; k += 1) {
        const leaf = innerCalls[k];
        if (leaf.specLit) {
          workerRefs.push({
            ctor: wc.ctor,
            kind: 'worker_url',
            specifier: leaf.specLit.value,
            baseInfo: leaf.baseInfo,
            workerType,
            offset: leaf.start,
          });
          emittedLiteral = true;
        }
      }
      if (!emittedLiteral) {
        dynamicWorkerExpressions.push({
          expression: arg0.trimmed.slice(0, 120),
          workerType,
          offset: wc.start,
        });
      }
      continue;
    }

    const compact = collapseSpacesOutsideStrings(arg0.trimmed);
    if (compact === 'self.location.href' || compact === 'self.location') {
      workerRefs.push({
        ctor: wc.ctor,
        kind: 'self_location_worker',
        specifier: compact,
        baseInfo: { baseKind: 'self_location' },
        workerType,
        offset: wc.start,
      });
      continue;
    }

    const varMatch = /^(?:(?:""|''|``)\+)?([A-Za-z_$][A-Za-z0-9_$]*)(?:\.href|\.toString\(\))?$/.exec(compact) ||
      /^String\(([A-Za-z_$][A-Za-z0-9_$]*)\)$/.exec(compact);
    if (varMatch && varToUrlCall.has(varMatch[1])) {
      const boundCall = varToUrlCall.get(varMatch[1]);
      boundCall.consumedByWorkerVar = true;
      const leaf = unwrapUrlCall(boundCall);
      if (leaf && leaf.specLit) {
        leaf.consumedByWorkerVar = true;
        workerRefs.push({
          ctor: wc.ctor,
          kind: 'worker_url_var',
          specifier: leaf.specLit.value,
          baseInfo: leaf.baseInfo,
          workerType,
          offset: wc.start,
        });
        continue;
      }
    }

    dynamicWorkerExpressions.push({
      expression: arg0.trimmed.slice(0, 120),
      workerType,
      offset: wc.start,
    });
  }

  // Remaining standalone `new URL(...)` calls.
  const urlRefs = [];
  const dynamicUrlExpressions = [];
  for (let idx = 0; idx < urlCalls.length; idx += 1) {
    const uc = urlCalls[idx];
    if (uc.inWorkerCtor || uc.consumedByWorkerVar || uc.isWrapperAround || uc.isBaseSubUrl) continue;
    if (!uc.args[0]) continue;
    if (uc.specLit) {
      urlRefs.push({
        kind: 'url',
        specifier: uc.specLit.value,
        baseInfo: uc.baseInfo,
        offset: uc.start,
      });
    } else {
      dynamicUrlExpressions.push({
        expression: uc.args[0].trimmed.slice(0, 120),
        baseExpression: uc.args[1] ? uc.args[1].trimmed.slice(0, 80) : null,
        offset: uc.start,
      });
    }
  }

  for (let idx = 0; idx < importMetaResolves.length; idx += 1) {
    const rc = importMetaResolves[idx];
    const arg0 = rc.args[0];
    if (!arg0) continue;
    const lit = tryEvalStaticStringExpr(arg0.trimmed);
    if (lit) {
      urlRefs.push({
        kind: 'import_meta_resolve',
        specifier: lit.value,
        baseInfo: { baseKind: 'import_meta_url' },
        offset: rc.start,
      });
    } else {
      dynamicUrlExpressions.push({
        expression: arg0.trimmed.slice(0, 120),
        baseExpression: 'import.meta.url',
        offset: rc.start,
      });
    }
  }

  const importScriptsRefs = [];
  for (let idx = 0; idx < importScriptsCalls.length; idx += 1) {
    const sc = importScriptsCalls[idx];
    for (let a = 0; a < sc.args.length; a += 1) {
      const arg = sc.args[a];
      const lit = tryEvalStaticStringExpr(arg.trimmed);
      if (lit) {
        importScriptsRefs.push({
          kind: 'import_scripts',
          specifier: lit.value,
          baseInfo: { baseKind: 'self_location' },
          offset: arg.start,
        });
      } else {
        dynamicUrlExpressions.push({
          expression: arg.trimmed.slice(0, 120),
          baseExpression: 'self.location',
          offset: arg.start,
        });
      }
    }
  }

  return {
    staticImports,
    staticImportEntries,
    dynamicImports,
    dynamicImportEntries,
    dynamicExpressions: unresolvedDynamicExpressions,
    workerRefs,
    dynamicWorkerExpressions,
    urlRefs,
    dynamicUrlExpressions,
    importScriptsRefs,
    indicatorFlags,
    hasTopLevelAwait,
  };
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
  return scanModuleGraph(source, { includeUrls: false });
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

function parseHtmlDocument(htmlSource) {
  const stripped = String(htmlSource || '').replace(/<!--[\s\S]*?-->/g, '');
  const moduleScripts = [];
  const inlineModuleScripts = [];
  const classicScripts = [];
  const modulePreloads = [];
  const stylesheets = [];
  const importMap = Object.create(null);
  let baseHref = null;

  const baseRe = /<base\b([^>]*?)\/?>/gi;
  let match;
  while ((match = baseRe.exec(stripped)) !== null) {
    const attrs = parseHtmlAttributes(match[1]);
    if (typeof attrs.href === 'string' && attrs.href.trim().length > 0) {
      baseHref = attrs.href.trim();
      break;
    }
  }

  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  while ((match = scriptRe.exec(stripped)) !== null) {
    const attrs = parseHtmlAttributes(match[1]);
    const type = String(attrs.type || '').trim().toLowerCase();
    const src = typeof attrs.src === 'string' ? attrs.src.trim() : '';
    if (type === 'module') {
      if (src) {
        moduleScripts.push(src);
      } else if (match[2] && match[2].trim().length > 0) {
        inlineModuleScripts.push(match[2]);
      }
    } else if (type === 'importmap' && !src && match[2]) {
      try {
        const parsed = JSON.parse(match[2]);
        if (parsed && isPlainObject(parsed) && isPlainObject(parsed.imports)) {
          const keys = Object.keys(parsed.imports);
          for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            if (!DANGEROUS_KEYS.has(k) && typeof parsed.imports[k] === 'string' && parsed.imports[k].trim()) {
              importMap[k] = parsed.imports[k].trim();
            }
          }
        }
      } catch (_err) {
        // Ignore malformed inline importmap
      }
    } else if (!type || type === 'text/javascript' || type === 'application/javascript') {
      if (src) classicScripts.push(src);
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

  return {
    baseHref,
    moduleScripts,
    inlineModuleScripts,
    classicScripts,
    modulePreloads,
    stylesheets,
    importMap,
  };
}

/**
 * Extract module script tags, inline module scripts, modulepreload links, and
 * stylesheet links from an HTML document, ignoring HTML comments.
 */
export function parseHtmlEntry(htmlSource) {
  const doc = parseHtmlDocument(htmlSource);
  return {
    moduleScripts: doc.moduleScripts,
    inlineModuleScripts: doc.inlineModuleScripts,
    modulePreloads: doc.modulePreloads,
    stylesheets: doc.stylesheets,
  };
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

function normalizeConfiguredBase(rawBase) {
  if (rawBase === undefined || rawBase === null) {
    return { ok: true, display: './', absPrefix: null };
  }
  if (typeof rawBase !== 'string') return fail('invalid_base', { base: rawBase });
  const trimmed = rawBase.trim();
  if (!trimmed || trimmed.includes('\0') || trimmed.includes('?') || trimmed.includes('#')) {
    return fail('invalid_base', { base: rawBase });
  }
  if (trimmed === '.' || trimmed === './') {
    return { ok: true, display: './', absPrefix: null };
  }
  if (trimmed === '/') {
    return { ok: true, display: '/', absPrefix: '/' };
  }
  if (trimmed.startsWith('/')) {
    const normalized = path.posix.normalize(trimmed);
    if (normalized.startsWith('/..') || normalized.includes('/../')) {
      return fail('invalid_base', { base: rawBase });
    }
    const withTrailing = normalized.endsWith('/') ? normalized : `${normalized}/`;
    return { ok: true, display: withTrailing, absPrefix: withTrailing };
  }
  return fail('invalid_base', { base: rawBase });
}

function lookupImportMap(specifier, importMap) {
  if (!importMap) return null;
  if (hasOwn(importMap, specifier)) return importMap[specifier];
  const keys = Object.keys(importMap).sort((a, b) => b.length - a.length || compareStrings(a, b));
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (k.endsWith('/') && specifier.startsWith(k)) {
      return importMap[k] + specifier.slice(k.length);
    }
  }
  return null;
}

function resolveSubBaseDir(rootAbs, baseDir, subPath, absPrefix) {
  const clean = String(subPath || '').trim().split('#')[0].split('?')[0];
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch (_err) {
    decoded = clean;
  }
  if (decoded.includes('\0')) return { ok: false, kind: 'invalid_url', reason: 'null_byte_in_specifier' };
  const treatAsDir = decoded === '' || decoded === '.' || decoded === '..' || decoded.endsWith('/') || decoded.endsWith('/.') || decoded.endsWith('/..');
  let targetAbs;
  if (decoded.startsWith('/')) {
    const stripped = stripAbsBasePrefix(decoded, absPrefix);
    if (!stripped.ok) return stripped;
    targetAbs = path.resolve(rootAbs, stripped.rel);
  } else {
    targetAbs = path.resolve(rootAbs, baseDir, decoded);
  }
  const dirAbs = treatAsDir ? targetAbs : path.dirname(targetAbs);
  const rel = path.relative(rootAbs, dirAbs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return { ok: false, kind: 'outside_root', reason: 'base_path_traversal_rejected' };
  }
  return { ok: true, dir: rel === '' ? '.' : toPosix(rel) };
}

function stripAbsBasePrefix(decodedPath, absPrefix) {
  if (!absPrefix || absPrefix === '/') {
    return { ok: true, rel: decodedPath.replace(/^\/+/, '') };
  }
  const noTrail = absPrefix.slice(0, -1);
  if (decodedPath === noTrail) return { ok: true, rel: '' };
  if (decodedPath.startsWith(absPrefix)) {
    return { ok: true, rel: decodedPath.slice(absPrefix.length) };
  }
  return { ok: false, kind: 'missing', resolved: decodedPath, reason: 'outside_configured_base' };
}

function resolveArtifactTargetAgainstDir(rootAbs, rootReal, baseDir, rawSpecifier, { allowDirectory, absPrefix, fromOrigin }) {
  const spec = String(rawSpecifier || '').trim();
  if (!spec) return { kind: 'invalid_url', specifier: rawSpecifier, reason: 'empty_specifier' };
  const clean = spec.split('#')[0].split('?')[0];
  if (!clean) return { kind: 'self_query', specifier: rawSpecifier };
  let decoded = clean;
  try {
    decoded = decodeURIComponent(clean);
  } catch (_err) {
    decoded = clean;
  }
  if (decoded.includes('\0') || spec.includes('\0')) {
    return { kind: 'invalid_url', specifier: rawSpecifier, reason: 'null_byte_in_specifier' };
  }

  let targetAbs;
  if (decoded.startsWith('/') || fromOrigin) {
    const asRoot = decoded.startsWith('/') ? decoded : `/${decoded}`;
    const stripped = stripAbsBasePrefix(asRoot, absPrefix);
    if (!stripped.ok) {
      return { kind: 'missing', specifier: rawSpecifier, resolved: stripped.resolved, reason: stripped.reason };
    }
    targetAbs = path.resolve(rootAbs, stripped.rel);
  } else {
    targetAbs = path.resolve(rootAbs, baseDir, decoded);
  }

  const lexicalRel = path.relative(rootAbs, targetAbs);
  if (lexicalRel.startsWith('..') || path.isAbsolute(lexicalRel)) {
    return { kind: 'outside_root', specifier: rawSpecifier, reason: 'path_traversal_rejected' };
  }

  try {
    if (!fs.existsSync(targetAbs)) {
      return { kind: 'missing', specifier: rawSpecifier, resolved: toPosix(lexicalRel) || '.' };
    }
    const st = fs.statSync(targetAbs);
    const isRootDir = lexicalRel === '';
    if (!isRootDir && !isInsideRoot(rootReal, targetAbs)) {
      return { kind: 'outside_root', specifier: rawSpecifier, reason: 'symlink_outside_root' };
    }
    if (st.isFile()) {
      return { kind: 'file', file: toPosix(lexicalRel) };
    }
    if (allowDirectory && st.isDirectory()) {
      return { kind: 'directory', dir: toPosix(lexicalRel) || '.' };
    }
    return { kind: 'missing', specifier: rawSpecifier, resolved: toPosix(lexicalRel) || '.', reason: 'target_is_not_file' };
  } catch (_err) {
    return { kind: 'missing', specifier: rawSpecifier, resolved: toPosix(lexicalRel) || '.' };
  }
}

function classifySpecifierScheme(rawSpecifier) {
  const spec = String(rawSpecifier || '').trim();
  if (!spec) return { kind: 'invalid_url', specifier: rawSpecifier, reason: 'empty_specifier' };
  if (spec.includes('\0')) return { kind: 'invalid_url', specifier: rawSpecifier, reason: 'null_byte_in_specifier' };
  if (NODE_BUILTIN_RE.test(spec)) return { kind: 'node_builtin', specifier: spec };
  if (spec.startsWith('//')) return { kind: 'external', externalKind: 'protocol_relative', specifier: spec };
  if (ARTIFACT_EXTERNAL_SCHEME_RE.test(spec)) return { kind: 'external', externalKind: 'url_scheme', specifier: spec };
  return null;
}

function walkArtifactFiles(rootAbs, rootReal) {
  const htmlFiles = [];
  const jsFiles = [];
  const symlinkEscapes = [];
  const visitedDirs = new Set([rootReal]);
  const stack = [rootAbs];

  while (stack.length > 0) {
    const dir = stack.pop();
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const abs = path.join(dir, entry.name);
      const rel = toPosix(path.relative(rootAbs, abs));
      if (entry.isSymbolicLink()) {
        let real;
        try {
          real = fs.realpathSync(abs);
        } catch (_err) {
          symlinkEscapes.push({ file: rel, reason: 'dangling_symlink' });
          continue;
        }
        const relReal = path.relative(rootReal, real);
        if (relReal.startsWith('..') || path.isAbsolute(relReal)) {
          symlinkEscapes.push({ file: rel, reason: 'symlink_outside_root' });
          continue;
        }
        const st = fs.statSync(real);
        if (st.isDirectory()) {
          if (!visitedDirs.has(real)) {
            visitedDirs.add(real);
            stack.push(abs);
          }
        } else if (st.isFile()) {
          if (entry.name.toLowerCase().endsWith('.html')) htmlFiles.push(rel);
          else if (JS_EXT_RE.test(entry.name)) jsFiles.push(rel);
        }
        continue;
      }
      if (entry.isDirectory()) {
        const real = fs.realpathSync(abs);
        if (!visitedDirs.has(real)) {
          visitedDirs.add(real);
          stack.push(abs);
        }
      } else if (entry.isFile()) {
        if (entry.name.toLowerCase().endsWith('.html')) htmlFiles.push(rel);
        else if (JS_EXT_RE.test(entry.name)) jsFiles.push(rel);
      }
    }
  }

  htmlFiles.sort(compareStrings);
  jsFiles.sort(compareStrings);
  symlinkEscapes.sort((a, b) => compareStrings(a.file, b.file));
  return { htmlFiles, jsFiles, symlinkEscapes };
}

function detectWorkerIndicators(relFile, scanned) {
  const out = [];
  if (isWorkerLikePath(relFile)) out.push('filename_worker');
  if (scanned.indicatorFlags.workerGlobalScope) out.push('worker_global_scope');
  if (scanned.indicatorFlags.attachChunkWorkerEndpoint) out.push('attach_chunk_worker_endpoint');
  if (scanned.indicatorFlags.selfOnMessage) out.push('self_onmessage');
  if (scanned.indicatorFlags.selfPostMessage) out.push('self_post_message');
  if (scanned.indicatorFlags.importScripts) out.push('import_scripts');
  if (scanned.indicatorFlags.parentPort) out.push('worker_threads_parent_port');
  return out;
}

function detectNodeRuntimeWorkerHelpers(relFile, source, scanned) {
  const helpers = [];
  const hasResolveFn = source.includes('resolveNodeDefaultWorkerUrl');
  const hasNodeFileJoin =
    source.includes('pathToFileURL') &&
    source.includes('fileURLToPath') &&
    (source.includes("'VoxelChunkWorker.js'") || source.includes('"VoxelChunkWorker.js"'));
  if (hasResolveFn || hasNodeFileJoin) {
    const guarded = Boolean(scanned.indicatorFlags.isNodeRuntimeGuard);
    helpers.push({
      from: relFile,
      target: 'VoxelChunkWorker.js',
      guardedByNodeRuntime: guarded,
      note: guarded
        ? 'Node-only default worker_threads URL helper guarded by runtime check; not executed in browsers.'
        : 'Node-only default worker_threads URL helper detected without a recognized isNodeRuntime guard; verify bundle isolation.',
    });
  }
  return helpers;
}

function isWorkerLikePath(relFile) {
  const stem = path.posix.basename(String(relFile || '')).replace(JS_EXT_RE, '');
  return WORKER_STEM_LOWER_RE.test(stem) || WORKER_STEM_CAMEL_RE.test(stem);
}

/**
 * Audit every HTML and JS file in a built artifact directory strictly read-only,
 * verifying HTML entries, static imports/re-exports, dynamic literal imports,
 * `importScripts`, `new Worker`/`new SharedWorker`, `new URL`, and
 * `import.meta.resolve` across worker entries and orphan JS files.
 *
 * Returns `{ ok: true, ... }` when all references resolve cleanly (zero-worker
 * builds such as `dist-pages` pass with `hasWorkerEntry: false` unless
 * `options.requireWorkerEntry` is true).
 *
 * @param {string} distDir
 * @param {{
 *   base?: string,
 *   requireWorkerEntry?: boolean,
 *   strictOrphans?: boolean,
 *   strictDynamicBases?: boolean,
 * }} [options]
 */
export function checkWorkerImports(distDir, options = {}) {
  if (typeof distDir !== 'string' || !distDir.trim() || distDir.includes('\0')) {
    return fail('invalid_dist_dir');
  }
  if (options !== undefined && !isPlainObject(options)) {
    return fail('invalid_options');
  }
  const opts = options || {};
  if (hasDangerousKeysDeep(opts)) return fail('dangerous_key');
  const optKeys = Object.keys(opts);
  for (let i = 0; i < optKeys.length; i += 1) {
    if (!WORKER_CHECK_ALLOWED_OPTIONS.has(optKeys[i])) {
      return fail('invalid_options', { field: optKeys[i] });
    }
  }
  if (opts.requireWorkerEntry !== undefined && typeof opts.requireWorkerEntry !== 'boolean') {
    return fail('invalid_options', { field: 'requireWorkerEntry' });
  }
  if (opts.strictOrphans !== undefined && typeof opts.strictOrphans !== 'boolean') {
    return fail('invalid_options', { field: 'strictOrphans' });
  }
  if (opts.strictDynamicBases !== undefined && typeof opts.strictDynamicBases !== 'boolean') {
    return fail('invalid_options', { field: 'strictDynamicBases' });
  }

  const baseInfo = normalizeConfiguredBase(opts.base);
  if (!baseInfo.ok) return baseInfo;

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
  const { htmlFiles, jsFiles, symlinkEscapes } = walkArtifactFiles(rootAbs, rootReal);

  if (htmlFiles.length === 0 && jsFiles.length === 0 && symlinkEscapes.length === 0) {
    return fail('empty_artifact_dir', {
      dir: toPosix(path.relative(process.cwd(), rootAbs) || '.'),
    });
  }

  const missing = [];
  const outsideRoot = [];
  const unresolvedBare = [];
  const staticNodeBuiltins = [];
  const invalidUrls = [];
  const unresolvedWorkerUrlBases = [];
  const unresolvedUrlBases = [];
  const standaloneWorkerUrlRefs = [];
  const dynamicNodeBuiltins = [];
  const nodeRuntimeWorkerHelpers = [];
  const dynamicImportExpressions = [];
  const dynamicUrlExpressions = [];
  const dynamicWorkerExpressions = [];
  const externalMap = new Map();
  const workerReferences = [];
  const urlReferences = [];
  const seenKeys = new Set();

  function recordOnce(bucket, key, entry) {
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    bucket.push(entry);
  }

  function recordExternal(specifier, externalKind, from, edgeKind) {
    const key = `${externalKind}\0${specifier}`;
    let rec = externalMap.get(key);
    if (!rec) {
      rec = { specifier, kind: externalKind, count: 0, samples: [] };
      externalMap.set(key, rec);
    }
    rec.count += 1;
    if (rec.samples.length < 5) {
      rec.samples.push({ from, edgeKind });
    }
  }

  for (let i = 0; i < symlinkEscapes.length; i += 1) {
    const esc = symlinkEscapes[i];
    recordOnce(outsideRoot, `out\0disk\0${esc.file}`, {
      from: esc.file,
      fromRole: 'artifact_disk',
      edgeKind: 'symlink',
      specifier: esc.file,
      reason: esc.reason,
      line: 1,
    });
  }

  // Parse all HTML entries and merge global importmap keys.
  const mergedImportMap = Object.create(null);
  const htmlRecords = [];
  const htmlSeedJs = new Map(); // htmlFile -> Set<jsFile>
  for (let i = 0; i < htmlFiles.length; i += 1) {
    const htmlFile = htmlFiles[i];
    const htmlDir = path.posix.dirname(htmlFile) === '.' ? '.' : path.posix.dirname(htmlFile);
    const raw = fs.readFileSync(path.join(rootAbs, htmlFile), 'utf8');
    const doc = parseHtmlDocument(raw);
    const mapKeys = Object.keys(doc.importMap);
    for (let k = 0; k < mapKeys.length; k += 1) {
      mergedImportMap[mapKeys[k]] = doc.importMap[mapKeys[k]];
    }
    let resolvedBaseDir = htmlDir;
    let externalBase = false;
    if (doc.baseHref !== null) {
      const scheme = classifySpecifierScheme(doc.baseHref);
      if (scheme && scheme.kind === 'external') {
        externalBase = true;
        resolvedBaseDir = null;
        recordExternal(doc.baseHref, scheme.externalKind, htmlFile, 'html_base');
      } else {
        const sub = resolveSubBaseDir(rootAbs, htmlDir, doc.baseHref, baseInfo.absPrefix);
        if (!sub.ok) {
          recordOnce(outsideRoot, `out\0${htmlFile}\0base\0${doc.baseHref}`, {
            from: htmlFile,
            fromRole: 'html',
            edgeKind: 'html_base',
            specifier: doc.baseHref,
            reason: sub.reason,
            line: 1,
          });
        } else {
          resolvedBaseDir = sub.dir;
        }
      }
    }
    htmlSeedJs.set(htmlFile, new Set());
    htmlRecords.push({
      file: htmlFile,
      htmlDir,
      baseHref: doc.baseHref,
      resolvedBaseDir,
      externalBase,
      doc,
      moduleScripts: [],
      classicScripts: [],
      modulePreloads: [],
      stylesheets: [],
    });
  }

  // Scan every JS file once.
  const jsData = new Map();
  for (let i = 0; i < jsFiles.length; i += 1) {
    const file = jsFiles[i];
    const source = fs.readFileSync(path.join(rootAbs, file), 'utf8');
    const scanned = scanModuleGraph(source, { includeUrls: true });
    const indicators = detectWorkerIndicators(file, scanned);
    const helpers = detectNodeRuntimeWorkerHelpers(file, source, scanned);
    for (let h = 0; h < helpers.length; h += 1) nodeRuntimeWorkerHelpers.push(helpers[h]);
    jsData.set(file, {
      file,
      dir: path.posix.dirname(file) === '.' ? '.' : path.posix.dirname(file),
      source,
      scanned,
      indicators,
      staticTargets: new Set(),
      dynamicTargets: new Set(),
      importScriptsTargets: new Set(),
      workerTargets: new Set(),
      urlTargets: new Set(),
      workerTypesByTarget: new Map(),
      referencedByWorkers: new Set(),
      missingCount: 0,
      outsideRootCount: 0,
    });
  }

  function resolveEsmSpecifier(fromFile, baseDir, rawSpec, importMap) {
    const scheme = classifySpecifierScheme(rawSpec);
    if (scheme) return scheme;
    const spec = String(rawSpec).trim();
    const clean = spec.split('#')[0].split('?')[0];
    if (!clean) return { kind: 'invalid_url', specifier: rawSpec, reason: 'empty_specifier' };
    let decoded = clean;
    try {
      decoded = decodeURIComponent(clean);
    } catch (_err) {
      decoded = clean;
    }
    const isRelative = decoded.startsWith('./') || decoded.startsWith('../');
    const isRootAbs = decoded.startsWith('/');
    if (!isRelative && !isRootAbs) {
      const mapped = lookupImportMap(spec, importMap);
      if (mapped !== null) {
        const mappedScheme = classifySpecifierScheme(mapped);
        if (mappedScheme && mappedScheme.kind === 'external') {
          return { kind: 'external', externalKind: 'importmap', specifier: rawSpec, mapped };
        }
        return resolveArtifactTargetAgainstDir(rootAbs, rootReal, baseDir, mapped, {
          allowDirectory: false,
          absPrefix: baseInfo.absPrefix,
          fromOrigin: false,
        });
      }
      return { kind: 'bare', specifier: rawSpec };
    }
    return resolveArtifactTargetAgainstDir(rootAbs, rootReal, baseDir, rawSpec, {
      allowDirectory: false,
      absPrefix: baseInfo.absPrefix,
      fromOrigin: false,
    });
  }

  function handleHtmlRef(rec, rawSpec, edgeKind, fromLabel, outList, trackJs) {
    const scheme = classifySpecifierScheme(rawSpec);
    if (scheme) {
      if (scheme.kind === 'external') {
        recordExternal(scheme.specifier, scheme.externalKind, fromLabel, edgeKind);
      } else if (scheme.kind === 'invalid_url') {
        recordOnce(invalidUrls, `inv\0${fromLabel}\0${edgeKind}\0${rawSpec}`, {
          from: fromLabel,
          fromRole: 'html',
          edgeKind,
          specifier: rawSpec,
          reason: scheme.reason,
          line: 1,
        });
      }
      return;
    }
    if (rec.externalBase) {
      recordExternal(rawSpec, 'resolved_literal_base', fromLabel, edgeKind);
      return;
    }
    const res = resolveArtifactTargetAgainstDir(rootAbs, rootReal, rec.resolvedBaseDir, rawSpec, {
      allowDirectory: false,
      absPrefix: baseInfo.absPrefix,
      fromOrigin: false,
    });
    if (res.kind === 'file') {
      if (outList) outList.push(res.file);
      if (trackJs && jsData.has(res.file)) htmlSeedJs.get(rec.file).add(res.file);
    } else if (res.kind === 'missing') {
      recordOnce(missing, `miss\0${fromLabel}\0${edgeKind}\0${rawSpec}`, {
        from: fromLabel,
        fromRole: 'html',
        edgeKind,
        specifier: rawSpec,
        resolved: res.resolved,
        baseKind: rec.baseHref ? 'html_base' : 'html_document',
        htmlEntry: rec.file,
        ...(res.reason ? { reason: res.reason } : {}),
        line: 1,
      });
    } else if (res.kind === 'outside_root') {
      recordOnce(outsideRoot, `out\0${fromLabel}\0${edgeKind}\0${rawSpec}`, {
        from: fromLabel,
        fromRole: 'html',
        edgeKind,
        specifier: rawSpec,
        reason: res.reason,
        baseKind: rec.baseHref ? 'html_base' : 'html_document',
        line: 1,
      });
    } else if (res.kind === 'invalid_url') {
      recordOnce(invalidUrls, `inv\0${fromLabel}\0${edgeKind}\0${rawSpec}`, {
        from: fromLabel,
        fromRole: 'html',
        edgeKind,
        specifier: rawSpec,
        reason: res.reason,
        line: 1,
      });
    }
  }

  // Resolve HTML references & inline module scripts.
  for (let i = 0; i < htmlRecords.length; i += 1) {
    const rec = htmlRecords[i];
    const doc = rec.doc;
    const activeMap = Object.keys(doc.importMap).length > 0 ? doc.importMap : mergedImportMap;
    for (let j = 0; j < doc.moduleScripts.length; j += 1) {
      handleHtmlRef(rec, doc.moduleScripts[j], 'html_module_script', rec.file, rec.moduleScripts, true);
    }
    for (let j = 0; j < doc.classicScripts.length; j += 1) {
      handleHtmlRef(rec, doc.classicScripts[j], 'html_classic_script', rec.file, rec.classicScripts, true);
    }
    for (let j = 0; j < doc.modulePreloads.length; j += 1) {
      handleHtmlRef(rec, doc.modulePreloads[j], 'html_modulepreload', rec.file, rec.modulePreloads, true);
    }
    for (let j = 0; j < doc.stylesheets.length; j += 1) {
      handleHtmlRef(rec, doc.stylesheets[j], 'html_stylesheet', rec.file, rec.stylesheets, false);
    }
    for (let j = 0; j < doc.inlineModuleScripts.length; j += 1) {
      const inlineSrc = doc.inlineModuleScripts[j];
      const label = `${rec.file}#inline-module-${j + 1}`;
      const scanned = scanModuleGraph(inlineSrc, { includeUrls: true });
      const inlineEntries = [
        ...scanned.staticImportEntries.map((e) => ({ ...e, edgeKind: 'static_import' })),
        ...scanned.dynamicImportEntries.map((e) => ({ ...e, edgeKind: 'dynamic_import' })),
      ];
      for (let k = 0; k < inlineEntries.length; k += 1) {
        const item = inlineEntries[k];
        const line = offsetToLine(inlineSrc, item.offset);
        if (rec.externalBase) {
          recordExternal(item.specifier, 'resolved_literal_base', label, item.edgeKind);
          continue;
        }
        const res = resolveEsmSpecifier(label, rec.resolvedBaseDir, item.specifier, activeMap);
        if (res.kind === 'file') {
          if (jsData.has(res.file)) htmlSeedJs.get(rec.file).add(res.file);
        } else if (res.kind === 'external') {
          recordExternal(res.specifier, res.externalKind, label, item.edgeKind);
        } else if (res.kind === 'node_builtin') {
          if (item.edgeKind === 'static_import') {
            recordOnce(staticNodeBuiltins, `snb\0${label}\0${item.specifier}`, {
              from: label,
              fromRole: 'html_inline',
              edgeKind: item.edgeKind,
              specifier: item.specifier,
              line,
            });
          } else {
            dynamicNodeBuiltins.push({ from: label, specifier: item.specifier, via: item.via || 'literal', line });
          }
        } else if (res.kind === 'bare') {
          recordOnce(unresolvedBare, `bare\0${label}\0${item.specifier}`, {
            from: label,
            fromRole: 'html_inline',
            edgeKind: item.edgeKind,
            specifier: item.specifier,
            line,
          });
        } else if (res.kind === 'missing') {
          recordOnce(missing, `miss\0${label}\0${item.edgeKind}\0${item.specifier}`, {
            from: label,
            fromRole: 'html_inline',
            edgeKind: item.edgeKind,
            specifier: item.specifier,
            resolved: res.resolved,
            baseKind: rec.baseHref ? 'html_base' : 'html_document',
            htmlEntry: rec.file,
            line,
          });
        } else if (res.kind === 'outside_root') {
          recordOnce(outsideRoot, `out\0${label}\0${item.edgeKind}\0${item.specifier}`, {
            from: label,
            fromRole: 'html_inline',
            edgeKind: item.edgeKind,
            specifier: item.specifier,
            reason: res.reason,
            baseKind: rec.baseHref ? 'html_base' : 'html_document',
            line,
          });
        }
      }
      for (let k = 0; k < scanned.dynamicExpressions.length; k += 1) {
        const de = scanned.dynamicExpressions[k];
        dynamicImportExpressions.push({
          from: label,
          fromRole: 'html_inline',
          expression: de.expression,
          viteIgnore: Boolean(de.hasViteIgnore),
          line: offsetToLine(inlineSrc, de.offset),
        });
      }
      for (let k = 0; k < scanned.workerRefs.length; k += 1) {
        const ref = scanned.workerRefs[k];
        if (ref.kind === 'self_location_worker') continue;
        handleHtmlRef(rec, ref.specifier, ref.kind, label, null, true);
      }
      for (let k = 0; k < scanned.urlRefs.length; k += 1) {
        const ref = scanned.urlRefs[k];
        if (ref.baseInfo.baseKind === 'none') {
          const scheme = classifySpecifierScheme(ref.specifier);
          if (!scheme) {
            recordOnce(invalidUrls, `inv\0${label}\0${ref.kind}\0${ref.specifier}`, {
              from: label,
              fromRole: 'html_inline',
              edgeKind: ref.kind,
              specifier: ref.specifier,
              reason: 'relative_url_without_base',
              line: offsetToLine(inlineSrc, ref.offset),
            });
            continue;
          }
        }
        handleHtmlRef(rec, ref.specifier, ref.kind, label, null, false);
      }
    }
  }

  // First pass: resolve static & dynamic ESM imports across all JS files to build HTML reachability.
  const pendingJsIssues = [];
  for (const data of jsData.values()) {
    const file = data.file;
    const allEsm = [
      ...data.scanned.staticImportEntries.map((e) => ({ ...e, edgeKind: 'static_import' })),
      ...data.scanned.dynamicImportEntries.map((e) => ({ ...e, edgeKind: 'dynamic_import' })),
    ];
    for (let j = 0; j < allEsm.length; j += 1) {
      const item = allEsm[j];
      const line = offsetToLine(data.source, item.offset);
      const res = resolveEsmSpecifier(file, data.dir, item.specifier, mergedImportMap);
      if (res.kind === 'file') {
        if (item.edgeKind === 'static_import') data.staticTargets.add(res.file);
        else data.dynamicTargets.add(res.file);
      } else {
        pendingJsIssues.push({ file, edgeKind: item.edgeKind, specifier: item.specifier, via: item.via, line, res });
      }
    }
  }

  // Compute HTML reachability across static + dynamic literal JS edges.
  const htmlReachableJs = new Set();
  const htmlEntriesByJs = new Map();
  for (let i = 0; i < htmlRecords.length; i += 1) {
    const htmlFile = htmlRecords[i].file;
    const visited = new Set();
    const queue = Array.from(htmlSeedJs.get(htmlFile)).sort(compareStrings);
    while (queue.length > 0) {
      const f = queue.shift();
      if (visited.has(f)) continue;
      visited.add(f);
      htmlReachableJs.add(f);
      if (!htmlEntriesByJs.has(f)) htmlEntriesByJs.set(f, new Set());
      htmlEntriesByJs.get(f).add(htmlFile);
      const d = jsData.get(f);
      if (!d) continue;
      for (const next of d.staticTargets) if (!visited.has(next)) queue.push(next);
      for (const next of d.dynamicTargets) if (!visited.has(next)) queue.push(next);
    }
  }

  const htmlRecordByFile = new Map(htmlRecords.map((r) => [r.file, r]));
  function getDocumentBaseContexts(fromFile) {
    const set = htmlEntriesByJs.get(fromFile);
    if (!set || set.size === 0) {
      return [{ htmlEntry: null, dir: '.', externalBase: false }];
    }
    const list = [];
    const seen = new Set();
    for (const hf of Array.from(set).sort(compareStrings)) {
      const hr = htmlRecordByFile.get(hf);
      const key = hr.externalBase ? 'EXT' : hr.resolvedBaseDir;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({ htmlEntry: hf, dir: hr.resolvedBaseDir, externalBase: hr.externalBase });
    }
    return list;
  }

  function resolveUrlLikeRef(data, ref, edgeKind, fromIsWorker) {
    const scheme = classifySpecifierScheme(ref.specifier);
    if (scheme) return [{ res: scheme, baseKind: ref.baseInfo.baseKind, htmlEntry: null }];

    const bk = ref.baseInfo.baseKind;
    if (bk === 'none') {
      return [{
        res: { kind: 'invalid_url', specifier: ref.specifier, reason: 'relative_url_without_base' },
        baseKind: bk,
        htmlEntry: null,
      }];
    }
    if (bk === 'literal') {
      try {
        const resolvedUrl = new URL(ref.specifier, ref.baseInfo.baseLiteral).href;
        return [{
          res: { kind: 'external', externalKind: 'resolved_literal_base', specifier: ref.specifier, resolvedUrl },
          baseKind: bk,
          htmlEntry: null,
        }];
      } catch (_err) {
        return [{
          res: { kind: 'invalid_url', specifier: ref.specifier, reason: 'invalid_literal_base_url' },
          baseKind: bk,
          htmlEntry: null,
        }];
      }
    }
    if (bk === 'expression') {
      return [{
        res: { kind: 'unresolved_base', specifier: ref.specifier, baseExpression: ref.baseInfo.baseExpression },
        baseKind: bk,
        htmlEntry: null,
      }];
    }

    const allowDirectory = edgeKind === 'url';
    if (bk === 'import_meta_url') {
      return [{
        res: resolveArtifactTargetAgainstDir(rootAbs, rootReal, data.dir, ref.specifier, {
          allowDirectory,
          absPrefix: baseInfo.absPrefix,
          fromOrigin: false,
        }),
        baseKind: bk,
        htmlEntry: null,
      }];
    }
    if (bk === 'import_meta_url_sub') {
      const sub = resolveSubBaseDir(rootAbs, data.dir, ref.baseInfo.baseSubPath, baseInfo.absPrefix);
      if (!sub.ok) return [{ res: sub, baseKind: bk, htmlEntry: null }];
      return [{
        res: resolveArtifactTargetAgainstDir(rootAbs, rootReal, sub.dir, ref.specifier, {
          allowDirectory,
          absPrefix: baseInfo.absPrefix,
          fromOrigin: false,
        }),
        baseKind: bk,
        htmlEntry: null,
      }];
    }
    if (bk === 'origin') {
      return [{
        res: resolveArtifactTargetAgainstDir(rootAbs, rootReal, '.', ref.specifier, {
          allowDirectory,
          absPrefix: baseInfo.absPrefix,
          fromOrigin: true,
        }),
        baseKind: bk,
        htmlEntry: null,
      }];
    }

    const effectiveBk = bk === 'worker_string_base'
      ? (fromIsWorker ? 'self_location' : 'document_base')
      : bk;

    if (effectiveBk === 'self_location' && fromIsWorker) {
      return [{
        res: resolveArtifactTargetAgainstDir(rootAbs, rootReal, data.dir, ref.specifier, {
          allowDirectory,
          absPrefix: baseInfo.absPrefix,
          fromOrigin: false,
        }),
        baseKind: bk,
        htmlEntry: null,
      }];
    }
    if (effectiveBk === 'self_location_sub' && fromIsWorker) {
      const sub = resolveSubBaseDir(rootAbs, data.dir, ref.baseInfo.baseSubPath, baseInfo.absPrefix);
      if (!sub.ok) return [{ res: sub, baseKind: bk, htmlEntry: null }];
      return [{
        res: resolveArtifactTargetAgainstDir(rootAbs, rootReal, sub.dir, ref.specifier, {
          allowDirectory,
          absPrefix: baseInfo.absPrefix,
          fromOrigin: false,
        }),
        baseKind: bk,
        htmlEntry: null,
      }];
    }

    const contexts = getDocumentBaseContexts(data.file);
    const out = [];
    for (let c = 0; c < contexts.length; c += 1) {
      const ctx = contexts[c];
      if (ctx.externalBase) {
        out.push({
          res: { kind: 'external', externalKind: 'resolved_literal_base', specifier: ref.specifier },
          baseKind: bk,
          htmlEntry: ctx.htmlEntry,
        });
        continue;
      }
      let dir = ctx.dir;
      if (effectiveBk === 'document_base_sub' || effectiveBk === 'self_location_sub') {
        const sub = resolveSubBaseDir(rootAbs, ctx.dir, ref.baseInfo.baseSubPath, baseInfo.absPrefix);
        if (!sub.ok) {
          out.push({ res: sub, baseKind: bk, htmlEntry: ctx.htmlEntry });
          continue;
        }
        dir = sub.dir;
      }
      out.push({
        res: resolveArtifactTargetAgainstDir(rootAbs, rootReal, dir, ref.specifier, {
          allowDirectory,
          absPrefix: baseInfo.absPrefix,
          fromOrigin: false,
        }),
        baseKind: bk,
        htmlEntry: ctx.htmlEntry,
      });
    }
    return out;
  }

  // Fixed-point discovery of worker entries, worker-reachable files, and URL-referenced files.
  const ctorWorkerEntries = new Set();
  const workerReachableJs = new Set();
  const urlReferencedJs = new Set();

  for (let pass = 0; pass < 3; pass += 1) {
    let changed = false;
    for (const data of jsData.values()) {
      const isWorker = ctorWorkerEntries.has(data.file) ||
        workerReachableJs.has(data.file) ||
        (!htmlReachableJs.has(data.file) && data.indicators.length > 0);
      for (let j = 0; j < data.scanned.workerRefs.length; j += 1) {
        const ref = data.scanned.workerRefs[j];
        if (ref.kind === 'self_location_worker') {
          if (!data.workerTargets.has(data.file)) {
            data.workerTargets.add(data.file);
            changed = true;
          }
          continue;
        }
        const outcomes = resolveUrlLikeRef(data, ref, 'worker', isWorker);
        for (let o = 0; o < outcomes.length; o += 1) {
          const r = outcomes[o].res;
          if (r.kind === 'file' && jsData.has(r.file)) {
            if (!data.workerTargets.has(r.file)) {
              data.workerTargets.add(r.file);
              changed = true;
            }
            if (!ctorWorkerEntries.has(r.file)) {
              ctorWorkerEntries.add(r.file);
              changed = true;
            }
          }
        }
      }
      for (let j = 0; j < data.scanned.importScriptsRefs.length; j += 1) {
        const outcomes = resolveUrlLikeRef(data, data.scanned.importScriptsRefs[j], 'import_scripts', true);
        for (let o = 0; o < outcomes.length; o += 1) {
          const r = outcomes[o].res;
          if (r.kind === 'file' && jsData.has(r.file) && !data.importScriptsTargets.has(r.file)) {
            data.importScriptsTargets.add(r.file);
            changed = true;
          }
        }
      }
      for (let j = 0; j < data.scanned.urlRefs.length; j += 1) {
        const ref = data.scanned.urlRefs[j];
        const outcomes = resolveUrlLikeRef(data, ref, ref.kind, isWorker);
        for (let o = 0; o < outcomes.length; o += 1) {
          const r = outcomes[o].res;
          if (r.kind === 'file') {
            if (!data.urlTargets.has(r.file)) {
              data.urlTargets.add(r.file);
              changed = true;
            }
            if (jsData.has(r.file) && !urlReferencedJs.has(r.file)) {
              urlReferencedJs.add(r.file);
              changed = true;
            }
          }
        }
      }
    }
    const wQueue = Array.from(ctorWorkerEntries).sort(compareStrings);
    while (wQueue.length > 0) {
      const f = wQueue.shift();
      if (workerReachableJs.has(f)) continue;
      workerReachableJs.add(f);
      changed = true;
      const d = jsData.get(f);
      if (!d) continue;
      for (const n of d.staticTargets) if (jsData.has(n) && !workerReachableJs.has(n)) wQueue.push(n);
      for (const n of d.dynamicTargets) if (jsData.has(n) && !workerReachableJs.has(n)) wQueue.push(n);
      for (const n of d.importScriptsTargets) if (jsData.has(n) && !workerReachableJs.has(n)) wQueue.push(n);
      for (const n of d.workerTargets) if (jsData.has(n) && !workerReachableJs.has(n)) wQueue.push(n);
    }
    if (!changed) break;
  }

  // Classify orphans.
  const orphanAllJs = [];
  const orphanWorkerSet = new Set();
  const orphanOtherJs = [];
  for (let i = 0; i < jsFiles.length; i += 1) {
    const file = jsFiles[i];
    if (htmlReachableJs.has(file) || workerReachableJs.has(file) || urlReferencedJs.has(file)) continue;
    orphanAllJs.push(file);
    const data = jsData.get(file);
    if (data.indicators.length > 0) orphanWorkerSet.add(file);
    else orphanOtherJs.push(file);
  }
  const orphanWorkerFiles = Array.from(orphanWorkerSet).sort(compareStrings);
  orphanAllJs.sort(compareStrings);
  orphanOtherJs.sort(compareStrings);

  function roleOf(file) {
    if (ctorWorkerEntries.has(file)) return htmlReachableJs.has(file) ? 'shared_worker_entry' : 'worker_entry';
    if (orphanWorkerSet.has(file)) return 'orphan_worker';
    if (workerReachableJs.has(file) && htmlReachableJs.has(file)) return 'shared_worker_dep';
    if (workerReachableJs.has(file)) return 'worker_dep';
    if (htmlReachableJs.has(file)) return 'html_chunk';
    if (urlReferencedJs.has(file)) return isWorkerLikePath(file) ? 'url_referenced_worker' : 'url_referenced_js';
    return 'orphan_js';
  }

  function isWorkerContext(file) {
    const r = roleOf(file);
    return r === 'worker_entry' || r === 'shared_worker_entry' || r === 'orphan_worker' || r === 'worker_dep' || r === 'url_referenced_worker';
  }

  // Emit pending ESM issues with exact resolved `fromRole`.
  for (let i = 0; i < pendingJsIssues.length; i += 1) {
    const item = pendingJsIssues[i];
    const data = jsData.get(item.file);
    const fromRole = roleOf(item.file);
    const r = item.res;
    if (r.kind === 'external') {
      recordExternal(r.specifier, r.externalKind, item.file, item.edgeKind);
    } else if (r.kind === 'node_builtin') {
      if (item.edgeKind === 'static_import') {
        recordOnce(staticNodeBuiltins, `snb\0${item.file}\0${item.specifier}`, {
          from: item.file,
          fromRole,
          edgeKind: item.edgeKind,
          specifier: item.specifier,
          line: item.line,
        });
      } else {
        dynamicNodeBuiltins.push({
          from: item.file,
          specifier: item.specifier,
          via: item.via || 'literal',
          line: item.line,
        });
      }
    } else if (r.kind === 'bare') {
      recordOnce(unresolvedBare, `bare\0${item.file}\0${item.specifier}`, {
        from: item.file,
        fromRole,
        edgeKind: item.edgeKind,
        specifier: item.specifier,
        line: item.line,
      });
    } else if (r.kind === 'missing') {
      data.missingCount += 1;
      recordOnce(missing, `miss\0${item.file}\0${item.edgeKind}\0${item.specifier}\0${item.line}`, {
        from: item.file,
        fromRole,
        edgeKind: item.edgeKind,
        specifier: item.specifier,
        resolved: r.resolved,
        baseKind: 'module_dir',
        ...(r.reason ? { reason: r.reason } : {}),
        line: item.line,
      });
    } else if (r.kind === 'outside_root') {
      data.outsideRootCount += 1;
      recordOnce(outsideRoot, `out\0${item.file}\0${item.edgeKind}\0${item.specifier}\0${item.line}`, {
        from: item.file,
        fromRole,
        edgeKind: item.edgeKind,
        specifier: item.specifier,
        reason: r.reason,
        baseKind: 'module_dir',
        line: item.line,
      });
    } else if (r.kind === 'invalid_url') {
      recordOnce(invalidUrls, `inv\0${item.file}\0${item.edgeKind}\0${item.specifier}\0${item.line}`, {
        from: item.file,
        fromRole,
        edgeKind: item.edgeKind,
        specifier: item.specifier,
        reason: r.reason,
        line: item.line,
      });
    }
  }

  // Emit worker, importScripts, URL, and dynamic expression diagnostics across all JS files.
  const workerRefByTarget = new Map();
  const workerTypesAgg = new Map();

  for (const data of jsData.values()) {
    const file = data.file;
    const fromRole = roleOf(file);
    const inWorker = isWorkerContext(file);

    for (let j = 0; j < data.scanned.workerRefs.length; j += 1) {
      const ref = data.scanned.workerRefs[j];
      const line = offsetToLine(data.source, ref.offset);
      if (ref.kind === 'self_location_worker') {
        workerReferences.push({
          from: file,
          fromRole,
          kind: ref.kind,
          ctor: ref.ctor,
          specifier: ref.specifier,
          baseKind: 'self_location',
          workerType: ref.workerType,
          status: 'resolved',
          resolved: file,
          line,
        });
        continue;
      }
      const outcomes = resolveUrlLikeRef(data, ref, 'worker', inWorker);
      for (let o = 0; o < outcomes.length; o += 1) {
        const { res, baseKind, htmlEntry } = outcomes[o];
        if (res.kind === 'file') {
          if (!workerRefByTarget.has(res.file)) workerRefByTarget.set(res.file, new Set());
          workerRefByTarget.get(res.file).add(file);
          if (!workerTypesAgg.has(res.file)) workerTypesAgg.set(res.file, new Set());
          workerTypesAgg.get(res.file).add(ref.workerType);
          workerReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            ctor: ref.ctor,
            specifier: ref.specifier,
            baseKind,
            workerType: ref.workerType,
            status: 'resolved',
            resolved: res.file,
            ...(htmlEntry ? { htmlEntry } : {}),
            line,
          });
        } else if (res.kind === 'external') {
          recordExternal(res.specifier, res.externalKind, file, ref.kind);
          workerReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            ctor: ref.ctor,
            specifier: ref.specifier,
            baseKind,
            workerType: ref.workerType,
            status: 'external',
            resolved: res.resolvedUrl || res.specifier,
            line,
          });
        } else if (res.kind === 'missing') {
          data.missingCount += 1;
          workerReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            ctor: ref.ctor,
            specifier: ref.specifier,
            baseKind,
            workerType: ref.workerType,
            status: 'missing',
            resolved: res.resolved,
            ...(htmlEntry ? { htmlEntry } : {}),
            line,
          });
          recordOnce(missing, `miss\0${file}\0${ref.kind}\0${ref.specifier}\0${htmlEntry || ''}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: ref.kind,
            specifier: ref.specifier,
            resolved: res.resolved,
            baseKind,
            ...(htmlEntry ? { htmlEntry } : {}),
            ...(res.reason ? { reason: res.reason } : {}),
            line,
          });
        } else if (res.kind === 'outside_root') {
          data.outsideRootCount += 1;
          workerReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            ctor: ref.ctor,
            specifier: ref.specifier,
            baseKind,
            workerType: ref.workerType,
            status: 'outside_root',
            resolved: null,
            line,
          });
          recordOnce(outsideRoot, `out\0${file}\0${ref.kind}\0${ref.specifier}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: ref.kind,
            specifier: ref.specifier,
            reason: res.reason,
            baseKind,
            line,
          });
        } else if (res.kind === 'invalid_url') {
          workerReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            ctor: ref.ctor,
            specifier: ref.specifier,
            baseKind,
            workerType: ref.workerType,
            status: 'invalid_url',
            resolved: null,
            line,
          });
          recordOnce(invalidUrls, `inv\0${file}\0${ref.kind}\0${ref.specifier}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: ref.kind,
            specifier: ref.specifier,
            reason: res.reason,
            line,
          });
        } else if (res.kind === 'unresolved_base') {
          workerReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            ctor: ref.ctor,
            specifier: ref.specifier,
            baseKind,
            workerType: ref.workerType,
            status: 'unresolved_base',
            resolved: null,
            line,
          });
          recordOnce(unresolvedWorkerUrlBases, `uwb\0${file}\0${ref.specifier}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: ref.kind,
            specifier: ref.specifier,
            baseExpression: res.baseExpression,
            line,
          });
        }
      }
    }

    for (let j = 0; j < data.scanned.importScriptsRefs.length; j += 1) {
      const ref = data.scanned.importScriptsRefs[j];
      const line = offsetToLine(data.source, ref.offset);
      const outcomes = resolveUrlLikeRef(data, ref, 'import_scripts', true);
      for (let o = 0; o < outcomes.length; o += 1) {
        const { res, baseKind } = outcomes[o];
        if (res.kind === 'external') {
          recordExternal(res.specifier, res.externalKind, file, 'import_scripts');
        } else if (res.kind === 'missing') {
          data.missingCount += 1;
          recordOnce(missing, `miss\0${file}\0import_scripts\0${ref.specifier}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: 'import_scripts',
            specifier: ref.specifier,
            resolved: res.resolved,
            baseKind,
            ...(res.reason ? { reason: res.reason } : {}),
            line,
          });
        } else if (res.kind === 'outside_root') {
          data.outsideRootCount += 1;
          recordOnce(outsideRoot, `out\0${file}\0import_scripts\0${ref.specifier}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: 'import_scripts',
            specifier: ref.specifier,
            reason: res.reason,
            baseKind,
            line,
          });
        } else if (res.kind === 'invalid_url') {
          recordOnce(invalidUrls, `inv\0${file}\0import_scripts\0${ref.specifier}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: 'import_scripts',
            specifier: ref.specifier,
            reason: res.reason,
            line,
          });
        }
      }
    }

    for (let j = 0; j < data.scanned.urlRefs.length; j += 1) {
      const ref = data.scanned.urlRefs[j];
      const line = offsetToLine(data.source, ref.offset);
      const outcomes = resolveUrlLikeRef(data, ref, ref.kind, inWorker);
      for (let o = 0; o < outcomes.length; o += 1) {
        const { res, baseKind, htmlEntry } = outcomes[o];
        if (res.kind === 'file') {
          urlReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            specifier: ref.specifier,
            baseKind,
            status: 'resolved',
            resolved: res.file,
            ...(htmlEntry ? { htmlEntry } : {}),
            line,
          });
          if (jsData.has(res.file) && isWorkerLikePath(res.file) && !ctorWorkerEntries.has(res.file)) {
            recordOnce(standaloneWorkerUrlRefs, `swu\0${file}\0${res.file}\0${line}`, {
              from: file,
              specifier: ref.specifier,
              resolved: res.file,
              line,
            });
          }
        } else if (res.kind === 'directory' || res.kind === 'self_query') {
          urlReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            specifier: ref.specifier,
            baseKind,
            status: res.kind,
            resolved: res.dir || ref.specifier,
            line,
          });
        } else if (res.kind === 'external') {
          recordExternal(res.specifier, res.externalKind, file, ref.kind);
          urlReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            specifier: ref.specifier,
            baseKind,
            status: 'external',
            resolved: res.resolvedUrl || res.specifier,
            line,
          });
        } else if (res.kind === 'node_builtin') {
          dynamicNodeBuiltins.push({ from: file, specifier: res.specifier, via: ref.kind, line });
        } else if (res.kind === 'missing') {
          data.missingCount += 1;
          urlReferences.push({
            from: file,
            fromRole,
            kind: ref.kind,
            specifier: ref.specifier,
            baseKind,
            status: 'missing',
            resolved: res.resolved,
            ...(htmlEntry ? { htmlEntry } : {}),
            line,
          });
          recordOnce(missing, `miss\0${file}\0${ref.kind}\0${ref.specifier}\0${htmlEntry || ''}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: ref.kind,
            specifier: ref.specifier,
            resolved: res.resolved,
            baseKind,
            ...(htmlEntry ? { htmlEntry } : {}),
            ...(res.reason ? { reason: res.reason } : {}),
            line,
          });
        } else if (res.kind === 'outside_root') {
          data.outsideRootCount += 1;
          recordOnce(outsideRoot, `out\0${file}\0${ref.kind}\0${ref.specifier}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: ref.kind,
            specifier: ref.specifier,
            reason: res.reason,
            baseKind,
            line,
          });
        } else if (res.kind === 'invalid_url') {
          recordOnce(invalidUrls, `inv\0${file}\0${ref.kind}\0${ref.specifier}\0${line}`, {
            from: file,
            fromRole,
            edgeKind: ref.kind,
            specifier: ref.specifier,
            reason: res.reason,
            line,
          });
        } else if (res.kind === 'unresolved_base') {
          unresolvedUrlBases.push({
            from: file,
            fromRole,
            specifier: ref.specifier,
            baseExpression: res.baseExpression,
            line,
          });
        }
      }
    }

    for (let j = 0; j < data.scanned.dynamicExpressions.length; j += 1) {
      const de = data.scanned.dynamicExpressions[j];
      dynamicImportExpressions.push({
        from: file,
        fromRole,
        expression: de.expression,
        viteIgnore: Boolean(de.hasViteIgnore),
        line: offsetToLine(data.source, de.offset),
      });
    }
    for (let j = 0; j < data.scanned.dynamicUrlExpressions.length; j += 1) {
      const du = data.scanned.dynamicUrlExpressions[j];
      dynamicUrlExpressions.push({
        from: file,
        fromRole,
        expression: du.expression,
        baseExpression: du.baseExpression,
        line: offsetToLine(data.source, du.offset),
      });
    }
    for (let j = 0; j < data.scanned.dynamicWorkerExpressions.length; j += 1) {
      const dw = data.scanned.dynamicWorkerExpressions[j];
      dynamicWorkerExpressions.push({
        from: file,
        fromRole,
        expression: dw.expression,
        workerType: dw.workerType,
        line: offsetToLine(data.source, dw.offset),
      });
    }
  }

  // Detect worker spawn cycles (e.g. worker A spawns worker A or B -> A via `new Worker`).
  const allWorkerNodes = Array.from(new Set([...ctorWorkerEntries, ...orphanWorkerSet])).sort(compareStrings);
  const workerCycles = findStaticCycles(
    allWorkerNodes,
    (f) => Array.from(jsData.get(f)?.workerTargets || [])
  );

  // Build worker entry summaries.
  function transitiveJsOf(rootFile) {
    const visited = new Set();
    const queue = [rootFile];
    while (queue.length > 0) {
      const f = queue.shift();
      if (visited.has(f)) continue;
      visited.add(f);
      const d = jsData.get(f);
      if (!d) continue;
      for (const n of d.staticTargets) if (jsData.has(n) && !visited.has(n)) queue.push(n);
      for (const n of d.dynamicTargets) if (jsData.has(n) && !visited.has(n)) queue.push(n);
      for (const n of d.importScriptsTargets) if (jsData.has(n) && !visited.has(n)) queue.push(n);
    }
    return Array.from(visited).sort(compareStrings);
  }

  const workerEntryRows = allWorkerNodes.map((file) => {
    const data = jsData.get(file);
    const discoveredVia = [];
    if (ctorWorkerEntries.has(file)) discoveredVia.push('worker_ctor');
    if (orphanWorkerSet.has(file)) discoveredVia.push('orphan_worker');
    const transitive = transitiveJsOf(file);
    let mCount = 0;
    let oCount = 0;
    for (let i = 0; i < transitive.length; i += 1) {
      const td = jsData.get(transitive[i]);
      if (td) {
        mCount += td.missingCount;
        oCount += td.outsideRootCount;
      }
    }
    return {
      file,
      discoveredVia,
      referencedBy: Array.from(workerRefByTarget.get(file) || []).sort(compareStrings),
      workerTypes: Array.from(workerTypesAgg.get(file) || []).sort(compareStrings),
      indicators: data.indicators.slice(),
      transitiveJsFiles: transitive,
      missingCount: mCount,
      outsideRootCount: oCount,
    };
  });

  // Sort all outputs deterministically.
  const byFromSpecLine = (a, b) => compareStrings(
    `${a.from}\0${a.specifier || a.expression || a.file || ''}\0${String(a.line || 0).padStart(8, '0')}\0${a.htmlEntry || ''}`,
    `${b.from}\0${b.specifier || b.expression || b.file || ''}\0${String(b.line || 0).padStart(8, '0')}\0${b.htmlEntry || ''}`
  );
  missing.sort(byFromSpecLine);
  outsideRoot.sort(byFromSpecLine);
  unresolvedBare.sort(byFromSpecLine);
  staticNodeBuiltins.sort(byFromSpecLine);
  invalidUrls.sort(byFromSpecLine);
  unresolvedWorkerUrlBases.sort(byFromSpecLine);
  unresolvedUrlBases.sort(byFromSpecLine);
  standaloneWorkerUrlRefs.sort(byFromSpecLine);
  dynamicNodeBuiltins.sort(byFromSpecLine);
  dynamicImportExpressions.sort(byFromSpecLine);
  dynamicUrlExpressions.sort(byFromSpecLine);
  dynamicWorkerExpressions.sort(byFromSpecLine);
  workerReferences.sort(byFromSpecLine);
  urlReferences.sort(byFromSpecLine);
  nodeRuntimeWorkerHelpers.sort((a, b) => compareStrings(a.from, b.from));

  const externalList = Array.from(externalMap.values()).sort((a, b) => compareStrings(
    `${a.kind}\0${a.specifier}`,
    `${b.kind}\0${b.specifier}`
  ));
  const orphanWorkerRecords = orphanWorkerFiles.map((file) => ({
    file,
    indicators: jsData.get(file).indicators.slice(),
  }));

  const failureReasons = [];
  if (missing.length > 0) failureReasons.push('missing_imports');
  if (outsideRoot.length > 0) failureReasons.push('outside_root_references');
  if (unresolvedBare.length > 0) failureReasons.push('unresolved_bare_specifiers');
  if (staticNodeBuiltins.length > 0) failureReasons.push('static_node_builtins');
  if (invalidUrls.length > 0) failureReasons.push('invalid_urls');
  if (unresolvedWorkerUrlBases.length > 0) failureReasons.push('unresolved_worker_url_base');
  if (orphanWorkerFiles.length > 0) failureReasons.push('orphan_worker_files');
  if (opts.strictOrphans === true && orphanOtherJs.length > 0) failureReasons.push('orphan_js_files');
  if (opts.strictDynamicBases === true && unresolvedUrlBases.length > 0) failureReasons.push('unresolved_url_bases');
  if (opts.requireWorkerEntry === true && ctorWorkerEntries.size === 0) failureReasons.push('missing_worker_entry');
  failureReasons.sort(compareStrings);

  const warnings = [];
  if (htmlFiles.length === 0) warnings.push('no_html_entries_found');
  if (orphanOtherJs.length > 0) warnings.push('unreferenced_non_worker_js_files_present');
  if (standaloneWorkerUrlRefs.length > 0) warnings.push('standalone_worker_url_without_worker_ctor');
  if (unresolvedUrlBases.length > 0) warnings.push('unresolved_dynamic_url_bases_present');
  if (workerCycles.length > 0) warnings.push('recursive_worker_spawn_cycle_detected');

  let htmlMissing = 0;
  let workerMissing = 0;
  let orphanMissing = 0;
  for (let i = 0; i < missing.length; i += 1) {
    const r = missing[i].fromRole;
    if (r === 'html' || r === 'html_inline' || r === 'html_chunk') htmlMissing += 1;
    else if (r === 'orphan_worker') {
      workerMissing += 1;
      orphanMissing += 1;
    } else if (r === 'orphan_js') orphanMissing += 1;
    else if (r === 'worker_entry' || r === 'shared_worker_entry' || r === 'worker_dep' || r === 'url_referenced_worker') {
      workerMissing += 1;
    }
  }

  const hasAnyDynamic =
    dynamicImportExpressions.length > 0 ||
    dynamicUrlExpressions.length > 0 ||
    dynamicWorkerExpressions.length > 0 ||
    unresolvedUrlBases.length > 0;

  const hasWorkerEntry = ctorWorkerEntries.size > 0;
  const zeroWorkerReferences =
    workerReferences.length === 0 &&
    dynamicWorkerExpressions.length === 0 &&
    standaloneWorkerUrlRefs.length === 0 &&
    orphanWorkerFiles.length === 0;

  return {
    ok: failureReasons.length === 0,
    reason: failureReasons.length > 0 ? failureReasons[0] : null,
    failureReasons,
    dir: toPosix(path.relative(process.cwd(), rootAbs) || '.'),
    base: baseInfo.display,
    methodology: 'all_js_and_worker_artifact_graph',
    readOnly: true,
    hasWorkerEntry,
    zeroWorkerReferences,
    summary: {
      htmlEntryCount: htmlFiles.length,
      totalJsFiles: jsFiles.length,
      htmlReachableJsCount: htmlReachableJs.size,
      workerEntryCount: ctorWorkerEntries.size,
      workerReachableJsCount: workerReachableJs.size,
      urlReferencedJsCount: urlReferencedJs.size,
      workerReferenceCount: workerReferences.length,
      urlReferenceCount: urlReferences.length,
      totalOrphanJsFiles: orphanAllJs.length,
      totalOrphanWorkerFiles: orphanWorkerFiles.length,
      totalOrphanOtherJsFiles: orphanOtherJs.length,
      totalMissing: missing.length,
      htmlMissing,
      workerMissing,
      orphanMissing,
      totalOutsideRoot: outsideRoot.length,
      totalUnresolvedBare: unresolvedBare.length,
      totalStaticNodeBuiltins: staticNodeBuiltins.length,
      totalInvalidUrls: invalidUrls.length,
      totalUnresolvedWorkerUrlBases: unresolvedWorkerUrlBases.length,
      totalUnresolvedUrlBases: unresolvedUrlBases.length,
      totalStandaloneWorkerUrlRefs: standaloneWorkerUrlRefs.length,
      totalWorkerCycles: workerCycles.length,
      externalCount: externalList.length,
      dynamicNodeBuiltinCount: dynamicNodeBuiltins.length,
      nodeRuntimeWorkerHelperCount: nodeRuntimeWorkerHelpers.length,
      dynamicImportExpressionCount: dynamicImportExpressions.length,
      dynamicUrlExpressionCount: dynamicUrlExpressions.length,
      dynamicWorkerExpressionCount: dynamicWorkerExpressions.length,
      zeroWorkerReferences,
    },
    htmlEntries: htmlRecords.map((r) => ({
      file: r.file,
      baseHref: r.baseHref,
      resolvedBaseDir: r.resolvedBaseDir,
      externalBase: r.externalBase,
      moduleScripts: r.moduleScripts.slice().sort(compareStrings),
      classicScripts: r.classicScripts.slice().sort(compareStrings),
      modulePreloads: r.modulePreloads.slice().sort(compareStrings),
      stylesheets: r.stylesheets.slice().sort(compareStrings),
    })),
    workerEntries: workerEntryRows,
    workerReferences,
    urlReferences,
    orphans: {
      allJsFiles: orphanAllJs,
      workerFiles: orphanWorkerFiles,
      otherJsFiles: orphanOtherJs,
    },
    issues: {
      missing,
      outsideRoot,
      unresolvedBare,
      staticNodeBuiltins,
      invalidUrls,
      unresolvedWorkerUrlBases,
      orphanWorkerFiles: orphanWorkerRecords,
      standaloneWorkerUrlRefs,
      workerCycles,
    },
    external: externalList,
    nodeRuntime: {
      dynamicNodeBuiltins,
      workerUrlHelpers: nodeRuntimeWorkerHelpers,
    },
    dynamic: {
      importExpressions: dynamicImportExpressions,
      urlExpressions: dynamicUrlExpressions,
      workerExpressions: dynamicWorkerExpressions,
      unresolvedUrlBases,
    },
    reachability: {
      allJsFiles: jsFiles,
      htmlReachableJsFiles: Array.from(htmlReachableJs).sort(compareStrings),
      workerReachableJsFiles: Array.from(workerReachableJs).sort(compareStrings),
      urlReferencedJsFiles: Array.from(urlReferencedJs).sort(compareStrings),
    },
    warnings,
    provenance: {
      staticAndLiteralEdges: 'observed',
      workerEntryDiscovery: 'observed',
      dynamicExpressionReachability: hasAnyDynamic ? 'unknown' : 'observed',
      runtimeWorkerMessagingAndDisposal: 'unknown',
    },
  };
}
