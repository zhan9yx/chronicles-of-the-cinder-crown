#!/usr/bin/env node
/**
 * Capture live Godot meshes, then replay them with the V5-04 Offline CPU PBR
 * Material & Lighting Diagnostic Replay engine across beauty + diagnostic AOVs.
 * No display, GPU framebuffer, scene substitute or art preset.
 *
 * node scripts/engineering/render-r6-world.mjs [--shots city_fill,road_5cm,post_road,macro_near,macro_far]
 *   [--replay | --verify-only] [--aovs beauty,albedo,normal,roughness,kit_id,owner_id,depth]
 *   [--scale 1] [--width 1920 --height 1080]
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { Vector3 } from 'three';
import { readRound4Snapshots, getRound4Camera } from './lib/round4-replay-data.mjs';
import { matrixFromGodot12 } from './lib/round4-triangles.mjs';
import { captureHeadless, validateWorldDumpIntegrity } from './render-r6-capture.mjs';
import {
  HONEST_LIMITATIONS,
  V5_RENDER_BACKEND,
  WATERMARK_LINES,
  parseAovList,
} from './lib/v5-preview/provenance.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const shots = ['city_fill', 'road_5cm', 'post_road', 'macro_near', 'macro_far'];
const { values: args } = parseArgs({ options: {
  'snapshot-dir': { type: 'string', default: path.join(root, 'scratch/r6-world') },
  'out-dir': { type: 'string', default: path.join(root, 'artifacts/round6/phase2_proof/world') },
  shots: { type: 'string', default: shots.join(',') },
  aovs: { type: 'string', default: 'all' },
  pass: { type: 'string' },
  scale: { type: 'string', default: '1' },
  width: { type: 'string', default: '1920' },
  height: { type: 'string', default: '1080' },
  replay: { type: 'boolean' },
  'verify-only': { type: 'boolean' },
  help: { type: 'boolean' },
} });
if (args.help) {
  console.log(
    'render-r6-world.mjs [--replay | --verify-only] [--shots ' + shots.join(',') + ']'
    + ' [--aovs beauty,albedo,normal,roughness,kit_id,owner_id,depth | --pass PASS]'
    + ' [--scale 1] [--width 1920 --height 1080] [--snapshot-dir DIR] [--out-dir DIR]',
  );
  process.exit(0);
}
const ids = args.shots.split(',').filter(Boolean);
assert(ids.length > 0 && ids.every((id) => shots.includes(id)) && new Set(ids).size === ids.length, 'Invalid or duplicate shot');
const requestedAovs = parseAovList(args.pass ?? args.aovs);
const width = Number(args.width);
const height = Number(args.height);
const scale = Number(args.scale);
assert(Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0, 'Invalid output dimensions');
assert(Number.isFinite(scale) && scale >= 1 && scale <= 3, 'Invalid scale (expected 1..3)');

const snapshots = path.resolve(args['snapshot-dir']);
const output = path.resolve(args['out-dir']);
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const hashFile = (file) => sha256(fs.readFileSync(file));
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function run(command, argv) {
  const result = spawnSync(command, argv, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + ' failed: ' + (result.signal ?? result.status));
}

function floats(bytes, ref) {
  assert(ref.off >= 0 && ref.count > 0 && ref.off + 4 * ref.count <= bytes.length);
  return new Float32Array(bytes.buffer, bytes.byteOffset + ref.off, ref.count);
}

// Match the new slot to a real, camera-facing, hydrated GLB transform. The
// asset ID alone could also belong to a pre-existing prop elsewhere in town.
function verifyCity(dump, bytes, camera) {
  const { slots, placed, by_district } = dump.shot_stage;
  const instances = dump.hydrated_assets.map((asset) => [asset.asset_id, asset.mat4.slice(12, 15)]);
  for (const batch of dump.instanced_glb_batches) {
    const xf = floats(bytes, batch.xforms);
    for (let i = 0; i < batch.count; i += 1) {
      instances.push([batch.asset_id, Array.from(xf.subarray(i * 12 + 9, i * 12 + 12))]);
    }
  }
  const up = new Vector3(...camera.up);
  const forward = new Vector3(...camera.forward);
  const right = forward.clone().cross(up);
  const matched = slots.filter(({ pos, entry_id }) => {
    const delta = new Vector3(...pos).sub(new Vector3(...camera.eye));
    const depth = delta.dot(forward);
    const half = Math.tan(camera.fov * Math.PI / 360) * depth;
    return depth >= camera.near && depth < camera.far && Math.abs(delta.dot(up)) < half
      && Math.abs(delta.dot(right)) < half * 16 / 9
      && instances.some(([id, origin]) => id === entry_id
        && Math.hypot(pos[0] - origin[0], pos[2] - origin[2]) < 0.1 && Math.abs(pos[1] - origin[1]) < 0.25);
  });
  assert(matched.length, 'No in-frustum R6 city slot matches a captured GLB transform');
  return { placed, by_district, matched };
}

// Re-measure spacing from the actual exported vertex positions. The streamer's
// configured pitch and its count of resident patches cannot prove 5 cm geometry.
function verifyRoad(dump, bytes) {
  const { mesh_paths, ...stage } = dump.shot_stage;
  assert.equal(stage.pitch_mm, 50);
  assert.equal(stage.stride, 1);
  assert(stage.road_cells > 0 && stage.paved_cells > 0, 'No paved road in patch');
  if (dump.camera.id === 'post_road') {
    assert.equal(stage.contact.road_id, 'west_trade');
    assert(stage.contact.road_weight >= 0.75, 'Not supported by the atlas roadbed');
    assert.equal(stage.grade, 'post');
    assert.equal(stage.road_grade_mask, 1 << 3);
  } else {
    assert.equal(stage.contact.material_id, 111);
    assert(stage.contact.flags & (1 << 9), 'No authoritative street deck');
    assert.equal(stage.grade, 'commercial');
    assert.equal(stage.road_grade_mask, 1 << 1, 'Expected a commercial street in the active capital solution');
    assert(stage.contact.owner_id > 0, 'No owner at surveyed point');
  }
  const point = new Vector3();
  const xs = new Set();
  const zs = new Set();
  const ys = new Set();
  const captured = [];
  for (const mesh of dump.array_meshes) {
    if (!mesh_paths.includes(mesh.node_path)) continue;
    const mat = matrixFromGodot12(mesh.xform);
    for (const surface of mesh.surfaces) {
      const data = floats(bytes, surface.pos);
      for (let i = 0; i < data.length; i += 3) {
        point.fromArray(data, i).applyMatrix4(mat);
        if (Math.hypot(point.x - dump.camera.look_at[0], point.z - dump.camera.look_at[2]) > 1.5) continue;
        xs.add(Math.round(point.x * 1000));
        ys.add(Math.round(point.y * 1000));
        zs.add(Math.round(point.z * 1000));
      }
    }
    captured.push(mesh.node_path);
  }
  const steps = (coords) => [...coords].sort((a, b) => a - b)
    .filter((v, i, values) => i && Math.abs(v - values[i - 1] - 50) <= 1).length;
  const measured = { steps_x_50mm: steps(xs), steps_z_50mm: steps(zs), unique_y_mm: ys.size };
  assert(measured.steps_x_50mm && measured.steps_z_50mm && ys.size > 1,
    'No 5 cm grid with relief near road target: ' + JSON.stringify(measured));
  return { ...stage, measured, captured };
}

function verifyMacro(dump, bytes) {
  const { sample, instance } = dump.shot_stage;
  assert(sample.present && sample.landforms_enabled && sample.instance_id === instance.id);
  assert(sample.surface_weight > 0 && Math.abs(sample.height_delta_m) > 0);
  const category = dump.camera.id === 'macro_near' ? 'terrain' : 'horizon';
  const [x, , z] = dump.camera.look_at;
  const point = new Vector3();
  let nearest = Infinity;
  let hit;
  for (const mesh of dump.array_meshes) {
    if (mesh.category !== category) continue;
    const mat = matrixFromGodot12(mesh.xform);
    for (const surface of mesh.surfaces) {
      const data = floats(bytes, surface.pos);
      for (let i = 0; i < data.length; i += 3) {
        point.fromArray(data, i).applyMatrix4(mat);
        const distance = Math.hypot(point.x - x, point.z - z);
        if (distance < nearest) {
          nearest = distance;
          hit = { node: mesh.node_path, vertex_m: point.toArray(), distance_xz_m: distance };
        }
      }
    }
  }
  assert(nearest < instance.diameter_m / 2, 'No ' + category + ' mesh at landform');
  return { ...dump.shot_stage, closest_vertex: hit };
}

function verify(id) {
  const [entry] = readRound4Snapshots(snapshots, [id]);
  const { snapshot, dump, binaryPath } = entry;
  const camera = getRound4Camera(entry, width / height);
  const bytes = fs.readFileSync(binaryPath);
  const provenance = dump.capture_provenance;
  assert.equal(provenance.geometry_digest, dump.geometry_digest);
  assert.equal(provenance.files.bin_bytes, bytes.length);
  assert.equal(provenance.stream_settle.settled, true, id + ' did not settle');
  assert.equal(provenance.focus_drift_m, 0, id + ' focus drift');
  assert(dump.shot_stage.ok && dump.shot_stage.shot === id, id + ' is missing R6 evidence');
  if (dump.surface_channels_schema === 'seed_v5_surface_channels_v2') {
    const integrity = validateWorldDumpIntegrity(dump, bytes);
    assert.equal(integrity.ok, true, `${id} failed V5-03 dump integrity: ${JSON.stringify(integrity.errors)}`);
  }
  const prototypes = new Set(readJson(path.join(root, 'data/worldgen/landforms/catalog.v1.json'))
    .entries.filter((item) => item.scaleSemantic === 'landform_prototype').map((item) => item.assetId));
  const forbidden = dump.exported_asset_ids.filter((asset) => prototypes.has(asset));
  assert.deepEqual(forbidden, [], 'Static macro prototype in the live export');
  const inspect = id === 'city_fill' ? verifyCity : ['road_5cm', 'post_road'].includes(id) ? verifyRoad : verifyMacro;
  return {
    id, seed: provenance.world_seed, quality: provenance.quality_tier,
    camera: dump.camera, scene_digest: snapshot.provenance.scene_digest,
    geometry_digest: dump.geometry_digest, binary_sha256: sha256(bytes),
    snapshot_sha256: hashFile(entry.snapshotPath), world_dump_sha256: hashFile(entry.dumpPath),
    surface_channels_schema: dump.surface_channels_schema ?? 'legacy_v1',
    stream: provenance.stream_settle, missing_assets: dump.missing_asset_details,
    unsupported_features: dump.unsupported_features, static_macro_prototypes: forbidden,
    evidence: inspect(dump, bytes, camera),
  };
}

if (!args.replay && !args['verify-only']) {
  await captureHeadless(['--script', 'res://tests/headless_export_r6_world.gd',
    '--', '--out-dir', snapshots, '--shots', args.shots], ids.map((id) => 'R6_CAPTURE_OK ' + id));
}
const records = ids.map(verify);
const macros = records.filter((row) => row.id.startsWith('macro_'));
if (macros.length === 2) {
  assert.equal(macros[0].evidence.instance.id, macros[1].evidence.instance.id);
  assert.deepEqual(macros[0].camera.look_at, macros[1].camera.look_at);
}
if (args['verify-only']) {
  for (const row of records) console.log(row.id, row.evidence);
  process.exit(0);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'r6-world-v5-'));
try {
  const input = path.join(tmp, 'triangles');
  const renders = path.join(tmp, 'renders');
  run(process.execPath, [
    'scripts/engineering/render-round4-cpu-input.mjs',
    '--shots', args.shots,
    '--snapshot-dir', snapshots,
    '--out-dir', input,
    '--width', String(width),
    '--height', String(height),
  ]);
  run(process.env.SEED_PROOF_PYTHON || 'python3', [
    'scripts/engineering/render-round4-cpu.py',
    '--input', input,
    '--out', renders,
    '--scale', String(scale),
    '--aovs', requestedAovs.join(','),
    ...ids,
  ]);

  fs.mkdirSync(output, { recursive: true });
  for (const record of records) {
    const replay = readJson(path.join(input, `${record.id}.json`));
    const shotProv = readJson(path.join(renders, `${record.id}.provenance.json`));
    assert.equal(replay.geometryDigest, record.geometry_digest);
    assert(replay.geometry.written > 0);
    assert.equal(shotProv.render_backend, V5_RENDER_BACKEND);
    assert.equal(shotProv.is_native_godot_gpu, false);

    for (const aov of requestedAovs) {
      const aovFile = `${record.id}.${aov}.png`;
      fs.copyFileSync(path.join(renders, aovFile), path.join(output, aovFile));
    }
    if (requestedAovs.includes('beauty')) {
      const compatFile = `${record.id}.png`;
      fs.copyFileSync(path.join(renders, compatFile), path.join(output, compatFile));
      record.image = compatFile;
      record.png_sha256 = hashFile(path.join(output, compatFile));
    }
    fs.copyFileSync(path.join(renders, `${record.id}.provenance.json`), path.join(output, `${record.id}.provenance.json`));
    record.provenance_file = `${record.id}.provenance.json`;
    record.aovs = shotProv.aovs;
    record.triangles = replay.geometry.written;
    record.v2_surface_triangles = replay.geometry.v2SurfaceTriangles ?? 0;
  }

  const manifest = {
    schema: 'seed_r6_offline_world_proof_v2',
    render_backend: V5_RENDER_BACKEND,
    proof_backend: V5_RENDER_BACKEND,
    renderer: 'V5-04 Offline CPU PBR Material & Lighting Diagnostic Replay of live Godot headless geometry',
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
    requested_aovs: requestedAovs,
    limitations: [...HONEST_LIMITATIONS, 'In-frustum placement checks do not determine occlusion'],
    shots: records,
  };
  const filename = ids.length === shots.length ? 'manifest.json' : ids.join('-') + '.manifest.json';
  fs.writeFileSync(path.join(output, filename), JSON.stringify(manifest, null, 2) + '\n');
  console.log('V5-04 R6 world replay: ' + path.join(output, filename));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
