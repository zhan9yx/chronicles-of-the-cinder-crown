#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { bakeCatalogBundle } from './bake-catalog.mjs';
import { buildFullCatalogRegistry } from './build-full-catalog-registry.mjs';

const help = `Usage: node scripts/export/bake-world-catalog.mjs [--changed | --all | --missing] [options]
  --changed             Bake missing, changed or damaged geometry (default)
  --all                 Rebuild every eligible asset in the selection (use --resume to keep cache hits)
  --missing             Bake only unbaked or invalidated world_glb entries
  --batch <K/M>         Deterministic batch slice (1 <= K <= M)
  --resume              Skip valid content-hashed artifacts and reconcile failed_manifest.json
  --strict-materials    Reject matte_voxel, unknown_solid, undeclared keys, and baked fluids on all assets
  --ids <csv>           Limit the run to these real catalog IDs
  --categories <csv>    Limit the run to these asset categories
  --limit <n>           Limit the number of eligible meshes
  --chunk-size <n>      Assets per worker batch (default: 64)
  --tags <path>         Refresh placement metadata from a world tag catalog
  --out <path>          Target directory (default: godot/assets/catalog)
  --dry-run             Print the bake plan without writing files
  --continue-on-error   Isolate per-asset errors, write failed_manifest.json, and continue baking
  --quiet               Print only the JSON result`;

export async function bakeWorldCatalog(options = {}) {
  const registry = options.registry ?? await buildFullCatalogRegistry();
  const resume = Boolean(options.resume);
  return bakeCatalogBundle({
    ...options,
    registry,
    all: !options.missing,
    missing: Boolean(options.missing),
    resume,
    worldMetadata: true,
    force: (options.mode === 'all' && !resume) || Boolean(options.force),
  });
}

async function main() {
  const { values } = parseArgs({
    options: {
      changed: { type: 'boolean' },
      all: { type: 'boolean' },
      missing: { type: 'boolean' },
      batch: { type: 'string' },
      resume: { type: 'boolean' },
      'strict-materials': { type: 'boolean' },
      ids: { type: 'string' },
      categories: { type: 'string' },
      limit: { type: 'string' },
      'chunk-size': { type: 'string' },
      tags: { type: 'string' },
      out: { type: 'string' },
      'dry-run': { type: 'boolean' },
      'continue-on-error': { type: 'boolean' },
      quiet: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(help);
    return;
  }
  if (values.changed && values.all) throw new Error('Choose one of --changed or --all');
  const ids = values.ids?.split(',').map(id => id.trim()).filter(Boolean);
  if (values.ids !== undefined && ids.length === 0) throw new Error('--ids requires at least one catalog ID');
  const { manifest, ...summary } = await bakeWorldCatalog({
    mode: values.all ? 'all' : 'changed',
    missing: values.missing,
    batch: values.batch,
    resume: values.resume,
    strictMaterials: values['strict-materials'],
    ids,
    categories: values.categories,
    limit: values.limit === undefined ? undefined : Number(values.limit),
    chunkSize: values['chunk-size'] === undefined ? undefined : Number(values['chunk-size']),
    tagPath: values.tags && path.resolve(values.tags),
    outDir: values.out,
    dryRun: values['dry-run'],
    continueOnError: values['continue-on-error'],
    quiet: values.quiet,
  });
  console.log(JSON.stringify(summary, null, 2));
  if (!summary.ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(`[bake-world-catalog] ${error.message}`);
    process.exitCode = 1;
  });
}
