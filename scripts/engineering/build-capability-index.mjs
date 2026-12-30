#!/usr/bin/env node
/**
 * scripts/engineering/build-capability-index.mjs
 *
 * Mechanical Auto-Generated Capability Index & Whole-Repo Live-Reachability Gate.
 *
 * Scans:
 *   - godot/scripts/**\/*.gd
 *   - godot/shaders/**\/*.gdshader
 *   - rust/seed_core/src/**\/*.rs
 *   - rust/seed_gdext/src/**\/*.rs
 *   - src/core/**\/*.js
 *
 * Traces transitive preload/load/res://scripts/.../class_name/scene references
 * from live Godot entrypoints to classify every godot/scripts/**\/*.gd file as:
 *   - LIVE
 *   - TEST_OR_TOOL
 *   - ORPHAN
 *
 * Usage:
 *   node scripts/engineering/build-capability-index.mjs --write [--update-baseline]
 *   node scripts/engineering/build-capability-index.mjs --check [--json]
 *   node scripts/engineering/build-capability-index.mjs --query "fire chemistry frost" [--limit 15] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');

export const INDEX_REL_PATH = 'docs/architecture_research/capability_index.json';
export const ORPHAN_BASELINE_REL_PATH = 'docs/architecture_research/capability_index_orphan_baseline.json';

const SCAN_DOMAINS = Object.freeze([
  { domain: 'godot_script', dir: 'godot/scripts', exts: ['.gd'] },
  { domain: 'godot_shader', dir: 'godot/shaders', exts: ['.gdshader'] },
  { domain: 'rust_core', dir: 'rust/seed_core/src', exts: ['.rs'] },
  { domain: 'rust_gdext', dir: 'rust/seed_gdext/src', exts: ['.rs'] },
  { domain: 'js_core', dir: 'src/core', exts: ['.js'] },
]);

const LIVE_SEED_SCRIPTS = Object.freeze([
  'godot/scripts/seed_world_main.gd',
  'godot/scripts/desktop_main.gd',
  'godot/scripts/launch_menu.gd',
]);

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'over', 'under',
  'using', 'used', 'uses', 'each', 'only', 'when', 'where', 'which', 'their',
  'then', 'than', 'true', 'false', 'null', 'none', 'self', 'super', 'return',
  'func', 'var', 'const', 'class', 'extends', 'preload', 'load', 'void', 'bool',
  'float', 'int', 'string', 'array', 'dict', 'dictionary', 'vector', 'vector2',
  'vector3', 'node', 'node3d', 'refcounted', 'resource', 'variant', 'object',
  'pub', 'fn', 'let', 'mut', 'impl', 'struct', 'enum', 'mod', 'use', 'crate',
  'export', 'function', 'import', 'default', 'async', 'await', 'new', 'get',
  'set', 'has', 'init', 'ready', 'process', 'step', 'update', 'build', 'create',
  'make', 'from', 'data', 'state', 'info', 'util', 'utils', 'helper', 'helpers',
  'impl', 'core', 'base', 'main', 'script', 'scripts', 'godot', 'seed', 'src',
  'res', 'file', 'path', 'name', 'type', 'kind', 'mode', 'list', 'item', 'items',
  'value', 'values', 'count', 'index', 'size', 'length', 'min', 'max', 'clamp',
]);

function toPosix(rel) {
  return rel.replace(/\\/g, '/');
}

function listFilesRecursive(absDir, exts, out = []) {
  if (!fs.existsSync(absDir)) return out;
  const entries = fs.readdirSync(absDir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      listFilesRecursive(full, exts, out);
    } else if (entry.isFile() && exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function stripGdComments(text) {
  return text
    .split(/\r?\n/)
    .map((line) => {
      let inSingle = false;
      let inDouble = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '\\' && (inSingle || inDouble)) {
          i += 1;
          continue;
        }
        if (ch === "'" && !inDouble) inSingle = !inSingle;
        else if (ch === '"' && !inSingle) inDouble = !inDouble;
        else if (ch === '#' && !inSingle && !inDouble) return line.slice(0, i);
      }
      return line;
    })
    .join('\n');
}

function tokenizeIdentifier(raw) {
  if (!raw) return [];
  const spaced = String(raw)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .toLowerCase();
  const out = [];
  for (const tok of spaced.split(/\s+/)) {
    if (tok.length < 3 || /^\d+$/.test(tok) || STOPWORDS.has(tok)) continue;
    out.push(tok);
  }
  return out;
}

function cleanSummaryLine(raw) {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .replace(/ \u00b7 /g, ', ')
    .trim()
    .slice(0, 180);
}

function extractSummary(domain, text, relPath, symbol) {
  const lines = text.split(/\r?\n/).slice(0, 35);
  const picked = [];
  if (domain === 'godot_script') {
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        if (picked.length > 0) break;
        continue;
      }
      if (trimmed.startsWith('class_name ') || trimmed.startsWith('extends ') || trimmed === '@tool') {
        continue;
      }
      if (trimmed.startsWith('##') || trimmed.startsWith('#')) {
        const body = trimmed.replace(/^#+\s*/, '').trim();
        if (!body || /^[-=*_]{4,}$/.test(body)) continue;
        if (/^res:\/\//.test(body)) continue;
        picked.push(body);
        if (picked.join(' ').length >= 140 || picked.length >= 2) break;
      } else {
        break;
      }
    }
  } else if (domain === 'rust_core' || domain === 'rust_gdext') {
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        if (picked.length > 0) break;
        continue;
      }
      if (trimmed.startsWith('//!') || trimmed.startsWith('///') || trimmed.startsWith('//')) {
        const body = trimmed.replace(/^\/\/[!\/]?\s*/, '').trim();
        if (!body || /^[-=*_]{4,}$/.test(body)) continue;
        picked.push(body);
        if (picked.join(' ').length >= 140 || picked.length >= 2) break;
      } else {
        break;
      }
    }
  } else {
    // JS or GDShader
    let inBlock = false;
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        if (picked.length > 0 && !inBlock) break;
        continue;
      }
      if (trimmed.startsWith('shader_type ')) continue;
      if (trimmed.startsWith('/*')) {
        inBlock = !trimmed.includes('*/');
        const body = trimmed.replace(/^\/\*+\s*/, '').replace(/\*+\/$/, '').trim();
        if (body && !/^[-=*_]{4,}$/.test(body)) picked.push(body);
        if (!inBlock && picked.length > 0) break;
        continue;
      }
      if (inBlock) {
        if (trimmed.includes('*/')) inBlock = false;
        const body = trimmed.replace(/^\*+\s*/, '').replace(/\*+\/$/, '').trim();
        if (body && !/^[-=*_]{4,}$/.test(body) && !body.startsWith('@')) picked.push(body);
        if (picked.join(' ').length >= 140 || picked.length >= 2) break;
        continue;
      }
      if (trimmed.startsWith('//')) {
        const body = trimmed.replace(/^\/\/+\s*/, '').trim();
        if (body && !/^[-=*_]{4,}$/.test(body)) picked.push(body);
        if (picked.join(' ').length >= 140 || picked.length >= 2) break;
        continue;
      }
      break;
    }
  }
  const joined = cleanSummaryLine(picked.join(' '));
  if (joined) return joined;
  return cleanSummaryLine(`${symbol} (${path.basename(relPath)})`);
}

