#!/usr/bin/env node
/**
 * @file scripts/engineering/scan-modules.mjs
 * WP-00-02 Zero-dependency JavaScript ESM module scanner & dependency graph auditor.
 *
 * Scans every .js file under src/ (never hiding or excluding new modules), lexes
 * JS syntax accurately (skipping comments, strings, template literals, and regex
 * literals), extracts static import/export-from edges and dynamic import() calls,
 * resolves real repo-relative paths, detects circular dependencies (Tarjan SCC +
 * cycle paths), computes reachability from src/main.js, and writes
 * engineering/module-inventory.json.
 *
 * Usage:
 *   node scripts/engineering/scan-modules.mjs [--root <dir>] [--out <file>] [--no-write] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_ENTRY = 'src/main.js';
export const DEFAULT_OUT_REL = 'engineering/module-inventory.json';

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return',
  'case',
  'throw',
  'in',
  'of',
  'instanceof',
  'typeof',
  'void',
  'delete',
  'new',
  'yield',
  'await',
  'else',
  'do',
  'export',
  'default',
]);

const REGEX_PRECEDING_PUNCTS = new Set([
  '(',
  '[',
  '{',
  ',',
  ';',
  ':',
  '?',
  '!',
  '=',
  '&',
  '|',
  '^',
  '~',
  '+',
  '-',
  '*',
  '/',
  '%',
  '<',
  '>',
  '=>',
  '...',
  '&&',
  '||',
  '??',
  '==',
  '===',
  '!=',
  '!==',
  '<=',
  '>=',
  '+=',
  '-=',
  '*=',
  '/=',
  '%=',
  '**',
  '**=',
  '<<',
  '>>',
  '>>>',
]);

/**
 * Normalize a path to POSIX forward slashes with no leading "./".
 */
export function toPosix(p) {
  return p.split(path.sep).join('/').replace(/^\.\//, '');
}

function isIdentStart(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    code === 95 ||
    code === 36 ||
    code >= 128
  );
}

function isIdentPart(ch) {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return isIdentStart(ch) || (code >= 48 && code <= 57);
}

function canStartRegex(prevToken) {
  if (!prevToken) return true;
  if (prevToken.type === 'IDENT') {
    return REGEX_PRECEDING_KEYWORDS.has(prevToken.value);
  }
  if (prevToken.type === 'PUNCT') {
    return REGEX_PRECEDING_PUNCTS.has(prevToken.value);
  }
  if (prevToken.type === 'TEMPLATE_HEAD' || prevToken.type === 'TEMPLATE_MIDDLE') {
    return true;
  }
  return false;
}

/**
 * Zero-dependency JS lexical tokenizer that accurately skips comments and regex
 * literals, parses string literals, and tracks nested template expressions.
 *
 * @param {string} source
 * @returns {Array<{ type: string, value: string, line: number, start: number, end: number }>}
 */
