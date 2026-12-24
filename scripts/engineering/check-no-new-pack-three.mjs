/**
 * @file scripts/engineering/check-no-new-pack-three.mjs
 * Cross-engine gate: forbid every three import in content packs.
 * The baseline is retained for migration diagnostics only.
 *
 * Modes:
 *   node scripts/engineering/check-no-new-pack-three.mjs               # Live scan (exit 1 on violations)
 *   node scripts/engineering/check-no-new-pack-three.mjs --json        # Emit structured JSON report
 *   node scripts/engineering/check-no-new-pack-three.mjs --self-check  # Run built-in fixture verification
 *   node scripts/engineering/check-no-new-pack-three.mjs --root <dir>  # Override repository root
 *   node scripts/engineering/check-no-new-pack-three.mjs --allowlist <file>
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_PACKS_REL_DIR = 'src/content/packs';
export const DEFAULT_ALLOWLIST_REL_PATH = 'docs/architecture_research/pack_three_allowlist.json';

export const THREE_MATH_SYMBOLS = Object.freeze(new Set([
  'Box2',
  'Box3',
  'Color',
  'Cylindrical',
  'Euler',
  'Frustum',
  'Interpolant',
  'Line3',
  'MathUtils',
  'Matrix3',
  'Matrix4',
  'Plane',
  'Quaternion',
  'Ray',
  'Sphere',
  'Spherical',
  'SphericalHarmonics3',
  'Triangle',
  'Vector2',
  'Vector3',
  'Vector4',
]));

const STATIC_IMPORT_RE =
  /\bimport\s+(?:type\s+)?(\*\s+as\s+[A-Za-z_$][\w$]*|\{[^;{}]*\}|[A-Za-z_$][\w$]*(?:\s*,\s*(?:\*\s+as\s+[A-Za-z_$][\w$]*|\{[^;{}]*\}))?)\s+from\s*(['"])(three(?:\/[^'"]*)?)\2/g;
const SIDE_EFFECT_IMPORT_RE =
  /\bimport\s*(['"])(three(?:\/[^'"]*)?)\1/g;
const EXPORT_FROM_RE =
  /\bexport\s+(?:type\s+)?(\*(?:\s+as\s+[A-Za-z_$][\w$]*)?|\{[^;{}]*\})\s+from\s*(['"])(three(?:\/[^'"]*)?)\2/g;
const DYNAMIC_IMPORT_RE =
  /\bimport\s*\(\s*(['"`])(three(?:\/[^'"`]*)?)\1(?:\s*,[^)]*)?\s*\)/g;
const REQUIRE_RE =
  /\brequire\s*\(\s*(['"`])(three(?:\/[^'"`]*)?)\1\s*\)/g;

/**
 * Strips JavaScript single-line (`//`) and multi-line (`/* ... *\/`) comments
 * while preserving string literals and newline positions so line numbers stay exact.
 *
 * @param {string} source
 * @returns {string}
 */
export function stripJsComments(source) {
  let out = '';
  let i = 0;
  const len = source.length;
  let state = 'code';

  while (i < len) {
    const ch = source[i];
    const next = i + 1 < len ? source[i + 1] : '';

    if (state === 'code') {
      if (ch === '/' && next === '/') {
        state = 'line_comment';
        out += '  ';
        i += 2;
        continue;
      }
      if (ch === '/' && next === '*') {
        state = 'block_comment';
        out += '  ';
        i += 2;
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
    } else if (state === 'line_comment') {
      if (ch === '\n') {
        state = 'code';
        out += '\n';
      } else {
        out += ' ';
      }
      i += 1;
    } else if (state === 'block_comment') {
      if (ch === '*' && next === '/') {
        state = 'code';
        out += '  ';
        i += 2;
      } else {
        out += ch === '\n' ? '\n' : ' ';
        i += 1;
      }
    } else if (state === 'single') {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += source[i + 1];
        i += 2;
      } else {
        if (ch === "'") state = 'code';
        i += 1;
      }
    } else if (state === 'double') {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += source[i + 1];
        i += 2;
      } else {
        if (ch === '"') state = 'code';
        i += 1;
      }
    } else if (state === 'template') {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += source[i + 1];
        i += 2;
      } else {
        if (ch === '`') state = 'code';
        i += 1;
      }
    }
  }

  return out;
}

