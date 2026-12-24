#!/usr/bin/env node
// Compatibility tool for measuring the authored Round 4 habitat palette.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { bakeCatalogBundle, DEFAULT_CATALOG_OUT_DIR, writeJsonAtomic } from './bake-catalog.mjs';
import { DEFAULT_REGISTRY_PATH } from './build-full-catalog-registry.mjs';
import { measureHabitat } from './world-bake/habitat-policy.mjs';
import { WORLD_GLB_ROUTE } from './world-bake/routes.mjs';

export { measureHabitat };
const habitatFile = fileURLToPath(new URL('../../godot/data/round4_habitat.json', import.meta.url));
const readJson = filename => JSON.parse(fs.readFileSync(filename, 'utf8'));

function placement(role, use) {
  if (use === 'orchard' || use === 'hedge') return { cultivation: use };
  return role === 'tree' && use !== 'landmark' ? { habitat: 'canopy' } : {};
}

export async function bakeHabitat({ outDir = DEFAULT_CATALOG_OUT_DIR, manifestPath = habitatFile, selection } = {}) {
  const authored = readJson(habitatFile).entries;
  const oldRows = new Map(authored.map(row => [row.id, row]));
  const registry = readJson(DEFAULT_REGISTRY_PATH);
  const byId = new Map(registry.entries.map(row => [row.id, row]));
  const eligible = [];
  const entries = [];
  const seen = new Set();
  for (const [id, role, scale, biomes, use] of selection ?? authored.map(row => [row.id])) {
    const source = byId.get(id);
    if (!['biome_wonder', 'flora'].includes(source?.category) || source.hasFluidContainers ||
        source.hasClothParts || seen.has(id) || !oldRows.has(id)) throw new Error(`Invalid selection ${id}`);
    seen.add(id);
    if (source.worldBakeRoute !== WORLD_GLB_ROUTE) {
      // Authored placement history remains intact. Prototype meshes stay outside the world manifest.
      entries.push(oldRows.get(id));
    } else {
      const old = oldRows.get(id);
      entries.push({
        id, category: source.category, role: role ?? old.role, biomes: biomes ?? old.biomes,
        scale: scale ?? old.scale, ...(selection ? placement(role, use) : old),
      });
      eligible.push(id);
    }
  }
  const result = eligible.length ? await bakeCatalogBundle({ ids: eligible, outDir, quiet: true }) : null;
  for (const entry of entries) {
    if (!eligible.includes(entry.id)) continue;
    const meta = readJson(path.join(outDir, entry.id + '.meta.json'));
    Object.assign(entry, measureHabitat(meta, fs.readFileSync(path.join(outDir, entry.id + '.glb'))));
  }
  const manifest = { schemaVersion: 1, entries };
  if (!fs.existsSync(manifestPath) || !isDeepStrictEqual(readJson(manifestPath), manifest)) {
    writeJsonAtomic(manifestPath, manifest);
  }
  return { selected: entries.length, written: result?.exportedCount ?? 0,
    totalAssets: result?.totalAssets ?? 0 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(await bakeHabitat()));
}