export function tokenizeJS(source) {
  const tokens = [];
  const len = source.length;
  let i = 0;
  let line = 1;
  // Stack tracking brace depths for active template literal `${ ... }` expressions
  const templateBraceStack = [];

  // Skip optional UTF-8 BOM or hashbang
  if (source.charCodeAt(0) === 0xfeff) i += 1;
  if (source[i] === '#' && source[i + 1] === '!') {
    while (i < len && source[i] !== '\n') i += 1;
  }

  function pushTok(type, value, tokLine, start, end) {
    tokens.push({ type, value, line: tokLine, start, end });
  }

  function readTemplateContinuation(startPos, startLine, isHead) {
    let raw = '';
    let idx = startPos;
    let curLine = startLine;
    while (idx < len) {
      const ch = source[idx];
      if (ch === '\\') {
        if (idx + 1 < len) {
          const next = source[idx + 1];
          if (next === '\n') curLine += 1;
          else if (next === '\r') {
            curLine += 1;
            if (source[idx + 2] === '\n') idx += 1;
          }
          raw += next;
          idx += 2;
          continue;
        }
        idx += 1;
        break;
      }
      if (ch === '`') {
        idx += 1;
        pushTok(
          isHead ? 'TEMPLATE_NO_SUB' : 'TEMPLATE_TAIL',
          raw,
          startLine,
          startPos - 1,
          idx
        );
        return { idx, curLine };
      }
      if (ch === '$' && source[idx + 1] === '{') {
        idx += 2;
        pushTok(
          isHead ? 'TEMPLATE_HEAD' : 'TEMPLATE_MIDDLE',
          raw,
          startLine,
          startPos - 1,
          idx
        );
        templateBraceStack.push(0);
        return { idx, curLine };
      }
      if (ch === '\n') curLine += 1;
      raw += ch;
      idx += 1;
    }
    pushTok(isHead ? 'TEMPLATE_NO_SUB' : 'TEMPLATE_TAIL', raw, startLine, startPos - 1, idx);
    return { idx, curLine };
  }

  while (i < len) {
    const ch = source[i];

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\f' || ch === '\v') {
      i += 1;
      continue;
    }
    if (ch === '\n') {
      line += 1;
      i += 1;
      continue;
    }

    // Comments or Regex or Division
    if (ch === '/') {
      const next = source[i + 1];
      if (next === '/') {
        i += 2;
        while (i < len && source[i] !== '\n') i += 1;
        continue;
      }
      if (next === '*') {
        i += 2;
        while (i < len) {
          if (source[i] === '*' && source[i + 1] === '/') {
            i += 2;
            break;
          }
          if (source[i] === '\n') line += 1;
          i += 1;
        }
        continue;
      }
      const prev = tokens.length > 0 ? tokens[tokens.length - 1] : null;
      if (canStartRegex(prev)) {
        const start = i;
        const tokLine = line;
        i += 1;
        let inClass = false;
        while (i < len) {
          const rc = source[i];
          if (rc === '\\') {
            i += 2;
            continue;
          }
          if (rc === '[') {
            inClass = true;
            i += 1;
            continue;
          }
          if (rc === ']') {
            inClass = false;
            i += 1;
            continue;
          }
          if (rc === '/' && !inClass) {
            i += 1;
            while (i < len && /[a-z]/i.test(source[i])) i += 1;
            break;
          }
          if (rc === '\n') {
            line += 1;
            i += 1;
            break;
          }
          i += 1;
        }
        pushTok('REGEX', source.slice(start, i), tokLine, start, i);
        continue;
      }
    }

    // String literals ('...' or "...")
    if (ch === "'" || ch === '"') {
      const quote = ch;
      const start = i;
      const tokLine = line;
      i += 1;
      let val = '';
      while (i < len) {
        const sc = source[i];
        if (sc === '\\') {
          const esc = source[i + 1];
          if (esc === '\n') {
            line += 1;
          } else if (esc === 'n') {
            val += '\n';
          } else if (esc === 'r') {
            val += '\r';
          } else if (esc === 't') {
            val += '\t';
          } else if (esc !== undefined) {
            val += esc;
          }
          i += 2;
          continue;
        }
        if (sc === quote) {
          i += 1;
          break;
        }
        if (sc === '\n') line += 1;
        val += sc;
        i += 1;
      }
      pushTok('STRING', val, tokLine, start, i);
      continue;
    }

    // Template literals (`...`)
    if (ch === '`') {
      const res = readTemplateContinuation(i + 1, line, true);
      i = res.idx;
      line = res.curLine;
      continue;
    }

    // Track braces for nested template literal expressions
    if (ch === '{') {
      if (templateBraceStack.length > 0) {
        templateBraceStack[templateBraceStack.length - 1] += 1;
      }
      pushTok('PUNCT', '{', line, i, i + 1);
      i += 1;
      continue;
    }
    if (ch === '}') {
      if (templateBraceStack.length > 0) {
        if (templateBraceStack[templateBraceStack.length - 1] === 0) {
          templateBraceStack.pop();
          const res = readTemplateContinuation(i + 1, line, false);
          i = res.idx;
          line = res.curLine;
          continue;
        }
        templateBraceStack[templateBraceStack.length - 1] -= 1;
      }
      pushTok('PUNCT', '}', line, i, i + 1);
      i += 1;
      continue;
    }

    // Numbers
    if (
      (ch >= '0' && ch <= '9') ||
      (ch === '.' && source[i + 1] >= '0' && source[i + 1] <= '9')
    ) {
      const start = i;
      const tokLine = line;
      i += 1;
      while (i < len && /[0-9a-zA-Z._]/.test(source[i])) {
        if ((source[i] === 'e' || source[i] === 'E') && (source[i + 1] === '+' || source[i + 1] === '-')) {
          i += 2;
          continue;
        }
        i += 1;
      }
      pushTok('NUMBER', source.slice(start, i), tokLine, start, i);
      continue;
    }

    // Identifiers / Keywords
    if (isIdentStart(ch)) {
      const start = i;
      const tokLine = line;
      i += 1;
      while (i < len && isIdentPart(source[i])) i += 1;
      pushTok('IDENT', source.slice(start, i), tokLine, start, i);
      continue;
    }

    // Multi-char punctuators
    const three = source.slice(i, i + 3);
    if (three === '===' || three === '!==' || three === '...' || three === '>>>' || three === '**=') {
      pushTok('PUNCT', three, line, i, i + 3);
      i += 3;
      continue;
    }
    const two = source.slice(i, i + 2);
    if (
      two === '=>' ||
      two === '==' ||
      two === '!=' ||
      two === '<=' ||
      two === '>=' ||
      two === '&&' ||
      two === '||' ||
      two === '??' ||
      two === '++' ||
      two === '--' ||
      two === '+=' ||
      two === '-=' ||
      two === '*=' ||
      two === '/=' ||
      two === '%=' ||
      two === '**' ||
      two === '?.' ||
      two === '<<' ||
      two === '>>'
    ) {
      pushTok('PUNCT', two, line, i, i + 2);
      i += 2;
      continue;
    }

    pushTok('PUNCT', ch, line, i, i + 1);
    i += 1;
  }

  return tokens;
}

