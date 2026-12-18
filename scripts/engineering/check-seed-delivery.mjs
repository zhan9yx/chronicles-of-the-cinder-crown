#!/usr/bin/env node
/**
 * @file scripts/engineering/check-seed-delivery.mjs
 * Session 0 M2 Wave 201B Delivery Gate & Write-Lock Inspector.
 *
 * Parses the master blueprint work table (`docs/architecture_research/12_astra_godot_seed_master_blueprint.md`),
 * expands write-lock prefixes and section 3.2 acceptance test/fixture paths, validates manifest
 * completeness (`completed U pending == assigned`, disjoint sets), rejects unsafe/out-of-lock/colliding
 * paths and tampered SHA-256 hashes, verifies golden/native fixtures, and optionally executes
 * headless (J/C/H) or live (M) acceptance commands serially.
 */

import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_BASE_DIR = path.resolve(__dirname, '../..');

export const BLUEPRINT_REL_PATH = 'docs/architecture_research/12_astra_godot_seed_master_blueprint.md';

export const PREFIX_MAP = Object.freeze({
  C: 'rust/seed_core/src/',
  D: 'rust/seed_gdext/src/',
  G: 'godot/scripts/',
  S: 'godot/shaders/',
  V: 'godot/scenes/',
  E: 'scripts/export/',
  L: 'scripts/export/lib/',
  P: 'scripts/engineering/',
  X: '',
});

const SEAT_ROW_RE = /^\| ((?:[234][0-9]{2}|R[0-9]{2})[AB]) \|/;
const ACCEPTANCE_CODE_RE = /^([CJHM](?:\+[CJHM])*)/;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/i;
const GIT_SHA_RE = /^[0-9a-f]{40}$/i;

