#!/usr/bin/env node
import { accessSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { buildFullCatalogRegistry, DEFAULT_REGISTRY_PATH } from '../export/build-full-catalog-registry.mjs';
import { compileLandformCatalog } from '../export/landform-recipes/compile.mjs';
import { LANDFORM_CATALOG_PATH, QUALITY_FINDINGS_PATH, readQualityFindings } from '../export/world-bake/routes.mjs';
import { auditWorldTags } from './lib/world-tags.mjs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
function write(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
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
  if (!isDeepStrictEqual(registry, await buildFullCatalogRegistry())) {
    report.errors.push('Registry differs from enabled pack descriptors. Rebuild full_catalog_registry.json.');
  }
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
    console.log(JSON.stringify({ total, reviewed, pending, invalid, qualityBlocked, complete, errors: errors.length }));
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
