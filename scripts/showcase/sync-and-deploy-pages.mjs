#!/usr/bin/env node
/**
 * @file scripts/showcase/sync-and-deploy-pages.mjs
 * Deterministic 1-Command Showcase Intake, Metrics Sync, Build & Pages Deploy Pipeline.
 *
 * Automates the full showcase update workflow:
 *   1. Auto-detects enabled packs with stale `descriptorMetrics.json`
 *   2. Re-stamps ONLY stale packs (skipped/failed in `--check-only` read-only mode)
 *   3. Validates metric-backed packs via `scripts/engineering/check-pack-imports.mjs --require-metrics`
 *   4. Rebuilds `dist-pages/` via `npm run build:pages`
 *   5. Verifies 100% of enabled manifest packs appear in `showcase-catalog-index-*.json` (zero silent drops)
 *   6. When `--previous <dir>` or `--deploy-gh-pages` is supplied:
 *      - Runs `carry-forward-pages-assets.mjs --keep 2`
 *      - Preserves `.nojekyll`, `3d-pilot-viewer.html`, and `pilot-3d/`
 *   7. Verifies `tests/showcase-all-packs-load.test.js` (8/8 PASS)
 *
 * Usage:
 *   npm run showcase:sync -- --check-only
 *   npm run showcase:sync
 *   npm run showcase:sync -- --previous <gh-pages-dir> [--keep 2]
 *   npm run showcase:sync -- --deploy-gh-pages [--push]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { PackRegistry } from '../../src/content/packs/PackRegistry.js';
import { packSources } from '../../src/core/asset_runtime/PackSources.js';
import {
  computeEntryInputDigest,
  computePackSourceSummary,
  inspectPackImports,
} from '../engineering/lib/pack-imports.mjs';
import { carryForwardPagesAssets } from '../build/carry-forward-pages-assets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
const METRICS_FILENAME = 'descriptorMetrics.json';
const PRESERVED_PAGES_ITEMS = Object.freeze(['.nojekyll', '3d-pilot-viewer.html', 'pilot-3d']);

const USAGE = [
  'Usage: node scripts/showcase/sync-and-deploy-pages.mjs [options]',
  '  --check-only         Read-only verification (fail if any descriptorMetrics.json is stale)',
  '  --previous <dir>     Previous gh-pages directory for carry-forward & preserved files',
  '  --deploy-gh-pages    Stage gh-pages worktree, carry forward chunks, sync & commit locally',
  '  --push               Push updated gh-pages commit to origin (only with --deploy-gh-pages)',
  '  --out <dir>          Build output directory (default: dist-pages)',
  '  --keep <n>           Deploy generations to carry forward (default: 2)',
  '  --skip-build         Skip npm run build:pages and validate existing output directory',
  '  --skip-tests         Skip tests/showcase-all-packs-load.test.js verification',
  '  --json               Emit machine-readable JSON summary to stdout',
  '  --help               Show this help text',
].join('\n');

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function loadEnabledPackRecords(root, manifestPath = null) {
  const absRoot = path.resolve(root);
  const absManifest = manifestPath
    ? path.resolve(manifestPath)
    : path.join(absRoot, 'src/content/packs/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(absManifest, 'utf8'));
  const registry = new PackRegistry({
    manifest,
    baseUrl: pathToFileURL(absManifest).href,
  });
  const records = packSources(registry);
  return {
    absRoot,
    absManifest,
    packsRoot: path.dirname(absManifest),
    manifest,
    records,
  };
}

/**
 * Fast, read-only scan of all enabled packs to detect which `descriptorMetrics.json`
 * files are valid, stale (source digest drift or schema/row issues), or absent.
 */
