#!/usr/bin/env node
/**
 * @file scripts/engineering/inspect-world-cost.mjs
 * Read-only CLI for analyzing built entry static/dynamic reachability, unbundled
 * source HTML/module entry graphs (via `inspectSourceModules`, kept strictly
 * separate from built artifacts), probing individual pack descriptor imports in
 * isolated child processes (reusing `intake-catalog.mjs#observe`), validating
 * paired world-render comparison samples, summarizing GPU budgets, and recording
 * metric availability across the three meshing paths, uploads, and instancing.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  WORLD_COST_SCHEMA_VERSION,
  comparePairedRenderSamples,
  compareWorldCostReports,
  formatWorldCostText,
} from './lib/world-cost.mjs';
import {
  checkWorkerImports,
  inspectDist,
  inspectSourceModules,
} from './lib/world-cost-imports.mjs';
import {
  PROBE_SENTINEL,
  collectGpuBudgetSnapshot,
  describeMeshingPaths,
  inspectPackInSubprocess,
  probePackDescriptor,
  summarizeTelemetryAvailability,
} from './lib/world-cost-meshing.mjs';

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PAIRED_ENVELOPE_KEYS = new Set(['baseline', 'candidate']);

const USAGE = [
  'Usage: node scripts/engineering/inspect-world-cost.mjs [options]',
  '  --dist <dir>                 Read-only analysis of built HTML entry graphs (report.dist)',
  '  --check-worker-imports <dir> Read-only audit of all built JS, worker entries, URLs, and orphans',
  '  --base <path>                Public base prefix for --check-worker-imports (default: ./)',
  '  --source-root <dir>          Unbundled source root (separate from --dist; report.sourceGraph)',
  '  --source-module <spec>       Unbundled ES module entry via inspectSourceModules',
  '                               Accepts <path> or <label>=<path> (repeatable; report.sourceModules)',
  '  --entry <file>               Filter to specific HTML entry (repeatable)',
  '  --pack <id>                  Probe pack descriptor import in an isolated child process (repeatable)',
  '  --manifest <file>            Optional custom pack manifest.json for --pack',
  '  --paired-samples <file>      Paired { baseline, candidate } world render sample JSON',
  '  --sample-baseline <file>     Baseline world render sample JSON (requires --sample-candidate)',
  '  --sample-candidate <file>    Candidate world render sample JSON (requires --sample-baseline)',
  '  --baseline <file>            Compare current report against a prior JSON report',
  '  --compare <file>             Compare --baseline against another JSON report directly',
  '  --budgets                    Emit GPU budget ceilings and telemetry availability without --dist/--pack',
  '  --tier <tier>                Quality tier: low | standard | high (default: sample tier or standard)',
  '  --viewport <WxH>             CSS viewport for framebuffer estimate (default: 1440x900)',
  '  --dpr <number>               Device pixel ratio for framebuffer estimate (default: 2)',
  '  --no-gzip                    Skip zlib gzip byte estimation',
  '  --json                       Emit JSON instead of text summary',
  '  --help                       Show this help text',
].join('\n');

function emit(payload, asJson) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatWorldCostText(payload)}\n`);
  }
}

function parseSourceModuleSpec(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed || trimmed.includes('\0')) {
    return { ok: false, reason: 'invalid_source_module_spec', spec: raw };
  }
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx === 0 || eqIdx === trimmed.length - 1) {
    return { ok: false, reason: 'invalid_source_module_spec', spec: raw };
  }
  if (eqIdx > 0) {
    const label = trimmed.slice(0, eqIdx).trim();
    const modulePath = trimmed.slice(eqIdx + 1).trim();
    if (!label || !modulePath) {
      return { ok: false, reason: 'invalid_source_module_spec', spec: raw };
    }
    return { ok: true, spec: { label, modulePath } };
  }
  return { ok: true, spec: trimmed };
}

function readPairedEnvelope(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, reason: 'invalid_paired_samples_file' };
  }
  const proto = Object.getPrototypeOf(data);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, reason: 'invalid_paired_samples_file' };
  }
  const keys = Object.getOwnPropertyNames(data);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (DANGEROUS_KEYS.has(k)) return { ok: false, reason: 'dangerous_key', key: k };
    if (!PAIRED_ENVELOPE_KEYS.has(k)) return { ok: false, reason: 'invalid_paired_samples_file', field: k };
  }
  if (!Object.prototype.hasOwnProperty.call(data, 'baseline') || !Object.prototype.hasOwnProperty.call(data, 'candidate')) {
    return { ok: false, reason: 'invalid_paired_samples_file' };
  }
  return { ok: true, baseline: data.baseline, candidate: data.candidate };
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
        'check-worker-imports': { type: 'string' },
        base: { type: 'string' },
        'source-root': { type: 'string' },
        'source-module': { type: 'string', multiple: true },
        entry: { type: 'string', multiple: true },
        pack: { type: 'string', multiple: true },
        manifest: { type: 'string' },
        'paired-samples': { type: 'string' },
        'sample-baseline': { type: 'string' },
        'sample-candidate': { type: 'string' },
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
  const hasWorkerCheck = typeof values['check-worker-imports'] === 'string';
  const hasSourceRoot = typeof values['source-root'] === 'string';
  const sourceModuleArgs = Array.isArray(values['source-module']) ? values['source-module'] : [];
  const hasEntries = Array.isArray(values.entry) && values.entry.length > 0;
  const packIds = Array.isArray(values.pack) ? values.pack : [];
  const hasCompare = typeof values.compare === 'string';
  const hasBudgets = Boolean(values.budgets);
  const hasPairedFile = typeof values['paired-samples'] === 'string';
  const hasSampleBase = typeof values['sample-baseline'] === 'string';
  const hasSampleCand = typeof values['sample-candidate'] === 'string';
  const hasSamples = hasPairedFile || hasSampleBase || hasSampleCand;
  const hasOtherTargets = hasDist || hasSourceRoot || sourceModuleArgs.length > 0 || packIds.length > 0 || hasBudgets || hasSamples;

  if (hasPairedFile && (hasSampleBase || hasSampleCand)) {
    emit({ ok: false, schemaVersion: WORLD_COST_SCHEMA_VERSION, reason: 'mutually_exclusive_sample_inputs' }, asJson);
    process.exitCode = 1;
    return;
  }

  if (hasSampleBase !== hasSampleCand) {
    emit({ ok: false, schemaVersion: WORLD_COST_SCHEMA_VERSION, reason: 'paired_sample_incomplete' }, asJson);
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

  if (hasWorkerCheck && !hasOtherTargets) {
    const workerOpts = values.base !== undefined ? { base: values.base } : {};
    const workerResult = checkWorkerImports(values['check-worker-imports'], workerOpts);
    const payload = workerResult.ok
      ? { ok: true, schemaVersion: WORLD_COST_SCHEMA_VERSION, workerImports: workerResult }
      : {
          ok: false,
          schemaVersion: WORLD_COST_SCHEMA_VERSION,
          reason: workerResult.reason,
          ...(Array.isArray(workerResult.failureReasons) ? { failureReasons: workerResult.failureReasons } : {}),
          workerImports: workerResult,
        };
    emit(payload, asJson);
    if (!workerResult.ok) process.exitCode = 1;
    return;
  }

  if (!hasOtherTargets && !hasWorkerCheck) {
    process.stderr.write(`${USAGE}\n`);
    emit({ ok: false, schemaVersion: WORLD_COST_SCHEMA_VERSION, reason: 'missing_target' }, asJson);
    process.exitCode = 1;
    return;
  }

  const parsedSourceModules = [];
  for (let i = 0; i < sourceModuleArgs.length; i += 1) {
    const parsed = parseSourceModuleSpec(sourceModuleArgs[i]);
    if (!parsed.ok) {
      emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...parsed }, asJson);
      process.exitCode = 1;
      return;
    }
    parsedSourceModules.push(parsed.spec);
  }

  let pairedResult = null;
  if (hasSamples) {
    let baseSample;
    let candSample;
    if (hasPairedFile) {
      const loaded = readJsonFile(values['paired-samples'], 'paired_samples');
      if (!loaded.ok) {
        emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...loaded }, asJson);
        process.exitCode = 1;
        return;
      }
      const env = readPairedEnvelope(loaded.data);
      if (!env.ok) {
        emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...env }, asJson);
        process.exitCode = 1;
        return;
      }
      baseSample = env.baseline;
      candSample = env.candidate;
    } else {
      const bLoaded = readJsonFile(values['sample-baseline'], 'sample_baseline');
      if (!bLoaded.ok) {
        emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...bLoaded }, asJson);
        process.exitCode = 1;
        return;
      }
      const cLoaded = readJsonFile(values['sample-candidate'], 'sample_candidate');
      if (!cLoaded.ok) {
        emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...cLoaded }, asJson);
        process.exitCode = 1;
        return;
      }
      baseSample = bLoaded.data;
      candSample = cLoaded.data;
    }
    pairedResult = comparePairedRenderSamples(baseSample, candSample);
    if (!pairedResult.ok) {
      emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...pairedResult }, asJson);
      process.exitCode = 1;
      return;
    }
  }

  const effectiveTier = values.tier !== undefined
    ? values.tier
    : (pairedResult ? pairedResult.parity.qualityTier.tier : undefined);
  const budgets = await collectGpuBudgetSnapshot({
    tier: effectiveTier,
    viewport: values.viewport,
    dpr: values.dpr !== undefined ? Number(values.dpr) : undefined,
  });
  if (!budgets.ok) {
    emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...budgets }, asJson);
    process.exitCode = 1;
    return;
  }
  if (pairedResult && values.tier !== undefined && budgets.tier !== pairedResult.parity.qualityTier.tier) {
    emit({
      ok: false,
      schemaVersion: WORLD_COST_SCHEMA_VERSION,
      reason: 'tier_mismatch_with_cli',
      cliTier: budgets.tier,
      sampleTier: pairedResult.parity.qualityTier.tier,
    }, asJson);
    process.exitCode = 1;
    return;
  }

  const includeGzip = !values['no-gzip'];
  let distResult = null;
  if (hasDist) {
    distResult = inspectDist(values.dist, {
      scope: 'built',
      entries: values.entry,
      includeGzip,
    });
    if (!distResult.ok) {
      emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...distResult }, asJson);
      process.exitCode = 1;
      return;
    }
  }

  let sourceModulesResult = null;
  if (parsedSourceModules.length > 0) {
    sourceModulesResult = inspectSourceModules(
      hasSourceRoot ? values['source-root'] : process.cwd(),
      parsedSourceModules,
      { includeGzip }
    );
    if (!sourceModulesResult.ok) {
      emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...sourceModulesResult }, asJson);
      process.exitCode = 1;
      return;
    }
  }

  let sourceGraphResult = null;
  if (hasSourceRoot && (parsedSourceModules.length === 0 || (hasEntries && !hasDist))) {
    sourceGraphResult = inspectDist(values['source-root'], {
      scope: 'source_unbundled',
      entries: values.entry,
      includeGzip,
    });
    if (!sourceGraphResult.ok) {
      emit({ schemaVersion: WORLD_COST_SCHEMA_VERSION, ...sourceGraphResult }, asJson);
      process.exitCode = 1;
      return;
    }
  }

  const packs = [];
  for (let i = 0; i < packIds.length; i += 1) {
    packs.push(inspectPackInSubprocess(packIds[i], { manifestPath: values.manifest }));
  }

  let workerImportsResult = null;
  if (hasWorkerCheck) {
    const workerOpts = values.base !== undefined ? { base: values.base } : {};
    workerImportsResult = checkWorkerImports(values['check-worker-imports'], workerOpts);
  }

  const report = {
    ok: packs.every((p) => p.ok) && (!workerImportsResult || workerImportsResult.ok),
    schemaVersion: WORLD_COST_SCHEMA_VERSION,
    dist: distResult,
    packs,
    budgets,
    meshingPaths: describeMeshingPaths(),
    telemetry: summarizeTelemetryAvailability(),
  };
  if (sourceGraphResult) report.sourceGraph = sourceGraphResult;
  if (sourceModulesResult) report.sourceModules = sourceModulesResult;
  if (pairedResult) report.pairedSamples = pairedResult;
  if (workerImportsResult) {
    report.workerImports = workerImportsResult;
    if (!workerImportsResult.ok && !report.reason) {
      report.reason = workerImportsResult.reason;
    }
  }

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
