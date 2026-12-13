#!/usr/bin/env node
/**
 * @file scripts/engineering/check-ownership.mjs
 * WP-00-02 Exclusive File Ownership Matrix & Git Diff Gate.
 *
 * Modes:
 *   1. Matrix audit (default manifest):
 *      node scripts/engineering/check-ownership.mjs --check-matrix [--json]
 *      Verifies:
 *        - Zero write-path intersections across parallel WPs in EVERY Wave (0..5)
 *        - Zero write-path intersections across WPs in EVERY parallelRound (B1..B4)
 *        - Zero write-path intersections across Track A / Track B / Track C
 *        - Every Track-assigned WP's write scope is covered by its Track's write scope
 *        - Every declared existingFile path resolves to a real file on disk
 *
 *   2. Negative/custom manifest check:
 *      node scripts/engineering/check-ownership.mjs --check-file <path-to-manifest.json> [--json]
 *
 *   3. Work Package / Track git-diff write gate:
 *      node scripts/engineering/check-ownership.mjs <WP-ID> [--base <git-ref>] [--include-untracked] [--files a,b]
 *      node scripts/engineering/check-ownership.mjs --track <track-name> [--base <git-ref>] [--files a,b]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_MANIFEST_REL = 'engineering/ownership/manifest.json';

const DEFAULT_AUTO_OWNED_TEMPLATES = Object.freeze([
  'tests/wp/{WP_ID}/**',
  'docs/engineering/handoffs/{WP_ID}.md',
  'artifacts/{WP_ID}/**',
]);

/**
 * Normalize a relative repo path or glob pattern to POSIX forward slashes
 * with no leading "/", "./", or trailing "/".
 */
export function normalizePattern(pattern) {
  let p = String(pattern ?? '').trim().replace(/\\/g, '/');
  p = p.replace(/^\/+/, '').replace(/^\.\//, '');
  p = p.replace(/\/{2,}/g, '/');
  if (p.endsWith('/') && p.length > 1) {
    p = `${p}**`;
  }
  return p;
}

/**
 * Expand single-level or nested brace expressions `{a,b,c}` in a glob pattern.
 */
export function expandBraces(pattern) {
  const norm = normalizePattern(pattern);
  const openIdx = norm.indexOf('{');
  if (openIdx === -1) return [norm];

  // Find matching closing brace for the first `{`
  let depth = 0;
  let closeIdx = -1;
  const parts = [];
  let partStart = openIdx + 1;

  for (let i = openIdx; i < norm.length; i += 1) {
    const ch = norm[i];
    if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        parts.push(norm.slice(partStart, i));
        closeIdx = i;
        break;
      }
    } else if (ch === ',' && depth === 1) {
      parts.push(norm.slice(partStart, i));
      partStart = i + 1;
    }
  }

  if (closeIdx === -1 || parts.length === 0) {
    return [norm];
  }

  const prefix = norm.slice(0, openIdx);
  const suffix = norm.slice(closeIdx + 1);
  const out = [];
  for (const part of parts) {
    for (const expanded of expandBraces(`${prefix}${part}${suffix}`)) {
      out.push(expanded);
    }
  }
  return out;
}

/**
 * Match a single path segment (no "/") against a single-segment glob (`*`, `?`).
 */
export function matchSegment(segment, patternSeg) {
  const memo = new Map();
  function dp(si, pi) {
    const key = (si << 16) | pi;
    if (memo.has(key)) return memo.get(key);
    let res = false;
    if (pi === patternSeg.length) {
      res = si === segment.length;
    } else if (patternSeg[pi] === '*') {
      res = dp(si, pi + 1) || (si < segment.length && dp(si + 1, pi));
    } else if (si < segment.length && (patternSeg[pi] === '?' || patternSeg[pi] === segment[si])) {
      res = dp(si + 1, pi + 1);
    }
    memo.set(key, res);
    return res;
  }
  return dp(0, 0);
}

/**
 * Determine whether two single-segment globs can match at least one common
 * non-empty path segment.
 */
