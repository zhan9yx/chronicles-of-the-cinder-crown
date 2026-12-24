#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { bakeCatalogBundle } from './bake-catalog.mjs';
import { DEFAULT_REGISTRY_PATH } from './build-full-catalog-registry.mjs';
import { verifyHabitatAsset } from './world-bake/habitat-policy.mjs';
import { WORLD_GLB_ROUTE } from './world-bake/routes.mjs';

export { verifyHabitatAsset };
const readJson = path => JSON.parse(fs.readFileSync(path, 'utf8'));
const selection = readJson(new URL('../../godot/data/round5_habitat.json', import.meta.url)).entries;

export async function bakeRound5Habitat(outDir, entries = selection) {
  const registry = new Map(readJson(DEFAULT_REGISTRY_PATH).entries.map(row => [row.id, row]));
  const seen = new Set();
  for (const row of entries) {
    const entry = registry.get(row.id);
    if (!entry || entry.packId !== row.packId || entry.category !== row.category ||
        entry.worldBakeRoute !== WORLD_GLB_ROUTE || seen.has(row.id)) {
      throw new Error(`Invalid palette selection ${row.id}`);
    }
    seen.add(row.id);
  }
  if (!entries.length) return { selected: 0, writes: 0, catalogEntries: 0 };
  const paths = entries.flatMap(({ id }) => ['.glb', '.cvox', '.meta.json'].map(ext => path.join(outDir, id + ext)));
  const timestamp = file => fs.statSync(file, { throwIfNoEntry: false })?.ctimeMs;
  const prior = paths.map(timestamp);
  const habitatProfiles = new Map(entries.map(row => [row.id, { ...row, round: 5 }]));
  const { totalAssets } = await bakeCatalogBundle({ ids: [...seen], outDir, quiet: true, habitatProfiles });
  const writes = paths.filter((file, i) => timestamp(file) !== prior[i]).length;
  return { selected: entries.length, writes, catalogEntries: totalAssets };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { out: { type: 'string' }, ids: { type: 'boolean' } } });
  if (values.ids) console.log(selection.map(row => row.id).join(','));
  else if (values.out) console.log(JSON.stringify(await bakeRound5Habitat(values.out)));
  else throw new Error('Use --ids or --out <Godot catalog directory>');
}