function extractSymbol(domain, text, relPath) {
  const stem = path.basename(relPath, path.extname(relPath));
  if (domain === 'godot_script') {
    const m = text.match(/^\s*class_name\s+([A-Za-z_][A-Za-z0-9_]*)/m);
    return m ? m[1] : stem;
  }
  if (domain === 'rust_core' || domain === 'rust_gdext') {
    const m = text.match(/^\s*pub\s+(?:struct|enum|trait)\s+([A-Za-z_][A-Za-z0-9_]*)/m);
    return m ? m[1] : stem;
  }
  if (domain === 'js_core') {
    const m = text.match(/^\s*export\s+(?:default\s+)?(?:class|function|const)\s+([A-Za-z_][A-Za-z0-9_]*)/m);
    return m ? m[1] : stem;
  }
  return stem;
}

function extractKeywords(domain, text, relPath, symbol, summary) {
  const scores = new Map();
  const bump = (tok, weight) => {
    scores.set(tok, (scores.get(tok) || 0) + weight);
  };

  for (const tok of tokenizeIdentifier(relPath.replace(/\.(gd|gdshader|rs|js)$/, ''))) {
    bump(tok, 5);
  }
  for (const tok of tokenizeIdentifier(symbol)) {
    bump(tok, 6);
  }
  for (const tok of tokenizeIdentifier(summary)) {
    bump(tok, 3);
  }

  let fnMatches = [];
  if (domain === 'godot_script') {
    fnMatches = [...text.matchAll(/^\s*(?:static\s+)?func\s+([A-Za-z][A-Za-z0-9_]*)\s*\(/gm)].map((m) => m[1]);
  } else if (domain === 'rust_core' || domain === 'rust_gdext') {
    fnMatches = [
      ...text.matchAll(/^\s*pub(?:\(crate\))?\s+(?:fn|struct|enum|mod)\s+([A-Za-z][A-Za-z0-9_]*)/gm),
    ].map((m) => m[1]);
  } else if (domain === 'js_core') {
    fnMatches = [
      ...text.matchAll(/^\s*export\s+(?:async\s+)?(?:function|class|const)\s+([A-Za-z][A-Za-z0-9_]*)/gm),
    ].map((m) => m[1]);
  } else if (domain === 'godot_shader') {
    fnMatches = [...text.matchAll(/^\s*uniform\s+[A-Za-z0-9_]+\s+([A-Za-z][A-Za-z0-9_]*)/gm)].map((m) => m[1]);
  }

  for (const fn of fnMatches.slice(0, 80)) {
    for (const tok of tokenizeIdentifier(fn)) {
      bump(tok, 1);
    }
  }

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 24)
    .map(([tok]) => tok)
    .sort();
}