export function segmentsIntersect(segA, segB) {
  if (!segA || !segB) return false;
  if (segA === '*' || segB === '*') return true;
  const memo = new Map();
  function dp(i, j) {
    const key = (i << 16) | j;
    if (memo.has(key)) return memo.get(key);
    let res = false;
    if (i === segA.length && j === segB.length) {
      res = true;
    } else if (i < segA.length && segA[i] === '*') {
      res = dp(i + 1, j) || (j < segB.length && dp(i, j + 1));
    } else if (j < segB.length && segB[j] === '*') {
      res = dp(i, j + 1) || (i < segA.length && dp(i + 1, j));
    } else if (i < segA.length && j < segB.length) {
      if (segA[i] === '?' || segB[j] === '?' || segA[i] === segB[j]) {
        res = dp(i + 1, j + 1);
      }
    }
    memo.set(key, res);
    return res;
  }
  return dp(0, 0);
}

/**
 * Determine whether a single segment glob `childSeg` is a subset of `parentSeg`.
 */
function segmentCoveredBy(childSeg, parentSeg) {
  if (parentSeg === '*') return true;
  if (childSeg === parentSeg) return true;
  if (!childSeg.includes('*') && !childSeg.includes('?')) {
    return matchSegment(childSeg, parentSeg);
  }
  return false;
}

/**
 * Test whether a concrete POSIX relative path matches a glob pattern (supports
 * `**`, `*`, `?`, and `{a,b}` brace expansion).
 */
export function matchesGlob(filePath, pattern) {
  const normFile = normalizePattern(filePath);
  const fileSegs = normFile.split('/').filter(Boolean);
  for (const expanded of expandBraces(pattern)) {
    const patSegs = expanded.split('/').filter(Boolean);
    const memo = new Map();
    function dp(fi, pi) {
      const key = (fi << 16) | pi;
      if (memo.has(key)) return memo.get(key);
      let res = false;
      if (pi === patSegs.length) {
        res = fi === fileSegs.length;
      } else if (patSegs[pi] === '**') {
        res = dp(fi, pi + 1) || (fi < fileSegs.length && dp(fi + 1, pi));
      } else if (fi < fileSegs.length && matchSegment(fileSegs[fi], patSegs[pi])) {
        res = dp(fi + 1, pi + 1);
      }
      memo.set(key, res);
      return res;
    }
    if (dp(0, 0)) return true;
  }
  return false;
}

/**
 * Exact symbolic intersection check: returns true iff there exists at least one
 * concrete file path matched by BOTH `patternA` and `patternB` (works for both
 * existing files and not-yet-created planned files!).
 */
export function patternsIntersect(patternA, patternB) {
  const listA = expandBraces(patternA);
  const listB = expandBraces(patternB);

  for (const a of listA) {
    const segsA = a.split('/').filter(Boolean);
    for (const b of listB) {
      const segsB = b.split('/').filter(Boolean);
      const memo = new Map();
      function dp(i, j) {
        const key = (i << 16) | j;
        if (memo.has(key)) return memo.get(key);
        let res = false;
        if (i === segsA.length && j === segsB.length) {
          res = true;
        } else if (i < segsA.length && segsA[i] === '**') {
          res = dp(i + 1, j) || (j < segsB.length && dp(i, j + 1));
        } else if (j < segsB.length && segsB[j] === '**') {
          res = dp(i, j + 1) || (i < segsA.length && dp(i + 1, j));
        } else if (i < segsA.length && j < segsB.length) {
          if (segmentsIntersect(segsA[i], segsB[j])) {
            res = dp(i + 1, j + 1);
          }
        }
        memo.set(key, res);
        return res;
      }
      if (dp(0, 0)) return true;
    }
  }
  return false;
}

/**
 * Check whether every path matched by `childPattern` is also matched by at least
 * one pattern in `parentPatterns`.
 */