function compareCodePoint(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function sha256File(absPath) {
  const buf = fs.readFileSync(absPath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

/**
 * Validates that `relPath` is a safe, canonical relative repository path:
 * - non-empty string, no NUL or control characters
 * - no backslashes, no absolute paths, no drive letters
 * - no `.` or `..` segments, no empty segments (`//`), no trailing slash (directory prefix)
 * - if `rootDir` is provided, rejects symlinks at the path or any existing ancestor inside `rootDir`
 */
export function validateSafeRelativePath(relPath, rootDir = null) {
  if (typeof relPath !== 'string' || relPath.length === 0) {
    return { ok: false, code: 'EMPTY_PATH', reason: 'path must be a non-empty string' };
  }
  if (/[\x00-\x1f\x7f]/.test(relPath)) {
    return { ok: false, code: 'CONTROL_CHAR_PATH', reason: `path contains control characters: ${relPath}` };
  }
  if (relPath.includes('\\')) {
    return { ok: false, code: 'BACKSLASH_PATH', reason: `path must use forward slashes: ${relPath}` };
  }
  if (
    relPath.startsWith('/') ||
    /^[A-Za-z]:/.test(relPath) ||
    path.isAbsolute(relPath)
  ) {
    return { ok: false, code: 'ABSOLUTE_PATH', reason: `absolute path is forbidden: ${relPath}` };
  }
  if (relPath.endsWith('/')) {
    return { ok: false, code: 'DIRECTORY_PREFIX', reason: `directory prefix path is forbidden: ${relPath}` };
  }
  const segments = relPath.split('/');
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (seg === '' || seg === '.' || seg === '..') {
      return {
        ok: false,
        code: seg === '..' ? 'PARENT_TRAVERSAL' : 'NON_CANONICAL_PATH',
        reason: `illegal path segment '${seg}' in '${relPath}'`,
      };
    }
  }

  if (rootDir) {
    const resolvedRoot = path.resolve(rootDir);
    let current = resolvedRoot;
    for (let i = 0; i < segments.length; i += 1) {
      current = path.join(current, segments[i]);
      let stat;
      try {
        stat = fs.lstatSync(current);
      } catch {
        break;
      }
      if (stat.isSymbolicLink()) {
        return {
          ok: false,
          code: 'SYMLINK_FORBIDDEN',
          reason: `symlink path is forbidden: ${relPath}`,
        };
      }
      if (i === segments.length - 1 && stat.isDirectory()) {
        return {
          ok: false,
          code: 'DIRECTORY_TARGET',
          reason: `directory target is forbidden as a file write-lock path: ${relPath}`,
        };
      }
    }
    const resolvedTarget = path.resolve(resolvedRoot, relPath);
    const relCheck = path.relative(resolvedRoot, resolvedTarget);
    if (relCheck.startsWith('..') || path.isAbsolute(relCheck)) {
      return {
        ok: false,
        code: 'ESCAPES_ROOT',
        reason: `path escapes repository root: ${relPath}`,
      };
    }
  }

  return { ok: true, normalized: relPath };
}

/**
 * Detects exact duplicates, case-insensitive collisions, Unicode NFC/NFKC collisions,
 * and directory-prefix overlaps (e.g. `a/b` vs `a/b/c`).
 */
export function detectPathCollisions(paths) {
  const collisions = [];
  const byFolded = new Map();
  const byNfkcFolded = new Map();
  const uniquePaths = [];
  const exactSeen = new Set();

  for (let i = 0; i < paths.length; i += 1) {
    const p = paths[i];
    if (typeof p !== 'string') continue;
    if (exactSeen.has(p)) {
      continue;
    }
    exactSeen.add(p);
    uniquePaths.push(p);

    const folded = p.normalize('NFC').toLowerCase();
    const prevFolded = byFolded.get(folded);
    if (prevFolded && prevFolded !== p) {
      collisions.push({
        code: 'CASE_OR_UNICODE_COLLISION',
        a: prevFolded,
        b: p,
        reason: `case/NFC collision between '${prevFolded}' and '${p}'`,
      });
    } else {
      byFolded.set(folded, p);
    }

    const nfkcFolded = p.normalize('NFKC').toLowerCase();
    const prevNfkc = byNfkcFolded.get(nfkcFolded);
    if (prevNfkc && prevNfkc !== p && prevNfkc !== prevFolded) {
      collisions.push({
        code: 'UNICODE_NFKC_COLLISION',
        a: prevNfkc,
        b: p,
        reason: `Unicode NFKC collision between '${prevNfkc}' and '${p}'`,
      });
    } else if (!prevNfkc) {
      byNfkcFolded.set(nfkcFolded, p);
    }
  }

  const sorted = [...uniquePaths].sort(compareCodePoint);
  for (let i = 0; i < sorted.length; i += 1) {
    const prefix = `${sorted[i]}/`;
    for (let j = i + 1; j < sorted.length; j += 1) {
      if (sorted[j].startsWith(prefix)) {
        collisions.push({
          code: 'DIRECTORY_PREFIX_OVERLAP',
          a: sorted[i],
          b: sorted[j],
          reason: `directory prefix overlap between '${sorted[i]}' and '${sorted[j]}'`,
        });
      } else {
        break;
      }
    }
  }

  return collisions;
}

/**
 * Expands a blueprint write-path token like `C:golden_replay.rs` or `X:rust/seed_core/build.rs`.
 */
export function expandWriteToken(token) {
  if (typeof token !== 'string' || token.length < 3 || token[1] !== ':') {
    throw new Error(`Invalid blueprint write token: '${token}'`);
  }
  const prefix = token[0];
  if (!Object.prototype.hasOwnProperty.call(PREFIX_MAP, prefix)) {
    throw new Error(`Unknown blueprint write prefix '${prefix}:' in token '${token}'`);
  }
  const rel = token.slice(2);
  const expanded = `${PREFIX_MAP[prefix]}${rel}`;
  const check = validateSafeRelativePath(expanded);
  if (!check.ok) {
    throw new Error(`Unsafe expanded write path from token '${token}': ${check.reason}`);
  }
  return expanded;
}

/**
 * Computes section 3.2 exact test/fixture paths and commands granted by acceptance codes.
 */
export function expandAcceptanceSpec(ticket, codes) {
  const k = ticket.toLowerCase();
  const testPaths = [];
  const fixturePaths = [];
  const commands = [];

  for (let i = 0; i < codes.length; i += 1) {
    const code = codes[i];
    if (code === 'C') {
      const testPath = `rust/seed_core/tests/wp_${k}.rs`;
      testPaths.push(testPath);
      commands.push({
        ticket,
        code: 'C',
        mode: 'headless',
        testPath,
        command: `cargo test --locked --manifest-path rust/Cargo.toml -p seed_core --test wp_${k}`,
        argv: ['cargo', 'test', '--locked', '--manifest-path', 'rust/Cargo.toml', '-p', 'seed_core', '--test', `wp_${k}`],
      });
    } else if (code === 'J') {
      const testPath = `tests/seed-${k}.test.js`;
      const fixturePath = `rust/seed_core/fixtures/native/${k}.json`;
      testPaths.push(testPath);
      fixturePaths.push(fixturePath);
      commands.push({
        ticket,
        code: 'J',
        mode: 'headless',
        testPath,
        fixturePath,
        command: `node --test --test-concurrency=1 tests/seed-${k}.test.js`,
        argv: [process.execPath, '--test', '--test-concurrency=1', `tests/seed-${k}.test.js`],
      });
    } else if (code === 'H') {
      const testPath = `godot/tests/wp_${k}.gd`;
      testPaths.push(testPath);
      commands.push({
        ticket,
        code: 'H',
        mode: 'headless',
        testPath,
        command: `godot --headless --path godot --script res://tests/wp_${k}.gd`,
        argv: ['godot', '--headless', '--path', 'godot', '--script', `res://tests/wp_${k}.gd`],
      });
    } else if (code === 'M') {
      const testPath = `godot/tests/live_${k}.gd`;
      testPaths.push(testPath);
      commands.push({
        ticket,
        code: 'M',
        mode: 'live',
        testPath,
        command: `godot --path godot --script res://tests/live_${k}.gd -- --case ${k}`,
        argv: ['godot', '--path', 'godot', '--script', `res://tests/live_${k}.gd`, '--', '--case', k],
      });
    } else {
      throw new Error(`Unsupported acceptance code '${code}' for ticket '${ticket}'`);
    }
  }

  return { testPaths, fixturePaths, commands };
}

function classifyMilestone(wave) {
  if (wave.startsWith('2')) return 'M2';
  if (wave.startsWith('3')) return 'M3';
  if (wave.startsWith('4')) return 'M4';
  if (wave.startsWith('R')) return 'R';
  return 'UNKNOWN';
}

/**
 * Parses all seat rows matching `^\| (?:[234][0-9]{2}|R[0-9]{2})[AB] \|` from blueprint markdown.
 */
export function parseBlueprintSeats(markdownText) {
  const lines = String(markdownText).split(/\r?\n/);
  const seats = [];
  const seenTickets = new Set();

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!SEAT_ROW_RE.test(line)) continue;
    const rawCols = line.split('|');
    if (rawCols.length < 6) {
      throw new Error(`Malformed blueprint seat row at line ${i + 1}: ${line}`);
    }
    const ticket = rawCols[1].trim();
    const writeCol = rawCols[2].trim();
    const specCol = rawCols[3].trim();
    const acceptCol = rawCols[4].trim();

    if (seenTickets.has(ticket)) {
      throw new Error(`Duplicate ticket '${ticket}' in blueprint table`);
    }
    seenTickets.add(ticket);

    const wave = ticket.slice(0, -1);
    const seat = ticket.slice(-1);
    const writeTokens = writeCol.split(/\s+/).filter(Boolean);
    if (writeTokens.length === 0) {
      throw new Error(`Ticket '${ticket}' has empty writePaths`);
    }
    const writePaths = writeTokens.map(expandWriteToken);

    const codeMatch = acceptCol.match(ACCEPTANCE_CODE_RE);
    if (!codeMatch) {
      throw new Error(`Ticket '${ticket}' missing section 3.2 acceptance code prefix: ${acceptCol}`);
    }
    const acceptanceCodes = codeMatch[1].split('+');
    const { testPaths, fixturePaths, commands } = expandAcceptanceSpec(ticket, acceptanceCodes);
    const allAllowedPaths = [...new Set([...writePaths, ...testPaths, ...fixturePaths])].sort(compareCodePoint);

    seats.push({
      ticket,
      wave,
      seat,
      milestone: classifyMilestone(wave),
      writeTokens,
      writePaths,
      acceptanceCodes,
      testPaths,
      fixturePaths,
      allAllowedPaths,
      commands,
      spec: specCol,
      acceptanceSpec: acceptCol,
    });
  }

  return seats;
}

