#!/usr/bin/env node
/**
 * Greyharbor Non-Random Capital Masterplan Live GLB Hydration & 8-Camera PBR Visual Proof Runner.
 *
 * 1. Invokes `godot --headless --path godot --script res://tests/v5_masterplan/headless_v5_masterplan_render_proof.gd`
 *    with `--export-dir <snapshotDir>` to hydrate Greyharbor's 118 buildings + 220 props from real
 *    baked `.glb` meshes + V5-02 24-layer roads/plazas/terraces + V5-13 retaining walls, and export
 *    V5-03 world dumps for all 8 curated unobstructed cameras.
 * 2. Validates every V5-03 world dump via `validateWorldDumpIntegrity` (100% v2 surface channels,
 *    0 truncated buffers, 0 missing GLBs).
 * 3. Replays all 8 curated Greyharbor cameras through the V5-04 Offline CPU PBR Material & Lighting
 *    Diagnostic Replay engine (`render-round4-cpu-input.mjs` + `render-round4-cpu.py`) at 1920x1080.
 * 4. Writes honest non-GPU provenance manifest `greyharbor_masterplan_proof_manifest.json`.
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
const DEFAULT_BLUEPRINT_REL = 'data/worldgen/capitals/greyharbor_masterplan.v1.json';
const DEFAULT_OUT_DIR = '/Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546/scratch/greyharbor_masterplan_proof';

const { values: args } = parseArgs({
  options: {
    blueprint: { type: 'string', default: DEFAULT_BLUEPRINT_REL },
    'snapshot-dir': { type: 'string', default: '' },
    'out-dir': { type: 'string', default: DEFAULT_OUT_DIR },
    width: { type: 'string' },
    height: { type: 'string' },
    scale: { type: 'string', default: '1' },
    aovs: { type: 'string' },
    shots: { type: 'string' },
    jobs: { type: 'string' },
    'compress-level': { type: 'string' },
    fast: { type: 'boolean', default: false },
    replay: { type: 'boolean', default: false },
  },
});

const fastPreset = Boolean(args.fast);
const width = Number(args.width ?? (fastPreset ? '1280' : '1920'));
const height = Number(args.height ?? (fastPreset ? '720' : '1080'));
const scale = Number(args.scale);
const aovsRaw = args.aovs ?? 'beauty';
const compressLevel = Number(args['compress-level'] ?? (fastPreset ? '1' : '6'));
const jobs = args.jobs ? Number(args.jobs) : Math.min(4, Math.max(1, os.cpus().length));
const blueprintAbs = path.resolve(ROOT, args.blueprint);
const outDir = path.resolve(args['out-dir']);
const snapshotDir = args['snapshot-dir']
  ? path.resolve(args['snapshot-dir'])
  : path.join(outDir, '_snapshots');

const blueprint = JSON.parse(fs.readFileSync(blueprintAbs, 'utf8'));
const allCameraIds = (blueprint.masterplan_cameras ?? []).map((c) => c.id);
assert(allCameraIds.length > 0, `No masterplan_cameras found in ${blueprintAbs}`);

const selectedShots = args.shots
  ? args.shots.split(',').map((s) => s.trim()).filter(Boolean)
  : allCameraIds;

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const hashFile = (f) => sha256(fs.readFileSync(f));
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

function run(cmd, argv) {
  const res = spawnSync(cmd, argv, { cwd: ROOT, stdio: 'inherit' });
  if (res.error) throw res.error;
  if (res.status !== 0) throw new Error(`${cmd} failed with status ${res.status ?? res.signal}`);
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(snapshotDir, { recursive: true });

if (!args.replay) {
  const godotBlueprintRel = path.relative(path.join(ROOT, 'godot'), blueprintAbs);
  const gdArgs = [
    '--script', 'res://tests/v5_masterplan/headless_v5_masterplan_render_proof.gd',
    '--',
    '--export-dir', snapshotDir,
    '--blueprint', godotBlueprintRel,
  ];
  if (args.shots) gdArgs.push('--shots', selectedShots.join(','));
  await captureHeadless(gdArgs, selectedShots.map((id) => `MASTERPLAN_CAPTURE_OK ${id}`));
}

const hydrationSummaryPath = path.join(snapshotDir, 'masterplan_hydration_summary.json');
assert(fs.existsSync(hydrationSummaryPath), `Missing hydration summary: ${hydrationSummaryPath}`);
const hydrationSummary = readJson(hydrationSummaryPath);
assert.equal(hydrationSummary.ok, true, 'Masterplan hydration summary reported ok=false');
assert.equal(hydrationSummary.procedural_fallback_used, false, 'procedural_fallback_used must be false');
assert.equal(hydrationSummary.random_scatter_used, false, 'random_scatter_used must be false');
assert.equal(hydrationSummary.missing_glb_count, 0, 'missing_glb_count must be 0');

// Strictly validate every exported V5-03 camera world dump
const dumpRecords = [];
for (const id of selectedShots) {
  const [entry] = readRound4Snapshots(snapshotDir, [id]);
  const bytes = fs.readFileSync(entry.binaryPath);
  const integrity = validateWorldDumpIntegrity(entry.dump, bytes, {
    requireHorizonRings: false,
  });
  assert.equal(integrity.ok, true, `${id} failed V5-03 world dump integrity: ${JSON.stringify(integrity.errors)}`);
  assert.equal(integrity.v2_completeness_rate, 1, `${id} v2 completeness rate must be 1.0`);
  dumpRecords.push({
    id,
    camera: entry.dump.camera,
    geometry_digest: entry.dump.geometry_digest,
    scene_digest: entry.snapshot.provenance?.scene_digest ?? '',
    surface_channels_schema: entry.dump.surface_channels_schema ?? 'legacy_v1',
    hydrated_assets_in_frustum: (entry.dump.hydrated_assets ?? []).length,
    array_meshes_in_frustum: (entry.dump.array_meshes ?? []).length,
    world_dump_sha256: hashFile(entry.dumpPath),
    binary_sha256: sha256(bytes),
  });
}

const requestedAovs = aovsRaw.split(',').map((s) => s.trim()).filter(Boolean);
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'greyharbor-masterplan-proof-'));
try {
  const triDir = path.join(tmpDir, 'triangles');
  const renderDir = path.join(tmpDir, 'renders');
  fs.mkdirSync(triDir, { recursive: true });
  fs.mkdirSync(renderDir, { recursive: true });

  const pyExe = process.env.SEED_PROOF_PYTHON || 'python3';
  const shotIds = dumpRecords.map((r) => r.id);

  // Batch all shots into ONE triangle-pack pass (reuses surface kit binary cache + shared GLB LRU)
  // and ONE parallel CPU PBR rasterization pass (reuses SHA-256 cached C++ rasterizer binary).
  const tPack0 = performance.now();
  run(process.execPath, [
    'scripts/engineering/render-round4-cpu-input.mjs',
    '--snapshot-dir', snapshotDir,
    '--out-dir', triDir,
    '--shots', shotIds.join(','),
    '--width', String(width),
    '--height', String(height),
    '--strict-v5',
  ]);
  const packSec = (performance.now() - tPack0) / 1000;

  const tRender0 = performance.now();
  run(pyExe, [
    'scripts/engineering/render-round4-cpu.py',
    '--input', triDir,
    '--out', renderDir,
    '--scale', String(scale),
    '--aovs', requestedAovs.join(','),
    '--jobs', String(Math.min(jobs, shotIds.length)),
    '--compress-level', String(compressLevel),
    ...shotIds,
  ]);
  const renderSec = (performance.now() - tRender0) / 1000;

  for (const rec of dumpRecords) {
    const provPath = path.join(renderDir, `${rec.id}.provenance.json`);
    const shotProv = readJson(provPath);
    assert.equal(shotProv.render_backend, V5_RENDER_BACKEND);
    assert.equal(shotProv.is_native_godot_gpu, false);

    const copiedFiles = {};
    for (const aov of requestedAovs) {
      const fn = `${rec.id}.${aov}.png`;
      const dst = path.join(outDir, fn);
      fs.copyFileSync(path.join(renderDir, fn), dst);
      copiedFiles[aov] = { file: fn, path: dst, sha256: hashFile(dst) };
    }
    const compatPng = `${rec.id}.png`;
    if (fs.existsSync(path.join(renderDir, compatPng))) {
      fs.copyFileSync(path.join(renderDir, compatPng), path.join(outDir, compatPng));
    }
    fs.copyFileSync(provPath, path.join(outDir, `${rec.id}.provenance.json`));

    rec.aovs = copiedFiles;
    rec.provenance_file = `${rec.id}.provenance.json`;
    rec.triangles = shotProv.geometry_summary?.written ?? 0;
  }

  fs.copyFileSync(hydrationSummaryPath, path.join(outDir, 'masterplan_hydration_summary.json'));

  const manifestPath = path.join(outDir, 'greyharbor_masterplan_proof_manifest.json');
  const manifest = {
    schema: 'v5_greyharbor_masterplan_proof_v1',
    city_id: hydrationSummary.city_id,
    blueprint_id: hydrationSummary.blueprint_id,
    render_backend: V5_RENDER_BACKEND,
    is_native_godot_gpu: false,
    native_godot_forward_plus: false,
    forward_plus_equivalent: false,
    is_native_gpu_verified: false,
    is_cpu_replay: true,
    fast_preset: fastPreset,
    watermark_lines: [...WATERMARK_LINES],
    limitations: [...HONEST_LIMITATIONS],
    dimensions: [width, height],
    supersample_scale: scale,
    procedural_fallback_used: false,
    random_scatter_used: false,
    hydrated_buildings: hydrationSummary.hydrated_buildings,
    hydrated_props: hydrationSummary.hydrated_props,
    unique_glb_assets: hydrationSummary.unique_glb_assets,
    missing_glb_count: hydrationSummary.missing_glb_count,
    shot_count: dumpRecords.length,
    timings_sec: {
      pack: Number(packSec.toFixed(3)),
      render: Number(renderSec.toFixed(3)),
    },
    shots: dumpRecords,
  };
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Greyharbor Masterplan PBR proof complete (${dumpRecords.length} shots, pack=${packSec.toFixed(2)}s, render=${renderSec.toFixed(2)}s): ${manifestPath}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
