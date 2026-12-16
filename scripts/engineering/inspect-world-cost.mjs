#!/usr/bin/env node
/**
 * @file scripts/engineering/inspect-world-cost.mjs
 * Read-only CLI for analyzing built entry static/dynamic reachability, probing
 * individual pack descriptor imports in isolated child processes (reusing
 * `intake-catalog.mjs#observe`), summarizing GPU budgets, and recording metric
 * availability across the three meshing paths, uploads, and instancing.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  PROBE_SENTINEL,
  WORLD_COST_SCHEMA_VERSION,
  collectGpuBudgetSnapshot,
  compareWorldCostReports,
  describeMeshingPaths,
  formatWorldCostText,
  inspectDist,
  inspectPackInSubprocess,
  probePackDescriptor,
  summarizeTelemetryAvailability,
} from './lib/world-cost.mjs';

const USAGE = [
  'Usage: node scripts/engineering/inspect-world-cost.mjs [options]',
  '  --dist <dir>         Read-only analysis of built HTML entry graphs',
  '  --source-root <dir>  Read-only analysis of unbundled source HTML entry graphs',
  '  --entry <file>       Filter to specific HTML entry (repeatable)',
  '  --pack <id>          Probe pack descriptor import in an isolated child process (repeatable)',
  '  --manifest <file>    Optional custom pack manifest.json for --pack',
  '  --baseline <file>    Compare current report against a prior JSON report',
  '  --compare <file>     Compare --baseline against another JSON report directly',
  '  --budgets            Emit GPU budget ceilings and telemetry availability without --dist/--pack',
  '  --tier <tier>        Quality tier: low | standard | high (default: standard)',
  '  --viewport <WxH>     CSS viewport for framebuffer estimate (default: 1440x900)',
  '  --dpr <number>       Device pixel ratio for framebuffer estimate (default: 2)',
  '  --no-gzip            Skip zlib gzip byte estimation',
  '  --json               Emit JSON instead of text summary',
  '  --help               Show this help text',
].join('\n');

function emit(payload, asJson) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatWorldCostText(payload)}\n`);
  }
}

function readJsonFile(filePath, label) {
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    return { ok: false, reason: `${label}_not_found`, file: filePath };
  }
  try {
    return { ok: true, data: JSON.parse(fs.readFileSync(abs, 'utf8')) };
  } catch (err) {
    return {
      ok: false,
      reason: `${label}_invalid_json`,
      file: filePath,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function runInternalPackProbe(packId, manifestPath) {
  const { packSources, selectSources } = await import('../../src/core/asset_runtime/PackSources.js');
  let registry;
  if (manifestPath) {
    const absManifest = path.resolve(manifestPath);
    const loaded = readJsonFile(absManifest, 'manifest');
    if (!loaded.ok) {
      process.stdout.write(`\n${PROBE_SENTINEL}${JSON.stringify({
        ok: false,
        reason: loaded.reason,
        packId,
        pid: process.pid,
        probeRestored: true,
        error: loaded.error,
      })}\n`);
      process.exitCode = 1;
      return;
    }
    const { PackRegistry } = await import('../../src/content/packs/PackRegistry.js');
    try {
      registry = new PackRegistry({
        manifest: loaded.data,
        baseUrl: pathToFileURL(absManifest).href,
      });
    } catch (err) {
      process.stdout.write(`\n${PROBE_SENTINEL}${JSON.stringify({
        ok: false,
        reason: 'invalid_manifest',
        packId,
        pid: process.pid,
        probeRestored: true,
        error: err instanceof Error ? err.message : String(err),
      })}\n`);
      process.exitCode = 1;
      return;
    }
  }

  let record;
  try {
    const records = registry ? packSources(registry) : packSources();
    record = selectSources(records, packId)[0];
  } catch (err) {
    process.stdout.write(`\n${PROBE_SENTINEL}${JSON.stringify({
      ok: false,
      reason: 'unknown_or_disabled_pack',
      packId,
      pid: process.pid,
      probeRestored: true,
      error: err instanceof Error ? err.message : String(err),
    })}\n`);
    process.exitCode = 1;
    return;
  }

  const result = await probePackDescriptor(record);
  process.stdout.write(`\n${PROBE_SENTINEL}${JSON.stringify(result)}\n`);
  if (!result.ok) process.exitCode = 1;
}

async function main() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        dist: { type: 'string' },
        'source-root': { type: 'string' },
        entry: { type: 'string', multiple: true },
        pack: { type: 'string', multiple: true },
        manifest: { type: 'string' },
        baseline: { type: 'string' },
        compare: { type: 'string' },
        budgets: { type: 'boolean' },
        tier: { type: 'string' },
        viewport: { type: 'string' },
        dpr: { type: 'string' },
        'no-gzip': { type: 'boolean' },
        json: { type: 'boolean' },
        help: { type: 'boolean' },
        'internal-probe-pack': { type: 'string' },
      },
      strict: true,
      allowPositionals: false,
    }));
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n${USAGE}\n`);
    process.exitCode = 1;
    return;
  }

  if (values['internal-probe-pack'] !== undefined) {
    await runInternalPackProbe(values['internal-probe-pack'], values.manifest);
    return;
  }

  if (values.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }

  const asJson = Boolean(values.json);
  const hasDist = typeof values.dist === 'string';
  const hasSourceRoot = typeof values['source-root'] === 'string';
  const packIds = Array.isArray(values.pack) ? values.pack : [];
  const hasCompare = typeof values.compare === 'string';
  const hasBudgets = Boolean(values.budgets);

  if (hasDist && hasSourceRoot) {
    emit({ ok: false, schemaVersion: WORLD_COST_SCHEMA_VERSION, reason: 'mutually_exclusive_dist_and_source_root' }, asJson);
    process.exitCode = 1;
    return;
  }

  if (hasCompare) {
    if (typeof values.baseline !== 'string') {
      emit({ ok: false, schemaVersion: WORLD_COST_SCHEMA_VERSION, reason: 'compare_requires_baseline' }, asJson);
      process.exitCode = 1;
      return;
    }
    const base = readJsonFile(values.baseline, 'baseline');
    if (!base.ok) {
      emit({ ok: false, schemaVersion: WORLD_COST_SCHEMA_VERSION, ...base }, asJson);
      process.exitCode = 1;
      return;
    }
    const curr = readJsonFile(values.compare, 'compare');
    if (!curr.ok) {
      emit({ ok: false, schemaVersion: WORLD_COST_SCHEMA_VERSION, ...curr }, asJson);
      process.exitCode = 1;
      return;
    }
    const diff = compareWorldCostReports(base.data, curr.data);
    emit(diff.ok ? { ok: true, schemaVersion: WORLD_COST_SCHEMA_VERSION, comparison: diff } : { schemaVersion: WORLD_COST_SCHEMA_VERSION, ...diff }, asJson);
    if (!diff.ok) process.exitCode = 1;
    return;
  }

  if (!hasDist && !hasSourceRoot && packIds.length === 0 && !hasBudgets) {
    process.stderr.write(`${USAGE}\n`);
    emit({ ok: false, schemaVersion: WORLD_COST_SCHEMA_VERSION, reason: 'missing_target' }, asJson);
    process.exitCode = 1;
    return;
  }

  const budgets = await collectGpuBudgetSnapshot({
    tier: values.tier,
    viewport: values.viewport,
    dpr: values.dpr !== undefined ? Number(values.dpr) : undefined,
  });
  if (!budgets.ok) {
    emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...budgets }, asJson);
    process.exitCode = 1;
    return;
  }

  let distResult = null;
  if (hasDist || hasSourceRoot) {
    distResult = inspectDist(hasDist ? values.dist : values['source-root'], {
      scope: hasSourceRoot ? 'source_unbundled' : 'built',
      entries: values.entry,
      includeGzip: !values['no-gzip'],
    });
    if (!distResult.ok) {
      emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...distResult }, asJson);
      process.exitCode = 1;
      return;
    }
  }

  const packs = [];
  for (let i = 0; i < packIds.length; i += 1) {
    packs.push(inspectPackInSubprocess(packIds[i], { manifestPath: values.manifest }));
  }

  const report = {
    ok: packs.every((p) => p.ok),
    schemaVersion: WORLD_COST_SCHEMA_VERSION,
    dist: distResult,
    packs,
    budgets,
    meshingPaths: describeMeshingPaths(),
    telemetry: summarizeTelemetryAvailability(),
  };

  if (typeof values.baseline === 'string') {
    const base = readJsonFile(values.baseline, 'baseline');
    if (!base.ok) {
      report.ok = false;
      report.reason = base.reason;
      report.comparison = base;
    } else {
      const diff = compareWorldCostReports(base.data, report);
      report.comparison = diff;
      if (!diff.ok) {
        report.ok = false;
        report.reason = diff.reason;
      }
    }
  }

  emit(report, asJson);
  if (!report.ok) process.exitCode = 1;
}

main().catch((err) => {
  process.stderr.write(`${err instanceof Error ? err.stack || err.message : String(err)}\n`);
  process.exitCode = 1;
});