export function loadBlueprintSeats(baseDir = DEFAULT_BASE_DIR) {
  const bpPath = path.join(path.resolve(baseDir), BLUEPRINT_REL_PATH);
  if (!fs.existsSync(bpPath)) {
    throw new Error(`Master blueprint not found at ${bpPath}`);
  }
  const md = fs.readFileSync(bpPath, 'utf8');
  return parseBlueprintSeats(md);
}

/**
 * Filters parsed blueprint seats cumulatively up through a wave (e.g. `201`, `216`, `414`, `R04`)
 * or a specific ticket (e.g. `201B`, `R04B`).
 */
export function filterSeatsThrough(seats, through) {
  if (!through) return [...seats];
  const target = String(through).trim().toUpperCase();
  const isTicket = /^(?:[234][0-9]{2}|R[0-9]{2})[AB]$/.test(target);
  const isWave = /^(?:[234][0-9]{2}|R[0-9]{2})$/.test(target);

  if (!isTicket && !isWave) {
    throw new Error(`Invalid --through target '${through}': expected wave (e.g. 201, 216, R04) or ticket (e.g. 201B)`);
  }

  let endIdx = -1;
  for (let i = 0; i < seats.length; i += 1) {
    if (isTicket && seats[i].ticket === target) {
      endIdx = i;
      break;
    }
    if (isWave && seats[i].wave === target) {
      endIdx = i;
    }
  }
  if (endIdx < 0) {
    throw new Error(`--through target '${through}' not found in blueprint table`);
  }
  return seats.slice(0, endIdx + 1);
}

/**
 * Builds ordered command list for selected seats.
 * `mode`: `'all' | 'headless' | 'live'`.
 */
export function buildCommandPlan(seats, { mode = 'all' } = {}) {
  const modeOrder = mode === 'headless'
    ? ['J', 'C', 'H']
    : mode === 'live'
      ? ['M']
      : ['J', 'C', 'H', 'M'];
  const commands = [];
  for (let i = 0; i < seats.length; i += 1) {
    const seat = seats[i];
    const byCode = new Map(seat.commands.map((c) => [c.code, c]));
    for (let j = 0; j < modeOrder.length; j += 1) {
      const entry = byCode.get(modeOrder[j]);
      if (entry) {
        commands.push(entry);
      }
    }
  }
  return commands;
}