function getLineNumber(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

/**
 * Detects all `three` imports/re-exports/requires in a JS source string,
 * ignoring single-line and multi-line comments.
 *
 * @param {string} source
 * @returns {Array<{ kind: string, specifier: string, clause: string, line: number }>}
 */
export function detectThreeImports(source) {
  const code = stripJsComments(source);
  const hits = [];

  for (const m of code.matchAll(STATIC_IMPORT_RE)) {
    hits.push({
      kind: 'static_import',
      specifier: m[3],
      clause: m[1].trim(),
      line: getLineNumber(code, m.index ?? 0),
    });
  }
  for (const m of code.matchAll(SIDE_EFFECT_IMPORT_RE)) {
    hits.push({
      kind: 'side_effect_import',
      specifier: m[2],
      clause: '',
      line: getLineNumber(code, m.index ?? 0),
    });
  }
  for (const m of code.matchAll(EXPORT_FROM_RE)) {
    hits.push({
      kind: 'export_from',
      specifier: m[3],
      clause: m[1].trim(),
      line: getLineNumber(code, m.index ?? 0),
    });
  }
  for (const m of code.matchAll(DYNAMIC_IMPORT_RE)) {
    hits.push({
      kind: 'dynamic_import',
      specifier: m[2],
      clause: '',
      line: getLineNumber(code, m.index ?? 0),
    });
  }
  for (const m of code.matchAll(REQUIRE_RE)) {
    hits.push({
      kind: 'require',
      specifier: m[2],
      clause: '',
      line: getLineNumber(code, m.index ?? 0),
    });
  }

  hits.sort((a, b) => a.line - b.line || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0));
  return hits;
}

/**
 * Classifies detected `three` hits into `math_only` vs `namespace_or_geometry`.
 *
 * @param {Array<{ kind: string, specifier: string, clause: string, line: number }>} hits
 * @returns {{ category: 'math_only' | 'namespace_or_geometry', imports: string[] }}
 */
export function classifyThreeImports(hits) {
  let isMathOnly = hits.length > 0;
  const symbols = new Set();

  for (const h of hits) {
    if (
      h.specifier === 'three' &&
      (h.kind === 'static_import' || h.kind === 'export_from') &&
      h.clause.startsWith('{') &&
      h.clause.endsWith('}')
    ) {
      const inner = h.clause.slice(1, -1).trim();
      const parts = inner ? inner.split(',').map((s) => s.trim()).filter(Boolean) : [];
      if (parts.length === 0) {
        isMathOnly = false;
      } else {
        for (const part of parts) {
          const orig = part.split(/\s+as\s+/)[0].trim();
          if (orig) symbols.add(orig);
          if (!THREE_MATH_SYMBOLS.has(orig)) {
            isMathOnly = false;
          }
        }
      }
    } else {
      isMathOnly = false;
      if (h.clause) symbols.add(h.clause);
    }
  }

  return {
    category: isMathOnly ? 'math_only' : 'namespace_or_geometry',
    imports: Array.from(symbols).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)),
  };
}

function toPosixRelPath(rootDir, absPath) {
  return path.relative(rootDir, absPath).split(path.sep).join('/');
}

function walkJsFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkJsFiles(abs, out);
    } else if (ent.isFile() && ent.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  return out;
}

/**
 * Loads and validates the frozen read-only allowlist JSON.
 *
 * @param {string} allowlistAbsPath
 */
export function loadAllowlist(allowlistAbsPath) {
  const raw = fs.readFileSync(allowlistAbsPath, 'utf8');
  const data = JSON.parse(raw);
  if (!data || !Array.isArray(data.files)) {
    throw new Error(`Invalid allowlist format in ${allowlistAbsPath}: missing files array`);
  }
  const byPath = new Map();
  for (const entry of data.files) {
    const relPath = typeof entry === 'string' ? entry : entry.path;
    if (!relPath || typeof relPath !== 'string') {
      throw new Error(`Invalid allowlist entry in ${allowlistAbsPath}`);
    }
    byPath.set(relPath, typeof entry === 'string' ? { path: relPath, category: 'namespace_or_geometry', imports: [] } : entry);
  }
  return {
    baselineSha: data.baselineSha ?? null,
    totalCount: data.totalCount ?? byPath.size,
    mathOnlyCount: data.mathOnlyCount ?? 0,
    namespaceCount: data.namespaceCount ?? 0,
    files: data.files,
    byPath,
  };
}

/**
 * Scans `src/content/packs/**\/*.js` under `rootDir` against the allowlist.
 *
 * @param {{ rootDir?: string, allowlistPath?: string, packsRelDir?: string }} [options]
 */
