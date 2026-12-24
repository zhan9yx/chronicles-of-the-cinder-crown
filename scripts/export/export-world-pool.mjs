#!/usr/bin/env node
// Project the same validated world-tag document to the Godot and gallery consumers.
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { auditWorldTags } from '../engineering/lib/world-tags.mjs';
import {
  LANDFORM_CATALOG_PATH, QUALITY_FINDINGS_PATH, readQualityFindings, readWorldTags,
} from './world-bake/routes.mjs';

const fromRoot = path => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const registryPath = fromRoot('godot/data/full_catalog_registry.json');
const reviewsPath = fromRoot('data/asset_standards/world_tag_reviews.v1.json');
const poolPath = fromRoot('godot/data/world_asset_pool_v1.json');
const read = path => JSON.parse(readFileSync(path, 'utf8'));

function main() {
  const { values } = parseArgs({ options: {
    input: { type: 'string' },
    output: { type: 'string' },
    check: { type: 'boolean' },
  } });
  const inputPath = values.input ? resolve(values.input) : reviewsPath;
  const outputPath = values.output ? resolve(values.output) : poolPath;
  if ([inputPath, reviewsPath, registryPath, LANDFORM_CATALOG_PATH, QUALITY_FINDINGS_PATH].includes(outputPath)) {
    throw Error('The world pool output must be distinct from its sources');
  }
  const sources = {
    registry: read(registryPath),
    recipes: read(LANDFORM_CATALOG_PATH),
    qualityFindings: readQualityFindings(),
  };
  const { prefill, report: sourceReport } = auditWorldTags(sources);
  if (sourceReport.errors.length) throw Error(sourceReport.errors.slice(0, 20).join('\n'));

  const reviews = values.input || existsSync(inputPath) ? readWorldTags(inputPath) : new Map();
  const entries = prefill.entries.map(row => {
    const reviewed = reviews.get(row.assetId);
    reviews.delete(row.assetId);
    return reviewed ?? row;
  });
  if (reviews.size) throw Error(`World tag rows absent from the live catalog: ${[...reviews.keys()].join(', ')}`);
  const { report } = auditWorldTags({ ...sources, input: { schemaVersion: 1, entries } });
  if (report.errors.length) throw Error(report.errors.slice(0, 20).join('\n'));

  // Keep the complete, official schema with compact, individually diffable rows.
  const body = entries.map(entry => `    ${JSON.stringify(entry)}`).join(',\n');
  const output = `{\n  "schemaVersion": 1,\n  "entries": [\n${body}\n  ]\n}\n`;
  if (values.check) {
    if (readFileSync(outputPath, 'utf8') !== output) throw Error('World asset pool is stale');
  } else {
    const temp = `${outputPath}.${process.pid}.tmp`;
    try {
      writeFileSync(temp, output, { flag: 'wx' });
      renameSync(temp, outputPath);
    } finally {
      rmSync(temp, { force: true });
    }
  }
  const { total, reviewed, pending, qualityBlocked } = report;
  console.log(JSON.stringify({ total, reviewed, pending, qualityBlocked }));
}

try {
  main();
} catch (error) {
  console.error('[export-world-pool]', error.message);
  process.exitCode = 1;
}