function normalizeManifestFiles(rawFiles) {
  if (rawFiles === undefined || rawFiles === null) return [];
  if (Array.isArray(rawFiles)) {
    return rawFiles.map((item) => {
      if (typeof item === 'string') {
        return { path: item, status: 'modified', sha256: null, oldPath: null };
      }
      if (item && typeof item === 'object') {
        return {
          path: item.path ?? item.file ?? '',
          status: item.status ?? 'modified',
          sha256: item.sha256 ?? item.hash ?? null,
          bytes: item.bytes ?? null,
          oldPath: item.oldPath ?? item.from ?? null,
        };
      }
      return { path: '', status: 'invalid', sha256: null, oldPath: null };
    });
  }
  if (typeof rawFiles === 'object') {
    return Object.entries(rawFiles).map(([p, meta]) => {
      if (typeof meta === 'string') {
        return { path: p, status: 'modified', sha256: meta, oldPath: null };
      }
      if (meta && typeof meta === 'object') {
        return {
          path: p,
          status: meta.status ?? 'modified',
          sha256: meta.sha256 ?? meta.hash ?? null,
          bytes: meta.bytes ?? null,
          oldPath: meta.oldPath ?? meta.from ?? null,
        };
      }
      return { path: p, status: 'modified', sha256: null, oldPath: null };
    });
  }
  return [];
}

function validateFixtureFile(absPath, relPath, expectedHash = null) {
  const issues = [];
  if (!fs.existsSync(absPath)) {
    issues.push({
      code: 'MISSING_FIXTURE',
      path: relPath,
      reason: `required fixture file is missing: ${relPath}`,
    });
    return { ok: false, path: relPath, issues };
  }
  let raw;
  try {
    raw = fs.readFileSync(absPath, 'utf8');
  } catch (err) {
    issues.push({
      code: 'FIXTURE_READ_ERROR',
      path: relPath,
      reason: `cannot read fixture ${relPath}: ${err.message}`,
    });
    return { ok: false, path: relPath, issues };
  }
  const actualSha = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
  if (expectedHash && actualSha.toLowerCase() !== String(expectedHash).toLowerCase()) {
    issues.push({
      code: 'FIXTURE_HASH_MISMATCH',
      path: relPath,
      expected: expectedHash,
      actual: actualSha,
      reason: `fixture SHA-256 mismatch for ${relPath}: expected ${expectedHash}, got ${actualSha}`,
    });
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    issues.push({
      code: 'FIXTURE_INVALID_JSON',
      path: relPath,
      reason: `invalid JSON in fixture ${relPath}: ${err.message}`,
    });
    return { ok: false, path: relPath, sha256: actualSha, issues };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    issues.push({
      code: 'FIXTURE_INVALID_ROOT',
      path: relPath,
      reason: `fixture root must be a JSON object: ${relPath}`,
    });
    return { ok: false, path: relPath, sha256: actualSha, issues };
  }

  const moduleName = parsed.module;
  const status = typeof parsed.status === 'string' ? parsed.status.trim().toLowerCase() : '';
  const cases = Array.isArray(parsed.cases) ? parsed.cases : null;

  if (typeof moduleName !== 'string' || moduleName.trim().length === 0) {
    issues.push({
      code: 'FIXTURE_MISSING_MODULE',
      path: relPath,
      reason: `fixture missing non-empty 'module' field: ${relPath}`,
    });
  }
  if (status !== 'recorded' && status !== 'skipped') {
    issues.push({
      code: 'FIXTURE_INVALID_STATUS',
      path: relPath,
      reason: `fixture has unsupported status '${parsed.status}' in ${relPath}`,
    });
  }
  if (!cases) {
    issues.push({
      code: 'FIXTURE_MISSING_CASES',
      path: relPath,
      reason: `fixture missing 'cases' array in ${relPath}`,
    });
  } else if (status === 'recorded') {
    if (cases.length === 0) {
      issues.push({
        code: 'FIXTURE_ZERO_CASES',
        path: relPath,
        reason: `recorded fixture has zero cases: ${relPath}`,
      });
    }
    const seenIds = new Set();
    for (let i = 0; i < cases.length; i += 1) {
      const c = cases[i];
      const cid = c && (c.caseId ?? c.case_id);
      if (typeof cid !== 'string' || cid.trim().length === 0) {
        issues.push({
          code: 'FIXTURE_EMPTY_CASE_ID',
          path: relPath,
          reason: `fixture case[${i}] has empty caseId in ${relPath}`,
        });
      } else if (seenIds.has(cid)) {
        issues.push({
          code: 'FIXTURE_DUPLICATE_CASE_ID',
          path: relPath,
          reason: `fixture has duplicate caseId '${cid}' in ${relPath}`,
        });
      } else {
        seenIds.add(cid);
      }
      if (!c || c.expected === undefined || c.expected === null) {
        issues.push({
          code: 'FIXTURE_MISSING_EXPECTED',
          path: relPath,
          reason: `fixture case '${cid || i}' missing expected payload in ${relPath}`,
        });
      }
    }
  } else if (status === 'skipped') {
    if (cases.length > 0) {
      issues.push({
        code: 'SKIPPED_FIXTURE_HAS_CASES',
        path: relPath,
        reason: `skipped fixture must have 0 cases: ${relPath}`,
      });
    }
    const skipReason = parsed.skipReason ?? parsed.skip_reason ?? parsed.reason;
    if (typeof skipReason !== 'string' || skipReason.trim().length === 0) {
      issues.push({
        code: 'SKIPPED_FIXTURE_NO_REASON',
        path: relPath,
        reason: `skipped fixture must specify skipReason: ${relPath}`,
      });
    }
  }

  return {
    ok: issues.length === 0,
    path: relPath,
    module: moduleName || null,
    status: status || null,
    caseCount: cases ? cases.length : 0,
    sha256: actualSha,
    issues,
  };
}

