import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { encodeDeterministicPngBuffer } from '../scripts/art/atlas/software-ortho-baker.mjs';
import { buildV05Webgl2Html } from '../scripts/engineering/render-v05-desktop-proof.mjs';
import { prepareRound4FoliageCutout } from '../scripts/engineering/lib/round4-foliage.mjs';
import { getRound4Camera, getRound4Lighting } from '../scripts/engineering/lib/round4-replay-data.mjs';
import { matrixFromGodot12, ROUND4_TRIANGLE_BYTES, writeRound4Triangles } from '../scripts/engineering/lib/round4-triangles.mjs';

const liveCamera = {
  viewport: [1280, 720],
  fov_deg: 80,
  near: 0.05,
  far: 720,
  projection: 0,
  keep_aspect: 1,
  world_transform_4x4: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 12, 4, -3, 1],
};

test('replay uses the live camera basis, clip planes and keep-aspect mode', () => {
  const entry = { id: 'shot', snapshot: { camera: { ...liveCamera, keep_aspect: 0 } } };
  const camera = getRound4Camera(entry, 16 / 9);
  assert.deepEqual(camera.eye, [12, 4, -3]);
  assert.deepEqual(camera.forward.map((axis) => axis || 0), [0, 0, -1]);
  assert.equal(camera.near, 0.05);
  assert.equal(camera.far, 720);
  assert.equal(camera.fov, 2 * Math.atan(Math.tan(40 * Math.PI / 180) / (16 / 9)) * 180 / Math.PI);
  entry.snapshot.camera = { ...liveCamera, projection: 1 };
  assert.throws(() => getRound4Camera(entry, 16 / 9), /outside the perspective replay contract/);
});

test('CPU stream retains the exact affine mount and uses the live posed-weapon category', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'round4-triangle-test-'));
  const output = path.join(directory, 'geometry.tri');
  const fd = fs.openSync(output, 'wx');
  try {
    const xform = [1, 0, 0, 0, 2, 0, 0, 0, 1, 12, 4, -5];
    assert.deepEqual(matrixFromGodot12(xform).elements, [1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 12, 4, -5, 1]);
    const dump = { array_meshes: [{
      xform,
      viewmodel_role: 'weapon',
      surfaces: [{
        pos: { off: 0, count: 9 },
        nrm: { off: 36, count: 9 },
        mat: { color: [0.25, 0.5, 0.75], emission: [0.5, 0, 0] },
      }],
    }] };
    const binary = Buffer.from(new Float32Array([0, 0, 0, 0, 0.25, 0, 0.5, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1]).buffer);
    const camera = getRound4Camera({ id: 'shot', snapshot: { camera: liveCamera } }, 16 / 9);
    const counts = writeRound4Triangles({ dump }, binary, fd, directory, camera, 16 / 9);
    assert.deepEqual(counts.viewmodelRoles, { hand: 0, weapon: 1 });
    const bytes = fs.readFileSync(output);
    assert.equal(bytes.length, ROUND4_TRIANGLE_BYTES);
    const floats = new Float32Array(bytes.buffer, bytes.byteOffset, 28);
    assert.deepEqual(Array.from(floats.slice(0, 9)), [12, 4, -5, 0, 0, 1, 0.25, 0.5, 0.75]);
    assert.deepEqual(Array.from(floats.slice(9, 12)), [12.5, 4, -5]);
    assert.equal(floats[27], 0.5);
    assert.equal(bytes.readUInt32LE(112), 6);
  } finally {
    fs.closeSync(fd);
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('lighting preserves night exposure and local fixtures from the capture', () => {
  const frame = {
    sun_dir: [0.8, -0.6, 0], sun_color: [0.6, 0.7, 0.9], sun_energy: 0,
    sun_direction_readback: { effective_direction: [0.8000001, -0.6000001, 0] },
    ambient_color: [0.1, 0.2, 0.3], ambient_energy: 0.2,
    sky_top_color: [0.02, 0.03, 0.1], sky_horizon_color: [0.04, 0.06, 0.13],
    tonemap_exposure: 0.92,
  };
  const actual = { fixture_id: 'fixture_a', position: [10, 5, 41], color: [1, 0.66, 0.35], energy: 3.2, range: 8, attenuation: 1.8, visible: true };
  const light = getRound4Lighting({
    dump: { effective_lighting: frame, light_state: { omni_lights: [actual, { ...actual, visible: false }] } },
    snapshot: {},
  });
  assert.deepEqual(light.sun, frame.sun_direction_readback.effective_direction);
  assert.equal(light.energy, 0);
  assert.equal(light.tonemapExposure, 0.92);
  assert.equal(light.lights.length, 1);
  assert.deepEqual(light.lights[0].pos, [10, 5, 41]);
  assert.equal(light.lights[0].energy, 3.2);
  assert.equal(light.lights[0].attenuation, 1.8);
});

test('captured habitat atlas clips the original geometry using the exact instance cell offset', () => {
  const atlas = new Uint8Array(4 * 2 * 4);
  atlas[4 * 2 + 3] = 255;
  atlas[4 * 6 + 3] = 255;
  const definition = {
    alpha_cutoff: 0.44,
    ground_cover_atlas_columns: 2,
    ground_cover_atlas_offset: 0,
    albedo_texture_png_base64: encodeDeterministicPngBuffer(atlas, 4, 2).toString('base64'),
  };
  const card = {
    positions: new Float32Array([0, 0, -2, 1, 0, -2, 1, 1, -2, 0, 1, -2]),
    indices: new Uint32Array([0, 1, 2, 0, 2, 3]),
    material: { color: [1, 1, 1], emission: 0 },
  };
  const cutout = prepareRound4FoliageCutout(card, new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), definition);
  assert.equal(cutout(0).positions.length, 0);
  const { positions } = cutout(0.5);
  assert.equal(positions.length, 27);
  const x = positions.filter((_, index) => index % 3 === 0);
  assert.equal(Math.min(...x), 0);
  assert.equal(Math.max(...x), 0.5);
  assert.ok(positions.filter((_, index) => index % 3 === 2).every((z) => z === -2));
});

test('file-only Chromium entry references local modules and keeps legacy HTTP paths', () => {
  assert.match(buildV05Webgl2Html(), /"three": "\/vendor\//);
  const fileReplay = buildV05Webgl2Html({ fileReplay: true });
  assert.match(fileReplay, /"three": "\.\/vendor\//);
  assert.match(fileReplay, /from '\.\/v06-proof-lighting\.mjs'/);
  assert.match(fileReplay, /const fileReplay = true/);
});
