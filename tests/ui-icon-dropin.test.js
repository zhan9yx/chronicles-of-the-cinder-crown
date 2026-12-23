import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { halfIcon, verifyIconDropIn } from '../scripts/engineering/check-ui-icon-dropin.mjs';
import { computeSha256Hex as digest, decodePngBufferToRgba } from '../scripts/art/atlas/software-ortho-baker.mjs';
import { encodePngRgba } from '../scripts/export/lib/png-encoder.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-atlas-test-'));
after(() => fs.rmSync(root, { recursive: true, force: true }));
const read = name => fs.readFileSync(path.join(root, name));
const write = (name, bytes) => {
  const file = path.join(root, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, bytes);
  return file;
};
const page = 'godot/assets/ui/atlas/items-00.png';
const catalog = 'godot/data/full_catalog_registry.json';
const helper = 'godot/scripts/atlas_icon_helper.gd';
const checker = 'godot/tests/headless_icon_dropin.gd';
const manifests = ['godot/assets/ui/atlas/icon-manifest.json', 'public/art/atlas/icon-manifest.json'];
for (const file of [catalog, helper, checker, ...manifests, page, 'public/art/atlas/items-00.png']) {
  write(file, fs.readFileSync(file));
}

// Synthetic evidence in an isolated tree only. No production alias, art or
// receipt is created. Compute a candidate digest independently from the page.
const key = 'wpn_greatsword';
const id = 'c2_wep_morningstar_fluted_longsword';
const atlas = JSON.parse(read(manifests[0]));
const rect = atlas.assets[key].rect;
const [x, y] = rect;
const image = decodePngBufferToRgba(read(page));
const crop = Buffer.alloc(128 * 128 * 4);
const master = Buffer.alloc(256 * 256 * 4);
for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
  const cx = i >> 1, cy = j >> 1;
  const source = ((y + cy) * image.width + x + cx) * 4;
  if (image.rgba[source + 3]) {
    const pixel = image.rgba.subarray(source, source + 4);
    crop.set(pixel, (cy * 128 + cx) * 4);
    master.set(pixel, (j * 256 + i) * 4);
  }
}
const fake = {
  version: 1, probe: true, ok: true, entrySha256: '', sourceEntryId: '', resourceKey: key, resolvedId: key,
  page: 'items_00', pagePath: 'res://assets/ui/atlas/items-00.png', tileSha256: digest(crop), rect,
  pageSha256: digest(read(page)), manifestSha256: digest(read(manifests[0])), registrySha256: digest(read(catalog)),
  helperSha256: digest(read(helper)), checkerSha256: digest(read(checker)),
};
function png(size, bytes) {
  const data = encodePngRgba(size, size, bytes);
  const name = size + '.png';
  write(name, data);
  return { path: name, sha256: digest(data) };
}

test('real atlas canonical pixels, runtime helper and region are pinned, probe grants no admission', () => {
  const run = (diff = {}, probe = key) => verifyIconDropIn({
    probe, root, godotReceipt: write('probe.json', JSON.stringify({ ...fake, ...diff })),
  });
  const valid = run();
  assert.ok(valid.ok, valid.errors);
  assert.equal(valid.admitted, false);
  assert.equal(run({ resolvedId: 'wpn_longsword' }).ok, false);
  assert.equal(run({ rect: [x + 1, y, 128, 128] }).ok, false);
  assert.equal(run({ tileSha256: '0'.repeat(64) }).ok, false);
  assert.equal(run({ helperSha256: '1'.repeat(64) }).ok, false);
  assert.equal(run({}, 'unregistered_icon').ok, false);
});

test('full receipt requires an explicit source binding and reviewed pixel chain, with no probe replay', () => {
  const small = halfIcon(crop, 128);
  const views = { 256: png(256, master), 64: png(64, small), 32: png(32, halfIcon(small, 64)) };
  const row = {
    id, sourceEntryId: id, resourceKey: key, category: 'ui_icon', author: 'fixture',
    projection: 'orthographic', yawDeg: 45, pitchDeg: 35.264, bakedTextCount: 0, bakedOverlayCount: 0,
    review: { entryId: id, reviewer: 'test-review', verdict: 'pass', views },
  };
  const run = (diff = {}) => {
    const entry = write('row.json', JSON.stringify(row));
    const report = { ...fake, probe: false, sourceEntryId: id, manifestSha256: digest(read(manifests[0])),
      entrySha256: digest(read('row.json')), ...diff };
    return verifyIconDropIn({ root, entry, godotReceipt: write('godot.json', JSON.stringify(report)) });
  };
  const bound = structuredClone(atlas);
  delete bound.aliases[id];
  for (const file of manifests) write(file, JSON.stringify(bound));
  assert.match(run().errors.join(' '), /explicit atlas binding/);
  bound.aliases[id] = key;
  for (const file of manifests) write(file, JSON.stringify(bound));
  const valid = run();
  assert.ok(valid.admitted, valid.errors?.join(', '));
  assert.equal(run({ probe: true }).ok, false);
  assert.equal(run({ entrySha256: 'a'.repeat(64) }).ok, false);
  const changed = Buffer.from(master);
  const first = changed.findIndex((v, i) => i % 4 === 3 && v === 255);
  changed[first - 3] ^= 128;
  views[256] = png(256, changed);
  assert.match(run().errors.join(' '), /master/);
  views[256] = png(256, master);
  row.review.verdict = 'unverified';
  assert.match(run().errors.join(' '), /review/);
  row.review.verdict = 'pass';
  write('public/art/atlas/items-00.png', Buffer.alloc(0));
  assert.match(run().errors.join(' '), /page SHA/);
});