export function scanDescriptorMetricsStatus({ root = DEFAULT_REPO_ROOT, manifestPath = null } = {}) {
  const { absRoot, packsRoot, records } = loadEnabledPackRecords(root, manifestPath);
  const validPacks = [];
  const stalePacks = [];
  const missingPacks = [];

  for (let i = 0; i < records.length; i += 1) {
    const rec = records[i];
    const packDir = path.dirname(path.resolve(packsRoot, rec.modulePath));
    const metricsPath = path.join(packDir, METRICS_FILENAME);
    if (!fs.existsSync(metricsPath)) {
      missingPacks.push(rec.packId);
      continue;
    }

    const sourceSummary = computePackSourceSummary(rec, {
      repoRoot: absRoot,
      packsRoot,
    });

    let parsed = null;
    let reason = null;
    try {
      parsed = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
    } catch (err) {
      reason = `invalid_json: ${err instanceof Error ? err.message : String(err)}`;
    }

    if (!reason) {
      if (!parsed || typeof parsed !== 'object' || parsed.version !== 1 || parsed.packId !== rec.packId || !Array.isArray(parsed.rows)) {
        reason = 'invalid_schema';
      } else if (!sourceSummary.ok || !sourceSummary.sourceDigest) {
        reason = sourceSummary.reason || 'source_summary_failed';
      } else {
        let staleCount = 0;
        let prevId = null;
        let unsorted = false;
        for (let r = 0; r < parsed.rows.length; r += 1) {
          const row = parsed.rows[r];
          if (!row || typeof row.id !== 'string' || !row.id) {
            reason = 'invalid_row';
            break;
          }
          if (prevId !== null && compareStrings(prevId, row.id) > 0) {
            unsorted = true;
          }
          prevId = row.id;
          const expectedDigest = computeEntryInputDigest(sourceSummary, row.id);
          if (row.inputDigest !== expectedDigest) {
            staleCount += 1;
          }
        }
        if (!reason && (staleCount > 0 || unsorted)) {
          reason = unsorted ? 'unsorted_rows' : `stale_input_digest(${staleCount})`;
        }
      }
    }

    if (reason) {
      stalePacks.push({
        packId: rec.packId,
        metricsPath,
        reason,
      });
    } else {
      validPacks.push({
        packId: rec.packId,
        metricsPath,
      });
    }
  }

  return {
    totalEnabled: records.length,
    trackedCount: validPacks.length + stalePacks.length,
    validPacks,
    stalePacks,
    missingPacks,
  };
}

/**
 * Re-stamp ONLY stale packs.
 * Fast path (lossless): when only `inputDigest` drifted or rows were unsorted,
 * update `inputDigest` in place while preserving pack-specific metadata inside
 * `row.metrics` (e.g. `mastercraftMeta`, `verifiedColors`, `verifiedVertices`,
 * narrative zero-metrics, and schema shape), then verify with
 * `check-pack-imports.mjs --require-metrics`.
 * Fallback path: if the pack has missing/extra rows, invalid schema, or actual
 * metrics drift, run dual-LOD measurement (`--measure`) and preserve any
 * pack-specific custom keys from existing rows before writing.
 */