/**
 * Resolve a module specifier relative to `fromFileRel` inside `repoRoot`.
 */
export function resolveSpecifier(repoRoot, fromFileRel, specifier) {
  if (typeof specifier !== 'string' || specifier.length === 0) {
    return { kind: 'unresolved', resolved: null, exists: false };
  }
  const isRelative = specifier.startsWith('./') || specifier.startsWith('../');
  const isRootAbsolute = specifier.startsWith('/');
  if (!isRelative && !isRootAbsolute) {
    return { kind: 'external', resolved: specifier, exists: true };
  }

  const fromDir = path.dirname(path.join(repoRoot, fromFileRel));
  const rawTarget = isRootAbsolute
    ? path.join(repoRoot, specifier.slice(1))
    : path.resolve(fromDir, specifier);

  const candidates = [rawTarget];
  if (!path.extname(rawTarget)) {
    candidates.push(`${rawTarget}.js`, path.join(rawTarget, 'index.js'));
  }

  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      const rel = toPosix(path.relative(repoRoot, cand));
      const kind = rel.endsWith('.js') || rel.endsWith('.mjs') ? 'local-js' : 'local-asset';
      return { kind, resolved: rel, exists: true };
    }
  }

  const fallbackRel = toPosix(path.relative(repoRoot, rawTarget));
  return { kind: 'unresolved', resolved: fallbackRel, exists: false };
}

/**
 * Parse all static imports, static re-exports, and dynamic import() expressions
 * from a JS source file.
 */
