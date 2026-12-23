#!/usr/bin/env node
/** Convert the live Godot world dump to a packed input stream for the offline CPU rasterizer. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { getRound4Camera, getRound4Lighting, readRound4Snapshots } from './lib/round4-replay-data.mjs';
import { ROUND4_TRIANGLE_BYTES, writeRound4Triangles } from './lib/round4-triangles.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const { values: args } = parseArgs({ options: {
  'snapshot-dir': { type: 'string', default: path.join(ROOT, 'artifacts/round4_proof/snapshots') },
  'out-dir': { type: 'string', default: path.join(ROOT, 'artifacts/round4_proof/cpu_input') },
  shots: { type: 'string' },
  width: { type: 'string', default: '1920' },
  height: { type: 'string', default: '1080' },
  help: { type: 'boolean' },
} });
if (args.help) {
  console.log('render-round4-cpu-input.mjs --snapshot-dir DIR --out-dir DIR [--shots ID,ID] [--width 1920 --height 1080]');
  process.exit(0);
}

const width = Number(args.width);
const height = Number(args.height);
if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) throw new Error('Invalid image dimensions');
const input = path.resolve(args['snapshot-dir']);
const output = path.resolve(args['out-dir']);
const entries = readRound4Snapshots(input, args.shots?.split(','));
fs.mkdirSync(output, { recursive: true });
for (const entry of entries) {
  const camera = getRound4Camera(entry, width / height);
  const lighting = getRound4Lighting(entry);
  const triPath = path.join(output, `${entry.id}.tri`);
  const tmpPath = `${triPath}.${process.pid}.tmp`;
  const fd = fs.openSync(tmpPath, 'wx');
  let geometry;
  try {
    geometry = writeRound4Triangles(entry, fs.readFileSync(entry.binaryPath), fd, ROOT, camera, width / height);
  } catch (error) {
    fs.rmSync(tmpPath, { force: true });
    throw new Error(`${entry.id}: ${error.message}`, { cause: error });
  } finally {
    fs.closeSync(fd);
  }

  fs.renameSync(tmpPath, triPath);
  fs.writeFileSync(path.join(output, `${entry.id}.json`), `${JSON.stringify({
    schema: 'seed_round4_cpu_triangle_stream_v1',
    shot: entry.id,
    ...camera,
    ...lighting,
    width,
    height,
    triangleBytes: ROUND4_TRIANGLE_BYTES,
    geometry,
    sceneDigest: entry.snapshot.provenance.scene_digest,
    geometryDigest: entry.dump.geometry_digest,
    horizonResidency: entry.dump.array_meshes.find((mesh) => mesh.horizon_residency)?.horizon_residency,
    alphaCoverage: geometry.foliageCutoutInstances > 0
      ? 'Captured habitat alpha atlas clipped in UV space, GLB masks sampled per triangle, blend coverage approximated'
      : 'GLB masks sampled per triangle, habitat cards and blend coverage approximated',
    shadingInput: 'Godot exported vertex albedo and GLB texture samples in sRGB',
  }, null, 2)}\n`);
  console.log(`${entry.id}: ${geometry.written.toLocaleString()} triangles, ${lighting.lights.length} captured local lights, ${geometry.viewmodelRoles.weapon} weapon triangles, ${geometry.foliageCutoutInstances} masked foliage instances`);
}