export function restampStalePacks({
  root = DEFAULT_REPO_ROOT,
  stalePacks = [],
  manifestPath = null,
} = {}) {
  const absRoot = path.resolve(root);
  const cliPath = path.join(absRoot, 'scripts/engineering/check-pack-imports.mjs');
  const { packsRoot, records } = loadEnabledPackRecords(absRoot, manifestPath);
  const recordById = new Map(records.map((r) => [r.packId, r]));
  const restamped = [];
  const failed = [];

  for (let i = 0; i < stalePacks.length; i += 1) {
    const target = stalePacks[i];
    const rec = recordById.get(target.packId);
    let priorParsed = null;
    try {
      if (fs.existsSync(target.metricsPath)) {
        priorParsed = JSON.parse(fs.readFileSync(target.metricsPath, 'utf8'));
      }
    } catch {
      priorParsed = null;
    }

    const canFastDigestRestamp =
      Boolean(rec) &&
      priorParsed &&
      typeof priorParsed === 'object' &&
      priorParsed.version === 1 &&
      priorParsed.packId === target.packId &&
      Array.isArray(priorParsed.rows) &&
      priorParsed.rows.length > 0 &&
      (String(target.reason || '').startsWith('stale_input_digest') ||
        target.reason === 'unsorted_rows');

    if (canFastDigestRestamp) {
      const sourceSummary = computePackSourceSummary(rec, {
        repoRoot: absRoot,
        packsRoot,
      });
      if (sourceSummary.ok && sourceSummary.sourceDigest) {
        const updated = {
          version: 1,
          packId: target.packId,
          rows: [...priorParsed.rows]
            .sort((a, b) => compareStrings(String(a?.id || ''), String(b?.id || '')))
            .map((row) => ({
              ...row,
              inputDigest: computeEntryInputDigest(sourceSummary, row.id),
            })),
        };
        const tmpPath = `${target.metricsPath}.${process.pid}.tmp`;
        fs.writeFileSync(tmpPath, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
        fs.renameSync(tmpPath, target.metricsPath);

        const verify = inspectPackImports(target.packId, {
          cliPath,
          manifestPath: manifestPath || undefined,
          requireMetrics: true,
        });
        if (verify?.ok) {
          restamped.push({
            packId: target.packId,
            metricsPath: target.metricsPath,
            rowCount: updated.rows.length,
            mode: 'digest_preserve',
          });
          continue;
        }
      }
    }

    const probe = inspectPackImports(target.packId, {
      cliPath,
      manifestPath: manifestPath || undefined,
      measure: true,
    });
    const suggested = probe?.suggestedDescriptorMetrics;
    if (
      !suggested ||
      suggested.version !== 1 ||
      suggested.packId !== target.packId ||
      !Array.isArray(suggested.rows) ||
      suggested.rows.length === 0
    ) {
      failed.push({
        packId: target.packId,
        error: probe?.error || probe?.reason || 'failed_to_generate_suggested_metrics',
      });
      continue;
    }

    const priorRowById = new Map();
    if (Array.isArray(priorParsed?.rows)) {
      for (const r of priorParsed.rows) {
        if (r && typeof r.id === 'string') priorRowById.set(r.id, r);
      }
    }

    const merged = {
      ...suggested,
      rows: suggested.rows.map((row) => {
        const prev = priorRowById.get(row.id);
        if (!prev?.metrics || typeof prev.metrics !== 'object') return row;
        const nextMetrics = { ...row.metrics };
        if (!Object.prototype.hasOwnProperty.call(prev.metrics, 'bounds')) {
          delete nextMetrics.bounds;
        }
        for (const [k, val] of Object.entries(prev.metrics)) {
          if (!Object.prototype.hasOwnProperty.call(nextMetrics, k)) {
            nextMetrics[k] = val;
          }
        }
        return { ...row, metrics: nextMetrics };
      }),
    };

    const tmpPath = `${target.metricsPath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
    fs.renameSync(tmpPath, target.metricsPath);
    restamped.push({
      packId: target.packId,
      metricsPath: target.metricsPath,
      rowCount: merged.rows.length,
      mode: 'measured_merge',
    });
  }

  return {
    ok: failed.length === 0,
    restamped,
    failed,
  };
}

/**
 * Validate packs with `scripts/engineering/check-pack-imports.mjs --require-metrics`.
 */
export function validatePackMetricsWithCli({
  root = DEFAULT_REPO_ROOT,
  packIds = [],
  manifestPath = null,
  chunkSize = 10,
} = {}) {
  if (!Array.isArray(packIds) || packIds.length === 0) {
    return { ok: true, checkedCount: 0, failedPacks: [] };
  }
  const absRoot = path.resolve(root);
  const cliPath = path.join(absRoot, 'scripts/engineering/check-pack-imports.mjs');
  const failedPacks = [];

  for (let i = 0; i < packIds.length; i += chunkSize) {
    const slice = packIds.slice(i, i + chunkSize);
    const args = [cliPath, '--require-metrics', '--json'];
    if (manifestPath) {
      args.push('--manifest', path.resolve(manifestPath));
    }
    for (const id of slice) {
      args.push('--pack', id);
    }

    const run = spawnSync(process.execPath, args, {
      cwd: absRoot,
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    });

    if (run.status !== 0) {
      let parsed = null;
      try {
        parsed = JSON.parse(run.stdout || '{}');
      } catch {
        parsed = null;
      }
      if (parsed && Array.isArray(parsed.packs)) {
        for (const p of parsed.packs) {
          if (!p.ok) {
            failedPacks.push({
              packId: p.packId,
              status: p.descriptorMetrics?.status || p.reason || 'failed',
              violations: p.violations || [],
            });
          }
        }
      } else {
        failedPacks.push({
          packId: slice.join(','),
          status: `exit_${run.status}`,
          stderr: (run.stderr || '').slice(0, 600),
        });
      }
    }
  }

  return {
    ok: failedPacks.length === 0,
    checkedCount: packIds.length,
    failedPacks,
  };
}

/**
 * Verify that every enabled pack in `src/content/packs/manifest.json` appears in
 * the built `showcase-catalog-index-*.json` with non-zero entries and zero drops.
 */
export function verifyBuiltCatalogIndex({
  root = DEFAULT_REPO_ROOT,
  distDir = path.join(DEFAULT_REPO_ROOT, 'dist-pages'),
  manifestPath = null,
} = {}) {
  const { absManifest } = loadEnabledPackRecords(root, manifestPath);
  const manifest = JSON.parse(fs.readFileSync(absManifest, 'utf8'));
  const enabledPacks = (manifest.packs || []).filter((p) => p.enabled !== false);
  const absDist = path.resolve(distDir);
  const viewerHtmlPath = path.join(absDist, 'asset-viewer.html');

  if (!fs.existsSync(viewerHtmlPath)) {
    return {
      ok: false,
      reason: 'missing_asset_viewer_html',
      viewerHtmlPath,
      enabledPackCount: enabledPacks.length,
      indexedPackCount: 0,
      missingPackIds: enabledPacks.map((p) => p.packId),
      emptyPackIds: [],
    };
  }

  const html = fs.readFileSync(viewerHtmlPath, 'utf8');
  const indexRel = /<meta\s+name="cc-catalog-index"\s+content="([^"]+)"/.exec(html)?.[1] || '';
  if (!indexRel) {
    return {
      ok: false,
      reason: 'missing_catalog_index_meta',
      viewerHtmlPath,
      enabledPackCount: enabledPacks.length,
      indexedPackCount: 0,
      missingPackIds: enabledPacks.map((p) => p.packId),
      emptyPackIds: [],
    };
  }

  const indexPath = path.resolve(absDist, indexRel);
  if (!fs.existsSync(indexPath)) {
    return {
      ok: false,
      reason: 'missing_catalog_index_file',
      indexPath,
      enabledPackCount: enabledPacks.length,
      indexedPackCount: 0,
      missingPackIds: enabledPacks.map((p) => p.packId),
      emptyPackIds: [],
    };
  }

  const payload = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  const countByPack = new Map();
  for (const row of payload.packs || []) {
    if (Array.isArray(row) && typeof row[0] === 'string') {
      countByPack.set(row[0], Number(row[2]) || 0);
    }
  }

  const missingPackIds = [];
  const emptyPackIds = [];
  for (const rec of enabledPacks) {
    if (!countByPack.has(rec.packId)) {
      missingPackIds.push(rec.packId);
    } else if ((countByPack.get(rec.packId) || 0) <= 0) {
      emptyPackIds.push(rec.packId);
    }
  }

  return {
    ok: missingPackIds.length === 0 && emptyPackIds.length === 0,
    indexFile: path.basename(indexPath),
    indexPath,
    enabledPackCount: enabledPacks.length,
    indexedPackCount: countByPack.size,
    entryCount: Number(payload.entryCount) || 0,
    missingPackIds,
    emptyPackIds,
  };
}

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

/**
 * Run carry-forward asset preservation and ensure `.nojekyll`, `3d-pilot-viewer.html`,
 * and `pilot-3d/` are preserved cleanly in `outDir`.
 */
export function preservePagesArtifacts({ previousDir, outDir, keep = 2 }) {
  const absPrev = path.resolve(previousDir);
  const absOut = path.resolve(outDir);
  const carry = carryForwardPagesAssets({
    previousDir: absPrev,
    outDir: absOut,
    keep,
  });

  const preserved = [];
  for (const name of PRESERVED_PAGES_ITEMS) {
    const dst = path.join(absOut, name);
    const src = path.join(absPrev, name);
    if (name === '.nojekyll') {
      if (!fs.existsSync(dst)) {
        fs.writeFileSync(dst, '', 'utf8');
      }
      preserved.push(name);
      continue;
    }
    if (!fs.existsSync(dst) && fs.existsSync(src)) {
      copyRecursive(src, dst);
      preserved.push(name);
    } else if (fs.existsSync(dst)) {
      preserved.push(name);
    }
  }

  return {
    generation: carry.generation,
    carriedCount: carry.carried.length,
    droppedCount: carry.dropped.length,
    preserved,
  };
}

function syncDistIntoWorktree(distDir, worktreeDir) {
  for (const name of fs.readdirSync(worktreeDir)) {
    if (name === '.git') continue;
    fs.rmSync(path.join(worktreeDir, name), { recursive: true, force: true });
  }
  for (const name of fs.readdirSync(distDir)) {
    copyRecursive(path.join(distDir, name), path.join(worktreeDir, name));
  }
}

function runSubcommand(cmd, args, cwd) {
  const res = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  return {
    ok: res.status === 0,
    status: res.status ?? 1,
    stdout: res.stdout || '',
    stderr: res.stderr || '',
  };
}

export async function runShowcaseSync(options = {}) {
  const root = path.resolve(options.root || DEFAULT_REPO_ROOT);
  const checkOnly = Boolean(options.checkOnly);
  const deployGhPages = Boolean(options.deployGhPages);
  const push = Boolean(options.push);
  const skipBuild = Boolean(options.skipBuild);
  const skipTests = Boolean(options.skipTests);
  const keep = Number.isInteger(options.keep) && options.keep >= 0 ? options.keep : 2;
  const outDir = path.resolve(root, options.outDir || 'dist-pages');
  const log = typeof options.log === 'function' ? options.log : () => {};

  const report = {
    ok: true,
    mode: checkOnly ? 'check-only' : deployGhPages ? 'sync-and-deploy' : 'sync',
    root,
    outDir,
    steps: {},
  };

  // Step 1: Detect stale descriptorMetrics.json
  log('[showcase:sync] 1/6 Scanning descriptorMetrics.json across enabled packs...');
  const scan = scanDescriptorMetricsStatus({ root });
  report.steps.metricsScan = {
    totalEnabled: scan.totalEnabled,
    trackedCount: scan.trackedCount,
    validCount: scan.validPacks.length,
    staleCount: scan.stalePacks.length,
    stalePackIds: scan.stalePacks.map((s) => s.packId),
  };

  if (scan.stalePacks.length > 0) {
    if (checkOnly) {
      report.ok = false;
      report.error = `Found ${scan.stalePacks.length} stale descriptorMetrics.json pack(s) in --check-only mode: ${scan.stalePacks.map((s) => s.packId).join(', ')}`;
      return report;
    }
    log(`[showcase:sync] 2/6 Re-stamping ${scan.stalePacks.length} stale pack(s)...`);
    const stampRes = restampStalePacks({ root, stalePacks: scan.stalePacks });
    report.steps.restamp = stampRes;
    if (!stampRes.ok) {
      report.ok = false;
      report.error = `Failed to re-stamp ${stampRes.failed.length} pack(s)`;
      return report;
    }
  } else {
    log(`[showcase:sync] 2/6 All ${scan.trackedCount} metric-backed packs are up to date (0 stale).`);
    report.steps.restamp = { ok: true, restamped: [], failed: [] };
  }

  // Step 3: Validate metric-backed packs with check-pack-imports.mjs --require-metrics
  const trackedIds = [
    ...scan.validPacks.map((p) => p.packId),
    ...scan.stalePacks.map((p) => p.packId),
  ].sort(compareStrings);
  log(`[showcase:sync] 3/6 Validating ${trackedIds.length} metric-backed packs via check-pack-imports.mjs --require-metrics...`);
  const metricsCheck = validatePackMetricsWithCli({ root, packIds: trackedIds });
  report.steps.metricsValidate = metricsCheck;
  if (!metricsCheck.ok) {
    report.ok = false;
    report.error = `check-pack-imports.mjs --require-metrics failed for ${metricsCheck.failedPacks.length} pack(s)`;
    return report;
  }

  // Step 4: Build dist-pages (npm run build:pages)
  if (!skipBuild) {
    log('[showcase:sync] 4/6 Rebuilding dist-pages via npm run build:pages...');
    const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const buildRun = runSubcommand(npmBin, ['run', 'build:pages'], root);
    report.steps.buildPages = {
      ok: buildRun.ok,
      status: buildRun.status,
    };
    if (!buildRun.ok) {
      report.ok = false;
      report.error = `npm run build:pages failed (exit ${buildRun.status}): ${buildRun.stderr.slice(0, 600)}`;
      return report;
    }
  } else {
    log('[showcase:sync] 4/6 Skipping build (--skip-build).');
    report.steps.buildPages = { ok: true, skipped: true };
  }

  // Step 5: Verify 100% of enabled manifest packs appear cleanly in showcase-catalog-index-*.json
  log('[showcase:sync] 5/6 Verifying 100% enabled manifest packs in built showcase-catalog-index-*.json...');
  const catalogCheck = verifyBuiltCatalogIndex({ root, distDir: outDir });
  report.steps.catalogIndex = catalogCheck;
  if (!catalogCheck.ok) {
    report.ok = false;
    report.error = `Catalog index check failed: missing=${catalogCheck.missingPackIds.length}, empty=${catalogCheck.emptyPackIds.length}`;
    return report;
  }

  // Optional Step 5b: Carry-forward + preserve .nojekyll / 3d-pilot-viewer.html / pilot-3d/
  let tempWorktree = null;
  try {
    let previousDir = options.previousDir ? path.resolve(root, options.previousDir) : null;
    if (deployGhPages) {
      tempWorktree = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-gh-pages-sync-'));
      const wtAdd = runSubcommand('git', ['worktree', 'add', tempWorktree, 'gh-pages'], root);
      if (!wtAdd.ok) {
        report.ok = false;
        report.error = `Failed to check out gh-pages worktree: ${wtAdd.stderr.trim()}`;
        return report;
      }
      previousDir = tempWorktree;
    }

    if (previousDir) {
      log(`[showcase:sync] 5b/6 Carrying forward chunks (keep=${keep}) and preserving Pages artifacts...`);
      const carryRes = preservePagesArtifacts({ previousDir, outDir, keep });
      report.steps.carryForward = carryRes;

      if (deployGhPages && !checkOnly) {
        syncDistIntoWorktree(outDir, tempWorktree);
        const addRun = runSubcommand('git', ['add', '-A'], tempWorktree);
        const diffRun = runSubcommand('git', ['diff', '--cached', '--quiet'], tempWorktree);
        let committed = false;
        if (addRun.ok && !diffRun.ok) {
          const commitRun = runSubcommand(
            'git',
            ['commit', '-m', `chore(pages): showcase sync (${catalogCheck.indexedPackCount} packs, ${catalogCheck.entryCount} assets)`],
            tempWorktree
          );
          if (!commitRun.ok) {
            report.ok = false;
            report.error = `Failed to commit gh-pages worktree: ${commitRun.stderr.trim()}`;
            return report;
          }
          committed = true;
        }
        let pushed = false;
        if (push && committed) {
          const pushRun = runSubcommand('git', ['push', 'origin', 'gh-pages'], tempWorktree);
          if (!pushRun.ok) {
            report.ok = false;
            report.error = `Failed to push gh-pages: ${pushRun.stderr.trim()}`;
            return report;
          }
          pushed = true;
        }
        report.steps.deployGhPages = { committed, pushed };
      }
    }
  } finally {
    if (tempWorktree) {
      runSubcommand('git', ['worktree', 'remove', '--force', tempWorktree], root);
      fs.rmSync(tempWorktree, { recursive: true, force: true });
    }
  }

  // Step 6: Verify tests/showcase-all-packs-load.test.js (8/8 PASS)
  if (!skipTests) {
    log('[showcase:sync] 6/6 Running tests/showcase-all-packs-load.test.js...');
    const testRun = runSubcommand(
      process.execPath,
      ['--test', 'tests/showcase-all-packs-load.test.js'],
      root
    );
    const passMatch = /# pass\s+(\d+)/.exec(testRun.stdout);
    const failMatch = /# fail\s+(\d+)/.exec(testRun.stdout);
    report.steps.allPacksTest = {
      ok: testRun.ok,
      passed: passMatch ? Number(passMatch[1]) : null,
      failed: failMatch ? Number(failMatch[1]) : null,
    };
    if (!testRun.ok) {
      report.ok = false;
      report.error = `tests/showcase-all-packs-load.test.js failed (exit ${testRun.status})`;
      return report;
    }
  } else {
    report.steps.allPacksTest = { ok: true, skipped: true };
  }

  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let parsed;
  try {
    parsed = parseArgs({
      options: {
        'check-only': { type: 'boolean', default: false },
        previous: { type: 'string' },
        'deploy-gh-pages': { type: 'boolean', default: false },
        push: { type: 'boolean', default: false },
        out: { type: 'string', default: 'dist-pages' },
        keep: { type: 'string', default: '2' },
        'skip-build': { type: 'boolean', default: false },
        'skip-tests': { type: 'boolean', default: false },
        json: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      allowPositionals: false,
    });
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    console.error(USAGE);
    process.exit(2);
  }

  const v = parsed.values;
  if (v.help) {
    console.log(USAGE);
    process.exit(0);
  }

  const keepNum = Number.parseInt(String(v.keep ?? '2'), 10);
  if (!Number.isInteger(keepNum) || keepNum < 0) {
    console.error('Flag --keep must be a non-negative integer');
    process.exit(2);
  }

  const asJson = Boolean(v.json);
  const report = await runShowcaseSync({
    root: DEFAULT_REPO_ROOT,
    checkOnly: Boolean(v['check-only']),
    previousDir: v.previous || null,
    deployGhPages: Boolean(v['deploy-gh-pages']),
    push: Boolean(v.push),
    outDir: v.out || 'dist-pages',
    keep: keepNum,
    skipBuild: Boolean(v['skip-build']),
    skipTests: Boolean(v['skip-tests']),
    log: asJson ? () => {} : (msg) => console.log(msg),
  });

  if (asJson) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else if (report.ok) {
    const c = report.steps.catalogIndex;
    const t = report.steps.allPacksTest;
    console.log(
      `[showcase:sync] PASS (${report.mode}): ${c.indexedPackCount}/${c.enabledPackCount} packs, ${c.entryCount} assets, index=${c.indexFile}${t?.passed != null ? `, all-packs-load ${t.passed} pass` : ''}`
    );
  } else {
    console.error(`[showcase:sync] FAIL: ${report.error}`);
  }

  process.exit(report.ok ? 0 : 1);
}