export function parseModuleImports(source, fromFileRel = 'src/unknown.js', repoRoot = DEFAULT_REPO_ROOT) {
  const tokens = tokenizeJS(source);
  const staticImports = [];
  const dynamicImports = [];
  let exportCount = 0;

  // Lightweight string-constant map for resolving `const modPath = './foo.js'; import(modPath)`
  const localStringBindings = new Map();

  let braceDepth = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : null;
    const next = i + 1 < tokens.length ? tokens[i + 1] : null;

    if (tok.type === 'PUNCT' && tok.value === '{') {
      braceDepth += 1;
      continue;
    }
    if (tok.type === 'PUNCT' && tok.value === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      continue;
    }

    // Track `const/let/var name = 'string'` bindings for dynamic import() inference
    if (
      tok.type === 'IDENT' &&
      (tok.value === 'const' || tok.value === 'let' || tok.value === 'var') &&
      i + 3 < tokens.length &&
      tokens[i + 1].type === 'IDENT' &&
      tokens[i + 2].type === 'PUNCT' &&
      tokens[i + 2].value === '=' &&
      (tokens[i + 3].type === 'STRING' || tokens[i + 3].type === 'TEMPLATE_NO_SUB')
    ) {
      localStringBindings.set(tokens[i + 1].value, tokens[i + 3].value);
    }

    const precededByMemberOp =
      prev && prev.type === 'PUNCT' && (prev.value === '.' || prev.value === '?.');
    const followedByColon = next && next.type === 'PUNCT' && next.value === ':';

    // 1. Dynamic import(...) or Static import ...
    if (tok.type === 'IDENT' && tok.value === 'import' && !precededByMemberOp && !followedByColon) {
      // import.meta -> skip
      if (next && next.type === 'PUNCT' && next.value === '.') {
        continue;
      }

      // Dynamic import(...)
      if (next && next.type === 'PUNCT' && next.value === '(') {
        let depth = 0;
        let argEnd = -1;
        let firstArgEnd = -1;
        for (let j = i + 1; j < tokens.length; j += 1) {
          const t = tokens[j];
          if (t.type === 'PUNCT' && t.value === '(') {
            depth += 1;
          } else if (t.type === 'PUNCT' && t.value === ')') {
            depth -= 1;
            if (depth === 0) {
              argEnd = j;
              if (firstArgEnd === -1) firstArgEnd = j;
              break;
            }
          } else if (depth === 1 && t.type === 'PUNCT' && t.value === ',' && firstArgEnd === -1) {
            firstArgEnd = j;
          }
        }

        if (argEnd !== -1) {
          const argTokens = tokens.slice(i + 2, firstArgEnd);
          let specifier = null;
          let isLiteral = false;
          let expression = argTokens.map((t) => (t.type === 'STRING' ? JSON.stringify(t.value) : t.value)).join(' ');
          let resolution = { kind: 'dynamic-expression', resolved: null, exists: false };

          if (
            argTokens.length === 1 &&
            (argTokens[0].type === 'STRING' || argTokens[0].type === 'TEMPLATE_NO_SUB')
          ) {
            specifier = argTokens[0].value;
            isLiteral = true;
            resolution = resolveSpecifier(repoRoot, fromFileRel, specifier);
          } else if (argTokens.length === 1 && argTokens[0].type === 'IDENT') {
            const bound = localStringBindings.get(argTokens[0].value);
            if (typeof bound === 'string') {
              specifier = bound;
              resolution = resolveSpecifier(repoRoot, fromFileRel, bound);
            }
          }

          dynamicImports.push({
            specifier,
            isLiteral,
            expression,
            line: tok.line,
            kind: resolution.kind,
            resolved: resolution.resolved,
            exists: resolution.exists,
          });
        }
        continue;
      }

      // Static import declaration (must be at top-level braceDepth === 0)
      if (braceDepth === 0) {
        // Side-effect import: `import './side.js';`
        if (next && next.type === 'STRING') {
          const spec = next.value;
          const res = resolveSpecifier(repoRoot, fromFileRel, spec);
          staticImports.push({
            type: 'import-side-effect',
            specifier: spec,
            line: tok.line,
            kind: res.kind,
            resolved: res.resolved,
            exists: res.exists,
          });
          i += 1;
          continue;
        }

        // Standard import: scan forward to `from 'specifier'`
        let namedDepth = 0;
        for (let j = i + 1; j < tokens.length; j += 1) {
          const t = tokens[j];
          if (t.type === 'PUNCT' && t.value === '{') {
            namedDepth += 1;
            continue;
          }
          if (t.type === 'PUNCT' && t.value === '}') {
            namedDepth = Math.max(0, namedDepth - 1);
            continue;
          }
          if (namedDepth === 0 && t.type === 'PUNCT' && t.value === ';') {
            break;
          }
          if (
            namedDepth === 0 &&
            t.type === 'IDENT' &&
            t.value === 'from' &&
            j + 1 < tokens.length &&
            tokens[j + 1].type === 'STRING'
          ) {
            const spec = tokens[j + 1].value;
            const res = resolveSpecifier(repoRoot, fromFileRel, spec);
            staticImports.push({
              type: 'import',
              specifier: spec,
              line: tok.line,
              kind: res.kind,
              resolved: res.resolved,
              exists: res.exists,
            });
            i = j + 1;
            break;
          }
        }
      }
      continue;
    }

    // 2. Static export / export ... from
    if (
      braceDepth === 0 &&
      tok.type === 'IDENT' &&
      tok.value === 'export' &&
      !precededByMemberOp &&
      !followedByColon
    ) {
      exportCount += 1;
      // Check `export * from '...'` or `export * as ns from '...'`
      if (next && next.type === 'PUNCT' && next.value === '*') {
        let j = i + 2;
        if (
          j + 1 < tokens.length &&
          tokens[j].type === 'IDENT' &&
          tokens[j].value === 'as' &&
          tokens[j + 1].type === 'IDENT'
        ) {
          j += 2;
        }
        if (
          j + 1 < tokens.length &&
          tokens[j].type === 'IDENT' &&
          tokens[j].value === 'from' &&
          tokens[j + 1].type === 'STRING'
        ) {
          const spec = tokens[j + 1].value;
          const res = resolveSpecifier(repoRoot, fromFileRel, spec);
          staticImports.push({
            type: 'export-all-from',
            specifier: spec,
            line: tok.line,
            kind: res.kind,
            resolved: res.resolved,
            exists: res.exists,
          });
          i = j + 1;
        }
        continue;
      }

      // Check `export { ... } from '...'`
      if (next && next.type === 'PUNCT' && next.value === '{') {
        let j = i + 2;
        while (j < tokens.length && !(tokens[j].type === 'PUNCT' && tokens[j].value === '}')) {
          j += 1;
        }
        if (
          j + 2 < tokens.length &&
          tokens[j + 1].type === 'IDENT' &&
          tokens[j + 1].value === 'from' &&
          tokens[j + 2].type === 'STRING'
        ) {
          const spec = tokens[j + 2].value;
          const res = resolveSpecifier(repoRoot, fromFileRel, spec);
          staticImports.push({
            type: 'export-named-from',
            specifier: spec,
            line: tok.line,
            kind: res.kind,
            resolved: res.resolved,
            exists: res.exists,
          });
          i = j + 2;
        }
      }
    }
  }

  return {
    staticImports,
    dynamicImports,
    exportCount,
  };
}