function isTestOrToolGdPath(relPath, content) {
  const lower = relPath.toLowerCase();
  const base = path.basename(lower);
  if (
    lower.startsWith('godot/scripts/dev/') ||
    lower.startsWith('godot/scripts/tools/') ||
    lower.startsWith('godot/scripts/debug/') ||
    lower.startsWith('godot/scripts/tests/') ||
    lower.startsWith('godot/scripts/test/') ||
    lower.startsWith('godot/scripts/benchmarks/')
  ) {
    return true;
  }
  if (
    /^(test_|headless_|debug_|bench_|verify_|dump_|export_|capture_|diag_|probe_|inspect_|showcase_|tool_)/.test(base) ||
    /(_test|_tests|_tool|_bench|_benchmark|_debug|_capture|_exporter|_generator|_probe|_witness|_audit)\.gd$/.test(base)
  ) {
    return true;
  }
  if (/^\s*extends\s+SceneTree\b/m.test(content)) {
    return true;
  }
  if (/^\s*@tool\b/m.test(content) && !lower.includes('world') && !lower.includes('seed_')) {
    return true;
  }
  return false;
}

function extractResPaths(text) {
  const found = new Set();
  const re = /res:\/\/([A-Za-z0-9_./-]+\.(?:gd|tscn|tres))/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    found.add(`godot/${m[1]}`);
  }
  return found;
}