function runSerialCommands(baseDir, commands) {
  const results = [];
  let allPassed = true;
  for (let i = 0; i < commands.length; i += 1) {
    const cmd = commands[i];
    const testAbs = path.join(baseDir, cmd.testPath);
    if (!fs.existsSync(testAbs)) {
      allPassed = false;
      results.push({
        ticket: cmd.ticket,
        code: cmd.code,
        command: cmd.command,
        status: 'missing_test',
        exitCode: 1,
        error: `required test file not found: ${cmd.testPath}`,
      });
      continue;
    }

    const res = spawnSync(cmd.argv[0], cmd.argv.slice(1), {
      cwd: baseDir,
      encoding: 'utf8',
      timeout: 120000,
    });

    if (res.error) {
      allPassed = false;
      results.push({
        ticket: cmd.ticket,
        code: cmd.code,
        command: cmd.command,
        status: 'untested',
        exitCode: 1,
        error: `failed to launch '${cmd.argv[0]}': ${res.error.message}`,
      });
      continue;
    }

    const exitCode = typeof res.status === 'number' ? res.status : 1;
    const passed = exitCode === 0;
    if (!passed) allPassed = false;
    results.push({
      ticket: cmd.ticket,
      code: cmd.code,
      command: cmd.command,
      status: passed ? 'passed' : 'failed',
      exitCode,
      error: passed ? null : (res.stderr || res.stdout || `exit code ${exitCode}`).trim().slice(0, 500),
    });
  }
  return { ok: allPassed, results };
}

/**
 * Primary programmatic entry point (`inspectDelivery(base, through, manifest, options)`).
 */
