#!/usr/bin/env node
// Compatibility entry point for the world catalog and the existing split-bone armor export.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { bakeWorldCatalog } from './bake-world-catalog.mjs';
import { WORLD_GLB_ROUTE } from './world-bake/routes.mjs';

const read = name => JSON.parse(readFileSync(new URL('../../godot/data/' + name + '.json', import.meta.url)));

export function round5Selection() {
  const strict = read('round5_habitat').entries.map(row => row.id);
  const strictIds = new Set(strict);
  const ids = read('full_catalog_registry').entries
    .filter(row => row.worldBakeRoute === WORLD_GLB_ROUTE && !strictIds.has(row.id))
    .map(row => row.id);
  return { ids, strict };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { values } = parseArgs({ options: {
      force: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, quiet: { type: 'boolean' },
    } });
    const { manifest, ...summary } = await bakeWorldCatalog({
      force: values.force, dryRun: values['dry-run'], quiet: values.quiet,
    });
    if (summary.ok && !values['dry-run']) await import('./round5-armor.mjs');
    console.log(JSON.stringify(summary, null, 2));
    if (!summary.ok) process.exitCode = 1;
  } catch (error) {
    console.error(`[bake-round5] ${error.message}`);
    process.exitCode = 1;
  }
}