export function isPatternCoveredBy(childPattern, parentPatterns) {
  const childExpanded = expandBraces(childPattern);
  const parentExpanded = parentPatterns.flatMap((p) => expandBraces(p));

  return childExpanded.every((child) => {
    const cSegs = child.split('/').filter(Boolean);
    return parentExpanded.some((parent) => {
      const pSegs = parent.split('/').filter(Boolean);
      const memo = new Map();
      function dp(ci, pi) {
        const key = (ci << 16) | pi;
        if (memo.has(key)) return memo.get(key);
        let res = false;
        if (ci === cSegs.length && pi === pSegs.length) {
          res = true;
        } else if (pi < pSegs.length && pSegs[pi] === '**') {
          res = dp(ci, pi + 1) || (ci < cSegs.length && dp(ci + 1, pi));
        } else if (ci < cSegs.length && cSegs[ci] === '**') {
          // A recursive glob `**` in child can only be covered by `**` in parent
          res = false;
        } else if (ci < cSegs.length && pi < pSegs.length) {
          if (segmentCoveredBy(cSegs[ci], pSegs[pi])) {
            res = dp(ci + 1, pi + 1);
          }
        }
        memo.set(key, res);
        return res;
      }
      return dp(0, 0);
    });
  });
}

/**
 * Expand globs against actual files on disk (ignoring .git, node_modules, dist).
 */
export function listRepoFiles(repoRoot) {
  const results = [];
  const skipDirs = new Set(['.git', 'node_modules', 'dist', 'target']);

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skipDirs.has(entry.name)) continue;
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs);
      } else if (entry.isFile()) {
        results.push(path.relative(repoRoot, abs).split(path.sep).join('/'));
      }
    }
  }

  walk(repoRoot);
  results.sort();
  return results;
}

/**
 * Compute effective write globs for a Work Package (explicit `write` + auto-owned
 * WP test/handoff/artifact paths).
 */
export function getEffectiveWpWriteGlobs(wp, autoTemplates = DEFAULT_AUTO_OWNED_TEMPLATES) {
  const globs = new Set();
  for (const p of wp.write || []) {
    for (const exp of expandBraces(p)) {
      globs.add(exp);
    }
  }
  if (wp.id && Array.isArray(autoTemplates)) {
    for (const tmpl of autoTemplates) {
      globs.add(normalizePattern(tmpl.replace(/\{WP_ID\}/g, wp.id)));
    }
  }
  return [...globs];
}

/**
 * Compute effective write globs for a Track (its declared `write` globs +
 * auto-owned WP test/handoff/artifact paths for all WPs assigned to that Track).
 */
export function getEffectiveTrackWriteGlobs(trackObj, autoTemplates = DEFAULT_AUTO_OWNED_TEMPLATES) {
  const globs = new Set();
  for (const p of trackObj.write || []) {
    for (const exp of expandBraces(p)) {
      globs.add(exp);
    }
  }
  const trackWpIds = [
    ...(trackObj.workPackages || []),
    ...(trackObj.integrators || []),
  ];
  for (const wpId of trackWpIds) {
    for (const tmpl of autoTemplates) {
      globs.add(normalizePattern(tmpl.replace(/\{WP_ID\}/g, wpId)));
    }
  }
  return [...globs];
}

/**
 * Find all intersecting pattern pairs between two glob lists (plus optional
 * concrete matching files from `repoFiles`).
 */
export function findPatternIntersections(globsA, globsB, repoFiles = null) {
  const hits = [];
  for (const a of globsA) {
    for (const b of globsB) {
      if (patternsIntersect(a, b)) {
        const concrete = repoFiles
          ? repoFiles.filter((f) => matchesGlob(f, a) && matchesGlob(f, b)).slice(0, 5)
          : [];
        hits.push({ patternA: a, patternB: b, concreteMatches: concrete });
      }
    }
  }
  return hits;
}

/**
 * Validate an ownership manifest object for:
 *  1. Schema integrity & unique WP IDs
 *  2. Zero write-path intersections across parallel WPs in EVERY Wave
 *  3. Zero write-path intersections across WPs in EVERY parallelRound
 *  4. Zero write-path intersections across Track A / Track B / Track C
 *  5. Track write-scope coverage for all WPs assigned to a Track
 *  6. Existence of declared `existingFiles` on disk (when `checkExistingOnDisk` is true)
 */