export function inspectDelivery(base = DEFAULT_BASE_DIR, through = null, manifest = null, options = {}) {
  const resolvedBase = path.resolve(base || DEFAULT_BASE_DIR);
  const errors = [];
  const warnings = [];

  let allSeats;
  try {
    allSeats = loadBlueprintSeats(resolvedBase);
  } catch (err) {
    return {
      ok: false,
      base: resolvedBase,
      through,
      blueprint: { totalSeats: 0, totalWaves: 0 },
      scope: { waves: [], tickets: [], allowedPaths: [] },
      manifestCheck: null,
      fixtureCheck: { ok: false, checked: [] },
      commands: [],
      execution: null,
      errors: [{ code: 'BLUEPRINT_PARSE_ERROR', reason: err.message }],
      warnings,
    };
  }

  const uniqueWaves = [...new Set(allSeats.map((s) => s.wave))];
  const seatByTicket = new Map(allSeats.map((s) => [s.ticket, s]));

  // Verify blueprint table itself has zero internal case/Unicode/prefix collisions
  const allBlueprintPaths = [];
  for (let i = 0; i < allSeats.length; i += 1) {
    allBlueprintPaths.push(...allSeats[i].allAllowedPaths);
  }
  const bpCollisions = detectPathCollisions(allBlueprintPaths);
  for (let i = 0; i < bpCollisions.length; i += 1) {
    errors.push(bpCollisions[i]);
  }

  let scopedSeats = allSeats;
  if (through) {
    try {
      scopedSeats = filterSeatsThrough(allSeats, through);
    } catch (err) {
      errors.push({ code: 'INVALID_THROUGH', reason: err.message });
      scopedSeats = [];
    }
  }

  // Load manifest if provided as path or object
  let manifestObj = null;
  if (typeof manifest === 'string' && manifest.trim().length > 0) {
    const manifestPath = path.isAbsolute(manifest)
      ? manifest
      : path.resolve(resolvedBase, manifest);
    if (!fs.existsSync(manifestPath)) {
      errors.push({
        code: 'MANIFEST_NOT_FOUND',
        path: manifestPath,
        reason: `manifest file not found: ${manifestPath}`,
      });
    } else {
      try {
        manifestObj = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      } catch (err) {
        errors.push({
          code: 'MANIFEST_INVALID_JSON',
          path: manifestPath,
          reason: `failed to parse manifest JSON: ${err.message}`,
        });
      }
    }
  } else if (manifest && typeof manifest === 'object') {
    manifestObj = manifest;
  }

  let activeSeats = scopedSeats;
  let manifestCheck = null;
  const fixtureReports = [];

  if (manifestObj) {
    const assignedRaw = Array.isArray(manifestObj.assigned)
      ? manifestObj.assigned
      : (Array.isArray(manifestObj.tickets) ? manifestObj.tickets : []);
    const completedRaw = Array.isArray(manifestObj.completed)
      ? manifestObj.completed
      : (Array.isArray(manifestObj.tickets) ? manifestObj.tickets : []);
    const pendingRaw = Array.isArray(manifestObj.pending) ? manifestObj.pending : [];
    const ticketsRaw = Array.isArray(manifestObj.tickets) ? manifestObj.tickets : null;

    const assignedSet = new Set(assignedRaw.map((t) => String(t).trim().toUpperCase()));
    const completedSet = new Set(completedRaw.map((t) => String(t).trim().toUpperCase()));
    const pendingSet = new Set(pendingRaw.map((t) => String(t).trim().toUpperCase()));

    if (assignedSet.size === 0 && completedSet.size === 0) {
      errors.push({
        code: 'MANIFEST_EMPTY_TICKETS',
        reason: 'manifest must specify non-empty tickets or assigned/completed seats',
      });
    }

    // Check unknown tickets
    for (const t of new Set([...assignedSet, ...completedSet, ...pendingSet])) {
      if (!seatByTicket.has(t)) {
        errors.push({
          code: 'UNKNOWN_TICKET',
          ticket: t,
          reason: `manifest references unknown blueprint ticket '${t}'`,
        });
      }
    }

    // Check completed ∩ pending == ∅
    for (const t of completedSet) {
      if (pendingSet.has(t)) {
        errors.push({
          code: 'TICKET_PARTITION_OVERLAP',
          ticket: t,
          reason: `ticket '${t}' appears in both completed and pending`,
        });
      }
    }

    // Check completed ∪ pending == assigned
    const unionSet = new Set([...completedSet, ...pendingSet]);
    const missingFromUnion = [...assignedSet].filter((t) => !unionSet.has(t));
    const extraInUnion = [...unionSet].filter((t) => !assignedSet.has(t));
    if (missingFromUnion.length > 0 || extraInUnion.length > 0) {
      errors.push({
        code: 'TICKET_PARTITION_MISMATCH',
        missing: missingFromUnion,
        extra: extraInUnion,
        reason: `completed U pending != assigned (missing=[${missingFromUnion.join(',')}], extra=[${extraInUnion.join(',')}])`,
      });
    }

    // If manifest.tickets is explicitly provided alongside completed, check equality
    if (ticketsRaw !== null) {
      const ticketSet = new Set(ticketsRaw.map((t) => String(t).trim().toUpperCase()));
      const missingInTickets = [...completedSet].filter((t) => !ticketSet.has(t));
      const extraInTickets = [...ticketSet].filter((t) => !completedSet.has(t));
      if (missingInTickets.length > 0 || extraInTickets.length > 0) {
        errors.push({
          code: 'MANIFEST_TICKETS_MISMATCH',
          reason: `set(manifest.tickets) != set(completed)`,
        });
      }
    }

    // Validate baseSha if present
    if (manifestObj.baseSha !== undefined && manifestObj.baseSha !== null) {
      if (typeof manifestObj.baseSha !== 'string' || !GIT_SHA_RE.test(manifestObj.baseSha)) {
        errors.push({
          code: 'INVALID_BASE_SHA',
          value: manifestObj.baseSha,
          reason: `manifest.baseSha must be a 40-char hex git SHA, got '${manifestObj.baseSha}'`,
        });
      } else if (options.expectedBaseSha && manifestObj.baseSha !== options.expectedBaseSha) {
        errors.push({
          code: 'BASE_SHA_MISMATCH',
          expected: options.expectedBaseSha,
          actual: manifestObj.baseSha,
          reason: `manifest.baseSha '${manifestObj.baseSha}' does not match expected '${options.expectedBaseSha}'`,
        });
      }
    }

    // Build exact write-lock set for completed tickets
    const manifestSeats = [...completedSet]
      .map((t) => seatByTicket.get(t))
      .filter(Boolean);
    const allowedLockSet = new Set();
    for (let i = 0; i < manifestSeats.length; i += 1) {
      for (const p of manifestSeats[i].allAllowedPaths) {
        allowedLockSet.add(p);
      }
    }

    // Collect all declared file paths (manifest.files + manifest.changes)
    const fileEntries = normalizeManifestFiles(manifestObj.files);
    if (manifestObj.changes && typeof manifestObj.changes === 'object') {
      const c = manifestObj.changes;
      for (const p of [...(c.added || []), ...(c.modified || []), ...(c.deleted || []), ...(c.untracked || [])]) {
        fileEntries.push({ path: p, status: 'changed', sha256: null, oldPath: null });
      }
      for (const r of c.renamed || []) {
        if (r && typeof r === 'object') {
          fileEntries.push({ path: r.to || '', status: 'renamed', sha256: null, oldPath: r.from || '' });
        }
      }
    }

    const declaredPaths = [];
    for (let i = 0; i < fileEntries.length; i += 1) {
      const entry = fileEntries[i];
      const pathsToCheck = entry.oldPath ? [entry.oldPath, entry.path] : [entry.path];
      for (let j = 0; j < pathsToCheck.length; j += 1) {
        const candidate = pathsToCheck[j];
        const safe = validateSafeRelativePath(candidate, resolvedBase);
        if (!safe.ok) {
          errors.push({
            code: safe.code,
            path: candidate,
            reason: safe.reason,
          });
          continue;
        }
        declaredPaths.push(candidate);
        if (!allowedLockSet.has(candidate)) {
          errors.push({
            code: 'OUT_OF_LOCK_PATH',
            path: candidate,
            reason: `path '${candidate}' is outside the write lock for completed tickets [${[...completedSet].join(', ')}]`,
          });
        }
      }

      if (entry.status !== 'deleted' && entry.path && validateSafeRelativePath(entry.path, resolvedBase).ok) {
        const absFile = path.join(resolvedBase, entry.path);
        if (!fs.existsSync(absFile)) {
          errors.push({
            code: 'MISSING_DELIVERY_FILE',
            path: entry.path,
            reason: `declared delivery file does not exist on disk: ${entry.path}`,
          });
        } else if (entry.sha256 !== null && entry.sha256 !== undefined) {
          if (typeof entry.sha256 !== 'string' || !SHA256_HEX_RE.test(entry.sha256)) {
            errors.push({
              code: 'INVALID_SHA256_FORMAT',
              path: entry.path,
              reason: `invalid SHA-256 hex for '${entry.path}': '${entry.sha256}'`,
            });
          } else {
            const actualSha = sha256File(absFile);
            if (actualSha.toLowerCase() !== entry.sha256.toLowerCase()) {
              errors.push({
                code: 'SHA256_MISMATCH',
                path: entry.path,
                expected: entry.sha256,
                actual: actualSha,
                reason: `SHA-256 mismatch for '${entry.path}': expected ${entry.sha256}, got ${actualSha}`,
              });
            }
          }
        }
      }
    }

    const manifestCollisions = detectPathCollisions(declaredPaths);
    for (let i = 0; i < manifestCollisions.length; i += 1) {
      errors.push(manifestCollisions[i]);
    }

    // Check required native fixtures for completed J seats
    const requireFixtures = options.requireFixtures !== false;
    if (requireFixtures) {
      for (let i = 0; i < manifestSeats.length; i += 1) {
        const seat = manifestSeats[i];
        for (let j = 0; j < seat.fixturePaths.length; j += 1) {
          const relFix = seat.fixturePaths[j];
          const absFix = path.join(resolvedBase, relFix);
          const expectedHash = manifestObj.fixtureHashes && manifestObj.fixtureHashes[relFix]
            ? manifestObj.fixtureHashes[relFix]
            : null;
          const report = validateFixtureFile(absFix, relFix, expectedHash);
          fixtureReports.push(report);
          for (const issue of report.issues) {
            errors.push(issue);
          }
        }
      }
    }

    // Also validate any explicit fixtures listed in manifest.fixtures
    if (Array.isArray(manifestObj.fixtures)) {
      for (let i = 0; i < manifestObj.fixtures.length; i += 1) {
        const item = manifestObj.fixtures[i];
        const relFix = typeof item === 'string' ? item : (item && item.path);
        const expectedHash = typeof item === 'object' && item ? (item.sha256 ?? null) : null;
        const safe = validateSafeRelativePath(relFix, resolvedBase);
        if (!safe.ok) {
          errors.push({ code: safe.code, path: relFix, reason: safe.reason });
          continue;
        }
        const report = validateFixtureFile(path.join(resolvedBase, relFix), relFix, expectedHash);
        fixtureReports.push(report);
        for (const issue of report.issues) {
          errors.push(issue);
        }
      }
    }

    activeSeats = manifestSeats;
    manifestCheck = {
      assigned: [...assignedSet].sort(compareCodePoint),
      completed: [...completedSet].sort(compareCodePoint),
      pending: [...pendingSet].sort(compareCodePoint),
      checkedFiles: fileEntries.length,
      allowedPaths: [...allowedLockSet].sort(compareCodePoint),
    };
  }

  // Optional golden directory validation
  if (options.checkGoldenDir) {
    const goldenDir = path.isAbsolute(options.checkGoldenDir)
      ? options.checkGoldenDir
      : path.join(resolvedBase, options.checkGoldenDir);
    if (!fs.existsSync(goldenDir)) {
      errors.push({
        code: 'MISSING_GOLDEN_DIR',
        path: goldenDir,
        reason: `golden fixture directory not found: ${goldenDir}`,
      });
    } else {
      const files = fs.readdirSync(goldenDir).filter((f) => f.endsWith('.json')).sort(compareCodePoint);
      if (files.length === 0) {
        errors.push({
          code: 'EMPTY_GOLDEN_DIR',
          path: goldenDir,
          reason: `golden fixture directory contains zero JSON files: ${goldenDir}`,
        });
      }
      for (let i = 0; i < files.length; i += 1) {
        const absFix = path.join(goldenDir, files[i]);
        const relFix = path.relative(resolvedBase, absFix).replace(/\\/g, '/');
        const report = validateFixtureFile(absFix, relFix);
        fixtureReports.push(report);
        for (const issue of report.issues) {
          errors.push(issue);
        }
      }
    }
  }

  const commandSeats = manifestObj ? activeSeats : scopedSeats;
  const cmdMode = options.runMode === 'headless'
    ? 'headless'
    : options.runMode === 'live'
      ? 'live'
      : 'all';
  const commands = buildCommandPlan(commandSeats, { mode: cmdMode });

  let execution = null;
  if (options.runMode === 'headless' || options.runMode === 'live') {
    execution = runSerialCommands(resolvedBase, commands);
    if (!execution.ok) {
      for (const r of execution.results) {
        if (r.status !== 'passed') {
          errors.push({
            code: r.status === 'missing_test' ? 'MISSING_TEST_FILE' : 'COMMAND_FAILED',
            ticket: r.ticket,
            command: r.command,
            reason: r.error || `command failed with exit code ${r.exitCode}`,
          });
        }
      }
    }
  }

  const scopeAllowedPaths = [...new Set(commandSeats.flatMap((s) => s.allAllowedPaths))].sort(compareCodePoint);

  return {
    ok: errors.length === 0,
    base: resolvedBase,
    through: through || null,
    blueprint: {
      totalSeats: allSeats.length,
      totalWaves: uniqueWaves.length,
    },
    scope: {
      waves: [...new Set(commandSeats.map((s) => s.wave))],
      tickets: commandSeats.map((s) => s.ticket),
      allowedPaths: scopeAllowedPaths,
    },
    manifestCheck,
    fixtureCheck: {
      ok: fixtureReports.every((r) => r.ok),
      checked: fixtureReports,
    },
    commands,
    execution,
    errors,
    warnings,
  };
}

