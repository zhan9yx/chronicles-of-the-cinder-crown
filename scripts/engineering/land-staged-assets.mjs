#!/usr/bin/env node
/**
 * @file scripts/engineering/land-staged-assets.mjs
 * Zero-AI Deterministic Asset Landing, Gate Verification & Showcase Publish Pipeline.
 *
 * Automates landing verified asset batches from 1 or more isolated worktrees (or a
 * file manifest) onto `main`, running all deterministic asset/pack/route/IP gates,
 * keeping `descriptorMetrics.json` fresh on `main`, committing ONLY landed files,
 * pushing `origin main`, and optionally publishing GitHub Pages via `showcase:sync`.
 *
 * Usage:
 *   node scripts/engineering/land-staged-assets.mjs \
 *     --worktree /abs/path/to/wt [--worktree /abs/path/to/wt2] \
 *     --commit-msg "assets(wave9a-9c): land verified batch" \
 *     [--push] [--deploy-gh-pages] [--dry-run]
 *
 *   node scripts/engineering/land-staged-assets.mjs \
 *     --files-from manifest.json --commit-msg "assets(...): ..." [--push] [--deploy-gh-pages]
 *
 *   node scripts/engineering/land-staged-assets.mjs --self-check
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  scanDescriptorMetricsStatus,
  restampStalePacks,
  validatePackMetricsWithCli,
} from '../showcase/sync-and-deploy-pages.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');

const SPACED_MIDDLE_DOT = ' \u00b7 ';

export const IGNORED_UNTRACKED_PREFIXES = Object.freeze([
  'docs/architecture_research/seed_core_scaffold/',
  'docs/voxel_v3/',
  'scratch/',
  'node_modules/',
  'dist-pages/',
  'visual_targets/',
]);

export const PROTECTED_PATH_PREFIXES = Object.freeze([
  'src/contracts/',
  'rust/',
  'godot/',
  'src/core/',
]);

export const PROTECTED_EXACT_PATHS = Object.freeze(new Set([
  'src/main.js',
]));

const USAGE = [
  'Usage: node scripts/engineering/land-staged-assets.mjs [options]',
  '  --worktree <absPath>         Isolated worktree to collect staged/modified/untracked files (repeatable)',
  '  --files-from <manifest.json> JSON file describing source worktree(s) and file list (repeatable)',
  '  --commit-msg <string>        Commit message for main (required unless --dry-run or --self-check)',
  '  --push                       Push landed commit to origin main',
  '  --deploy-gh-pages            Run npm run showcase:sync -- --deploy-gh-pages --push after main commit/push',
  '  --dry-run                    Verify clean state, paths, 3-way merges & hygiene without modifying main',
  '  --allow-dirty-untracked      Ignore known pre-existing untracked dirs (default: true)',
  '  --no-allow-dirty-untracked   Fail if ANY untracked file exists on main',
  '  --allow-protected            Allow touching protected paths (src/contracts/, rust/, godot/, src/core/, src/main.js)',
  '  --keep-on-fail               Keep landed files on disk if a verification gate fails',
  '  --skip-metrics-sync          Skip automatic descriptorMetrics.json restamp before commit',
  '  --root <dir>                 Override main repository root (default: repo root)',
  '  --self-check                 Run built-in temporary-repo verification suite (3-way merge, guards, rollback)',
  '  --help                       Show this help text',
].join('\n');

function toPosixRel(p) {
  return String(p || '')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/\/+/g, '/');
}

export function isIgnoredPath(relPath) {
  const norm = toPosixRel(relPath);
  if (!norm) return true;
  if (norm === '.DS_Store' || norm.endsWith('/.DS_Store')) return true;
  for (const prefix of IGNORED_UNTRACKED_PREFIXES) {
    const bare = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;
    if (norm === bare || norm.startsWith(prefix)) return true;
  }
  return false;
}

export function isProtectedPath(relPath) {
  const norm = toPosixRel(relPath);
  if (PROTECTED_EXACT_PATHS.has(norm)) return true;
  for (const prefix of PROTECTED_PATH_PREFIXES) {
    const bare = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;
    if (norm === bare || norm.startsWith(prefix)) return true;
  }
  return false;
}

function validateSafeRelPath(relPath) {
  const norm = toPosixRel(relPath);
  if (!norm || path.isAbsolute(norm) || norm.startsWith('/') || norm === '..' || norm.startsWith('../') || norm.includes('/../')) {
    throw new Error(`Unsafe relative path rejected: ${relPath}`);
  }
  return norm;
}

function runCmd(cmd, args, cwd, { encoding = 'utf8' } = {}) {
  const res = spawnSync(cmd, args, {
    cwd,
    encoding,
    maxBuffer: 64 * 1024 * 1024,
  });
  return {
    ok: res.status === 0,
    status: res.status ?? 1,
    stdout: res.stdout ?? (encoding === 'utf8' ? '' : Buffer.alloc(0)),
    stderr: res.stderr ?? (encoding === 'utf8' ? '' : Buffer.alloc(0)),
    error: res.error || null,
  };
}

function gitText(cwd, args) {
  return runCmd('git', args, cwd, { encoding: 'utf8' });
}

function gitBuffer(cwd, args) {
  return runCmd('git', args, cwd, { encoding: null });
}

function npmBin() {
  return process.platform === 'win32' ? 'npm.cmd' : 'npm';
}

function parsePorcelainZ(buf) {
  const text = Buffer.isBuffer(buf) ? buf.toString('utf8') : String(buf || '');
  const tokens = text.split('\0');
  const records = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (!token || token.length < 4) continue;
    const xy = token.slice(0, 2);
    const filePath = token.slice(3);
    let origPath = null;
    if (xy[0] === 'R' || xy[0] === 'C' || xy[1] === 'R' || xy[1] === 'C') {
      i += 1;
      origPath = tokens[i] || null;
    }
    records.push({
      xy,
      path: toPosixRel(filePath),
      origPath: origPath ? toPosixRel(origPath) : null,
      isUntracked: xy === '??',
      isDeleted: xy[0] === 'D' || xy[1] === 'D',
      isAdded: xy[0] === 'A' && xy[1] !== 'D',
    });
  }
  return records;
}

function verifyMainClean(mainRoot, { allowDirtyUntracked = true } = {}) {
  const statusRes = gitBuffer(mainRoot, ['status', '--porcelain=v1', '-uall', '-z']);
  if (!statusRes.ok) {
    return {
      ok: false,
      error: `Failed to inspect git status in ${mainRoot}: ${statusRes.stderr.toString('utf8').trim()}`,
      trackedDirty: [],
      untrackedDirty: [],
    };
  }
  const records = parsePorcelainZ(statusRes.stdout);
  const trackedDirty = [];
  const untrackedDirty = [];
  for (const rec of records) {
    if (rec.isUntracked) {
      if (allowDirtyUntracked && isIgnoredPath(rec.path)) continue;
      untrackedDirty.push(rec.path);
    } else {
      trackedDirty.push(`${rec.xy} ${rec.path}`);
    }
  }
  if (trackedDirty.length > 0) {
    return {
      ok: false,
      error: `Main repo has ${trackedDirty.length} modified/staged tracked file(s); aborting to prevent clobbering mid-merge work.`,
      trackedDirty,
      untrackedDirty,
    };
  }
  if (!allowDirtyUntracked && untrackedDirty.length > 0) {
    return {
      ok: false,
      error: `Main repo has ${untrackedDirty.length} untracked file(s) with --no-allow-dirty-untracked.`,
      trackedDirty,
      untrackedDirty,
    };
  }
  if (untrackedDirty.length > 0) {
    return {
      ok: false,
      error: `Main repo has ${untrackedDirty.length} unexpected untracked file(s) outside allowed scratch/docs dirs: ${untrackedDirty.slice(0, 5).join(', ')}`,
      trackedDirty,
      untrackedDirty,
    };
  }
  return { ok: true, trackedDirty: [], untrackedDirty: [] };
}

function collectFromWorktree(wtPath, mainRoot) {
  const absWt = path.resolve(wtPath);
  if (!fs.existsSync(absWt) || !fs.statSync(absWt).isDirectory()) {
    throw new Error(`Worktree directory does not exist: ${absWt}`);
  }
  const headRes = gitText(absWt, ['rev-parse', 'HEAD']);
  if (!headRes.ok) {
    throw new Error(`Failed to resolve HEAD in worktree ${absWt}: ${headRes.stderr.trim()}`);
  }
  const wtHead = headRes.stdout.trim();

  const statusRes = gitBuffer(absWt, ['status', '--porcelain=v1', '-uall', '-z']);
  if (!statusRes.ok) {
    throw new Error(`Failed to read git status in worktree ${absWt}: ${statusRes.stderr.toString('utf8').trim()}`);
  }

  const rawRecords = parsePorcelainZ(statusRes.stdout).filter((r) => !isIgnoredPath(r.path));
  const items = [];

  if (rawRecords.length > 0) {
    for (const rec of rawRecords) {
      const relPath = validateSafeRelPath(rec.path);
      items.push({
        worktree: absWt,
        baseSha: wtHead,
        relPath,
        statusXY: rec.xy,
        isUntracked: rec.isUntracked,
        isAdded: rec.isAdded,
        isDeleted: rec.isDeleted,
        sourceMode: 'worktree',
      });
    }
    return { worktree: absWt, baseSha: wtHead, mode: 'porcelain', items };
  }

  // Fallback: if working tree is clean, check whether worktree HEAD is ahead of main
  const mainHeadRes = gitText(mainRoot, ['rev-parse', 'HEAD']);
  if (mainHeadRes.ok) {
    const mainHead = mainHeadRes.stdout.trim();
    const mbRes = gitText(absWt, ['merge-base', mainHead, wtHead]);
    if (mbRes.ok) {
      const mergeBase = mbRes.stdout.trim();
      if (mergeBase && mergeBase !== wtHead) {
        const diffRes = gitBuffer(absWt, ['diff', '--name-status', '-z', `${mergeBase}..${wtHead}`]);
        if (diffRes.ok) {
          const tokens = diffRes.stdout.toString('utf8').split('\0');
          for (let i = 0; i < tokens.length; i += 1) {
            const st = tokens[i];
            if (!st) continue;
            const code = st[0];
            if (code === 'R' || code === 'C') {
              const fromPath = tokens[++i];
              const toPath = tokens[++i];
              if (toPath && !isIgnoredPath(toPath)) {
                items.push({
                  worktree: absWt,
                  baseSha: mergeBase,
                  relPath: validateSafeRelPath(toPath),
                  statusXY: code,
                  isUntracked: false,
                  isAdded: true,
                  isDeleted: false,
                  sourceMode: 'commit',
                  sourceRef: wtHead,
                });
              }
              if (code === 'R' && fromPath && !isIgnoredPath(fromPath)) {
                items.push({
                  worktree: absWt,
                  baseSha: mergeBase,
                  relPath: validateSafeRelPath(fromPath),
                  statusXY: 'D',
                  isUntracked: false,
                  isAdded: false,
                  isDeleted: true,
                  sourceMode: 'commit',
                  sourceRef: wtHead,
                });
              }
            } else {
              const p = tokens[++i];
              if (!p || isIgnoredPath(p)) continue;
              items.push({
                worktree: absWt,
                baseSha: mergeBase,
                relPath: validateSafeRelPath(p),
                statusXY: code,
                isUntracked: false,
                isAdded: code === 'A',
                isDeleted: code === 'D',
                sourceMode: 'commit',
                sourceRef: wtHead,
              });
            }
          }
          return { worktree: absWt, baseSha: mergeBase, mode: 'committed', items };
        }
      }
    }
  }

  return { worktree: absWt, baseSha: wtHead, mode: 'porcelain', items };
}

function collectFromManifest(manifestFile, fallbackWorktrees) {
  const absManifest = path.resolve(manifestFile);
  if (!fs.existsSync(absManifest)) {
    throw new Error(`Manifest file does not exist: ${absManifest}`);
  }
  const parsed = JSON.parse(fs.readFileSync(absManifest, 'utf8'));
  const entries = [];

  const pushFile = (wtDir, relFile, baseShaOverride = null) => {
    const absWt = path.resolve(wtDir);
    const relPath = validateSafeRelPath(relFile);
    if (isIgnoredPath(relPath)) return;
    let baseSha = baseShaOverride;
    if (!baseSha) {
      const headRes = gitText(absWt, ['rev-parse', 'HEAD']);
      baseSha = headRes.ok ? headRes.stdout.trim() : null;
    }
    const existsInBase = baseSha
      ? gitText(absWt, ['cat-file', '-e', `${baseSha}:${relPath}`]).ok
      : false;
    const existsInWt = fs.existsSync(path.join(absWt, relPath));
    entries.push({
      worktree: absWt,
      baseSha,
      relPath,
      statusXY: !existsInWt ? 'D ' : existsInBase ? ' M' : '??',
      isUntracked: !existsInBase && existsInWt,
      isAdded: !existsInBase && existsInWt,
      isDeleted: !existsInWt,
      sourceMode: 'worktree',
    });
  };

  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      if (typeof item === 'string') {
        if (fallbackWorktrees.length !== 1) {
          throw new Error(`Manifest ${absManifest} lists bare paths and requires exactly one --worktree`);
        }
        pushFile(fallbackWorktrees[0], item);
      } else if (item && typeof item === 'object') {
        const wt = item.worktree || (fallbackWorktrees.length === 1 ? fallbackWorktrees[0] : null);
        const rel = item.path || item.relPath || item.file;
        if (!wt || !rel) {
          throw new Error(`Invalid manifest entry in ${absManifest}: requires worktree and path`);
        }
        pushFile(wt, rel, item.baseSha || item.baseRef || null);
      }
    }
  } else if (parsed && typeof parsed === 'object') {
    if (Array.isArray(parsed.sources)) {
      for (const src of parsed.sources) {
        if (!src || typeof src !== 'object' || !src.worktree) {
          throw new Error(`Invalid source in manifest ${absManifest}`);
        }
        if (Array.isArray(src.files) && src.files.length > 0) {
          for (const f of src.files) pushFile(src.worktree, f, src.baseSha || src.baseRef || null);
        }
      }
    } else if (Array.isArray(parsed.files)) {
      const wt = parsed.worktree || (fallbackWorktrees.length === 1 ? fallbackWorktrees[0] : null);
      if (!wt) {
        throw new Error(`Manifest ${absManifest} specifies files[] without worktree`);
      }
      for (const f of parsed.files) pushFile(wt, f, parsed.baseSha || parsed.baseRef || null);
    } else {
      throw new Error(`Unsupported manifest schema in ${absManifest}`);
    }
  } else {
    throw new Error(`Unsupported manifest JSON root in ${absManifest}`);
  }

  return entries;
}

/**
 * Scan JS source from startIdx (at an opening delimiter like '(' or expression start)
 * and find the end of a balanced expression terminated by a top-level `;` or `,` or `)`.
 */