export function validateOwnershipMatrix(manifest, options = {}) {
  const repoRoot = options.root ? path.resolve(options.root) : DEFAULT_REPO_ROOT;
  const checkExistingOnDisk = options.checkExistingOnDisk !== false;
  const repoFiles = options.repoFiles ?? (fs.existsSync(repoRoot) ? listRepoFiles(repoRoot) : []);

  const errors = [];
  const stats = {
    totalWorkPackages: 0,
    wavesChecked: 0,
    parallelPairsChecked: 0,
    roundsChecked: 0,
    tracksChecked: 0,
    existingFilesChecked: 0,
  };

  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return {
      ok: false,
      errors: [{ code: 'INVALID_MANIFEST', message: 'Manifest must be a plain JSON object' }],
      stats,
    };
  }

  if (manifest.contractVersion !== undefined && manifest.contractVersion !== 1) {
    errors.push({
      code: 'INVALID_CONTRACT_VERSION',
      message: `Expected contractVersion 1, got ${JSON.stringify(manifest.contractVersion)}`,
    });
  }

  const autoTemplates = Array.isArray(manifest.autoOwnedTemplates)
    ? manifest.autoOwnedTemplates
    : DEFAULT_AUTO_OWNED_TEMPLATES;

  const wps = Array.isArray(manifest.workPackages) ? manifest.workPackages : [];
  const tracksObj =
    manifest.tracks && typeof manifest.tracks === 'object' && !Array.isArray(manifest.tracks)
      ? manifest.tracks
      : null;

  if (wps.length === 0 && !tracksObj) {
    errors.push({
      code: 'EMPTY_MANIFEST',
      message: 'Manifest must contain non-empty workPackages and/or tracks',
    });
    return { ok: false, errors, stats };
  }

  // 1. Validate WP entries & index by ID and Wave
  const wpById = new Map();
  const byWave = new Map();
  stats.totalWorkPackages = wps.length;

  for (const wp of wps) {
    if (!wp || typeof wp !== 'object' || typeof wp.id !== 'string' || !wp.id.trim()) {
      errors.push({ code: 'INVALID_WP_ENTRY', message: 'Every workPackage must have a non-empty string id' });
      continue;
    }
    if (wpById.has(wp.id)) {
      errors.push({ code: 'DUPLICATE_WP_ID', wpId: wp.id, message: `Duplicate WP id "${wp.id}"` });
      continue;
    }
    if (!Number.isInteger(wp.wave) || wp.wave < 0) {
      errors.push({
        code: 'INVALID_WP_WAVE',
        wpId: wp.id,
        message: `WP "${wp.id}" must declare a non-negative integer wave`,
      });
    }
    if (!Array.isArray(wp.write) || wp.write.length === 0) {
      errors.push({
        code: 'EMPTY_WP_WRITE_SCOPE',
        wpId: wp.id,
        message: `WP "${wp.id}" must declare at least one write path or glob`,
      });
    }
    wpById.set(wp.id, wp);
    if (!byWave.has(wp.wave)) byWave.set(wp.wave, []);
    byWave.get(wp.wave).push(wp);

    // Check existingFiles resolve to real files on disk
    if (checkExistingOnDisk && Array.isArray(wp.existingFiles)) {
      for (const rel of wp.existingFiles) {
        stats.existingFilesChecked += 1;
        const abs = path.join(repoRoot, normalizePattern(rel));
        if (!fs.existsSync(abs)) {
          errors.push({
            code: 'MISSING_EXISTING_FILE',
            wpId: wp.id,
            path: rel,
            message: `WP "${wp.id}" references existingFile "${rel}" which does not exist on disk`,
          });
        }
      }
    }
  }

  // 2. Same-Wave Parallel WP Disjointness
  for (const [wave, waveWps] of [...byWave.entries()].sort((a, b) => a[0] - b[0])) {
    stats.wavesChecked += 1;
    // Default mode is "parallel" if omitted (so minimal test manifests work intuitively)
    const parallelWps = waveWps.filter((w) => (w.mode || 'parallel') !== 'serial');

    for (let i = 0; i < parallelWps.length; i += 1) {
      const wpA = parallelWps[i];
      const globsA = getEffectiveWpWriteGlobs(wpA, autoTemplates);
      for (let j = i + 1; j < parallelWps.length; j += 1) {
        const wpB = parallelWps[j];
        const globsB = getEffectiveWpWriteGlobs(wpB, autoTemplates);
        stats.parallelPairsChecked += 1;
        const overlaps = findPatternIntersections(globsA, globsB, repoFiles);
        if (overlaps.length > 0) {
          errors.push({
            code: 'WAVE_WRITE_CONFLICT',
            wave,
            wpA: wpA.id,
            wpB: wpB.id,
            overlaps,
            message: `Wave ${wave} parallel conflict between ${wpA.id} and ${wpB.id}: ${overlaps
              .map((o) => `${o.patternA} <-> ${o.patternB}`)
              .join('; ')}`,
          });
        }
      }
    }
  }

  // 3. Parallel Rounds Disjointness (e.g., Track B Round B1..B4)
  if (manifest.parallelRounds && typeof manifest.parallelRounds === 'object') {
    for (const [roundName, wpIds] of Object.entries(manifest.parallelRounds)) {
      if (!Array.isArray(wpIds)) continue;
      stats.roundsChecked += 1;
      for (let i = 0; i < wpIds.length; i += 1) {
        const wpA = wpById.get(wpIds[i]);
        if (!wpA) {
          errors.push({
            code: 'UNKNOWN_ROUND_WP',
            round: roundName,
            wpId: wpIds[i],
            message: `parallelRounds.${roundName} references unknown WP "${wpIds[i]}"`,
          });
          continue;
        }
        const globsA = getEffectiveWpWriteGlobs(wpA, autoTemplates);
        for (let j = i + 1; j < wpIds.length; j += 1) {
          const wpB = wpById.get(wpIds[j]);
          if (!wpB) continue;
          const globsB = getEffectiveWpWriteGlobs(wpB, autoTemplates);
          const overlaps = findPatternIntersections(globsA, globsB, repoFiles);
          if (overlaps.length > 0) {
            errors.push({
              code: 'ROUND_WRITE_CONFLICT',
              round: roundName,
              wpA: wpA.id,
              wpB: wpB.id,
              overlaps,
              message: `Parallel round ${roundName} conflict between ${wpA.id} and ${wpB.id}: ${overlaps
                .map((o) => `${o.patternA} <-> ${o.patternB}`)
                .join('; ')}`,
            });
          }
        }
      }
    }
  }

  // 4. Cross-Track Disjointness (Track A vs Track B vs Track C) & WP-to-Track Containment
  if (tracksObj) {
    const trackNames = Object.keys(tracksObj).sort();
    stats.tracksChecked = trackNames.length;
    const trackEffectiveGlobs = new Map();

    for (const tName of trackNames) {
      const tObj = tracksObj[tName];
      const eff = getEffectiveTrackWriteGlobs(tObj, autoTemplates);
      trackEffectiveGlobs.set(tName, eff);

      // Verify every WP assigned to this track has its write patterns covered by the track
      for (const wpId of tObj.workPackages || []) {
        const wp = wpById.get(wpId);
        if (!wp) {
          errors.push({
            code: 'UNKNOWN_TRACK_WP',
            track: tName,
            wpId,
            message: `Track "${tName}" lists unknown WP "${wpId}"`,
          });
          continue;
        }
        if (wp.track && wp.track !== tName) {
          errors.push({
            code: 'TRACK_ASSIGNMENT_MISMATCH',
            track: tName,
            wpId,
            message: `WP "${wpId}" declares track "${wp.track}" but is listed under "${tName}"`,
          });
        }
        for (const wPat of wp.write || []) {
          if (!isPatternCoveredBy(wPat, tObj.write || [])) {
            errors.push({
              code: 'WP_EXCEEDS_TRACK_SCOPE',
              track: tName,
              wpId,
              pattern: wPat,
              message: `WP "${wpId}" write pattern "${wPat}" is not covered by Track "${tName}" write scope`,
            });
          }
        }
      }
    }

    // Check every pair of tracks for zero intersection
    for (let i = 0; i < trackNames.length; i += 1) {
      const tA = trackNames[i];
      const globsA = trackEffectiveGlobs.get(tA);
      for (let j = i + 1; j < trackNames.length; j += 1) {
        const tB = trackNames[j];
        const globsB = trackEffectiveGlobs.get(tB);
        const overlaps = findPatternIntersections(globsA, globsB, repoFiles);
        if (overlaps.length > 0) {
          errors.push({
            code: 'CROSS_TRACK_WRITE_CONFLICT',
            trackA: tA,
            trackB: tB,
            overlaps,
            message: `Cross-track conflict between "${tA}" and "${tB}": ${overlaps
              .map((o) => `${o.patternA} <-> ${o.patternB}`)
              .join('; ')}`,
          });
        }
      }
    }

    // Also verify all non-integrator WPs with a track are accounted for in manifest.tracks
    for (const wp of wps) {
      if (wp.track && wp.track !== 'integration-gate') {
        const tObj = tracksObj[wp.track];
        if (!tObj) {
          errors.push({
            code: 'UNKNOWN_TRACK_REF',
            wpId: wp.id,
            track: wp.track,
            message: `WP "${wp.id}" references undefined track "${wp.track}"`,
          });
        } else if (!(tObj.workPackages || []).includes(wp.id)) {
          errors.push({
            code: 'UNLISTED_TRACK_WP',
            wpId: wp.id,
            track: wp.track,
            message: `WP "${wp.id}" declares track "${wp.track}" but is missing from tracks["${wp.track}"].workPackages`,
          });
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    stats,
  };
}

/**
 * Check a list of modified repo-relative file paths against an owner's authorized
 * write globs.
 */
export function checkPathsAgainstOwner(changedFiles, allowedGlobs, ownerLabel) {
  const normalized = [...new Set(changedFiles.map((f) => normalizePattern(f)).filter(Boolean))].sort();
  const unauthorized = [];
  const authorized = [];

  for (const file of normalized) {
    const matched = allowedGlobs.some((g) => matchesGlob(file, g));
    if (matched) {
      authorized.push(file);
    } else {
      unauthorized.push(file);
    }
  }

  return {
    ok: unauthorized.length === 0,
    owner: ownerLabel,
    checkedCount: normalized.length,
    authorized,
    unauthorized,
  };
}

/**
 * Collect changed file paths from Git (`git diff --name-only`).
 */
export function getGitChangedFiles(repoRoot, options = {}) {
  const files = new Set();
  const runGit = (args) => {
    const out = execFileSync('git', args, {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    for (const line of out.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed) files.add(normalizePattern(trimmed));
    }
  };

  if (options.base) {
    runGit(['diff', '--name-only', options.base]);
  } else {
    runGit(['diff', '--name-only']);
    runGit(['diff', '--cached', '--name-only']);
  }

  if (options.includeUntracked) {
    runGit(['ls-files', '--others', '--exclude-standard']);
  }

  return [...files].sort();
}

export function loadManifest(manifestPath) {
  const raw = fs.readFileSync(manifestPath, 'utf8');
  return JSON.parse(raw);
}

function parseCliArgs(argv) {
  const opts = {
    root: DEFAULT_REPO_ROOT,
    manifest: null,
    checkMatrix: false,
    checkFile: null,
    track: null,
    wpId: null,
    base: null,
    includeUntracked: false,
    files: null,
    json: false,
    skipExistingCheck: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--check-matrix') {
      opts.checkMatrix = true;
    } else if (arg === '--check-file' && argv[i + 1]) {
      opts.checkFile = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--manifest' && argv[i + 1]) {
      opts.manifest = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--root' && argv[i + 1]) {
      opts.root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--track' && argv[i + 1]) {
      opts.track = argv[i + 1];
      i += 1;
    } else if (arg === '--base' && argv[i + 1]) {
      opts.base = argv[i + 1];
      i += 1;
    } else if (arg === '--include-untracked') {
      opts.includeUntracked = true;
    } else if (arg === '--files' && argv[i + 1]) {
      opts.files = (opts.files || []).concat(
        argv[i + 1].split(',').map((s) => s.trim()).filter(Boolean)
      );
      i += 1;
    } else if (arg === '--file' && argv[i + 1]) {
      opts.files = (opts.files || []).concat([argv[i + 1].trim()]);
      i += 1;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--skip-existing-check') {
      opts.skipExistingCheck = true;
    } else if (!arg.startsWith('-') && !opts.wpId) {
      opts.wpId = arg;
    }
  }
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const defaultManifestPath = opts.manifest || path.join(opts.root, DEFAULT_MANIFEST_REL);

  // Mode 1 & 2: --check-matrix or --check-file <json>
  if (opts.checkMatrix || opts.checkFile) {
    const targetPath = opts.checkFile || defaultManifestPath;
    if (!fs.existsSync(targetPath)) {
      console.error(`[check-ownership] FAIL: Manifest file not found: ${targetPath}`);
      process.exit(1);
    }
    let manifest;
    try {
      manifest = loadManifest(targetPath);
    } catch (err) {
      console.error(`[check-ownership] FAIL: Failed to parse JSON ${targetPath}: ${err.message}`);
      process.exit(1);
    }

    const result = validateOwnershipMatrix(manifest, {
      root: opts.root,
      checkExistingOnDisk: !opts.skipExistingCheck && !opts.checkFile,
    });

    if (opts.json) {
      process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    } else if (result.ok) {
      const s = result.stats;
      console.log(
        `[check-ownership] PASS: ${s.totalWorkPackages} WPs across ${s.wavesChecked} waves ` +
          `(${s.parallelPairsChecked} parallel pairs), ${s.roundsChecked} parallel rounds, ` +
          `${s.tracksChecked} tracks, ${s.existingFilesChecked} verified existing files — 0 conflicts.`
      );
    } else {
      console.error(`[check-ownership] FAIL: ${result.errors.length} ownership violation(s) detected:`);
      for (const err of result.errors) {
        console.error(`  - [${err.code}] ${err.message}`);
      }
    }

    process.exit(result.ok ? 0 : 1);
  }

  // Mode 3: <WP-ID> or --track <track-name>
  if (!opts.wpId && !opts.track) {
    console.error(
      'Usage:\n' +
        '  node scripts/engineering/check-ownership.mjs --check-matrix\n' +
        '  node scripts/engineering/check-ownership.mjs --check-file <manifest.json>\n' +
        '  node scripts/engineering/check-ownership.mjs <WP-ID> [--base <ref>] [--include-untracked] [--files a,b]\n' +
        '  node scripts/engineering/check-ownership.mjs --track <track-name> [--base <ref>] [--files a,b]'
    );
    process.exit(1);
  }

  if (!fs.existsSync(defaultManifestPath)) {
    console.error(`[check-ownership] FAIL: Ownership manifest not found: ${defaultManifestPath}`);
    process.exit(1);
  }

  const manifest = loadManifest(defaultManifestPath);
  const autoTemplates = Array.isArray(manifest.autoOwnedTemplates)
    ? manifest.autoOwnedTemplates
    : DEFAULT_AUTO_OWNED_TEMPLATES;

  let allowedGlobs;
  let ownerLabel;

  if (opts.track) {
    const trackObj = manifest.tracks?.[opts.track];
    if (!trackObj) {
      console.error(`[check-ownership] FAIL: Unknown track "${opts.track}"`);
      process.exit(1);
    }
    allowedGlobs = getEffectiveTrackWriteGlobs(trackObj, autoTemplates);
    ownerLabel = `track:${opts.track}`;
  } else {
    const wp = (manifest.workPackages || []).find(
      (w) => w.id.toUpperCase() === opts.wpId.toUpperCase()
    );
    if (!wp) {
      console.error(`[check-ownership] FAIL: Unknown Work Package "${opts.wpId}"`);
      process.exit(1);
    }
    allowedGlobs = getEffectiveWpWriteGlobs(wp, autoTemplates);
    ownerLabel = wp.id;
  }

  const changedFiles =
    opts.files !== null
      ? opts.files
      : getGitChangedFiles(opts.root, {
          base: opts.base,
          includeUntracked: opts.includeUntracked,
        });

  const checkResult = checkPathsAgainstOwner(changedFiles, allowedGlobs, ownerLabel);

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(checkResult, null, 2)}\n`);
  } else if (checkResult.ok) {
    console.log(
      `[check-ownership] PASS (${ownerLabel}): ${checkResult.checkedCount} changed file(s) within authorized write scope.`
    );
  } else {
    console.error(
      `[check-ownership] FAIL (${ownerLabel}): ${checkResult.unauthorized.length} unauthorized file modification(s):`
    );
    for (const f of checkResult.unauthorized) {
      console.error(`  - ${f}`);
    }
  }

  process.exit(checkResult.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