export function computeGodotReachability(rootDir = REPO_ROOT) {
  const gdAbsFiles = listFilesRecursive(path.join(rootDir, 'godot/scripts'), ['.gd']);
  const gdSet = new Set();
  const gdContent = new Map();
  const gdCodeOnly = new Map();
  const classNameToPath = new Map();

  for (const abs of gdAbsFiles) {
    const rel = toPosix(path.relative(rootDir, abs));
    const text = fs.readFileSync(abs, 'utf8');
    gdSet.add(rel);
    gdContent.set(rel, text);
    gdCodeOnly.set(rel, stripGdComments(text));
    const cm = text.match(/^\s*class_name\s+([A-Za-z_][A-Za-z0-9_]*)/m);
    if (cm) {
      classNameToPath.set(cm[1], rel);
    }
  }

  // Build single compiled regex of all class_names for fast single-pass scanning
  const allClassNames = [...classNameToPath.keys()].sort((a, b) => b.length - a.length);
  const classNameRe = allClassNames.length > 0
    ? new RegExp(`\\b(${allClassNames.join('|')})\\b`, 'g')
    : null;

  const liveFiles = new Set();
  const visitedSources = new Set();
  const queue = [];

  const enqueue = (rel) => {
    if (!rel || visitedSources.has(rel)) return;
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) return;
    visitedSources.add(rel);
    queue.push(rel);
    if (gdSet.has(rel)) {
      liveFiles.add(rel);
    }
  };

  // Live Godot entrypoints
  for (const entry of LIVE_SEED_SCRIPTS) {
    enqueue(entry);
  }
  enqueue('godot/project.godot');
  for (const abs of listFilesRecursive(path.join(rootDir, 'godot/scenes'), ['.tscn', '.tres'])) {
    enqueue(toPosix(path.relative(rootDir, abs)));
  }

  while (queue.length > 0) {
    const cur = queue.shift();
    const abs = path.join(rootDir, cur);
    const raw = gdContent.has(cur) ? gdContent.get(cur) : fs.readFileSync(abs, 'utf8');
    const code = gdCodeOnly.has(cur) ? gdCodeOnly.get(cur) : raw;

    // 1. Direct res:// references (scripts, scenes, resources)
    for (const ref of extractResPaths(code)) {
      enqueue(ref);
    }

    // 2. Dynamic directory prefixes (e.g. "res://scripts/world_services/" + name)
    const dirRe = /res:\/\/(scripts\/[A-Za-z0-9_./-]+\/)/g;
    let dm;
    while ((dm = dirRe.exec(code)) !== null) {
      const prefix = `godot/${dm[1]}`;
      for (const candidate of gdSet) {
        if (candidate.startsWith(prefix)) {
          enqueue(candidate);
        }
      }
    }

    // 3. class_name symbol references inside GDScript files
    if (cur.endsWith('.gd') && classNameRe) {
      classNameRe.lastIndex = 0;
      let cm;
      while ((cm = classNameRe.exec(code)) !== null) {
        const target = classNameToPath.get(cm[1]);
        if (target && target !== cur) {
          enqueue(target);
        }
      }
    }
  }

  // Classify every godot/scripts/**/*.gd file
  const reachability = new Map();
  const counts = { LIVE: 0, TEST_OR_TOOL: 0, ORPHAN: 0 };
  const orphans = [];
  for (const rel of [...gdSet].sort()) {
    let status;
    if (liveFiles.has(rel)) {
      status = 'LIVE';
    } else if (isTestOrToolGdPath(rel, gdContent.get(rel))) {
      status = 'TEST_OR_TOOL';
    } else {
      status = 'ORPHAN';
      orphans.push(rel);
    }
    reachability.set(rel, status);
    counts[status] += 1;
  }

  return { reachability, counts, orphans, gdContent };
}

export function buildCapabilityIndex(rootDir = REPO_ROOT) {
  const { reachability, counts, orphans, gdContent } = computeGodotReachability(rootDir);
  const entries = [];

  for (const spec of SCAN_DOMAINS) {
    const absDir = path.join(rootDir, spec.dir);
    const files = listFilesRecursive(absDir, spec.exts);
    for (const abs of files) {
      const rel = toPosix(path.relative(rootDir, abs));
      const text = gdContent.has(rel) ? gdContent.get(rel) : fs.readFileSync(abs, 'utf8');
      const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
      const symbol = extractSymbol(spec.domain, text, rel);
      const summary = extractSummary(spec.domain, text, rel, symbol);
      const keywords = extractKeywords(spec.domain, text, rel, symbol, summary);
      const entry = {
        path: rel,
        domain: spec.domain,
        symbol,
        lines,
        summary,
        keywords,
      };
      if (spec.domain === 'godot_script') {
        entry.reachability = reachability.get(rel) || 'ORPHAN';
      }
      entries.push(entry);
    }
  }

  entries.sort((a, b) => a.path.localeCompare(b.path));

  const domainCounts = {};
  for (const e of entries) {
    domainCounts[e.domain] = (domainCounts[e.domain] || 0) + 1;
  }

  const index = {
    schema_version: 'capability_index.v1',
    summary: {
      total_entries: entries.length,
      by_domain: domainCounts,
      godot_reachability: counts,
    },
    entries,
  };

  return { index, orphans };
}