function scanBalancedEnd(src, startIdx, stopChars) {
  let depthParen = 0;
  let depthBrace = 0;
  let depthBracket = 0;
  let state = 'code';

  for (let i = startIdx; i < src.length; i += 1) {
    const ch = src[i];
    const next = i + 1 < src.length ? src[i + 1] : '';

    if (state === 'code') {
      if (ch === '/' && next === '/') {
        state = 'line_comment';
        i += 1;
        continue;
      }
      if (ch === '/' && next === '*') {
        state = 'block_comment';
        i += 1;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '`') {
        state = ch;
        continue;
      }
      if (depthParen === 0 && depthBrace === 0 && depthBracket === 0 && stopChars.has(ch)) {
        return i;
      }
      if (ch === '(') depthParen += 1;
      else if (ch === ')') depthParen -= 1;
      else if (ch === '{') depthBrace += 1;
      else if (ch === '}') depthBrace -= 1;
      else if (ch === '[') depthBracket += 1;
      else if (ch === ']') depthBracket -= 1;
    } else if (state === 'line_comment') {
      if (ch === '\n') state = 'code';
    } else if (state === 'block_comment') {
      if (ch === '*' && next === '/') {
        state = 'code';
        i += 1;
      }
    } else {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === state) state = 'code';
    }
  }
  return -1;
}

function stripOuterObjectFreeze(expr) {
  const trimmed = expr.trim();
  if (!trimmed.startsWith('Object.freeze(')) return trimmed;
  const openIdx = trimmed.indexOf('(');
  const closeIdx = scanBalancedEnd(trimmed, openIdx + 1, new Set([')']));
  if (closeIdx === trimmed.length - 1) {
    return trimmed.slice(openIdx + 1, closeIdx).trim();
  }
  return trimmed;
}

