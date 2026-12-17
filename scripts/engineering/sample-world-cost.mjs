#!/usr/bin/env node
/**
 * @file scripts/engineering/sample-world-cost.mjs
 * Read-only CLI for Turn 23 (WP-23I / A15) reproducible CPU-only world cost
 * sampling across VoxelCraftKernel, VoxelMesherAndShaders,
 * MicroVoxelDioramaBuilder, and 24-unit RaidRuntime AI.
 *
 * Modes:
 *   node scripts/engineering/sample-world-cost.mjs --self-check [--json]
 *   node scripts/engineering/sample-world-cost.mjs --list-cases [--json]
 *   node scripts/engineering/sample-world-cost.mjs --case <id> [options] [--repeat] [--json]
 *   node scripts/engineering/sample-world-cost.mjs --validate <sample.json> [--json]
 *   node scripts/engineering/sample-world-cost.mjs --baseline <a.json> --candidate <b.json> [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import {
  WORLD_SAMPLE_CASE_IDS,
  WORLD_SAMPLE_SCHEMA_VERSION,
  compareWorldSamples,
  formatWorldSampleText,
  listWorldSampleCases,
  runWorldSample,
  runWorldSampleSelfCheck,
  validateWorldSample,
} from './lib/world-sample-cost.mjs';

const STRICT_INT_RE = /^-?\d+$/;
const STRICT_NUM_RE = /^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

const USAGE = [
  'Usage: node scripts/engineering/sample-world-cost.mjs [options]',
  '  --self-check                 Run deterministic self-check across all 4 entry points',
  '  --list-cases                 List supported case IDs, entry points, and defaults',
  `  --case <id>                  Run one sample (${WORLD_SAMPLE_CASE_IDS.join(' | ')})`,
  '  --repeat                     Run --case twice with identical inputs and compare',
  '  --seed <seed>                Seed string (default: CINDER-7042-GORGE)',
  '  --seed-int <int>             Integer seed (mutually exclusive with --seed)',
  '  --iterations <n>             Measured iterations, 1..1000 (default: 5)',
  '  --warmup <n>                 Warmup iterations, 0..200 (default: 2 for warm, 0 for cold)',
  '  --cache-state <warm|cold>    Sampling cache state (default: warm)',
  '  --tier <tier>                Budget tier: low | standard | high (default: standard)',
  '  --no-budgets                 Omit 4-system non-additive budget scope snapshot',
  '  --dims <x,y,z>               Grid dims for kernel/mesher cases, each 4..64',
  '  --voxel-size <m>             Voxel size in meters for kernel/mesher cases',
  '  --lod-step <n>               LOD downsample step 1..8 (voxel_craft_kernel only)',
  '  --ao-strength <n>            AO strength 0..1 (voxel_craft_kernel only)',
  '  --height-shade <n>           Height ground shade 0..1 (voxel_craft_kernel only)',
  '  --cx <int>                   Chunk X coordinate (micro_voxel_diorama only)',
  '  --cz <int>                   Chunk Z coordinate (micro_voxel_diorama only)',
  '  --lod <0|1|2>                Chunk LOD (micro_voxel_diorama only)',
  '  --epoch <int>                Chunk epoch >= 0 (micro_voxel_diorama only)',
  '  --generator-version <int>    Chunk generator version >= 1 (micro_voxel_diorama only)',
  '  --units <n>                  Total raid seats 1..24 (raid_ai_24 only)',
  '  --humans <n>                 Human-controlled seats 0..units (raid_ai_24 only)',
  '  --steps <n>                  Raid steps per iteration 1..100 (raid_ai_24 only)',
  '  --validate <file>            Validate a saved sample JSON file',
  '  --baseline <file>            Baseline sample JSON (requires --candidate)',
  '  --candidate <file>           Candidate sample JSON (requires --baseline)',
  '  --json                       Emit JSON instead of text summary',
  '  --help                       Show this help text',
].join('\n');

function emit(payload, asJson) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatWorldSampleText(payload)}\n`);
  }
}

function failPayload(reason, extra) {
  return Object.assign({ ok: false, schemaVersion: WORLD_SAMPLE_SCHEMA_VERSION, reason }, extra || {});
}

function parseStrictInt(raw, field) {
  if (typeof raw !== 'string' || !STRICT_INT_RE.test(raw.trim())) {
    return { ok: false, reason: 'invalid_cli_integer', field, value: raw };
  }
  const n = Number(raw.trim());
  if (!Number.isSafeInteger(n)) {
    return { ok: false, reason: 'invalid_cli_integer', field, value: raw };
  }
  return { ok: true, value: n === 0 ? 0 : n };
}

function parseStrictNumber(raw, field) {
  if (typeof raw !== 'string' || !STRICT_NUM_RE.test(raw.trim())) {
    return { ok: false, reason: 'invalid_cli_number', field, value: raw };
  }
  const n = Number(raw.trim());
  if (!Number.isFinite(n)) {
    return { ok: false, reason: 'invalid_cli_number', field, value: raw };
  }
  return { ok: true, value: n === 0 ? 0 : n };
}

function parseDimsArg(raw) {
  const parts = String(raw ?? '').trim().split(',');
  if (parts.length !== 3) {
    return { ok: false, reason: 'invalid_cli_dims', field: 'dims', value: raw };
  }
  const x = parseStrictInt(parts[0], 'dims.x');
  const y = parseStrictInt(parts[1], 'dims.y');
  const z = parseStrictInt(parts[2], 'dims.z');
  if (!x.ok) return x;
  if (!y.ok) return y;
  if (!z.ok) return z;
  return { ok: true, value: { x: x.value, y: y.value, z: z.value } };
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
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

async function main() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        'self-check': { type: 'boolean' },
        'list-cases': { type: 'boolean' },
        case: { type: 'string' },
        repeat: { type: 'boolean' },
        seed: { type: 'string' },
        'seed-int': { type: 'string' },
        iterations: { type: 'string' },
        warmup: { type: 'string' },
        'cache-state': { type: 'string' },
        tier: { type: 'string' },
        'no-budgets': { type: 'boolean' },
        dims: { type: 'string' },
        'voxel-size': { type: 'string' },
        'lod-step': { type: 'string' },
        'ao-strength': { type: 'string' },
        'height-shade': { type: 'string' },
        cx: { type: 'string' },
        cz: { type: 'string' },
        lod: { type: 'string' },
        epoch: { type: 'string' },
        'generator-version': { type: 'string' },
        units: { type: 'string' },
        humans: { type: 'string' },
        steps: { type: 'string' },
        validate: { type: 'string' },
        baseline: { type: 'string' },
        candidate: { type: 'string' },
        json: { type: 'boolean' },
        help: { type: 'boolean' },
      },
      strict: true,
      allowPositionals: false,
    }));
  } catch (err) {
    process.stderr.write(`${err instanceof Error ? err.message : String(err)}\n${USAGE}\n`);
    process.exitCode = 1;
    return;
  }

  if (values.help) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }

  const asJson = Boolean(values.json);
  const isSelfCheck = Boolean(values['self-check']);
  const isList = Boolean(values['list-cases']);
  const hasCase = values.case !== undefined;
  const hasValidate = values.validate !== undefined;
  const hasBaseline = values.baseline !== undefined;
  const hasCandidate = values.candidate !== undefined;
  const isCompare = hasBaseline || hasCandidate;

  const modeCount = Number(isSelfCheck) + Number(isList) + Number(hasCase) + Number(hasValidate) + Number(isCompare);
  if (modeCount === 0) {
    process.stderr.write(`${USAGE}\n`);
    emit(failPayload('missing_mode'), asJson);
    process.exitCode = 1;
    return;
  }
  if (modeCount > 1) {
    emit(failPayload('mutually_exclusive_modes'), asJson);
    process.exitCode = 1;
    return;
  }

  if (isList) {
    emit({ ok: true, schemaVersion: WORLD_SAMPLE_SCHEMA_VERSION, caseList: listWorldSampleCases() }, asJson);
    return;
  }

  if (isSelfCheck) {
    const report = await runWorldSampleSelfCheck();
    emit(report, asJson);
    if (!report.ok) process.exitCode = 1;
    return;
  }

  if (hasValidate) {
    const loaded = readJsonFile(values.validate, 'sample');
    if (!loaded.ok) {
      emit(failPayload(loaded.reason, loaded), asJson);
      process.exitCode = 1;
      return;
    }
    const validation = validateWorldSample(loaded.data, 'sample');
    emit({ ok: validation.ok, schemaVersion: WORLD_SAMPLE_SCHEMA_VERSION, validation }, asJson);
    if (!validation.ok) process.exitCode = 1;
    return;
  }

  if (isCompare) {
    if (!hasBaseline || !hasCandidate) {
      emit(failPayload('compare_requires_baseline_and_candidate'), asJson);
      process.exitCode = 1;
      return;
    }
    const base = readJsonFile(values.baseline, 'baseline');
    if (!base.ok) {
      emit(failPayload(base.reason, base), asJson);
      process.exitCode = 1;
      return;
    }
    const cand = readJsonFile(values.candidate, 'candidate');
    if (!cand.ok) {
      emit(failPayload(cand.reason, cand), asJson);
      process.exitCode = 1;
      return;
    }
    const comparison = compareWorldSamples(base.data, cand.data);
    emit(
      comparison.ok
        ? { ok: true, schemaVersion: WORLD_SAMPLE_SCHEMA_VERSION, comparison }
        : { ok: false, schemaVersion: WORLD_SAMPLE_SCHEMA_VERSION, reason: comparison.reason, comparison },
      asJson
    );
    if (!comparison.ok) process.exitCode = 1;
    return;
  }

  if (values.seed !== undefined && values['seed-int'] !== undefined) {
    emit(failPayload('mutually_exclusive_seed_flags'), asJson);
    process.exitCode = 1;
    return;
  }

  const opts = { caseId: values.case };
  if (values.seed !== undefined) opts.seed = values.seed;
  if (values['seed-int'] !== undefined) {
    const p = parseStrictInt(values['seed-int'], 'seed-int');
    if (!p.ok) {
      emit(failPayload(p.reason, p), asJson);
      process.exitCode = 1;
      return;
    }
    opts.seed = p.value;
  }

  const intMappings = [
    ['iterations', 'iterations'],
    ['warmup', 'warmup'],
    ['lod-step', 'lodStep'],
    ['cx', 'cx'],
    ['cz', 'cz'],
    ['lod', 'lod'],
    ['epoch', 'epoch'],
    ['generator-version', 'generatorVersion'],
    ['units', 'unitCount'],
    ['humans', 'humanCount'],
    ['steps', 'stepsPerIteration'],
  ];
  for (let i = 0; i < intMappings.length; i += 1) {
    const [flag, key] = intMappings[i];
    if (values[flag] === undefined) continue;
    const p = parseStrictInt(values[flag], flag);
    if (!p.ok) {
      emit(failPayload(p.reason, p), asJson);
      process.exitCode = 1;
      return;
    }
    opts[key] = p.value;
  }

  const numMappings = [
    ['voxel-size', 'voxelSizeMeters'],
    ['ao-strength', 'aoStrength'],
    ['height-shade', 'heightGroundShade'],
  ];
  for (let i = 0; i < numMappings.length; i += 1) {
    const [flag, key] = numMappings[i];
    if (values[flag] === undefined) continue;
    const p = parseStrictNumber(values[flag], flag);
    if (!p.ok) {
      emit(failPayload(p.reason, p), asJson);
      process.exitCode = 1;
      return;
    }
    opts[key] = p.value;
  }

  if (values.dims !== undefined) {
    const p = parseDimsArg(values.dims);
    if (!p.ok) {
      emit(failPayload(p.reason, p), asJson);
      process.exitCode = 1;
      return;
    }
    opts.dims = p.value;
  }
  if (values['cache-state'] !== undefined) opts.cacheState = values['cache-state'];
  if (values.tier !== undefined) opts.qualityTier = values.tier;
  if (values['no-budgets']) opts.includeBudgets = false;

  const first = await runWorldSample(opts);
  if (!first.ok) {
    emit(failPayload(first.reason, first), asJson);
    process.exitCode = 1;
    return;
  }

  if (!values.repeat) {
    emit(first, asJson);
    return;
  }

  const second = await runWorldSample(opts);
  if (!second.ok) {
    emit(failPayload(second.reason, second), asJson);
    process.exitCode = 1;
    return;
  }

  const comparison = compareWorldSamples(first, second);
  emit(
    {
      ok: comparison.ok,
      schemaVersion: WORLD_SAMPLE_SCHEMA_VERSION,
      sample: first,
      repeatSample: second,
      comparison,
    },
    asJson
  );
  if (!comparison.ok) process.exitCode = 1;
}

main().catch((err) => {
  process.stderr.write(`${err instanceof Error ? err.stack || err.message : String(err)}\n`);
  process.exitCode = 1;
});
