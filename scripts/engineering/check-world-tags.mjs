#!/usr/bin/env node
import { accessSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { buildFullCatalogRegistry, DEFAULT_REGISTRY_PATH } from '../export/build-full-catalog-registry.mjs';
import { compileLandformCatalog } from '../export/landform-recipes/compile.mjs';
import {
  LANDFORM_CATALOG_PATH,
  QUALITY_FINDINGS_PATH,
  readLandformRecipes,
  readQualityFindings,
  UNCLASSIFIED_LANDFORM_ROUTE,
} from '../export/world-bake/routes.mjs';
import { auditWorldTags } from './lib/world-tags.mjs';

const WAVE_EXPANSION_CATALOG_PATH = fileURLToPath(new URL(
  '../../godot/data/wave_expansion_biome_catalog_v1.json',
  import.meta.url,
));

const read = file => JSON.parse(readFileSync(file, 'utf8'));
function write(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

function validateTwoTierCatalogSync(registry, liveRegistry, allLandformRecipes, errors) {
  const expansion = existsSync(WAVE_EXPANSION_CATALOG_PATH) ? read(WAVE_EXPANSION_CATALOG_PATH) : null;
  const expansionAssets = expansion?.assets && typeof expansion.assets === 'object' ? expansion.assets : {};
  const liveById = new Map(liveRegistry.entries.map(row => [row.id, row]));
  const baseById = new Map(registry.entries.map(row => [row.id, row]));
  const expIds = new Set(Object.keys(expansionAssets));

  if (expIds.size === 0) {
    if (!isDeepStrictEqual(registry, liveRegistry)) {
      errors.push('Registry differs from enabled pack descriptors. Rebuild full_catalog_registry.json.');
    }
    return { baselineTotal: baseById.size, expansionTotal: 0, combinedTotal: baseById.size };
  }

  for (const id of expIds) {
    if (baseById.has(id)) {
      errors.push(`Two-tier catalog overlap: ${id} appears in both full_catalog_registry.json and wave_expansion_biome_catalog_v1.json`);
    }
  }

  const combinedIds = new Set([...baseById.keys(), ...expIds]);
  for (const id of liveById.keys()) {
    if (!combinedIds.has(id)) {
      errors.push(`Enabled pack entry missing from two-tier catalog: ${id}`);
    }
  }
  for (const id of combinedIds) {
    if (!liveById.has(id)) {
      errors.push(`Stale two-tier catalog entry not found in enabled packs: ${id}`);
    }
  }

  for (const [id, baseRow] of baseById) {
    const liveRow = liveById.get(id);
    if (liveRow && !isDeepStrictEqual(baseRow, liveRow)) {
      errors.push(`Baseline registry entry differs from live descriptor: ${id}`);
    }
  }

  for (const [id, expRow] of Object.entries(expansionAssets)) {
    const liveRow = liveById.get(id);
    if (!liveRow) continue;
    if (expRow.packId !== liveRow.packId || expRow.category !== liveRow.category) {
      errors.push(`Expansion catalog metadata drift for ${id}: expected ${liveRow.packId}/${liveRow.category}`);
    }
    if (liveRow.category === 'biome_wonder') {
      if (!allLandformRecipes.has(id) || liveRow.worldBakeRoute === UNCLASSIFIED_LANDFORM_ROUTE) {
        errors.push(`Expansion biome_wonder missing landform classification: ${id}`);
      }
    }
  }

  return {
    baselineTotal: baseById.size,
    expansionTotal: expIds.size,
    combinedTotal: combinedIds.size,
  };
}

async function main() {
  const { values } = parseArgs({ options: {
    input: { type: 'string' }, report: { type: 'string' }, prefill: { type: 'string' },
    strict: { type: 'boolean' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
  } });
  if (values.help) {
    console.log('node scripts/engineering/check-world-tags.mjs [--input tags.json] [--prefill draft.json] [--report audit.json] [--strict] [--json]');
    return;
  }
  const paths = [DEFAULT_REGISTRY_PATH, LANDFORM_CATALOG_PATH, QUALITY_FINDINGS_PATH, values.input, values.prefill, values.report]
    .filter(path => path !== undefined).map(path => resolve(path));
  if (new Set(paths).size !== paths.length) throw Error('Input and output files must be distinct');
  const registry = read(DEFAULT_REGISTRY_PATH);
  const recipes = read(LANDFORM_CATALOG_PATH);
  const input = values.input === undefined ? undefined : read(values.input);
  accessSync(QUALITY_FINDINGS_PATH);
  const qualityFindings = readQualityFindings();
  const { report, prefill } = auditWorldTags({ registry, recipes, input, strict: values.strict, qualityFindings });
  const liveRegistry = await buildFullCatalogRegistry();
  const allLandformRecipes = readLandformRecipes();
  const twoTier = validateTwoTierCatalogSync(registry, liveRegistry, allLandformRecipes, report.errors);
  report.twoTierCatalog = twoTier;
  const compiled = compileLandformCatalog(registry);
  const reference = new Map(compiled.entries.map(row => [row.assetId, row]));
  for (const recipe of recipes.entries) {
    if (!isDeepStrictEqual(recipe, reference.get(recipe?.assetId))) {
      report.errors.push('Recipe differs from compiled landform decisions for ' + recipe?.assetId);
    }
  }
  if (report.errors.length) report.complete = false;
  const ok = values.strict ? report.complete : report.errors.length === 0;
  if (values.prefill && !report.errors.length) write(values.prefill, prefill);
  if (values.report) write(values.report, report);
  if (values.json) console.log(JSON.stringify(report, null, 2));
  else {
    const { total, reviewed, pending, invalid, qualityBlocked, complete, errors } = report;
    console.log(JSON.stringify({
      total,
      expansionTotal: twoTier.expansionTotal,
      combinedTotal: twoTier.combinedTotal,
      reviewed,
      pending,
      invalid,
      qualityBlocked,
      complete,
      errors: errors.length,
    }));
    for (const error of errors.slice(0, 20)) console.error(error);
    if (errors.length > 20) console.error('Use --report <file> for the complete error list.');
    if (values.strict && !complete) console.error('Strict gate requires a reviewed tag record for every live ID.');
  }
  if (!ok) process.exitCode = 1;
}

main().catch(error => {
  console.error('[check-world-tags]', error.message);
  process.exitCode = 1;
});