function normalizeExprForCompare(expr) {
  return stripOuterObjectFreeze(expr).replace(/\s+/g, '');
}

function findExportConstStatement(src, exportName) {
  const re = new RegExp(`(^|\\n)export\\s+const\\s+${exportName}\\s*=\\s*`, 'g');
  const matches = [];
  let m;
  while ((m = re.exec(src)) !== null) {
    const stmtStart = m[1] === '\n' ? m.index + 1 : m.index;
    const rhsStart = m.index + m[0].length;
    const semiIdx = scanBalancedEnd(src, rhsStart, new Set([';']));
    if (semiIdx < 0) continue;
    matches.push({
      stmtStart,
      rhsStart,
      semiIdx,
      stmtEnd: semiIdx + 1,
      rhs: src.slice(rhsStart, semiIdx).trim(),
    });
  }
  return matches.length === 1 ? matches[0] : null;
}

function extractDeclaredIdentifiers(code) {
  const ids = new Set();
  for (const m of code.matchAll(/\bimport\s+\*\s+as\s+([A-Za-z_$][\w$]*)\s+from\b/g)) {
    ids.add(m[1]);
  }
  for (const m of code.matchAll(/\bimport\s+\{([^}]+)\}\s+from\b/g)) {
    for (const part of m[1].split(',')) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      const asMatch = /\bas\s+([A-Za-z_$][\w$]*)$/.exec(cleaned);
      ids.add(asMatch ? asMatch[1] : cleaned);
    }
  }
  for (const m of code.matchAll(/\bimport\s+([A-Za-z_$][\w$]*)\s+from\b/g)) {
    ids.add(m[1]);
  }
  for (const m of code.matchAll(/(?:^|\n)\s*(?:export\s+)?(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)\b/g)) {
    ids.add(m[1]);
  }
  return ids;
}