export function scanPackThreeImports(options = {}) {
  const rootDir = path.resolve(options.rootDir ?? DEFAULT_REPO_ROOT);
  const packsRelDir = options.packsRelDir ?? DEFAULT_PACKS_REL_DIR;
  const allowlistAbsPath = options.allowlistPath
    ? path.resolve(rootDir, options.allowlistPath)
    : path.resolve(rootDir, DEFAULT_ALLOWLIST_REL_PATH);

  const allowlist = loadAllowlist(allowlistAbsPath);
  const packsAbsDir = path.resolve(rootDir, packsRelDir);
  const jsFiles = walkJsFiles(packsAbsDir).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const matchedAllowlist = [];
  const violations = [];
  const matchedSet = new Set();

  for (const absPath of jsFiles) {
    const relPath = toPosixRelPath(rootDir, absPath);
    const source = fs.readFileSync(absPath, 'utf8');
    const hits = detectThreeImports(source);
    if (hits.length === 0) continue;

    const classification = classifyThreeImports(hits);
    if (allowlist.byPath.has(relPath)) {
      matchedSet.add(relPath);
      matchedAllowlist.push({
        path: relPath,
        category: classification.category,
        imports: classification.imports,
        hits,
      });
    }
    violations.push({ path: relPath, category: classification.category, imports: classification.imports, hits });
  }

  const staleAllowlistFiles = [];
  for (const relPath of allowlist.byPath.keys()) {
    if (!matchedSet.has(relPath)) {
      staleAllowlistFiles.push(relPath);
    }
  }
  staleAllowlistFiles.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const matchedMathOnlyCount = matchedAllowlist.filter((m) => m.category === 'math_only').length;
  const matchedNamespaceCount = matchedAllowlist.filter((m) => m.category === 'namespace_or_geometry').length;

  return {
    ok: violations.length === 0 && allowlist.byPath.size === 0,
    baselineSha: allowlist.baselineSha,
    allowlistPath: toPosixRelPath(rootDir, allowlistAbsPath),
    scannedFiles: jsFiles.length,
    allowlistTotal: allowlist.totalCount,
    allowlistMathOnly: allowlist.mathOnlyCount,
    allowlistNamespace: allowlist.namespaceCount,
    matchedAllowlistCount: matchedAllowlist.length,
    matchedMathOnlyCount,
    matchedNamespaceCount,
    staleAllowlistCount: staleAllowlistFiles.length,
    staleAllowlistFiles,
    violationCount: violations.length,
    violations,
  };
}

/**
 * Runs isolated temporary-directory self-check fixtures covering allowlist rejection,
 * static named/namespace imports, dynamic import, comment false positives,
 * re-exports, clean files, and CommonJS require.
 */
