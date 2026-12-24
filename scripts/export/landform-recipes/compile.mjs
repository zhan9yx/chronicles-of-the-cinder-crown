#!/usr/bin/env node
// Rebuild with node scripts/export/landform-recipes/compile.mjs, or pass --check for CI.
// Decisions are authored per exact ID. Preview bounds are provenance, never a scale multiplier.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const read = url => JSON.parse(readFileSync(url, 'utf8'));
const root = new URL('../../../', import.meta.url);
const input = new URL('godot/data/full_catalog_registry.json', root);
const output = new URL('data/worldgen/landforms/catalog.v1.json', root);
const vocabulary = read(new URL('data/worldgen/landforms/archetypes.v1.json', root));
const proposals = read(new URL('decisions.v1.json', import.meta.url));

function requireFact(condition, id, detail) {
  if (!condition) throw new Error(`Landform ${id}: ${detail}`);
}

const REVIEW_STATUSES = ['pending_cloud_review', 'reviewed'];

function recipe(row, packId, proposal, defaultReviewStatus = 'pending_cloud_review') {
  const {
    assetId, sourceTag, rationale, mode, generator, diameterM, features, materialProfile, ecologyProfile,
    reviewStatus = defaultReviewStatus,
  } = proposal;
  const check = (ok, reason) => requireFact(ok, assetId, reason);
  check(row && row.packId === packId, 'missing biome_wonder or wrong source pack ' + packId);
  check(Array.isArray(row.tags) && row.tags.includes(sourceTag), 'missing source tag ' + sourceTag);
  check(Array.isArray(row.boundsM) && row.boundsM.length === 3 &&
    row.boundsM.every(n => Number.isFinite(n) && n > 0), 'invalid preview bounds');
  check(typeof rationale === 'string' && rationale.trim(), 'missing classification rationale');
  check(REVIEW_STATUSES.includes(reviewStatus), 'invalid reviewStatus ' + reviewStatus);

  const local = Object.hasOwn(proposal, 'mode');
  const fields = ['assetId', 'sourceTag', 'rationale', 'reviewStatus', ...(local
    ? ['mode'] : ['generator', 'diameterM', 'features', 'materialProfile', 'ecologyProfile'])];
  check(Object.keys(proposal).every(k => fields.includes(k)), 'unexpected or mixed recipe fields');
  const evidence = { packId, sourceTag, previewBoundsM: [...row.boundsM], rationale };
  const base = { assetId, reviewStatus, evidence };
  if (local) {
    check(vocabulary.integrationModes.includes(mode), 'invalid integration mode');
    return { ...base, scaleSemantic: 'world_scale', previewOnlyMesh: false, integration: { mode } };
  }

  check(typeof generator === 'string' && Object.hasOwn(vocabulary.generators, generator), 'unknown generator');
  const allowed = vocabulary.generators[generator].features;
  check(Array.isArray(features) && features.length > 0 && new Set(features).size === features.length &&
    features.every(key => allowed.includes(key)), 'invalid features for ' + generator);
  const [lo, hi] = vocabulary.diameterM;
  check(Array.isArray(diameterM) && diameterM.length === 2 && diameterM.every(Number.isFinite) &&
    lo <= diameterM[0] && diameterM[0] <= diameterM[1] && diameterM[1] <= hi, 'invalid diameter range');
  check(vocabulary.materialProfiles.includes(materialProfile), 'unknown material profile');
  check(vocabulary.ecologyProfiles.includes(ecologyProfile), 'unknown ecology profile');
  return {
    ...base, scaleSemantic: 'landform_prototype', previewOnlyMesh: true, generator,
    worldShape: { diameterM: [...diameterM] }, features: [...features], materialProfile, ecologyProfile,
  };
}

export function compileLandformCatalog(registry = read(input), decisions = proposals) {
  requireFact(registry.schemaVersion === 1 && decisions.schemaVersion === 1 &&
    vocabulary.schemaVersion === 1, 'inputs', 'unsupported schema version');
  const byId = new Map();
  for (const row of registry.entries) {
    if (row.category !== 'biome_wonder') continue;
    requireFact(!byId.has(row.id), row.id, 'duplicate registry ID');
    byId.set(row.id, row);
  }
  const defaultReviewStatus = decisions.reviewStatus ?? 'pending_cloud_review';
  requireFact(REVIEW_STATUSES.includes(defaultReviewStatus), 'inputs', 'invalid default reviewStatus');
  const entries = [];
  const seen = new Set();
  for (const [packId, rows] of Object.entries(decisions.packs)) {
    for (const decision of rows) {
      const id = decision.assetId;
      requireFact(!seen.has(id), id, 'duplicate decision');
      seen.add(id);
      entries.push(recipe(byId.get(id), packId, decision, defaultReviewStatus));
    }
  }
  for (const id of byId.keys()) requireFact(seen.has(id), id, 'unclassified biome_wonder');
  requireFact(entries.length > 0, 'inputs', 'empty catalog');
  entries.sort((a, b) => a.assetId < b.assetId ? -1 : a.assetId > b.assetId ? 1 : 0);
  return { schemaVersion: 1, entries };
}

// The CLI checks enabled descriptors without building any meshes or loading unrelated packs.
// Registry equality is checked separately so a stale descriptor cannot silently change a decision.
export async function verifyLandformSources(catalog) {
  const { ensureCatalogShimChain } = await import('../build-full-catalog-registry.mjs');
  ensureCatalogShimChain();
  const { packSources } = await import('../../../src/core/asset_runtime/PackSources.js');
  const { loadAssetCatalog } = await import('../../engineering/lib/asset-catalog.mjs');
  const packs = new Set(catalog.entries.map(row => row.evidence.packId));
  const { descriptors } = await loadAssetCatalog(packSources().filter(p => packs.has(p.packId)));
  const pending = new Map(catalog.entries.map(row => [row.assetId, row.evidence]));
  for (const pack of descriptors) {
    for (const entry of pack.entries) {
      if (entry.category !== 'biome_wonder') continue;
      const evidence = pending.get(entry.id);
      requireFact(evidence && evidence.packId === pack.packId &&
        entry.tags?.includes(evidence.sourceTag), entry.id, 'live descriptor mismatch');
      const { min, max } = entry.bounds;
      for (const [i, axis] of ['x', 'y', 'z'].entries()) {
        const span = (max[axis] ?? max[i]) - (min[axis] ?? min[i]);
        requireFact(Math.round(span * 1e4) / 1e4 === evidence.previewBoundsM[i],
          entry.id, 'stale registry bounds on ' + axis);
      }
      pending.delete(entry.id);
    }
  }
  requireFact(!pending.size, [...pending.keys()].join(', '), 'missing enabled descriptor');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { values } = parseArgs({ options: { check: { type: 'boolean' } } });
  const catalog = compileLandformCatalog();
  await verifyLandformSources(catalog);
  const serialized = JSON.stringify(catalog, null, 2) + '\n';
  if (values.check) {
    requireFact(readFileSync(output, 'utf8') === serialized, 'catalog.v1.json', 'stale compiled catalog');
  } else {
    writeFileSync(output, serialized);
  }
  const macros = catalog.entries.filter(e => e.scaleSemantic === 'landform_prototype').length;
  const reviewed = catalog.entries.filter(e => e.reviewStatus === 'reviewed').length;
  console.log(`Landforms: ${macros} prototypes, ${catalog.entries.length - macros} local, ${reviewed}/${catalog.entries.length} reviewed`);
}
