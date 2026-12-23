import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inspectBuiltGrid, VoxelCraftGrid, buildCraftAssetHandle } from '../src/core/VoxelCraftKernel.js';
import { round5Selection } from '../scripts/export/bake-round5.mjs';

const read = name => JSON.parse(readFileSync(new URL('../godot/data/' + name + '.json', import.meta.url)));
test('export observes the returned grid only, including nested and failed builders', () => {
  function grid() {
    const g = new VoxelCraftGrid(3, 3, 3);
    g.set(1, 1, 1, 0xabcdef);
    return g;
  }
  const actual = grid(), other = grid(), observed = [];
  const inspect = value => observed.push(value);
  const handle = inspectBuiltGrid(() => {
    const h = buildCraftAssetHandle('actual', actual);
    inspectBuiltGrid(() => buildCraftAssetHandle('nested', other), inspect).dispose();
    assert.throws(() => inspectBuiltGrid(() => { throw Error('broken'); }, inspect), /broken/);
    buildCraftAssetHandle('unused', other).dispose();
    return { ...h };
  }, inspect);
  inspectBuiltGrid(() => handle, inspect);
  assert.equal(observed.length, 2);
  assert.equal(observed[0], other);
  assert.equal(observed[1], actual);
  handle.dispose();
});

test('desktop incremental selection covers every armory, recipe, hunting and habitat ID', () => {
  const { ids, strict } = round5Selection();
  const all = new Set([...ids, ...strict]);
  assert.equal(all.size, ids.length + strict.length);
  const registry = read('full_catalog_registry');
  const weapons = registry.entries.filter(e => e.category === 'weapon_tool').map(e => e.id);
  assert.deepEqual(weapons.sort(), Object.keys(read('armory_v1').entries).sort());
  for (const id of weapons) assert.ok(all.has(id), id);
  const trophy = read('trophy_catalog_v1');
  for (const row of trophy.recipes) {
    assert.ok(all.has(row.asset_id), row.id);
    for (const source of row.source_species) assert.ok(all.has(trophy.species[source].asset_id), source);
  }
  for (const row of Object.values(trophy.visuals)) {
    if (row.status !== 'catalog') assert.ok(!all.has(row.asset_id));
  }
  for (const district of Object.values(read('round5_city').districts)) {
    for (const key of Object.keys(district.assets)) assert.ok(all.has(key), key);
  }
  assert.deepEqual(strict, read('round5_habitat').entries.map(row => row.id));
});