function parseCliArgs(argv) {
  const opts = {
    base: DEFAULT_BASE_DIR,
    through: null,
    manifest: null,
    listCommands: false,
    headless: false,
    live: false,
    json: false,
    checkGoldenDir: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base') {
      const next = argv[i + 1];
      if (!next) throw new Error('Missing value for --base');
      opts.base = path.resolve(process.cwd(), next);
      i += 1;
    } else if (arg.startsWith('--base=')) {
      opts.base = path.resolve(process.cwd(), arg.slice('--base='.length));
    } else if (arg === '--through') {
      const next = argv[i + 1];
      if (!next) throw new Error('Missing value for --through');
      opts.through = next;
      i += 1;
    } else if (arg.startsWith('--through=')) {
      opts.through = arg.slice('--through='.length);
    } else if (arg === '--manifest') {
      const next = argv[i + 1];
      if (!next) throw new Error('Missing value for --manifest');
      opts.manifest = next;
      i += 1;
    } else if (arg.startsWith('--manifest=')) {
      opts.manifest = arg.slice('--manifest='.length);
    } else if (arg === '--check-golden') {
      opts.checkGoldenDir = 'rust/seed_core/fixtures/golden';
    } else if (arg.startsWith('--check-golden=')) {
      opts.checkGoldenDir = arg.slice('--check-golden='.length);
    } else if (arg === '--list-commands') {
      opts.listCommands = true;
    } else if (arg === '--headless') {
      opts.headless = true;
    } else if (arg === '--live') {
      opts.live = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  if (opts.headless && opts.live) {
    throw new Error('--headless and --live cannot be combined in a single invocation');
  }
  return opts;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  let cli;
  try {
    cli = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    process.stderr.write(`check-seed-delivery error: ${err.message}\n`);
    process.exit(2);
  }

  const runMode = cli.listCommands
    ? (cli.headless ? 'headless' : cli.live ? 'live' : 'all')
    : (cli.headless ? 'headless' : cli.live ? 'live' : null);

  const report = inspectDelivery(cli.base, cli.through, cli.manifest, {
    runMode: cli.listCommands ? null : runMode,
    checkGoldenDir: cli.checkGoldenDir,
  });

  if (cli.listCommands && !cli.json) {
    const modeFilter = cli.headless ? 'headless' : cli.live ? 'live' : 'all';
    const cmds = modeFilter === 'all'
      ? report.commands
      : report.commands.filter((c) => c.mode === modeFilter);
    for (let i = 0; i < cmds.length; i += 1) {
      process.stdout.write(`[${cmds[i].ticket}:${cmds[i].code}] ${cmds[i].command}\n`);
    }
    process.exit(report.ok ? 0 : 1);
  }

  if (cli.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    process.exit(report.ok ? 0 : 1);
  }

  process.stdout.write(
    `check-seed-delivery: ok=${report.ok} seats=${report.blueprint.totalSeats} waves=${report.blueprint.totalWaves} scoped=${report.scope.tickets.length} errors=${report.errors.length}\n`
  );
  for (let i = 0; i < report.errors.length; i += 1) {
    const e = report.errors[i];
    process.stderr.write(`  [ERROR ${e.code}] ${e.reason}\n`);
  }
  process.exit(report.ok ? 0 : 1);
}