export function runSelfCheck() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-three-gate-'));
  const results = [];

  try {
    const allowlistedRel = 'src/content/packs/fixtures/allowlisted_legacy.js';
    const allowlistObj = {
      schemaVersion: 1,
      baselineSha: 'self-check-fixture',
      totalCount: 1,
      mathOnlyCount: 1,
      namespaceCount: 0,
      files: [
        {
          path: allowlistedRel,
          category: 'math_only',
          imports: ['Vector3'],
        },
      ],
    };

    const cases = [
      {
        id: 'allowlisted_file_still_fails',
        relPath: allowlistedRel,
        source: "import { Vector3 } from 'three';\nexport const v = new Vector3(0, 1, 0);\n",
        expectOk: false,
        expectViolations: 1,
      },
      {
        id: 'new_named_import_blocked',
        relPath: 'src/content/packs/fixtures/new_named_import.js',
        source: "import { Vector3 } from 'three';\nexport const origin = new Vector3();\n",
        expectOk: false,
        expectViolations: 1,
      },
      {
        id: 'new_namespace_import_blocked',
        relPath: 'src/content/packs/fixtures/new_namespace_import.js',
        source: "import * as THREE from 'three';\nexport const box = new THREE.Box3();\n",
        expectOk: false,
        expectViolations: 1,
      },
      {
        id: 'new_dynamic_import_blocked',
        relPath: 'src/content/packs/fixtures/new_dynamic_import.js',
        source: "export async function loadThree() {\n  return import('three');\n}\n",
        expectOk: false,
        expectViolations: 1,
      },
      {
        id: 'comment_only_mention_passes',
        relPath: 'src/content/packs/fixtures/comment_only.js',
        source: [
          "// Legacy note: do not use import { Vector3 } from 'three'; here.",
          "/* Multi-line comment:",
          " * import * as THREE from 'three';",
          " * const mod = await import('three');",
          " * export { Vector3 } from 'three';",
          " */",
          "export const label = 'pure-voxel-pack';",
        ].join('\n') + '\n',
        expectOk: true,
        expectViolations: 0,
      },
      {
        id: 'new_reexport_blocked',
        relPath: 'src/content/packs/fixtures/new_reexport.js',
        source: "export { Vector3 } from 'three';\n",
        expectOk: false,
        expectViolations: 1,
      },
      {
        id: 'clean_new_file_passes',
        relPath: 'src/content/packs/fixtures/clean_new_pack.js',
        source: "export function buildCrate() {\n  return { voxels: 64, engine: 'neutral' };\n}\n",
        expectOk: true,
        expectViolations: 0,
      },
      {
        id: 'new_require_blocked',
        relPath: 'src/content/packs/fixtures/new_require.js',
        source: "const THREE = require('three');\nexport const version = THREE.REVISION;\n",
        expectOk: false,
        expectViolations: 1,
      },
    ];

    for (const tc of cases) {
      const caseRoot = path.join(tmpRoot, tc.id);
      const allowlistFile = path.join(caseRoot, DEFAULT_ALLOWLIST_REL_PATH);
      const targetFile = path.join(caseRoot, tc.relPath);
      fs.mkdirSync(path.dirname(allowlistFile), { recursive: true });
      fs.mkdirSync(path.dirname(targetFile), { recursive: true });
      const baseline = tc.relPath === allowlistedRel ? allowlistObj :
        { ...allowlistObj, totalCount: 0, mathOnlyCount: 0, files: [] };
      fs.writeFileSync(allowlistFile, JSON.stringify(baseline, null, 2), 'utf8');
      fs.writeFileSync(targetFile, tc.source, 'utf8');

      const report = scanPackThreeImports({ rootDir: caseRoot });
      const passed = report.ok === tc.expectOk && report.violationCount === tc.expectViolations;
      results.push({
        id: tc.id,
        passed,
        expectOk: tc.expectOk,
        actualOk: report.ok,
        expectViolations: tc.expectViolations,
        actualViolations: report.violationCount,
      });
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    ok: passedCount === results.length,
    totalCases: results.length,
    passedCases: passedCount,
    failedCases: results.length - passedCount,
    results,
  };
}

function parseArgs(argv) {
  const args = {
    json: false,
    selfCheck: false,
    rootDir: DEFAULT_REPO_ROOT,
    allowlistPath: DEFAULT_ALLOWLIST_REL_PATH,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--json') {
      args.json = true;
    } else if (token === '--self-check') {
      args.selfCheck = true;
    } else if (token === '--root' && argv[i + 1]) {
      args.rootDir = argv[i + 1];
      i += 1;
    } else if (token === '--allowlist' && argv[i + 1]) {
      args.allowlistPath = argv[i + 1];
      i += 1;
    }
  }

  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.selfCheck) {
    const summary = runSelfCheck();
    if (args.json) {
      process.stdout.write(JSON.stringify(summary, null, 2) + '\n');
    } else {
      for (const item of summary.results) {
        const tag = item.passed ? 'PASS' : 'FAIL';
        process.stdout.write(
          `[${tag}] ${item.id} (expected ok=${item.expectOk}, violations=${item.expectViolations}; got ok=${item.actualOk}, violations=${item.actualViolations})\n`
        );
      }
      process.stdout.write(
        `Self-check summary: ${summary.passedCases}/${summary.totalCases} passed.\n`
      );
    }
    process.exitCode = summary.ok ? 0 : 1;
    return;
  }

  const report = scanPackThreeImports({
    rootDir: args.rootDir,
    allowlistPath: args.allowlistPath,
  });

  if (args.json) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  } else {
    process.stdout.write(
      `Pack three import gate: scanned=${report.scannedFiles}, allowlisted=${report.matchedAllowlistCount}/${report.allowlistTotal} (math_only=${report.matchedMathOnlyCount}, namespace_or_geometry=${report.matchedNamespaceCount}), stale=${report.staleAllowlistCount}, violations=${report.violationCount}\n`
    );
    if (report.violations.length > 0) {
      process.stderr.write('Forbidden new three imports detected in src/content/packs/** :\n');
      for (const v of report.violations) {
        const details = v.hits.map((h) => `L${h.line}:${h.kind}('${h.specifier}')`).join(', ');
        process.stderr.write(`  - ${v.path} [${v.category}] -> ${details}\n`);
      }
    }
  }

  process.exitCode = report.ok ? 0 : 1;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isDirectRun) {
  main();
}
