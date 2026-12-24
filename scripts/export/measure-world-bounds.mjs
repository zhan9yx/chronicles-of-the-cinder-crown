// Capture an occupied envelope from a baked, untransformed flora grid.
// The descriptor is retained to invalidate the receipt on source changes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { inspectGlb } from './lib/glb-writer.mjs';

const path = new URL('../../data/asset_standards/occupied_bounds.v1.json', import.meta.url);
const root = new URL('../../godot/', import.meta.url);
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const registry = read(new URL('data/full_catalog_registry.json', root));
const receipts = existsSync(path) ? read(path) : { schemaVersion: 1, entries: {} };
const inputs = process.argv.slice(2);
const check = inputs.length === 1 && inputs[0] === '--check';
assert(inputs.length, 'Specify exact IDs or --check');
for (const id of check ? Object.keys(receipts.entries) : inputs) {
  const row = registry.entries.find(e => e.id === id);
  assert(row?.category === 'flora' && row.worldBakeRoute === 'world_glb', id);
  const meta = read(new URL(row.metaRelPath.slice(6), root));
  const bytes = readFileSync(new URL(row.glbRelPath.slice(6), root));
  const { valid, gltf } = inspectGlb(bytes);
  assert(valid && meta.entryId === id && meta.packId === row.packId && meta.exportedLod === 0, id);
  assert(!gltf.nodes.some(n => n.matrix || n.translation || n.rotation || n.scale), id);
  const node = gltf.nodes.length === 1 ? gltf.nodes[0] : gltf.nodes.find(n => n.name === 'LOD0');
  const parts = gltf.meshes[node.mesh].primitives.map(p => gltf.accessors[p.attributes.POSITION]);
  const size = ['x', 'y', 'z'].map((axis, i) => {
    const extent = Math.max(...parts.map(p => p.max[i])) - Math.min(...parts.map(p => p.min[i]));
    const measured = meta.bounds.size[axis];
    assert(measured > 0 && Math.abs(extent - measured) <= 0.00011, id + '/' + axis);
    return measured;
  });
  const prior = receipts.entries[id];
  const record = { packId: row.packId, category: row.category, declared: prior?.declared ?? row.boundsM,
    size, voxelSizeM: meta.voxelSizeMeters, glbSha256: createHash('sha256').update(bytes).digest('hex') };
  if (check) {
    assert.deepEqual(record, prior, id);
    assert.deepEqual(row.boundsM, size, id);
  } else receipts.entries[id] = record;
}
if (!check) writeFileSync(path, JSON.stringify(receipts, null, 2) + '\n');
console.log('Occupied envelopes:', Object.keys(receipts.entries).length);
