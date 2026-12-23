import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pack as companions } from '../src/content/packs/props/wilderness_town_edge_companions/index.js';
import { bakeRound5Habitat, verifyHabitatAsset } from '../scripts/export/round5-habitat-catalog.mjs';

const selection = JSON.parse(fs.readFileSync(new URL('../godot/data/round5_habitat.json', import.meta.url), 'utf8')).entries;

test('the palette keeps all exact Wave 26C IDs and unique semantically routed vegetation', () => {
  assert.equal(selection.length, 15);
  assert.equal(new Set(selection.map(row => row.id)).size, selection.length);
  assert.deepEqual(
    selection.filter(row => row.packId === companions.packId).map(row => row.id).sort(),
    companions.entries.map(row => row.id).sort(),
  );
  for (const row of selection.filter(row => row.biomes)) {
    assert.ok(Number.isFinite(row.scale) && row.scale > 0, row.id);
    assert.ok(row.biomes.length > 0, row.id);
  }
});

test('strict baking writes real three-LOD assets and preserves other manifest entries', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-habitat-catalog-test-'));
  try {
    const index = path.join(out, 'catalog_manifest.json');
    const existing = {entryId: 'existing_asset', glbPath: 'res://assets/catalog/existing_asset.glb'};
    fs.writeFileSync(index, JSON.stringify({schemaVersion: 1, entries: {existing_asset: existing}}));
    const baked = await bakeRound5Habitat(out);
    assert.deepEqual(baked, {selected: 15, writes: 45, catalogEntries: 16});
    const manifest = JSON.parse(fs.readFileSync(index, 'utf8'));
    assert.deepEqual(manifest.entries.existing_asset, existing);
    for (const row of selection) {
      const glbPath = path.join(out, `${row.id}.glb`);
      const cvoxPath = path.join(out, `${row.id}.cvox`);
      const meta = JSON.parse(fs.readFileSync(path.join(out, `${row.id}.meta.json`), 'utf8'));
      assert.ok(fs.statSync(cvoxPath).size > 0, row.id);
      assert.equal(manifest.entries[row.id].id, row.id);
      verifyHabitatAsset(row, {meta, glbPath, cvoxPath});
      assert.throws(() => verifyHabitatAsset(row, {meta: {...meta, fluidContainers: [{}]}, glbPath, cvoxPath}), /requires a dry asset/);
      assert.throws(() => verifyHabitatAsset(row, {meta: {...meta, semanticCoverage: {ok: false}}, glbPath, cvoxPath}), /strict material coverage/);
    }
  } finally {
    fs.rmSync(out, {recursive: true, force: true});
  }
});