/**
 * Recursively collect all `.js` files under a directory, sorted lexicographically.
 */
export function collectJsFiles(rootDir, subDir = 'src') {
  const startDir = path.join(rootDir, subDir);
  const results = [];
  if (!fs.existsSync(startDir)) return results;

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') {
        continue;
      }
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs);
      } else if (entry.isFile() && entry.name.endsWith('.js')) {
        results.push(toPosix(path.relative(rootDir, abs)));
      }
    }
  }

  walk(startDir);
  results.sort();
  return results;
}

/**
 * Compute reachable nodes from `entry` over `adjacency` map.
 */
export function findReachableModules(entry, adjacency) {
  const visited = new Set();
  if (!adjacency.has(entry)) return visited;
  const queue = [entry];
  visited.add(entry);
  while (queue.length > 0) {
    const cur = queue.shift();
    const neighbors = adjacency.get(cur) || [];
    for (const next of neighbors) {
      if (!visited.has(next) && adjacency.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited;
}

/**
 * Detect circular dependencies using Tarjan's Strongly Connected Components algorithm
 * plus bounded representative cycle paths for each SCC.
 */
export function findCircularDependencies(adjacency) {
  let index = 0;
  const stack = [];
  const onStack = new Set();
  const indices = new Map();
  const lowlinks = new Map();
  const sccs = [];

  const nodes = [...adjacency.keys()].sort();

  function strongConnect(v) {
    indices.set(v, index);
    lowlinks.set(v, index);
    index += 1;
    stack.push(v);
    onStack.add(v);

    const neighbors = adjacency.get(v) || [];
    for (const w of neighbors) {
      if (!adjacency.has(w)) continue;
      if (!indices.has(w)) {
        strongConnect(w);
        lowlinks.set(v, Math.min(lowlinks.get(v), lowlinks.get(w)));
      } else if (onStack.has(w)) {
        lowlinks.set(v, Math.min(lowlinks.get(v), indices.get(w)));
      }
    }

    if (lowlinks.get(v) === indices.get(v)) {
      const comp = [];
      let w;
      do {
        w = stack.pop();
        onStack.delete(w);
        comp.push(w);
      } while (w !== v);
      comp.sort();
      if (comp.length > 1) {
        sccs.push(comp);
      } else if (comp.length === 1) {
        const selfNeighbors = adjacency.get(comp[0]) || [];
        if (selfNeighbors.includes(comp[0])) {
          sccs.push(comp);
        }
      }
    }
  }

  for (const node of nodes) {
    if (!indices.has(node)) {
      strongConnect(node);
    }
  }

  // Extract a concrete shortest cycle for each SCC
  const cycles = [];
  for (const scc of sccs) {
    const sccSet = new Set(scc);
    if (scc.length === 1) {
      cycles.push([scc[0], scc[0]]);
      continue;
    }
    const start = scc[0];
    const parent = new Map();
    const queue = [start];
    const visited = new Set([start]);
    let foundEnd = null;
    while (queue.length > 0 && !foundEnd) {
      const cur = queue.shift();
      for (const nxt of adjacency.get(cur) || []) {
        if (!sccSet.has(nxt)) continue;
        if (nxt === start) {
          foundEnd = cur;
          break;
        }
        if (!visited.has(nxt)) {
          visited.add(nxt);
          parent.set(nxt, cur);
          queue.push(nxt);
        }
      }
    }
    if (foundEnd) {
      const rev = [start, foundEnd];
      let cur = foundEnd;
      while (cur !== start && parent.has(cur)) {
        cur = parent.get(cur);
        rev.push(cur);
      }
      cycles.push(rev.reverse());
    } else {
      cycles.push([...scc, scc[0]]);
    }
  }

  return {
    stronglyConnectedComponents: sccs,
    cycles,
  };
}

/**
 * Scan all `.js` files under `src/` and produce the complete module inventory object.
 */
export function scanModules(options = {}) {
  const repoRoot = path.resolve(options.root || DEFAULT_REPO_ROOT);
  const entry = toPosix(options.entry || DEFAULT_ENTRY);
  const files = collectJsFiles(repoRoot, 'src');
  const fileSet = new Set(files);

  const staticAdjacency = new Map();
  const fullAdjacency = new Map();
  for (const f of files) {
    staticAdjacency.set(f, []);
    fullAdjacency.set(f, []);
  }

  const staticEdgeSet = new Set();
  const staticEdges = [];
  const dynamicEdgeRecords = [];
  const externalImports = new Map();
  const unresolvedImports = [];
  const byBasenameMap = new Map();
  const modules = {};

  let totalLines = 0;
  let totalBytes = 0;

  for (const relPath of files) {
    const absPath = path.join(repoRoot, relPath);
    const source = fs.readFileSync(absPath, 'utf8');
    const byteSize = Buffer.byteLength(source, 'utf8');
    const lineCount = source.length === 0 ? 0 : source.split(/\r?\n/).length;
    totalLines += lineCount;
    totalBytes += byteSize;

    const base = path.basename(relPath);
    if (!byBasenameMap.has(base)) byBasenameMap.set(base, []);
    byBasenameMap.get(base).push(relPath);

    const parsed = parseModuleImports(source, relPath, repoRoot);

    const localStaticTargets = new Set();
    const localDynamicTargets = new Set();
    const modExternal = new Set();

    for (const imp of parsed.staticImports) {
      if (imp.kind === 'local-js' && imp.resolved && fileSet.has(imp.resolved)) {
        localStaticTargets.add(imp.resolved);
        const key = `${relPath} -> ${imp.resolved}`;
        if (!staticEdgeSet.has(key)) {
          staticEdgeSet.add(key);
          staticEdges.push({ from: relPath, to: imp.resolved });
        }
      } else if (imp.kind === 'external') {
        modExternal.add(imp.specifier);
        if (!externalImports.has(imp.specifier)) externalImports.set(imp.specifier, []);
        externalImports.get(imp.specifier).push(relPath);
      } else if (!imp.exists) {
        unresolvedImports.push({
          from: relPath,
          specifier: imp.specifier,
          resolved: imp.resolved,
          line: imp.line,
          dynamic: false,
        });
      }
    }

    for (const dyn of parsed.dynamicImports) {
      dynamicEdgeRecords.push({
        from: relPath,
        specifier: dyn.specifier,
        resolved: dyn.resolved,
        isLiteral: dyn.isLiteral,
        expression: dyn.expression,
        line: dyn.line,
        kind: dyn.kind,
        exists: dyn.exists,
      });
      if (dyn.kind === 'local-js' && dyn.resolved && fileSet.has(dyn.resolved)) {
        localDynamicTargets.add(dyn.resolved);
      } else if (dyn.isLiteral && !dyn.exists && dyn.kind === 'unresolved') {
        unresolvedImports.push({
          from: relPath,
          specifier: dyn.specifier,
          resolved: dyn.resolved,
          line: dyn.line,
          dynamic: true,
        });
      }
    }

    const sortedStatic = [...localStaticTargets].sort();
    const sortedDynamic = [...localDynamicTargets].sort();
    staticAdjacency.set(relPath, sortedStatic);
    fullAdjacency.set(relPath, [...new Set([...sortedStatic, ...sortedDynamic])].sort());

    const pathParts = relPath.split('/');
    modules[relPath] = {
      path: relPath,
      basename: base,
      domain: pathParts.length > 2 ? pathParts[1] : 'root',
      lineCount,
      byteSize,
      exportCount: parsed.exportCount,
      staticImports: sortedStatic,
      dynamicImports: parsed.dynamicImports.map((d) => ({
        specifier: d.specifier,
        resolved: d.resolved,
        isLiteral: d.isLiteral,
        expression: d.expression,
        line: d.line,
      })),
      externalImports: [...modExternal].sort(),
      importedBy: [],
    };
  }

  staticEdges.sort((a, b) => (a.from === b.from ? a.to.localeCompare(b.to) : a.from.localeCompare(b.from)));
  for (const edge of staticEdges) {
    if (modules[edge.to]) {
      modules[edge.to].importedBy.push(edge.from);
    }
  }
  for (const relPath of files) {
    modules[relPath].importedBy.sort();
  }

  const staticReachableSet = findReachableModules(entry, staticAdjacency);
  const fullReachableSet = findReachableModules(entry, fullAdjacency);

  const staticReachable = [...staticReachableSet].sort();
  const unreachableStatic = files.filter((f) => !staticReachableSet.has(f));
  const unreachableAll = files.filter((f) => !fullReachableSet.has(f));

  const circularStatic = findCircularDependencies(staticAdjacency);
  const circularAll = findCircularDependencies(fullAdjacency);

  // Basename lookup maps (essential for WP-00-02 resolving unique real paths)
  const uniqueBasenames = {};
  const ambiguousBasenames = {};
  for (const [base, paths] of [...byBasenameMap.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    if (paths.length === 1) {
      uniqueBasenames[base] = paths[0];
    } else {
      ambiguousBasenames[base] = paths;
    }
  }

  // Transparent pre-Wave-0 V19 reference view (exact frozen 83-file V19 set from commit 1f96041)
  const preWave0V19Files = new Set([
    "src/audio/ProceduralAudio3D.js",
    "src/audio/ProceduralFantasyAudio.js",
    "src/data/WorldLoreAndDialogue.js",
    "src/dungeons/InteractivePuzzlesAndTraps.js",
    "src/dungeons/ProceduralAincradLabyrinth3D.js",
    "src/engine/AtmosphereAndWeather3D.js",
    "src/engine/CelestialSkyAndAuroraDome3D.js",
    "src/engine/KinematicCombatAndSpellVfx3D.js",
    "src/engine/PerformanceAndCullingOptimizer3D.js",
    "src/engine/SceneRenderer3D.js",
    "src/engine/SeasonsAndDynamicWeather3D.js",
    "src/engine/VoxelMesherAndShaders.js",
    "src/factions/FactionTerritoriesAndDiplomacy.js",
    "src/main.js",
    "src/narrative/BooksRumorsAndBounties.js",
    "src/narrative/EmergentQuestsAndLore.js",
    "src/narrative/LivingWorldAndEndings.js",
    "src/platform/MultiplayerNetcodeAndSync.js",
    "src/platform/SteamPlatformAndSaves.js",
    "src/quests/MultiStageQuestChainsA.js",
    "src/quests/MultiStageQuestChainsB.js",
    "src/registry/PolymorphicBaseClasses.js",
    "src/rules/CombatMathAndAffixLootV10.js",
    "src/rules/DnD5eCombatAndSpells.js",
    "src/rules/ItemReachabilityGraphAuditor.js",
    "src/rules/ProgressionLootAndMerchants.js",
    "src/rules/UnifiedRulesAndNarrativeBridge.js",
    "src/rules/WeaponBuildsAndSmithingSystem.js",
    "src/rules/expansions/ClassesSubclassesAndFeats.js",
    "src/rules/expansions/ExpandedGrimoireSpells.js",
    "src/rules/expansions/PlayableRacesAndMorphs.js",
    "src/systems/AdventurersGuildSystem.js",
    "src/systems/BardicMusicAndInstruments3D.js",
    "src/systems/CharacterCreationAndFaceMorph3D.js",
    "src/systems/CombatAndSkillVFX3D.js",
    "src/systems/FarmingAndHusbandry3D.js",
    "src/systems/FishingAndCookingSystem.js",
    "src/systems/HiddenAffinityAndNpcLifeAI.js",
    "src/systems/InteractiveNpcDialogueDirector.js",
    "src/systems/LeasablePremisesAndShopkeeping3D.js",
    "src/systems/LogHorizonEncountersAndWorldEvents.js",
    "src/systems/MaritimeSeafaringAndShips3D.js",
    "src/systems/MiningMetallurgyAndAlchemy3D.js",
    "src/systems/MountingAndAerialFlight3D.js",
    "src/systems/PetCompanionsAndBonding3D.js",
    "src/systems/RegionalEconomyAndTradeGoods.js",
    "src/systems/RegionalTradeAndCaravans.js",
    "src/systems/SubterraneanWorldAndFactions3D.js",
    "src/systems/SwordCoastTradeAndCaravanSystem.js",
    "src/systems/TablewareAndDiningPlating3D.js",
    "src/systems/WardrobeFashionAndDyeSystem3D.js",
    "src/ui/BakedFantasyArtAtlases.js",
    "src/ui/CartographicAtlasAndPortraits.js",
    "src/ui/DiegeticHudController.js",
    "src/ui/GuildFishingCookingTradeUI.js",
    "src/ui/InteractiveDialogueModalUI.js",
    "src/ui/PolychromeIconLibrary.js",
    "src/ui/V11ExpansionPanelsUI.js",
    "src/ui/VoxelIsometricIconRenderer.js",
    "src/world/ContinuousHorizonAndRoadside3D.js",
    "src/world/CorrelatedNpcAndEnemyGenerator3D.js",
    "src/world/FloatingIslandsAndMounts3D.js",
    "src/world/HeroicMiniatureSculptor3D.js",
    "src/world/HostileFactionsAndDarkDomains3D.js",
    "src/world/InstancedMicroFoliage3D.js",
    "src/world/InteriorPropsAndMicroDetails.js",
    "src/world/MacroWorldGraph.js",
    "src/world/MicroVoxelDioramaBuilder.js",
    "src/world/NeutralFactionsAndEnclaves3D.js",
    "src/world/ProceduralBotanicalTrees3D.js",
    "src/world/ProceduralKingdomsAndSettlements3D.js",
    "src/world/RoadsideAndScenicArchitecture3D.js",
    "src/world/SmallCrittersAndDropReachability3D.js",
    "src/world/SpecializedCivicAndCommercialBuildings3D.js",
    "src/world/UnifiedOpenWorldDirector.js",
    "src/world/WildernessFaunaAndEcology3D.js",
    "src/world/expansions/CreatureAndMonsterSculpts.js",
    "src/world/expansions/DungeonFortressMechanisms.js",
    "src/world/expansions/InteriorPropsAndMicroDetails.js",
    "src/world/expansions/NaturalBiomesAndWonders.js",
    "src/world/expansions/SettlementsAndArchitectureA.js",
    "src/world/expansions/StrongholdsAndDungeonsB.js",
    "src/world/expansions/WeaponryAndForge12Classes.js",
  ]);
  const legacyFiles = files.filter((f) => preWave0V19Files.has(f));
  const legacySet = new Set(legacyFiles);
  const legacyEdges = staticEdges.filter((e) => legacySet.has(e.from) && legacySet.has(e.to));
  const legacyAdj = new Map();
  for (const f of legacyFiles) {
    legacyAdj.set(
      f,
      (staticAdjacency.get(f) || []).filter((t) => legacySet.has(t))
    );
  }
  const legacyReachable = findReachableModules(entry, legacyAdj);
  const legacyOrphans = legacyFiles.filter((f) => !legacyReachable.has(f));

  // Domain breakdown
  const byDomain = {};
  for (const relPath of files) {
    const dom = modules[relPath].domain;
    byDomain[dom] = (byDomain[dom] || 0) + 1;
  }

  const externalSummary = {};
  for (const [pkg, users] of [...externalImports.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    externalSummary[pkg] = [...new Set(users)].sort();
  }

  return {
    schemaVersion: 1,
    contractVersion: 1,
    generatedBy: 'scripts/engineering/scan-modules.mjs',
    entryPoint: entry,
    summary: {
      totalJsFiles: files.length,
      totalLines,
      totalBytes,
      uniqueStaticLocalEdges: staticEdges.length,
      dynamicImportCount: dynamicEdgeRecords.length,
      staticReachableFromEntry: staticReachable.length,
      allReachableFromEntry: fullReachableSet.size,
      unreachableStaticCount: unreachableStatic.length,
      unreachableAllCount: unreachableAll.length,
      circularStaticSccCount: circularStatic.stronglyConnectedComponents.length,
      circularAllSccCount: circularAll.stronglyConnectedComponents.length,
      unresolvedImportCount: unresolvedImports.length,
      byDomain,
    },
    legacyV19BaselineReference: {
      note: 'Read-only comparison scoped to the exact frozen 83-file pre-Wave-0 V19 set (commit 1f96041); full summary above never hides any module.',
      baselineCommit: '1f96041',
      jsFiles: legacyFiles.length,
      uniqueStaticLocalEdges: legacyEdges.length,
      staticReachableFromEntry: legacyReachable.size,
      unreachableStatic: legacyOrphans,
    },
    unreachableStatic,
    unreachableAll,
    circularDependencies: {
      static: circularStatic,
      includingDynamic: circularAll,
    },
    unresolvedImports,
    byBasename: {
      unique: uniqueBasenames,
      ambiguous: ambiguousBasenames,
    },
    externalImports: externalSummary,
    staticEdges,
    dynamicImports: dynamicEdgeRecords,
    modules,
  };
}

function parseCliArgs(argv) {
  const opts = {
    root: DEFAULT_REPO_ROOT,
    out: null,
    write: true,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root' && argv[i + 1]) {
      opts.root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--out' && argv[i + 1]) {
      opts.out = argv[i + 1];
      i += 1;
    } else if (arg === '--no-write') {
      opts.write = false;
    } else if (arg === '--json') {
      opts.json = true;
    }
  }
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const inventory = scanModules({ root: opts.root });

  if (opts.write) {
    const outPath = opts.out
      ? path.resolve(opts.out)
      : path.join(opts.root, DEFAULT_OUT_REL);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(inventory, null, 2)}\n`, 'utf8');
    if (!opts.json) {
      const s = inventory.summary;
      const b = inventory.legacyV19BaselineReference;
      console.log(`[scan-modules] Wrote ${toPosix(path.relative(opts.root, outPath))}`);
      console.log(
        `  All src JS files: ${s.totalJsFiles} | Unique static edges: ${s.uniqueStaticLocalEdges} | ` +
          `Static reachable: ${s.staticReachableFromEntry}/${s.totalJsFiles} | Dynamic imports: ${s.dynamicImportCount}`
      );
      console.log(
        `  Pre-Wave-0 V19 baseline view: ${b.jsFiles} JS | ${b.uniqueStaticLocalEdges} edges | ` +
          `${b.staticReachableFromEntry}/${b.jsFiles} reachable | orphans: ${b.unreachableStatic.join(', ') || 'none'}`
      );
      console.log(
        `  Static circular SCCs: ${s.circularStaticSccCount} | Unresolved imports: ${s.unresolvedImportCount}`
      );
    }
  }

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(inventory, null, 2)}\n`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
