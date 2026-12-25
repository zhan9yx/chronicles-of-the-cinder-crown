#!/usr/bin/env node
/**
 * Wave 5 Package V5-15: 12-Shot x 4-Time Live World Capture & Offline CPU PBR
 * Material Replay Runner.
 *
 * 1. Invokes `godot --headless --script res://tests/v5_15/headless_export_v5_checkpoint.gd`
 *    to capture all 12 benchmark + player-eye shots, all 4 deterministic time/weather
 *    baselines on the flagship commercial street shot, and the 12x4 = 48 environment audit matrix.
 * 2. Validates EVERY V5-03 world dump via `validateWorldDumpIntegrity` (3/3 horizon rings,
 *    100% v2 surface channels, 0 anchor drift, 0 truncated buffers).
 * 3. Replays all 16 live world dumps (12 core noon shots + 4 time/weather variants) through
 *    the V5-04 Offline CPU PBR Material & Lighting Diagnostic Replay engine (`render-round4-cpu-input.mjs`
 *    + `render-round4-cpu.py`) at 1920x1080, emitting `beauty,albedo,kit_id,owner_id` AOVs for
 *    the 5 benchmark shots and `beauty` for the 7 player-eye + 4 time/weather shots.
 * 4. Writes honest non-GPU provenance `v5_checkpoint_manifest.json` (never fakes native GPU!).
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { readRound4Snapshots } from '../engineering/lib/round4-replay-data.mjs';
import { captureHeadless, validateWorldDumpIntegrity } from '../engineering/render-r6-capture.mjs';
import {
  HONEST_LIMITATIONS,
  V5_RENDER_BACKEND,
  WATERMARK_LINES,
} from '../engineering/lib/v5-preview/provenance.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const BENCHMARK_SHOTS = ['city_fill', 'road_5cm', 'post_road', 'macro_near', 'macro_far'];
const PLAYER_EYE_SHOTS = [
  'p06_plaza_eye',
  'p07_commercial_street_eye',
  'p08_retaining_terrace_eye',
  'p09_harbor_quay_eye',
  'p10_post_road_shoulder_eye',
  'p11_volcano_mid_apron',
  'p12_valley_cordillera_overlook',
];
const WEATHER_BASELINES = ['noon_clear', 'overcast_rain', 'golden_dusk', 'night_lanterns'];
const FLAGSHIP_WEATHER_SHOT = 'p07_commercial_street_eye';

const { values: args } = parseArgs({
  options: {
    'snapshot-dir': { type: 'string', default: path.join(ROOT, 'scratch/v5_15_snapshots') },
    'out-dir': { type: 'string', default: path.join(ROOT, 'scratch/v5_15_visual_checkpoint') },
    width: { type: 'string', default: '1920' },
    height: { type: 'string', default: '1080' },
    scale: { type: 'string', default: '1' },
    replay: { type: 'boolean', default: false },
    shots: { type: 'string' },
    'skip-weather-renders': { type: 'boolean', default: false },
  },
});

const width = Number(args.width);
const height = Number(args.height);
const scale = Number(args.scale);
const snapshotDir = path.resolve(args['snapshot-dir']);
const outDir = path.resolve(args['out-dir']);
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const hashFile = (f) => sha256(fs.readFileSync(f));
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

function run(cmd, argv) {
  const res = spawnSync(cmd, argv, { cwd: ROOT, stdio: 'inherit' });
  if (res.error) throw res.error;
  if (res.status !== 0) throw new Error(`${cmd} failed with status ${res.status ?? res.signal}`);
}

const coreShots = args.shots
  ? args.shots.split(',').map((s) => s.trim()).filter(Boolean)
  : [...BENCHMARK_SHOTS, ...PLAYER_EYE_SHOTS];

const weatherShots = (!args['skip-weather-renders'] && coreShots.includes(FLAGSHIP_WEATHER_SHOT))
  ? WEATHER_BASELINES.map((b) => `${FLAGSHIP_WEATHER_SHOT}__${b}`)
  : [];

const allRenderShots = [...coreShots, ...weatherShots];

if (!args.replay) {
  fs.mkdirSync(snapshotDir, { recursive: true });
  const gdArgs = ['--script', 'res://tests/v5_15/headless_export_v5_checkpoint.gd', '--', '--out-dir', snapshotDir];
  if (args.shots) gdArgs.push('--shots', coreShots.join(','));
  if (args['skip-weather-renders']) gdArgs.push('--skip-weather-renders');
  await captureHeadless(gdArgs, allRenderShots.map((id) => `V5_CAPTURE_OK ${id}`));
}

const liveStatus = readJson(path.join(snapshotDir, 'v5_live_status.json'));
const probeSummary = readJson(path.join(snapshotDir, 'v5_probe_summary.json'));
const matrix48 = readJson(path.join(snapshotDir, 'v5_48_env_matrix.json'));

// Validate every exported V5-03 world dump strictly
const dumpRecords = [];
for (const id of allRenderShots) {
  const [entry] = readRound4Snapshots(snapshotDir, [id]);
  const bytes = fs.readFileSync(entry.binaryPath);
  const baseId = id.split('__')[0];
  const integrity = validateWorldDumpIntegrity(entry.dump, bytes, {
    requireHorizonRings: true,
    expectedHorizonRings: 3,
    requireExportedHorizonMeshes: ['macro_near', 'macro_far', 'p11_volcano_mid_apron', 'p12_valley_cordillera_overlook'].includes(baseId),
  });
  assert.equal(integrity.ok, true, `${id} failed V5-03 integrity: ${JSON.stringify(integrity.errors)}`);
  dumpRecords.push({
    id,
    base_shot: baseId,
    is_benchmark: BENCHMARK_SHOTS.includes(id),
    is_weather_variant: id.includes('__'),
    baseline_id: id.includes('__') ? id.split('__')[1] : 'noon_clear',
    camera: entry.dump.camera,
    geometry_digest: entry.dump.geometry_digest,
    scene_digest: entry.snapshot.provenance?.scene_digest ?? '',
    surface_channels_schema: entry.dump.surface_channels_schema ?? 'legacy_v1',
    stream: entry.dump.capture_provenance?.stream_settle ?? {},
    probe: probeSummary.probes?.[id] ?? null,
    world_dump_sha256: hashFile(entry.dumpPath),
    binary_sha256: sha256(bytes),
  });
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v5-15-checkpoint-'));
try {
  const triDir = path.join(tmpDir, 'triangles');
  const renderDir = path.join(tmpDir, 'renders');
  fs.mkdirSync(triDir, { recursive: true });
  fs.mkdirSync(renderDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  const pyExe = process.env.SEED_PROOF_PYTHON || 'python3';

  // Stream 1 shot at a time so peak temp .tri disk usage stays bounded to a single shot
  // instead of accumulating multi-gigabyte triangle streams for all 16 shots simultaneously.
  for (const rec of dumpRecords) {
    const aovs = rec.is_benchmark ? ['beauty', 'albedo', 'kit_id', 'owner_id'] : ['beauty'];
    run(process.execPath, [
      'scripts/engineering/render-round4-cpu-input.mjs',
      '--snapshot-dir', snapshotDir,
      '--out-dir', triDir,
      '--shots', rec.id,
      '--width', String(width),
      '--height', String(height),
      '--strict-v5',
    ]);
    run(pyExe, [
      'scripts/engineering/render-round4-cpu.py',
      '--input', triDir,
      '--out', renderDir,
      '--scale', String(scale),
      '--aovs', aovs.join(','),
      rec.id,
    ]);

    const provPath = path.join(renderDir, `${rec.id}.provenance.json`);
    const shotProv = readJson(provPath);
    assert.equal(shotProv.render_backend, V5_RENDER_BACKEND);
    assert.equal(shotProv.is_native_godot_gpu, false);

    const copiedFiles = {};
    for (const aov of aovs) {
      const fn = `${rec.id}.${aov}.png`;
      fs.copyFileSync(path.join(renderDir, fn), path.join(outDir, fn));
      copiedFiles[aov] = { file: fn, sha256: hashFile(path.join(outDir, fn)) };
      fs.rmSync(path.join(renderDir, fn), { force: true });
    }
    const compatPng = `${rec.id}.png`;
    if (fs.existsSync(path.join(renderDir, compatPng))) {
      fs.copyFileSync(path.join(renderDir, compatPng), path.join(outDir, compatPng));
      fs.rmSync(path.join(renderDir, compatPng), { force: true });
    }
    fs.copyFileSync(provPath, path.join(outDir, `${rec.id}.provenance.json`));
    fs.rmSync(provPath, { force: true });
    fs.rmSync(path.join(triDir, `${rec.id}.tri`), { force: true });
    fs.rmSync(path.join(triDir, `${rec.id}.json`), { force: true });

    rec.aovs = copiedFiles;
    rec.provenance_file = `${rec.id}.provenance.json`;
    rec.triangles = shotProv.triangle_count ?? 0;
  }

  fs.copyFileSync(path.join(snapshotDir, 'v5_live_status.json'), path.join(outDir, 'v5_live_status.json'));
  fs.copyFileSync(path.join(snapshotDir, 'v5_48_env_matrix.json'), path.join(outDir, 'v5_48_env_matrix.json'));
  fs.copyFileSync(path.join(snapshotDir, 'v5_probe_summary.json'), path.join(outDir, 'v5_probe_summary.json'));

  const manifestPath = path.join(outDir, 'v5_checkpoint_manifest.json');
  let mergedShots = dumpRecords;
  if (args.shots && fs.existsSync(manifestPath)) {
    const prevManifest = readJson(manifestPath);
    const byId = new Map((prevManifest.shots ?? []).map((s) => [s.id, s]));
    for (const rec of dumpRecords) byId.set(rec.id, rec);
    const canonicalOrder = [
      ...BENCHMARK_SHOTS,
      ...PLAYER_EYE_SHOTS,
      ...WEATHER_BASELINES.map((b) => `${FLAGSHIP_WEATHER_SHOT}__${b}`),
    ];
    mergedShots = canonicalOrder.filter((id) => byId.has(id)).map((id) => byId.get(id));
    for (const [id, rec] of byId.entries()) {
      if (!canonicalOrder.includes(id)) mergedShots.push(rec);
    }
  }

  const manifest = {
    schema: 'seed_v5_15_visual_checkpoint_v1',
    render_backend: V5_RENDER_BACKEND,
    is_native_godot_gpu: false,
    native_godot_forward_plus: false,
    forward_plus_equivalent: false,
    is_native_gpu_verified: false,
    is_cpu_replay: true,
    ssr_simulated: false,
    gpu_frame_time_available: false,
    watermark_lines: [...WATERMARK_LINES],
    dimensions: [width, height],
    supersample_scale: scale,
    limitations: [...HONEST_LIMITATIONS],
    live_v5_status_ok: Boolean(liveStatus.status?.ok),
    matrix_48_ok: Boolean(matrix48.ok),
    matrix_48_count: Number(matrix48.combination_count ?? 0),
    shot_count: mergedShots.length,
    benchmark_shots: BENCHMARK_SHOTS,
    player_eye_shots: PLAYER_EYE_SHOTS,
    weather_baselines: WEATHER_BASELINES,
    shots: mergedShots,
  };
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`V5-15 checkpoint rendered (${dumpRecords.length} updated, ${mergedShots.length} total + 48 env matrix): ${manifestPath}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
