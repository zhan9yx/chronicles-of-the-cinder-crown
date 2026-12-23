// Incremental on top of the seed_world/rich-world bundle. No Godot process required.
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bakeCatalogBundle, DEFAULT_CATALOG_OUT_DIR } from './bake-catalog.mjs';
import { bakeRound5Habitat } from './round5-habitat-catalog.mjs';

const read = name => JSON.parse(readFileSync(new URL('../../godot/data/' + name + '.json', import.meta.url)));
export function round5Selection() {
  const registry = new Map(read('full_catalog_registry').entries.map(row => [row.id, row]));
  const habitat = read('round5_habitat');
  const trophy = read('trophy_catalog_v1');
  const city = read('round5_city');
  const ids = new Set([
    ...Object.keys(read('armory_v1').entries),
    ...Object.values(trophy.visuals).filter(v => v.status === 'catalog').map(v => v.asset_id),
    ...trophy.recipes.flatMap(r => r.source_species.map(id => trophy.species[id].asset_id)),
    ...Object.values(city.districts).flatMap(district => Object.keys(district.assets)),
    ...Object.values(habitat.nativeCommunities).flat().flatMap(row => Object.values(row.speciesPool).flat()),
    ...Array.from(registry.keys()).filter(id => id.startsWith('mc_lit_')),
    'c9_exh_carved_twinblade_rack', 'c9_exh_draped_cloak_mannequin',
    'c6_home_copper_alembic_still', 'c1_furn_dwarven_bellows_forge_anvil',
  ]);
  const strict = habitat.entries.map(row => row.id);
  for (const id of strict) ids.delete(id);
  for (const id of [...ids, ...strict]) {
    if (!registry.has(id)) throw new Error('Unregistered asset: ' + id);
  }
  return { ids: [...ids].sort(), strict };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { ids, strict } = round5Selection();
  const out = DEFAULT_CATALOG_OUT_DIR;
  const result = await bakeCatalogBundle({ ids, mergeManifest: true, force: process.argv.includes('--force') });
  if (!result.ok) throw new Error(JSON.stringify(result.failed));
  const habitat = await bakeRound5Habitat(out);
  await import('./round5-armor.mjs');
  const entries = JSON.parse(readFileSync(join(out, 'catalog_manifest.json'))).entries;
  for (const id of [...ids, ...strict]) {
    if (!entries[id] || !['.glb', '.meta.json', '.cvox'].every(ext => existsSync(join(out, id + ext)))) {
      throw new Error('Incomplete bake: ' + id);
    }
  }
  console.log(JSON.stringify({ selected: ids.length + strict.length, exported: result.exportedCount,
    cached: result.skippedCount, habitat, catalog: Object.keys(entries).length }));
}
