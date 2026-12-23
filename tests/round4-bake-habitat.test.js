import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { bakeHabitat, measureHabitat } from '../scripts/export/bake-round4-habitat.mjs';
import { exportSingleAsset } from '../scripts/export/export-assets.mjs';
import { extractFixtureSidecars } from '../scripts/export/lib/fixture-sidecars.mjs';

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const entries = read(new URL('../godot/data/round4_habitat.json', import.meta.url)).entries;
const light = { id: 'lamp', position: [0.1, 2.3, -0.5], color: '#ffd089', radius: 7, energy: 1.2,
  direction: { x: 0, y: -1, z: 0 }, kind: 'spot', lensSize: 0.08 };
const plume = { id: 'embers', position: { x: 0.1, y: 2.4, z: -0.5 }, kind: 'embers',
  lightSocketId: 'lamp', parameters: { rate: 20, loop: true } };

function sandbox(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'round4-bake-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('Wave26C fixture data survives actual GLB sidecar export in local coordinates', async t => {
  const outDir = sandbox(t);
  const modulePath = path.join(outDir, 'fixture.mjs');
  fs.writeFileSync(modulePath, `
    export const spec = { vfxAnchors: ${JSON.stringify([plume])} };
    export function build(ctx) {
      ctx.inspectGrid({ dimX: 4, dimY: 4, dimZ: 4, voxelSizeMeters: 0.05,
        cells: new Uint32Array(64).fill(0x01bbfcce), materialKeys: ['stone'] });
      return { lightSockets: ${JSON.stringify([light])} };
    }
  `);
  const { metaPath } = await exportSingleAsset({ modulePath, entryId: 'fixture_probe', category: 'prop' },
    { outDir, strictMaterials: true });
  const meta = read(metaPath);
  assert.deepEqual(meta.lightSockets, [light]);
  assert.deepEqual(meta.vfxAnchors, [plume]);
  assert.deepEqual(extractFixtureSidecars({}, { lightSockets: [] }, { lightSockets: [light] }), { lightSockets: [] });
  assert.deepEqual(extractFixtureSidecars({}, {}, {}, {}), {});
});

test('fixture arrays reject malformed, duplicate and non-data declarations without silently dropping fields', () => {
  for (const bad of [
    { position: [0, 1] }, { position: [0, Infinity, 0] }, { color: 'cyan' }, { color: [256, 0, 0] }, { energy: 0 },
    { radius: 0 }, { id: '' }, { id: ' ' }, { onToggle() {} }, { driver: new Date() },
  ]) assert.throws(() => extractFixtureSidecars({ lightSockets: [{ ...light, ...bad }] }), /lightSockets/);
  assert.throws(() => extractFixtureSidecars({ vfxAnchors: [plume, plume] }), /duplicate/);
  assert.throws(() => extractFixtureSidecars({ vfxAnchors: plume }), /expected array/);
  const source = { lightSockets: [{ ...light, color: [1, 0.7, 0.3] }], vfxAnchors: [plume] };
  const result = extractFixtureSidecars({}, {}, source);
  assert.deepEqual(result, source);
  assert.notEqual(result.vfxAnchors[0].parameters, plume.parameters);
});

test('habitat manifest maps real dry flora and landmarks to all eight atlas biomes', () => {
  const registry = read(new URL('../godot/data/full_catalog_registry.json', import.meta.url));
  const source = new Map(registry.entries.map(row => [row.id, row]));
  assert.ok(entries.length >= 20);
  assert.equal(new Set(entries.map(row => row.id)).size, entries.length);
  assert.deepEqual(new Set(entries.map(row => row.category)), new Set(['biome_wonder', 'flora']));
  assert.deepEqual(new Set(entries.flatMap(row => row.biomes)), new Set([
    'wildflower_meadow', 'whispering_forest', 'highland_steppe', 'alpine_snowpeak',
    'coastal_bay', 'marsh_fen', 'terracotta_canyon', 'basalt_gorge',
  ]));
  for (const row of entries) {
    assert.equal(source.get(row.id)?.category, row.category);
    assert.equal(source.get(row.id).hasFluidContainers, false);
    assert.ok(row.boundsM.length === 3 && row.boundsM.every(n => n > 0));
    assert.ok(Number.isFinite(row.minY) && row.scale > 0 && row.biomes.length);
    const [near, middle, far] = row.lodVertices;
    assert.ok(near > middle && middle > far && far > 0);
  }
});

test('incremental habitat export measures GLB, preserves unrelated IDs and is idempotent', async t => {
  const outDir = sandbox(t);
  const manifestPath = path.join(outDir, 'habitat.json');
  const indexPath = path.join(outDir, 'catalog_manifest.json');
  const sentinel = { id: 'existing', glbPath: 'res://existing.glb' };
  fs.writeFileSync(indexPath, JSON.stringify({ schemaVersion: 1, entries: { existing: sentinel } }));
  const row = entries.find(e => e.id === 'c10_bir_mottled_saxifrage_rosette');
  const options = { outDir, manifestPath, selection: [[row.id, row.role, row.scale, row.biomes]] };
  assert.deepEqual(await bakeHabitat(options), { selected: 1, written: 1, totalAssets: 2 });
  assert.deepEqual(read(manifestPath).entries, [row]);
  const index = read(indexPath);
  assert.deepEqual(index.entries.existing, sentinel);
  assert.equal(index.entries[row.id].glbPath, `res://assets/catalog/${row.id}.glb`);
  const meta = read(path.join(outDir, row.id + '.meta.json'));
  assert.throws(() => measureHabitat({ ...meta, strippedStaticWaterVoxels: 1 }, null), /dry/);
  assert.throws(() => measureHabitat({ ...meta, fluidContainers: [{}] }, null), /dry/);
  assert.equal((await bakeHabitat(options)).written, 0);
  assert.deepEqual(read(indexPath), index);
  await assert.rejects(bakeHabitat({ ...options, selection: [['absent_id']] }), /Invalid selection/);
  assert.deepEqual(read(indexPath), index);
});
