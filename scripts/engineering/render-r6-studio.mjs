#!/usr/bin/env node
/** Render the actual studio Control layout and SubViewport geometry as a CPU diagnostic. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { encodePngRgba } from '../export/lib/png-encoder.mjs';
import { writeRound4Triangles } from './lib/round4-triangles.mjs';
import { injectPngProvenanceText } from './render-v05-desktop-proof.mjs';
import { captureHeadless } from './render-r6-capture.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const shots = ['race', 'wardrobe', 'mirror'];
const { values: args } = parseArgs({ options: {
  'snapshot-dir': { type: 'string', default: path.join(root, 'scratch/r6-studio') },
  'out-dir': { type: 'string', default: path.join(root, 'artifacts/round6/phase2_proof/studio') },
  replay: { type: 'boolean' }, help: { type: 'boolean' },
} });
if (args.help) {
  console.log('render-r6-studio.mjs [--replay] [--snapshot-dir DIR] [--out-dir DIR]');
  process.exit(0);
}
const snapshots = path.resolve(args['snapshot-dir']);
const output = path.resolve(args['out-dir']);
const hash = data => createHash('sha256').update(data).digest('hex');

function run(command, argv, options = {}) {
  const result = spawnSync(command, argv, { cwd: root, stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + ' failed: ' + (result.signal ?? result.status));
  return result.stdout;
}

// Preserve the actual Camera3D frustum, key, ambient and local candle lights.
// The CPU ABI has one directional shadow pass and no glow compositor.
function rasterize(frame, bin, exe, triangleFile) {
  const [, , width, height] = frame.stage;
  const { camera, lights, ambient, ambient_energy, exposure, background } = frame;
  const key = lights.find(l => l.direction && l.shadow);
  const local = lights.filter(l => l.pos);
  assert(key && local.length, 'No active studio lights');
  const fd = fs.openSync(triangleFile, 'w');
  let counts;
  try {
    counts = writeRound4Triangles({ dump: frame.meshes }, bin, fd, root, camera, width / height);
  } finally {
    fs.closeSync(fd);
  }
  assert(counts.written > 0 && frame.meshes.array_meshes.some(m => m.node_path.includes('StudioAvatar')),
    'No live avatar meshes');
  // 2x supersampling on both axes. No aerial extinction or horizon residency
  // in the isolated portrait room.
  const inputs = [width * 2, height * 2, ...camera.eye, ...camera.forward, ...camera.up,
    camera.fov, camera.near, camera.far, ...key.direction, ...key.color, key.energy,
    ...ambient, ambient_energy, ...background, ...background, exposure, key.angular_size,
    0, ...background, 0, 0, 0, 0, 0, local.length,
    ...local.flatMap(l => [...l.pos, ...l.color, l.energy, l.range])];
  assert(inputs.every(Number.isFinite));
  const rgb = run(exe, [triangleFile], {
    stdio: ['pipe', 'pipe', 'inherit'], input: inputs.join(' '), maxBuffer: width * height * 12 + 4096,
  });
  assert.equal(rgb.length, width * height * 12);
  return { rgb, triangles: counts.written };
}

function composite(frame, layout, rgb) {
  const [width, height] = frame.size;
  const [left, top, w, h] = frame.stage;
  assert.equal(layout.length, width * height * 4);
  assert(left >= 0 && top >= 0 && w > 0 && h > 0 && left + w <= width && top + h <= height);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dst = 4 * ((y + top) * width + left + x);
      const offset = 3 * (y * w * 4 + x * 2);
      const alpha = layout[dst + 3] / 255;
      for (let channel = 0; channel < 3; channel++) {
        const a = offset + channel;
        const b = a + 6 * w;
        const color = (rgb[a] + rgb[a + 3] + rgb[b] + rgb[b + 3]) / 4;
        layout[dst + channel] = Math.round(alpha * layout[dst + channel] + (1 - alpha) * color);
      }
      layout[dst + 3] = 255;
    }
  }
  return Buffer.from(encodePngRgba(width, height, layout));
}

function capture(shot, exe, triangleFile) {
  const source = path.join(snapshots, shot);
  const json = fs.readFileSync(source + '.json');
  const frame = JSON.parse(json);
  assert.equal(frame.schema, 'seed_r6_live_studio_v1');
  assert.equal(frame.shot, shot);
  assert.equal(frame.tab, shot === 'mirror' ? 'face' : shot);
  assert.equal(frame.mode, shot === 'mirror' ? 'mirror' : 'creation');
  assert.equal(frame.framing, { mirror: 'face', race: 'full', wardrobe: 'half' }[shot]);
  if (shot === 'wardrobe') {
    const hat = frame.wardrobe.headwear_hat;
    assert(hat?.asset_id && hat.primary_dye && hat.secondary_dye, 'No live dual-dye preview');
    assert.equal(frame.body.fitted_body, true);
    assert.deepEqual(frame.body.outfit.headwear_hat, hat);
    assert(frame.meshes.array_meshes.some(m => m.node_path.includes('/' + hat.asset_id + '/')),
      'Selected hat has no visible mounted mesh');
  }
  const controls = new Map(frame.controls.map(row => [row.name, row]));
  for (const id of ['NavSpine', 'RightFolioColumn', 'Confirm', 'StudioStage', 'CameraAndLight', 'PoseAndOutfit']) {
    assert(controls.has(id), 'Missing live Control ' + id);
  }
  assert.deepEqual(controls.get('StudioStage').bounds, frame.stage);
  for (const id of ['Step_race', 'Step_body']) assert.equal(controls.get(id).disabled, shot === 'mirror');
  const bin = fs.readFileSync(source + '.bin');
  const layout = fs.readFileSync(source + '.rgba');
  const layoutHash = hash(layout);
  const { rgb, triangles } = rasterize(frame, bin, exe, triangleFile);
  const png = injectPngProvenanceText(composite(frame, layout, rgb), {
    ProofBackend: 'CPU mesh replay + Godot Control and TextServer reconstruction',
    NativeGodotForwardPlus: 'false', ForwardPlusEquivalent: 'false', SnapshotSHA256: hash(json),
    MeshSHA256: hash(bin), ControlsSHA256: layoutHash,
  });
  const image = shot + '.offline.png';
  fs.writeFileSync(path.join(output, image), png);
  const { meshes, ...summary } = frame;
  console.log('R6 studio ' + shot + ': ' + triangles + ' triangles, ' + frame.controls.length + ' controls');
  return { ...summary, image, png_sha256: hash(png), snapshot_sha256: hash(json),
    mesh_sha256: hash(bin), layout_sha256: layoutHash, triangles,
    avatar_meshes: meshes.array_meshes.map(m => m.node_path),
    room_instances: meshes.multimeshes.reduce((n, m) => n + m.count, 0) };
}

if (!args.replay) {
  await captureHeadless(['--fixed-fps', '60', '--script', 'res://tests/headless_export_r6_studio.gd',
    '--', snapshots], shots.map(id => 'R6_STUDIO_CAPTURE ' + id));
}
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'r6-studio-'));
try {
  const exe = path.join(temp, 'rasterizer');
  run('c++', ['-std=c++17', '-O3', 'scripts/engineering/lib/round4-cpu.cpp', '-o', exe]);
  fs.mkdirSync(output, { recursive: true });
  const manifest = {
    schema: 'seed_r6_studio_offline_proof_v1', native_godot_forward_plus: false,
    source: 'Godot headless CharacterCustomizer scene, TextServer glyphs, live SubViewport camera and meshes',
    limitations: ['Offline reconstruction, no native framebuffer', 'CPU key light and local candles, no rim light or glow pass',
      'Approximate shading, corner antialiasing, text clipping and scrollbar appearance'],
    shots: shots.map(shot => capture(shot, exe, path.join(temp, 'stage.tri'))),
  };
  fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