export function queryCapabilityIndex(index, queryStr, limit = 15) {
  const terms = String(queryStr || '')
    .toLowerCase()
    .split(/[^a-z0-9_]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  if (terms.length === 0) return [];

  const scored = [];
  for (const entry of index.entries || []) {
    const pathLow = entry.path.toLowerCase();
    const symLow = String(entry.symbol || '').toLowerCase();
    const sumLow = String(entry.summary || '').toLowerCase();
    const kws = entry.keywords || [];
    let score = 0;
    let matchedTerms = 0;

    for (const term of terms) {
      let termHit = false;
      if (symLow.includes(term)) {
        score += 10;
        termHit = true;
      }
      if (pathLow.includes(term)) {
        score += 8;
        termHit = true;
      }
      if (kws.includes(term)) {
        score += 7;
        termHit = true;
      } else if (kws.some((k) => k.includes(term))) {
        score += 4;
        termHit = true;
      }
      if (sumLow.includes(term)) {
        score += 3;
        termHit = true;
      }
      if (termHit) matchedTerms += 1;
    }

    if (score > 0) {
      // Strongly prefer LIVE runtime spines in search results
      if (entry.reachability === 'LIVE') score += 6;
      else if (entry.reachability === 'ORPHAN') score -= 2;
      if (matchedTerms === terms.length && terms.length > 1) score += 8;
      scored.push({ score, matchedTerms, entry });
    }
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      b.matchedTerms - a.matchedTerms ||
      a.entry.path.localeCompare(b.entry.path)
  );
  return scored.slice(0, limit).map((s) => ({ ...s.entry, _score: s.score }));
}

export function checkCapabilityIndex(rootDir = REPO_ROOT) {
  const { index, orphans } = buildCapabilityIndex(rootDir);
  const indexAbs = path.join(rootDir, INDEX_REL_PATH);
  const baselineAbs = path.join(rootDir, ORPHAN_BASELINE_REL_PATH);

  const issues = [];
  let indexFresh = false;
  const expectedJson = `${JSON.stringify(index, null, 2)}\n`;

  if (!fs.existsSync(indexAbs)) {
    issues.push(`Missing ${INDEX_REL_PATH}. Run: node scripts/engineering/build-capability-index.mjs --write`);
  } else {
    const actualJson = fs.readFileSync(indexAbs, 'utf8');
    indexFresh = actualJson === expectedJson;
    if (!indexFresh) {
      issues.push(
        `${INDEX_REL_PATH} is out of date. Run: node scripts/engineering/build-capability-index.mjs --write`
      );
    }
  }

  let baselineOrphans = [];
  if (!fs.existsSync(baselineAbs)) {
    issues.push(
      `Missing ${ORPHAN_BASELINE_REL_PATH}. Run: node scripts/engineering/build-capability-index.mjs --write`
    );
  } else {
    try {
      const parsed = JSON.parse(fs.readFileSync(baselineAbs, 'utf8'));
      baselineOrphans = Array.isArray(parsed.orphans) ? parsed.orphans : [];
    } catch (err) {
      issues.push(`Invalid JSON in ${ORPHAN_BASELINE_REL_PATH}: ${err.message}`);
    }
  }

  const baselineSet = new Set(baselineOrphans);
  const newOrphans = orphans.filter((p) => !baselineSet.has(p));
  const retiredOrphans = baselineOrphans.filter((p) => !orphans.includes(p));

  if (newOrphans.length > 0) {
    issues.push(
      `${newOrphans.length} NEW unreachable ORPHAN script(s) under godot/scripts/: ${newOrphans.join(', ')}`
    );
  }

  const ok = issues.length === 0;
  const rc = index.summary.godot_reachability;
  return {
    id: 'capability_index_and_reachability',
    category: 'reachability',
    status: ok ? 'pass' : 'fail',
    blocking: true,
    details: {
      indexFresh,
      totalEntries: index.summary.total_entries,
      byDomain: index.summary.by_domain,
      godotReachability: rc,
      baselineOrphanCount: baselineOrphans.length,
      currentOrphanCount: orphans.length,
      newOrphans,
      retiredOrphans,
      issues,
    },
    message: ok
      ? `Capability index fresh (${index.summary.total_entries} entries; godot/scripts LIVE=${rc.LIVE}, TEST_OR_TOOL=${rc.TEST_OR_TOOL}, ORPHAN=${rc.ORPHAN}, new_orphans=0).`
      : `Capability index / reachability gate failed: ${issues.join(' | ')}`,
  };
}

function writeIndexFiles(rootDir = REPO_ROOT, { updateBaseline = false } = {}) {
  const { index, orphans } = buildCapabilityIndex(rootDir);
  const indexAbs = path.join(rootDir, INDEX_REL_PATH);
  const baselineAbs = path.join(rootDir, ORPHAN_BASELINE_REL_PATH);

  fs.mkdirSync(path.dirname(indexAbs), { recursive: true });
  fs.writeFileSync(indexAbs, `${JSON.stringify(index, null, 2)}\n`, 'utf8');

  let baselineWritten = false;
  let baselineCount = 0;
  if (!fs.existsSync(baselineAbs) || updateBaseline) {
    const baselineObj = {
      schema_version: 'capability_index_orphan_baseline.v1',
      policy: 'ZERO_NEW_ORPHAN_GD_SCRIPTS',
      orphan_count: orphans.length,
      orphans: [...orphans].sort(),
    };
    fs.writeFileSync(baselineAbs, `${JSON.stringify(baselineObj, null, 2)}\n`, 'utf8');
    baselineWritten = true;
    baselineCount = orphans.length;
  } else {
    const existing = JSON.parse(fs.readFileSync(baselineAbs, 'utf8'));
    baselineCount = Array.isArray(existing.orphans) ? existing.orphans.length : 0;
  }

  return { index, orphans, baselineWritten, baselineCount };
}

function main() {
  const { values } = parseArgs({
    options: {
      write: { type: 'boolean' },
      check: { type: 'boolean' },
      query: { type: 'string' },
      limit: { type: 'string' },
      json: { type: 'boolean' },
      'update-baseline': { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });

  if (values.help || (!values.write && !values.check && !values.query)) {
    console.log(
      [
        'Usage:',
        '  node scripts/engineering/build-capability-index.mjs --write [--update-baseline]',
        '  node scripts/engineering/build-capability-index.mjs --check [--json]',
        '  node scripts/engineering/build-capability-index.mjs --query "<keywords>" [--limit 15] [--json]',
      ].join('\n')
    );
    return;
  }

  if (values.write) {
    const res = writeIndexFiles(REPO_ROOT, { updateBaseline: Boolean(values['update-baseline']) });
    const rc = res.index.summary.godot_reachability;
    if (values.json) {
      console.log(JSON.stringify({
        ok: true,
        indexPath: INDEX_REL_PATH,
        baselinePath: ORPHAN_BASELINE_REL_PATH,
        baselineWritten: res.baselineWritten,
        summary: res.index.summary,
        orphanCount: res.orphans.length,
        orphans: res.orphans,
      }, null, 2));
    } else {
      console.log(
        `Wrote ${INDEX_REL_PATH} (${res.index.summary.total_entries} entries; godot LIVE=${rc.LIVE}, TEST_OR_TOOL=${rc.TEST_OR_TOOL}, ORPHAN=${rc.ORPHAN}).`
      );
      if (res.baselineWritten) {
        console.log(`Wrote ${ORPHAN_BASELINE_REL_PATH} (${res.baselineCount} historical baseline orphans).`);
      }
    }
    return;
  }

  if (values.query) {
    const indexAbs = path.join(REPO_ROOT, INDEX_REL_PATH);
    const index = fs.existsSync(indexAbs)
      ? JSON.parse(fs.readFileSync(indexAbs, 'utf8'))
      : buildCapabilityIndex(REPO_ROOT).index;
    const limit = Math.max(1, Math.min(50, Number.parseInt(values.limit || '15', 10) || 15));
    const hits = queryCapabilityIndex(index, values.query, limit);
    if (values.json) {
      console.log(JSON.stringify({ query: values.query, count: hits.length, results: hits }, null, 2));
    } else if (hits.length === 0) {
      console.log(`No capability index matches for "${values.query}".`);
    } else {
      for (const h of hits) {
        const tag = h.reachability ? h.reachability.padEnd(12) : h.domain.toUpperCase().padEnd(12);
        console.log(`[${tag}] ${h.path} (${h.symbol}, ${h.lines}L) - ${h.summary}`);
      }
    }
    return;
  }

  if (values.check) {
    const result = checkCapabilityIndex(REPO_ROOT);
    if (values.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`[${result.status.toUpperCase()}] ${result.id}: ${result.message}`);
    }
    if (result.status !== 'pass') {
      process.exitCode = 1;
    }
  }
}

function resolveEntrypoint(arg) {
  if (!arg) return '';
  try {
    return path.resolve(arg);
  } catch {
    return '';
  }
}

if (resolveEntrypoint(process.argv[1]) === __filename) {
  main();
}