function parseWaveWrapperCall(rhs) {
  const trimmed = rhs.trim();
  const fnMatch = /^((?:apply|wire)[A-Za-z0-9_]+)\s*\(/.exec(trimmed);
  if (!fnMatch) return null;
  const fnName = fnMatch[1];
  const openIdx = trimmed.indexOf('(');
  const closeIdx = scanBalancedEnd(trimmed, openIdx + 1, new Set([')']));
  if (closeIdx !== trimmed.length - 1) return null;

  const argsStr = trimmed.slice(openIdx + 1, closeIdx);
  const args = [];
  let cursor = 0;
  while (cursor < argsStr.length) {
    const commaIdx = scanBalancedEnd(argsStr, cursor, new Set([',']));
    if (commaIdx < 0) {
      const tail = argsStr.slice(cursor).trim();
      if (tail) args.push(tail);
      break;
    }
    args.push(argsStr.slice(cursor, commaIdx).trim());
    cursor = commaIdx + 1;
  }
  if (args.length < 1) return null;
  return {
    fnName,
    firstArg: args[0],
    restArgs: args.slice(1),
  };
}

function extractIncomingWaveWrapperEdit(baseStr, incomingStr) {
  const baseLines = baseStr.split('\n');
  const incLines = incomingStr.split('\n');

  let prefixLen = 0;
  while (prefixLen < baseLines.length && prefixLen < incLines.length && baseLines[prefixLen] === incLines[prefixLen]) {
    prefixLen += 1;
  }
  let suffixLen = 0;
  while (
    suffixLen < baseLines.length - prefixLen &&
    suffixLen < incLines.length - prefixLen &&
    baseLines[baseLines.length - 1 - suffixLen] === incLines[incLines.length - 1 - suffixLen]
  ) {
    suffixLen += 1;
  }

  const baseMid = baseLines.slice(prefixLen, baseLines.length - suffixLen).join('\n');
  const incMid = incLines.slice(prefixLen, incLines.length - suffixLen).join('\n');

  // Identify export const in baseMid (or expand to full statement around prefixLen)
  const expMatch = /(?:^|\n)export\s+const\s+([A-Za-z_$][\w$]*)\s*=/.exec(baseMid)
    || /(?:^|\n)export\s+const\s+([A-Za-z_$][\w$]*)\s*=/.exec(incMid);
  if (!expMatch) return null;
  const exportName = expMatch[1];

  const baseStmt = findExportConstStatement(baseStr, exportName);
  const incStmt = findExportConstStatement(incomingStr, exportName);
  if (!baseStmt || !incStmt) return null;

  // Verify nothing outside the preamble + export statement changed in incoming vs base
  const baseBefore = baseStr.slice(0, baseStmt.stmtStart);
  const baseAfter = baseStr.slice(baseStmt.stmtEnd);
  const incBefore = incomingStr.slice(0, incStmt.stmtStart);
  const incAfter = incomingStr.slice(incStmt.stmtEnd);
  if (incAfter !== baseAfter) return null;

  // Allow incoming to have added top-of-file imports and/or inline preamble before export const
  let topAdditions = '';
  let inlinePreamble = '';
  if (incBefore.startsWith(baseBefore)) {
    inlinePreamble = incBefore.slice(baseBefore.length);
  } else {
    const bIdx = incBefore.indexOf(baseBefore);
    if (bIdx >= 0) {
      topAdditions = incBefore.slice(0, bIdx);
      inlinePreamble = incBefore.slice(bIdx + baseBefore.length);
    } else {
      // Handle dual-site additions: pure `import` lines inserted near top AND/OR preamble lines right before export
      const bLines = baseBefore.split('\n');
      const iLines = incBefore.split('\n');
      // Trim shared trailing empty line from split when both end in \n
      const bTrim = baseBefore.endsWith('\n') ? bLines.slice(0, -1) : bLines;
      const iTrim = incBefore.endsWith('\n') ? iLines.slice(0, -1) : iLines;

      // Match bTrim lines greedily against iTrim from the end (after skipping trailing inline preamble)
      let p = 0;
      while (p < bTrim.length && p < iTrim.length && bTrim[p] === iTrim[p]) p += 1;
      const tailNeedle = bTrim.slice(p);
      if (tailNeedle.length === 0) {
        inlinePreamble = `${iTrim.slice(p).join('\n')}\n`;
      } else {
        // Find contiguous occurrence of tailNeedle inside iTrim starting at >= p
        let matchIdx = -1;
        for (let start = p; start <= iTrim.length - tailNeedle.length; start += 1) {
          let allEq = true;
          for (let k = 0; k < tailNeedle.length; k += 1) {
            if (iTrim[start + k] !== tailNeedle[k]) {
              allEq = false;
              break;
            }
          }
          if (allEq) {
            matchIdx = start;
            break;
          }
        }
        if (matchIdx < 0) return null;
        const topInserted = iTrim.slice(p, matchIdx);
        const topNonEmpty = topInserted.filter((l) => l.trim().length > 0);
        if (topNonEmpty.length > 0 && !topNonEmpty.every((l) => /^\s*import\b/.test(l))) {
          return null;
        }
        if (topNonEmpty.length > 0) {
          topAdditions = `${topInserted.join('\n')}\n`;
        }
        const bottomInserted = iTrim.slice(matchIdx + tailNeedle.length);
        if (bottomInserted.some((l) => l.trim().length > 0)) {
          inlinePreamble = `${bottomInserted.join('\n')}\n`;
        }
      }
    }
  }

  const parsedCall = parseWaveWrapperCall(incStmt.rhs);
  if (!parsedCall) return null;

  // Verify incoming's first arg matches base's export RHS (ignoring whitespace and optional Object.freeze)
  if (normalizeExprForCompare(parsedCall.firstArg) !== normalizeExprForCompare(baseStmt.rhs)) {
    return null;
  }

  return {
    exportName,
    topAdditions,
    inlinePreamble,
    fnName: parsedCall.fnName,
    restArgs: parsedCall.restArgs,
  };
}

function checkJsSyntax(contentStr, filenameHint = 'check.mjs') {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-land-syntax-'));
  try {
    const ext = filenameHint.endsWith('.cjs') ? '.cjs' : '.mjs';
    const tmpFile = path.join(tmpDir, `syntax${ext}`);
    fs.writeFileSync(tmpFile, contentStr, 'utf8');
    const res = runCmd(process.execPath, ['--check', tmpFile], tmpDir);
    return { ok: res.ok, stderr: res.stderr.trim() };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/**
 * Structured non-clobbering composer for host pack `index.js` files when two waves
 * branched from the same base both wrap the same `export const <X> = ...;` line.
 */
export function tryComposeWaveIndexMerge(baseStr, mainStr, incomingStr) {
  const edit = extractIncomingWaveWrapperEdit(baseStr, incomingStr);
  if (!edit) return { ok: false, reason: 'not_structured_wave_wrapper_edit' };

  const mainStmt = findExportConstStatement(mainStr, edit.exportName);
  if (!mainStmt) {
    return { ok: false, reason: `target_export_not_found:${edit.exportName}` };
  }

  // Deduplicate exact identical import lines while rejecting any identifier collision
  const mainLinesSet = new Set(mainStr.split('\n').map((l) => l.trim()).filter(Boolean));
  const filterPreamble = (block) => {
    if (!block) return '';
    const out = [];
    for (const line of block.split('\n')) {
      const trimmed = line.trim();
      if (trimmed.startsWith('import ') && mainLinesSet.has(trimmed)) {
        continue;
      }
      out.push(line);
    }
    return out.join('\n');
  };

  const topClean = filterPreamble(edit.topAdditions);
  const inlineClean = filterPreamble(edit.inlinePreamble);

  const mainIds = extractDeclaredIdentifiers(mainStr);
  const addedIds = extractDeclaredIdentifiers(`${topClean}\n${inlineClean}`);
  const collisions = [...addedIds].filter((id) => mainIds.has(id));
  if (collisions.length > 0) {
    return {
      ok: false,
      reason: `identifier_collision:${collisions.join(',')}`,
    };
  }

  const wrappedRhs = edit.restArgs.length > 0
    ? `${edit.fnName}(\n  ${mainStmt.rhs},\n  ${edit.restArgs.join(', ')}\n)`
    : `${edit.fnName}(\n  ${mainStmt.rhs}\n)`;

  let composed = '';
  const beforeStmt = mainStr.slice(0, mainStmt.stmtStart);
  const afterStmt = mainStr.slice(mainStmt.stmtEnd);

  if (topClean.trim()) {
    // Insert after existing top imports or at start of file
    const importMatches = [...beforeStmt.matchAll(/^import\b[^;\n]*;\s*\n/gm)];
    if (importMatches.length > 0) {
      const last = importMatches[importMatches.length - 1];
      const insertAt = last.index + last[0].length;
      composed =
        beforeStmt.slice(0, insertAt) +
        (topClean.endsWith('\n') ? topClean : `${topClean}\n`) +
        beforeStmt.slice(insertAt);
    } else {
      composed = (topClean.endsWith('\n') ? topClean : `${topClean}\n`) + beforeStmt;
    }
  } else {
    composed = beforeStmt;
  }

  if (inlineClean.trim()) {
    const normalizedInline = inlineClean.replace(/^\n+/, '');
    const needsLeadingNewline = composed.length > 0 && !composed.endsWith('\n');
    const needsTrailingNewline = !normalizedInline.endsWith('\n');
    composed +=
      (needsLeadingNewline ? '\n' : '') +
      normalizedInline +
      (needsTrailingNewline ? '\n' : '');
  }

  composed += `export const ${edit.exportName} = ${wrappedRhs};` + afterStmt;

  if (/^(?:<<<<<<<|=======|>>>>>>>|\|\|\|\|\|\|\|)/m.test(composed)) {
    return { ok: false, reason: 'conflict_markers_remain' };
  }

  const syntax = checkJsSyntax(composed, 'index.mjs');
  if (!syntax.ok) {
    return { ok: false, reason: `syntax_check_failed:${syntax.stderr}` };
  }

  return {
    ok: true,
    content: composed,
    exportName: edit.exportName,
    fnName: edit.fnName,
  };
}

/**
 * 3-way merge using `git merge-file` against the worktree's HEAD base commit,
 * falling back to structured wave-wrapper composition for host pack `index.js`.
 */
export function mergeFileThreeWay({ relPath, baseBuf, mainBuf, incomingBuf }) {
  if (mainBuf.equals(incomingBuf)) {
    return { ok: true, action: 'noop', content: mainBuf };
  }
  if (mainBuf.equals(baseBuf)) {
    return { ok: true, action: 'update', content: incomingBuf };
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-land-merge-'));
  try {
    const mainTmp = path.join(tmpDir, 'main');
    const baseTmp = path.join(tmpDir, 'base');
    const incTmp = path.join(tmpDir, 'incoming');
    fs.writeFileSync(mainTmp, mainBuf);
    fs.writeFileSync(baseTmp, baseBuf);
    fs.writeFileSync(incTmp, incomingBuf);

    const mergeRes = runCmd('git', ['merge-file', '-p', mainTmp, baseTmp, incTmp], tmpDir, { encoding: null });
    if (mergeRes.ok) {
      return { ok: true, action: 'merge-3way', content: mergeRes.stdout };
    }

    // If conflict is in a host pack index.js, try deterministic wave-wrapper composition
    if (relPath.endsWith('/index.js') || relPath === 'index.js') {
      const composed = tryComposeWaveIndexMerge(
        baseBuf.toString('utf8'),
        mainBuf.toString('utf8'),
        incomingBuf.toString('utf8')
      );
      if (composed.ok) {
        return {
          ok: true,
          action: 'merge-wave-wrapper',
          content: Buffer.from(composed.content, 'utf8'),
          detail: `${composed.fnName}(${composed.exportName})`,
        };
      }
      return {
        ok: false,
        reason: `3-way merge conflict in ${relPath} (wave-wrapper fallback: ${composed.reason})`,
      };
    }

    return {
      ok: false,
      reason: `3-way merge conflict in ${relPath} (git merge-file exit ${mergeRes.status})`,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function readIncomingBuffer(item) {
  if (item.sourceMode === 'commit') {
    const showRes = gitBuffer(item.worktree, ['show', `${item.sourceRef}:${item.relPath}`]);
    if (!showRes.ok) {
      throw new Error(`Failed to read ${item.relPath} from commit ${item.sourceRef} in ${item.worktree}`);
    }
    return showRes.stdout;
  }
  const absSrc = path.join(item.worktree, item.relPath);
  if (!fs.existsSync(absSrc)) {
    throw new Error(`Expected staged file missing on disk: ${absSrc}`);
  }
  return fs.readFileSync(absSrc);
}

function readBaseBuffer(item) {
  if (!item.baseSha) return null;
  const showRes = gitBuffer(item.worktree, ['show', `${item.baseSha}:${item.relPath}`]);
  return showRes.ok ? showRes.stdout : null;
}

function checkSpacedMiddleDot(relPath, contentBuf) {
  if (!/\.(?:js|mjs|cjs|json)$/i.test(relPath)) return [];
  const text = contentBuf.toString('utf8');
  if (!text.includes(SPACED_MIDDLE_DOT)) return [];
  const hits = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].includes(SPACED_MIDDLE_DOT)) {
      hits.push({ file: relPath, line: i + 1 });
    }
  }
  return hits;
}

function pruneEmptyParentDirs(startDir, stopRoot) {
  let cur = path.resolve(startDir);
  const absRoot = path.resolve(stopRoot);
  while (cur.startsWith(absRoot + path.sep) && cur !== absRoot) {
    try {
      const entries = fs.readdirSync(cur);
      if (entries.length > 0) break;
      fs.rmdirSync(cur);
      cur = path.dirname(cur);
    } catch {
      break;
    }
  }
}

function rollbackChanges(mainRoot, ledger) {
  const reversed = [...ledger.entries()].reverse();
  for (const [relPath, orig] of reversed) {
    const absDest = path.join(mainRoot, relPath);
    if (orig.existed) {
      fs.mkdirSync(path.dirname(absDest), { recursive: true });
      fs.writeFileSync(absDest, orig.content);
    } else {
      fs.rmSync(absDest, { force: true });
      pruneEmptyParentDirs(path.dirname(absDest), mainRoot);
    }
  }
}

function parseJsonFromStdout(stdout) {
  const trimmed = String(stdout || '').trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function runDeterministicGates(mainRoot, landedPaths, log) {
  const gates = {
    syntaxAndJson: { ok: true, checked: 0, errors: [] },
    middleDot: { ok: true, violations: [] },
    noNewPackThree: null,
    engPacks: null,
    engRoutes: null,
    engCopyIp: null,
  };

  // Gate 0: Syntax check on landed JS/MJS + JSON parse on landed JSON + spaced middle-dot check
  log(`[land-staged] Gate 1/5 Checking syntax, JSON validity & spaced middle-dot across ${landedPaths.length} file(s)...`);
  for (const relPath of landedPaths) {
    const absPath = path.join(mainRoot, relPath);
    if (!fs.existsSync(absPath)) continue;
    const buf = fs.readFileSync(absPath);

    const mdHits = checkSpacedMiddleDot(relPath, buf);
    if (mdHits.length > 0) {
      gates.middleDot.ok = false;
      gates.middleDot.violations.push(...mdHits);
    }

    if (relPath.endsWith('.js') || relPath.endsWith('.mjs') || relPath.endsWith('.cjs')) {
      gates.syntaxAndJson.checked += 1;
      const chk = runCmd(process.execPath, ['--check', absPath], mainRoot);
      if (!chk.ok) {
        gates.syntaxAndJson.ok = false;
        gates.syntaxAndJson.errors.push({ file: relPath, error: chk.stderr.trim().slice(0, 400) });
      }
    } else if (relPath.endsWith('.json')) {
      gates.syntaxAndJson.checked += 1;
      try {
        JSON.parse(buf.toString('utf8'));
      } catch (err) {
        gates.syntaxAndJson.ok = false;
        gates.syntaxAndJson.errors.push({
          file: relPath,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  }
  if (!gates.syntaxAndJson.ok) {
    return { ok: false, failedGate: 'syntaxAndJson', gates };
  }
  if (!gates.middleDot.ok) {
    return { ok: false, failedGate: 'middleDot', gates };
  }

  // Gate 1: check-no-new-pack-three.mjs
  log('[land-staged] Gate 2/5 Running node scripts/engineering/check-no-new-pack-three.mjs --json...');
  const threeRes = runCmd(
    process.execPath,
    ['scripts/engineering/check-no-new-pack-three.mjs', '--json'],
    mainRoot
  );
  const threeJson = parseJsonFromStdout(threeRes.stdout);
  const threeViolations = threeJson && typeof threeJson.violationCount === 'number'
    ? threeJson.violationCount
    : threeRes.ok ? 0 : -1;
  gates.noNewPackThree = {
    ok: threeRes.ok && threeViolations === 0,
    violationCount: threeViolations,
    scannedFiles: threeJson?.scannedFiles ?? null,
  };
  if (!gates.noNewPackThree.ok) {
    gates.noNewPackThree.violations = threeJson?.violations?.slice(0, 10) || [];
    gates.noNewPackThree.stderr = threeRes.stderr.trim().slice(0, 500);
    return { ok: false, failedGate: 'noNewPackThree', gates };
  }

  // Gate 2: npm run eng:packs
  log('[land-staged] Gate 3/5 Running npm run eng:packs...');
  const packsRes = runCmd(npmBin(), ['run', 'eng:packs'], mainRoot);
  gates.engPacks = {
    ok: packsRes.ok,
    summary: packsRes.stdout.trim().split('\n').filter(Boolean).slice(-1)[0] || '',
  };
  if (!packsRes.ok) {
    gates.engPacks.stderr = (packsRes.stderr || packsRes.stdout).trim().slice(0, 800);
    return { ok: false, failedGate: 'engPacks', gates };
  }

  // Gate 3: npm run eng:routes
  log('[land-staged] Gate 4/5 Running npm run eng:routes...');
  const routesRes = runCmd(npmBin(), ['run', 'eng:routes'], mainRoot);
  const routesJson = parseJsonFromStdout(routesRes.stdout);
  gates.engRoutes = {
    ok: routesRes.ok && Boolean(routesJson),
    packs: routesJson?.packs ?? null,
    assets: routesJson?.assets ?? null,
  };
  if (!gates.engRoutes.ok) {
    gates.engRoutes.stderr = (routesRes.stderr || routesRes.stdout).trim().slice(0, 800);
    return { ok: false, failedGate: 'engRoutes', gates };
  }

  // Gate 4: npm run eng:copy-ip + strict verification on landed JS files
  log('[land-staged] Gate 5/5 Running npm run eng:copy-ip (+ strict check on landed JS)...');
  const copyRes = runCmd(npmBin(), ['run', 'eng:copy-ip'], mainRoot);
  const copyErrMatch = /errors=(\d+)/.exec(copyRes.stdout);
  const copyErrors = copyErrMatch ? Number(copyErrMatch[1]) : (copyRes.ok ? 0 : 1);
  let strictOk = true;
  let strictError = '';
  const landedJs = landedPaths.filter((p) => (p.endsWith('.js') || p.endsWith('.mjs')) && fs.existsSync(path.join(mainRoot, p)));
  if (landedJs.length > 0) {
    const strictRes = runCmd(
      process.execPath,
      ['scripts/engineering/check-copy-and-ip.mjs', '--strict', ...landedJs],
      mainRoot
    );
    if (!strictRes.ok) {
      strictOk = false;
      strictError = (strictRes.stderr || strictRes.stdout).trim().slice(0, 600);
    }
  }
  gates.engCopyIp = {
    ok: copyRes.ok && copyErrors === 0 && strictOk,
    errors: copyErrors,
    strictLandedOk: strictOk,
    summary: copyRes.stdout.trim().split('\n').filter((l) => l.includes('[check-copy-and-ip]'))[0] || '',
  };
  if (!gates.engCopyIp.ok) {
    if (strictError) gates.engCopyIp.strictError = strictError;
    return { ok: false, failedGate: 'engCopyIp', gates };
  }

  return { ok: true, failedGate: null, gates };
}

export async function runLandStagedAssets(options = {}) {
  const mainRoot = path.resolve(options.root || DEFAULT_REPO_ROOT);
  const worktrees = Array.isArray(options.worktrees) ? options.worktrees : [];
  const filesFrom = Array.isArray(options.filesFrom) ? options.filesFrom : [];
  const commitMsg = options.commitMsg || '';
  const deployGhPages = Boolean(options.deployGhPages);
  const push = Boolean(options.push);
  const dryRun = Boolean(options.dryRun);
  const allowDirtyUntracked = options.allowDirtyUntracked !== false;
  const allowProtected = Boolean(options.allowProtected);
  const keepOnFail = Boolean(options.keepOnFail);
  const skipMetricsSync = Boolean(options.skipMetricsSync);
  const log = typeof options.log === 'function' ? options.log : () => {};

  const summary = {
    ok: false,
    dryRun,
    mainSha: null,
    ghPagesSha: null,
    landedFilesCount: 0,
    packs: null,
    assets: null,
    threeViolations: null,
    middleDotViolations: 0,
    copyIpErrors: null,
  };

  if (worktrees.length === 0 && filesFrom.length === 0) {
    return { ...summary, error: 'At least one --worktree or --files-from is required.' };
  }
  if (!dryRun && !commitMsg.trim()) {
    return { ...summary, error: '--commit-msg is required unless --dry-run is set.' };
  }

  // Step 1: Verify main repo has zero modified/staged tracked files
  log('[land-staged] Step 1/7 Verifying main repo cleanliness...');
  const cleanCheck = verifyMainClean(mainRoot, { allowDirtyUntracked });
  if (!cleanCheck.ok) {
    return {
      ...summary,
      error: cleanCheck.error,
      trackedDirty: cleanCheck.trackedDirty,
      untrackedDirty: cleanCheck.untrackedDirty,
    };
  }

  // Step 2: Collect staged files from worktrees and/or --files-from manifests
  log('[land-staged] Step 2/7 Collecting staged asset files from source(s)...');
  const collected = [];
  const usedManifests = filesFrom.length > 0;
  try {
    if (usedManifests) {
      for (const mf of filesFrom) {
        collected.push(...collectFromManifest(mf, worktrees));
      }
    } else {
      for (const wt of worktrees) {
        const res = collectFromWorktree(wt, mainRoot);
        log(`[land-staged]   worktree ${path.basename(res.worktree)} (${res.mode}, base=${res.baseSha.slice(0, 8)}): ${res.items.length} file(s)`);
        collected.push(...res.items);
      }
    }
  } catch (err) {
    return { ...summary, error: err instanceof Error ? err.message : String(err) };
  }

  if (collected.length === 0) {
    return { ...summary, error: 'No eligible asset files found to land.' };
  }

  // Step 3: Safety guard against protected engine/contract paths
  if (!allowProtected) {
    const forbidden = collected.filter((c) => isProtectedPath(c.relPath)).map((c) => c.relPath);
    if (forbidden.length > 0) {
      return {
        ...summary,
        error: `Refused to touch protected path(s) without --allow-protected: ${forbidden.join(', ')}`,
        protectedViolations: forbidden,
      };
    }
  }

  // Step 4: Plan & execute copies / 3-way merges (in-memory virtual overlay for --dry-run)
  log(`[land-staged] Step 3/7 ${dryRun ? 'Simulating' : 'Applying'} ${collected.length} file operation(s) onto main...`);
  const rollbackLedger = new Map();
  const virtualOverlay = new Map(); // relPath -> Buffer | null (null means deleted)
  const appliedOps = [];
  const touchedSet = new Set();
  const dryRunMiddleDots = [];

  const getCurrentMainBuffer = (relPath) => {
    if (virtualOverlay.has(relPath)) return virtualOverlay.get(relPath);
    const absDest = path.join(mainRoot, relPath);
    if (!fs.existsSync(absDest)) return null;
    return fs.readFileSync(absDest);
  };

  const recordRollbackOnce = (relPath) => {
    if (rollbackLedger.has(relPath)) return;
    const absDest = path.join(mainRoot, relPath);
    if (fs.existsSync(absDest)) {
      rollbackLedger.set(relPath, { existed: true, content: fs.readFileSync(absDest) });
    } else {
      rollbackLedger.set(relPath, { existed: false, content: null });
    }
  };

  try {
    for (const item of collected) {
      const mainBuf = getCurrentMainBuffer(item.relPath);

      if (item.isDeleted) {
        if (mainBuf === null) {
          appliedOps.push({ path: item.relPath, action: 'noop' });
          continue;
        }
        const baseBuf = readBaseBuffer(item);
        if (!baseBuf || !mainBuf.equals(baseBuf)) {
          throw new Error(`Delete conflict on ${item.relPath}: main differs from worktree base ${item.baseSha?.slice(0, 8)}`);
        }
        if (!dryRun) {
          recordRollbackOnce(item.relPath);
          fs.rmSync(path.join(mainRoot, item.relPath), { force: true });
        }
        virtualOverlay.set(item.relPath, null);
        touchedSet.add(item.relPath);
        appliedOps.push({ path: item.relPath, action: 'delete' });
        continue;
      }

      const incomingBuf = readIncomingBuffer(item);

      if (item.isUntracked || item.isAdded) {
        if (mainBuf !== null) {
          if (mainBuf.equals(incomingBuf)) {
            appliedOps.push({ path: item.relPath, action: 'noop' });
            continue;
          }
          throw new Error(`New-file collision on ${item.relPath}: already exists on main with different content`);
        }
        const mdHits = checkSpacedMiddleDot(item.relPath, incomingBuf);
        if (mdHits.length > 0) dryRunMiddleDots.push(...mdHits);
        if (!dryRun) {
          recordRollbackOnce(item.relPath);
          const absDest = path.join(mainRoot, item.relPath);
          fs.mkdirSync(path.dirname(absDest), { recursive: true });
          fs.writeFileSync(absDest, incomingBuf);
        }
        virtualOverlay.set(item.relPath, incomingBuf);
        touchedSet.add(item.relPath);
        appliedOps.push({ path: item.relPath, action: 'create' });
        continue;
      }

      // Tracked modified file
      if (mainBuf === null) {
        const mdHits = checkSpacedMiddleDot(item.relPath, incomingBuf);
        if (mdHits.length > 0) dryRunMiddleDots.push(...mdHits);
        if (!dryRun) {
          recordRollbackOnce(item.relPath);
          const absDest = path.join(mainRoot, item.relPath);
          fs.mkdirSync(path.dirname(absDest), { recursive: true });
          fs.writeFileSync(absDest, incomingBuf);
        }
        virtualOverlay.set(item.relPath, incomingBuf);
        touchedSet.add(item.relPath);
        appliedOps.push({ path: item.relPath, action: 'create' });
        continue;
      }

      const baseBuf = readBaseBuffer(item);
      if (!baseBuf) {
        throw new Error(`Missing base blob ${item.baseSha}:${item.relPath} in ${item.worktree}`);
      }

      const merged = mergeFileThreeWay({
        relPath: item.relPath,
        baseBuf,
        mainBuf,
        incomingBuf,
      });
      if (!merged.ok) {
        throw new Error(merged.reason);
      }
      if (merged.action === 'noop') {
        appliedOps.push({ path: item.relPath, action: 'noop' });
        continue;
      }

      const mdHits = checkSpacedMiddleDot(item.relPath, merged.content);
      if (mdHits.length > 0) dryRunMiddleDots.push(...mdHits);

      if (!dryRun) {
        recordRollbackOnce(item.relPath);
        const absDest = path.join(mainRoot, item.relPath);
        fs.mkdirSync(path.dirname(absDest), { recursive: true });
        fs.writeFileSync(absDest, merged.content);
      }
      virtualOverlay.set(item.relPath, merged.content);
      touchedSet.add(item.relPath);
      appliedOps.push({
        path: item.relPath,
        action: merged.action,
        ...(merged.detail ? { detail: merged.detail } : {}),
      });
    }
  } catch (err) {
    if (!dryRun && !keepOnFail) {
      rollbackChanges(mainRoot, rollbackLedger);
    }
    return {
      ...summary,
      error: err instanceof Error ? err.message : String(err),
      rolledBack: !dryRun && !keepOnFail,
    };
  }

  const landedFiles = [...touchedSet].sort();

  if (dryRun) {
    const headRes = gitText(mainRoot, ['rev-parse', 'HEAD']);
    const pagesRes = gitText(mainRoot, ['rev-parse', 'origin/gh-pages']);
    return {
      ok: dryRunMiddleDots.length === 0,
      dryRun: true,
      mainSha: headRes.ok ? headRes.stdout.trim() : null,
      ghPagesSha: pagesRes.ok ? pagesRes.stdout.trim() : null,
      landedFilesCount: landedFiles.length,
      packs: null,
      assets: null,
      threeViolations: null,
      middleDotViolations: dryRunMiddleDots.length,
      ...(dryRunMiddleDots.length > 0 ? { middleDotHits: dryRunMiddleDots } : {}),
      operations: appliedOps,
      files: landedFiles,
    };
  }

  if (landedFiles.length === 0) {
    const headRes = gitText(mainRoot, ['rev-parse', 'HEAD']);
    return {
      ...summary,
      ok: true,
      mainSha: headRes.ok ? headRes.stdout.trim() : null,
      landedFilesCount: 0,
      note: 'All staged files were already identical on main (noop).',
    };
  }

  // Step 5: Run all deterministic gates
  log('[land-staged] Step 4/7 Running deterministic verification gates...');
  const gateRes = runDeterministicGates(mainRoot, landedFiles, log);
  if (!gateRes.ok) {
    if (!keepOnFail) {
      log(`[land-staged] Gate "${gateRes.failedGate}" failed — rolling back ${rollbackLedger.size} file(s)...`);
      rollbackChanges(mainRoot, rollbackLedger);
    }
    return {
      ...summary,
      ok: false,
      failedGate: gateRes.failedGate,
      error: `Deterministic gate "${gateRes.failedGate}" failed.`,
      rolledBack: !keepOnFail,
      landedFilesCount: landedFiles.length,
      packs: gateRes.gates.engRoutes?.packs ?? null,
      assets: gateRes.gates.engRoutes?.assets ?? null,
      threeViolations: gateRes.gates.noNewPackThree?.violationCount ?? null,
      middleDotViolations: gateRes.gates.middleDot?.violations?.length ?? 0,
      copyIpErrors: gateRes.gates.engCopyIp?.errors ?? null,
      gates: gateRes.gates,
    };
  }

  // Step 5b: Auto-restamp any descriptorMetrics.json made stale by landed packs BEFORE committing main
  let metricsRestamped = [];
  if (!skipMetricsSync) {
    const scan = scanDescriptorMetricsStatus({ root: mainRoot });
    if (scan.stalePacks.length > 0) {
      log(`[land-staged] Step 4b/7 Re-stamping ${scan.stalePacks.length} stale descriptorMetrics.json pack(s) before committing main...`);
      for (const stale of scan.stalePacks) {
        const relMetrics = toPosixRel(path.relative(mainRoot, stale.metricsPath));
        recordRollbackOnce(relMetrics);
      }
      const stampRes = restampStalePacks({ root: mainRoot, stalePacks: scan.stalePacks });
      if (!stampRes.ok) {
        if (!keepOnFail) rollbackChanges(mainRoot, rollbackLedger);
        return {
          ...summary,
          ok: false,
          failedGate: 'descriptorMetricsRestamp',
          error: `Failed to restamp ${stampRes.failed.length} stale descriptorMetrics.json pack(s).`,
          rolledBack: !keepOnFail,
          restampFailed: stampRes.failed,
        };
      }
      const restampedIds = stampRes.restamped.map((r) => r.packId);
      const metricsVerify = validatePackMetricsWithCli({ root: mainRoot, packIds: restampedIds });
      if (!metricsVerify.ok) {
        if (!keepOnFail) rollbackChanges(mainRoot, rollbackLedger);
        return {
          ...summary,
          ok: false,
          failedGate: 'descriptorMetricsValidate',
          error: `Restamped descriptorMetrics.json failed validation for ${metricsVerify.failedPacks.length} pack(s).`,
          rolledBack: !keepOnFail,
          failedPacks: metricsVerify.failedPacks,
        };
      }
      for (const item of stampRes.restamped) {
        const relMetrics = toPosixRel(path.relative(mainRoot, item.metricsPath));
        const buf = fs.readFileSync(item.metricsPath);
        const mdHits = checkSpacedMiddleDot(relMetrics, buf);
        if (mdHits.length > 0) {
          if (!keepOnFail) rollbackChanges(mainRoot, rollbackLedger);
          return {
            ...summary,
            ok: false,
            failedGate: 'middleDot',
            error: `Spaced middle-dot found in restamped ${relMetrics}`,
            rolledBack: !keepOnFail,
          };
        }
        touchedSet.add(relMetrics);
        metricsRestamped.push({ packId: item.packId, path: relMetrics, mode: item.mode });
      }
    }
  }

  const finalFiles = [...touchedSet].sort();

  // Step 6: Stage ONLY the landed files & commit
  log(`[land-staged] Step 5/7 Staging ${finalFiles.length} landed file(s) and committing to main...`);
  const chunkSize = 100;
  for (let i = 0; i < finalFiles.length; i += chunkSize) {
    const slice = finalFiles.slice(i, i + chunkSize);
    const addRes = gitText(mainRoot, ['add', '--', ...slice]);
    if (!addRes.ok) {
      if (!keepOnFail) {
        gitText(mainRoot, ['reset', 'HEAD', '--', ...finalFiles]);
        rollbackChanges(mainRoot, rollbackLedger);
      }
      return {
        ...summary,
        ok: false,
        error: `git add failed: ${addRes.stderr.trim()}`,
        rolledBack: !keepOnFail,
      };
    }
  }

  const commitRes = gitText(mainRoot, ['commit', '-m', commitMsg]);
  if (!commitRes.ok) {
    if (!keepOnFail) {
      gitText(mainRoot, ['reset', 'HEAD', '--', ...finalFiles]);
      rollbackChanges(mainRoot, rollbackLedger);
    }
    return {
      ...summary,
      ok: false,
      error: `git commit failed: ${(commitRes.stderr || commitRes.stdout).trim()}`,
      rolledBack: !keepOnFail,
    };
  }

  const mainShaRes = gitText(mainRoot, ['rev-parse', 'HEAD']);
  const mainSha = mainShaRes.ok ? mainShaRes.stdout.trim() : null;

  // Step 7a: Push origin main if --push
  let pushedMain = false;
  if (push) {
    log(`[land-staged] Step 6/7 Pushing origin main (${mainSha?.slice(0, 8)})...`);
    const pushRes = gitText(mainRoot, ['push', 'origin', 'main']);
    if (!pushRes.ok) {
      return {
        ...summary,
        ok: false,
        mainSha,
        landedFilesCount: finalFiles.length,
        packs: gateRes.gates.engRoutes.packs,
        assets: gateRes.gates.engRoutes.assets,
        threeViolations: gateRes.gates.noNewPackThree.violationCount,
        copyIpErrors: gateRes.gates.engCopyIp.errors,
        error: `git push origin main failed: ${(pushRes.stderr || pushRes.stdout).trim()}`,
      };
    }
    pushedMain = true;
  }

  // Step 7b: Publish gh-pages via showcase:sync if --deploy-gh-pages
  let ghPagesSha = null;
  let showcaseSyncReport = null;
  if (deployGhPages) {
    log('[land-staged] Step 7/7 Running npm run showcase:sync -- --deploy-gh-pages --push --json...');
    const syncRes = runCmd(
      npmBin(),
      ['run', 'showcase:sync', '--', '--deploy-gh-pages', '--push', '--json'],
      mainRoot
    );
    showcaseSyncReport = parseJsonFromStdout(syncRes.stdout);
    const pagesShaRes = gitText(mainRoot, ['rev-parse', 'origin/gh-pages']);
    ghPagesSha = pagesShaRes.ok ? pagesShaRes.stdout.trim() : null;
    if (!syncRes.ok || (showcaseSyncReport && !showcaseSyncReport.ok)) {
      return {
        ...summary,
        ok: false,
        mainSha,
        ghPagesSha,
        pushedMain,
        landedFilesCount: finalFiles.length,
        packs: gateRes.gates.engRoutes.packs,
        assets: gateRes.gates.engRoutes.assets,
        threeViolations: gateRes.gates.noNewPackThree.violationCount,
        copyIpErrors: gateRes.gates.engCopyIp.errors,
        error: `showcase:sync failed: ${showcaseSyncReport?.error || syncRes.stderr.trim().slice(0, 600)}`,
        showcaseSync: showcaseSyncReport,
      };
    }
  } else {
    const pagesShaRes = gitText(mainRoot, ['rev-parse', 'origin/gh-pages']);
    ghPagesSha = pagesShaRes.ok ? pagesShaRes.stdout.trim() : null;
  }

  return {
    ok: true,
    dryRun: false,
    mainSha,
    ghPagesSha,
    pushedMain,
    deployedGhPages: deployGhPages,
    landedFilesCount: finalFiles.length,
    worktreeFilesCount: collected.length,
    metricsRestampedCount: metricsRestamped.length,
    metricsRestamped,
    packs: gateRes.gates.engRoutes.packs,
    assets: gateRes.gates.engRoutes.assets,
    threeViolations: gateRes.gates.noNewPackThree.violationCount,
    middleDotViolations: 0,
    copyIpErrors: gateRes.gates.engCopyIp.errors,
    gates: gateRes.gates,
    ...(showcaseSyncReport
      ? {
          showcaseSync: {
            ok: showcaseSyncReport.ok,
            catalogIndex: showcaseSyncReport.steps?.catalogIndex
              ? {
                  indexedPackCount: showcaseSyncReport.steps.catalogIndex.indexedPackCount,
                  enabledPackCount: showcaseSyncReport.steps.catalogIndex.enabledPackCount,
                  entryCount: showcaseSyncReport.steps.catalogIndex.entryCount,
                  indexFile: showcaseSyncReport.steps.catalogIndex.indexFile,
                }
              : null,
            carryForward: showcaseSyncReport.steps?.carryForward || null,
            deployGhPages: showcaseSyncReport.steps?.deployGhPages || null,
            allPacksTest: showcaseSyncReport.steps?.allPacksTest || null,
          },
        }
      : {}),
  };
}

/**
 * Self-check covering:
 * 1. Protected path rejection
 * 2. Non-clobbering 3-way merge & wave-wrapper composition for culture + wardrobe index.js
 * 3. Spaced middle-dot detection
 */
export function runSelfCheck() {
  const results = [];

  // Test 1: Protected paths
  const protPass =
    isProtectedPath('src/contracts/foo.js') &&
    isProtectedPath('rust/seed_core/src/lib.rs') &&
    isProtectedPath('godot/project.godot') &&
    isProtectedPath('src/core/runtime.js') &&
    isProtectedPath('src/main.js') &&
    !isProtectedPath('src/content/packs/wardrobe/index.js');
  results.push({ id: 'protected_paths_guard', passed: protPass });

  // Test 2: Sequential culture pack index.js wave9c + wave10c merge from identical base
  const cultureBase = [
    "import { applyPhase2Pack } from './phase2.js';",
    'const _phase2BasePack = { entries: [] };',
    'const _PHASE2_OVERRIDES = Object.freeze({});',
    'export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);',
    '',
    'export default pack;',
    '',
  ].join('\n');

  const cultureWave9c = [
    "import { applyPhase2Pack } from './phase2.js';",
    'const _phase2BasePack = { entries: [] };',
    'const _PHASE2_OVERRIDES = Object.freeze({});',
    "import { applyWave9cV2Pack } from '../../wardrobe/wave9c_v2/wire.js';",
    "import * as _w9cMod0 from '../../wardrobe/wave9c_v2/item_a.js';",
    'const _WAVE9C_V2_OVERRIDES = Object.freeze({',
    '  item_a: _w9cMod0,',
    '});',
    'export const pack = applyWave9cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE9C_V2_OVERRIDES);',
    '',
    'export default pack;',
    '',
  ].join('\n');

  const cultureWave10c = [
    "import { applyPhase2Pack } from './phase2.js';",
    'const _phase2BasePack = { entries: [] };',
    'const _PHASE2_OVERRIDES = Object.freeze({});',
    "import { wireWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';",
    "import * as _w10cMod0 from '../../wardrobe/wave10c_v2/item_b.js';",
    'const _WAVE10C_V2_OVERRIDES = Object.freeze({',
    '  item_b: _w10cMod0,',
    '});',
    'export const pack = wireWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES);',
    '',
    'export default pack;',
    '',
  ].join('\n');

  const cultureMerge = mergeFileThreeWay({
    relPath: 'src/content/packs/cultures/commonwealth_copperanvil/index.js',
    baseBuf: Buffer.from(cultureBase, 'utf8'),
    mainBuf: Buffer.from(cultureWave9c, 'utf8'),
    incomingBuf: Buffer.from(cultureWave10c, 'utf8'),
  });
  const cultureOut = cultureMerge.ok ? cultureMerge.content.toString('utf8') : '';
  const culturePass =
    cultureMerge.ok &&
    cultureMerge.action === 'merge-wave-wrapper' &&
    cultureOut.includes('applyWave9cV2Pack') &&
    cultureOut.includes('_w9cMod0') &&
    cultureOut.includes('wireWave10cV2Pack') &&
    cultureOut.includes('_w10cMod0') &&
    cultureOut.includes('wireWave10cV2Pack(\n  applyWave9cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE9C_V2_OVERRIDES),\n  _WAVE10C_V2_OVERRIDES\n)');
  results.push({ id: 'culture_index_sequential_wave_merge', passed: culturePass, action: cultureMerge.action });

  // Test 3: Multi-line wardrobe index.js wave9c + wave10c merge from identical base
  const wardrobeBase = [
    'const RAW = [];',
    'export const WARDROBE_GARMENT_ENTRIES = Object.freeze(',
    '  RAW.map((entry) => entry)',
    ');',
    'export { RAW };',
    '',
  ].join('\n');

  const wardrobeWave9c = [
    'const RAW = [];',
    "import { applyWave9cV2Entries } from './wave9c_v2/wire.js';",
    "import * as _w9cMod0 from './wave9c_v2/a.js';",
    'const _WAVE9C_V2_OVERRIDES = Object.freeze({ a: _w9cMod0 });',
    'export const WARDROBE_GARMENT_ENTRIES = applyWave9cV2Entries(',
    '  RAW.map((entry) => entry),',
    '  _WAVE9C_V2_OVERRIDES',
    ');',
    'export { RAW };',
    '',
  ].join('\n');

  const wardrobeWave10c = [
    'const RAW = [];',
    "import { applyWave10cV2Entries } from './wave10c_v2/wire.js';",
    "import * as _w10cMod0 from './wave10c_v2/b.js';",
    'const _WAVE10C_V2_OVERRIDES = Object.freeze({ b: _w10cMod0 });',
    'export const WARDROBE_GARMENT_ENTRIES = applyWave10cV2Entries(',
    '  RAW.map((entry) => entry),',
    '  _WAVE10C_V2_OVERRIDES',
    ');',
    'export { RAW };',
    '',
  ].join('\n');

  const wardrobeMerge = mergeFileThreeWay({
    relPath: 'src/content/packs/wardrobe/index.js',
    baseBuf: Buffer.from(wardrobeBase, 'utf8'),
    mainBuf: Buffer.from(wardrobeWave9c, 'utf8'),
    incomingBuf: Buffer.from(wardrobeWave10c, 'utf8'),
  });
  const wardrobeOut = wardrobeMerge.ok ? wardrobeMerge.content.toString('utf8') : '';
  const wardrobePass =
    wardrobeMerge.ok &&
    wardrobeMerge.action === 'merge-wave-wrapper' &&
    wardrobeOut.includes('applyWave9cV2Entries') &&
    wardrobeOut.includes('applyWave10cV2Entries') &&
    wardrobeOut.includes('_WAVE9C_V2_OVERRIDES') &&
    wardrobeOut.includes('_WAVE10C_V2_OVERRIDES');
  results.push({ id: 'wardrobe_index_multiline_wave_merge', passed: wardrobePass, action: wardrobeMerge.action });

  // Test 4: Spaced middle-dot detection
  const mdHits = checkSpacedMiddleDot('foo.js', Buffer.from(`const x = "A${SPACED_MIDDLE_DOT}B";\n`, 'utf8'));
  const mdClean = checkSpacedMiddleDot('foo.js', Buffer.from('const x = "A\u00b7B";\n', 'utf8'));
  results.push({
    id: 'spaced_middle_dot_check',
    passed: mdHits.length === 1 && mdHits[0].line === 1 && mdClean.length === 0,
  });

  const ok = results.every((r) => r.passed);
  return { ok, results };
}

function parseCliArgs(argv) {
  const opts = {
    worktrees: [],
    filesFrom: [],
    commitMsg: '',
    deployGhPages: false,
    push: false,
    dryRun: false,
    allowDirtyUntracked: true,
    allowProtected: false,
    keepOnFail: false,
    skipMetricsSync: false,
    root: DEFAULT_REPO_ROOT,
    selfCheck: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--worktree') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --worktree');
      opts.worktrees.push(val);
    } else if (arg.startsWith('--worktree=')) {
      opts.worktrees.push(arg.slice('--worktree='.length));
    } else if (arg === '--files-from') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --files-from');
      opts.filesFrom.push(val);
    } else if (arg.startsWith('--files-from=')) {
      opts.filesFrom.push(arg.slice('--files-from='.length));
    } else if (arg === '--commit-msg') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --commit-msg');
      opts.commitMsg = val;
    } else if (arg.startsWith('--commit-msg=')) {
      opts.commitMsg = arg.slice('--commit-msg='.length);
    } else if (arg === '--root') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for --root');
      opts.root = path.resolve(val);
    } else if (arg.startsWith('--root=')) {
      opts.root = path.resolve(arg.slice('--root='.length));
    } else if (arg === '--deploy-gh-pages') {
      opts.deployGhPages = true;
    } else if (arg === '--push') {
      opts.push = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--allow-dirty-untracked') {
      opts.allowDirtyUntracked = true;
    } else if (arg === '--no-allow-dirty-untracked' || arg === '--allow-dirty-untracked=false') {
      opts.allowDirtyUntracked = false;
    } else if (arg === '--allow-dirty-untracked=true') {
      opts.allowDirtyUntracked = true;
    } else if (arg === '--allow-protected') {
      opts.allowProtected = true;
    } else if (arg === '--keep-on-fail') {
      opts.keepOnFail = true;
    } else if (arg === '--skip-metrics-sync') {
      opts.skipMetricsSync = true;
    } else if (arg === '--self-check') {
      opts.selfCheck = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else {
      throw new Error(`Unknown CLI option: ${arg}`);
    }
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  let opts;
  try {
    opts = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    console.error(USAGE);
    process.exit(2);
  }

  if (opts.help) {
    console.log(USAGE);
    process.exit(0);
  }

  if (opts.selfCheck) {
    const res = runSelfCheck();
    process.stdout.write(`${JSON.stringify(res, null, 2)}\n`);
    process.exit(res.ok ? 0 : 1);
  }

  const report = await runLandStagedAssets({
    ...opts,
    log: (msg) => process.stderr.write(`${msg}\n`),
  });

  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  process.exit(report.ok ? 0 : 1);
}
