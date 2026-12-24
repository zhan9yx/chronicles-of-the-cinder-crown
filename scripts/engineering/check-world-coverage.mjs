#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { isRetiredAssetId } from '../../src/content/packs/AssetIdAliases.js';
import { prefillWorldTags } from './lib/world-tags.mjs';
import { DEFAULT_CATALOG_OUT_DIR, deriveResPrefix, writeJsonAtomic } from '../export/bake-catalog.mjs';
import { DEFAULT_REGISTRY_PATH } from '../export/build-full-catalog-registry.mjs';
import { hasArtifactHeader } from '../export/world-bake/artifacts.mjs';
import { SYSTEM_ROUTE_TABLE } from '../export/lib/preview-routes.mjs';
import {
  CALIBRATION_ROUTE, LANDFORM_ROUTE, QUALITY_BLOCKED_ROUTE, UNCLASSIFIED_LANDFORM_ROUTE,
  WORLD_GLB_ROUTE, WORLD_REVIEW_PENDING,
  readLandformRecipes, readQualityFindings, readWorldTags, worldBakeRoute,
} from '../export/world-bake/routes.mjs';

const readJson = filename => JSON.parse(fs.readFileSync(filename, 'utf8'));
const data = new URL('../../godot/data/', import.meta.url);
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const sortedObject = map => Object.fromEntries([...map].sort(([a], [b]) => compare(a, b)));

function countStatuses(rows) {
  const counts = new Map();
  for (const { status } of rows) counts.set(status, (counts.get(status) ?? 0) + 1);
  return { total: rows.length, ...sortedObject(counts) };
}

function groupRows(rows, keys) {
  const groups = new Map();
  for (const row of rows) {
    for (const key of keys(row)) {
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
  }
  return sortedObject(new Map(Array.from(groups, ([key, group]) => [key, countStatuses(group)])));
}

function checkInstalledMesh(entry, record, catalogDir, resPrefix) {
  if (!record) return { status: 'missing', reason: 'manifest_record_absent' };
  const { id } = entry;
  const glb = path.join(catalogDir, id + '.glb');
  const metaPath = path.join(catalogDir, id + '.meta.json');
  const cvox = path.join(catalogDir, id + '.cvox');
  try {
    if (record.id !== id || record.packId !== entry.packId || record.category !== entry.category ||
        record.glbPath !== `${resPrefix}/${id}.glb` ||
        record.metaPath !== `${resPrefix}/${id}.meta.json`) {
      return { status: 'damaged', reason: 'manifest_identity_or_paths' };
    }
    if (!fs.existsSync(glb) || !fs.existsSync(metaPath)) {
      return { status: 'missing', reason: 'glb_or_sidecar_absent' };
    }
    const meta = readJson(metaPath);
    if (meta.entryId !== id || meta.category !== entry.category || meta.packId !== entry.packId ||
        !hasArtifactHeader(glb, 'glb') || fs.statSync(glb).size !== meta.stats?.glbBytes) {
      return { status: 'damaged', reason: 'mesh_or_sidecar_mismatch' };
    }
    const hasCvox = Boolean(meta.stats.cvoxWritten);
    if (hasCvox && (!hasArtifactHeader(cvox, 'cvox') || fs.statSync(cvox).size !== meta.stats.cvoxBytes ||
        record.cvoxPath !== `${resPrefix}/${id}.cvox`)) {
      return { status: 'damaged', reason: 'cvox_mismatch' };
    }
    if (!hasCvox && record.cvoxPath) return { status: 'damaged', reason: 'unexpected_cvox_path' };
    return { status: 'baked', hasCvox };
  } catch {
    return { status: 'damaged', reason: 'invalid_mesh_manifest_or_sidecar' };
  }
}

function placementEvidence(round4, round5, city, capital, atlas, biomeAliases, rows) {
  const byId = new Map(rows.map(row => [row.assetId, row]));
  const habitatPools = new Map();
  for (const document of [round4, round5]) {
    for (const entry of document.entries) {
      for (const biome of entry.biomes ?? []) {
        if (!habitatPools.has(biome)) habitatPools.set(biome, new Set());
        habitatPools.get(biome).add(entry.id);
      }
    }
  }
  const districtPools = Object.entries(city.districts).map(([key, spec]) => [key, Object.keys(spec.assets)]);
  const capitalAssets = new Set([
    ...districtPools.flatMap(([, ids]) => ids),
    ...capital.kit_placements.map(row => row.entry_id),
    ...capital.v1_buildings.map(row => row.entry_id),
    ...capital.fluid_and_furnishing_props.map(row => row.entry_id),
  ].filter(Boolean));
  const summarizeIds = ids => {
    const uniqueIds = [...new Set(ids)];
    return {
      ...countStatuses(uniqueIds.map(id => byId.get(id) ?? { status: 'unregistered' })),
      missingIds: uniqueIds.filter(id => !byId.has(id)).sort(compare),
    };
  };
  const settlements = atlas.sites.map(site => {
    const biome = biomeAliases[site.biome_id] ?? site.biome_id;
    const pool = rows.filter(row => row.biomes.includes(biome) || row.biomes.includes('universal'));
    return [site.id, {
      kind: site.kind,
      biome: site.biome_id,
      biomePool: countStatuses(pool),
      authored: summarizeIds(site.id === capital.cityId ? capitalAssets : []),
    }];
  });
  return {
    bySettlement: sortedObject(new Map(settlements)),
    authoredHabitats: sortedObject(new Map(Array.from(habitatPools, ([key, ids]) => [key, summarizeIds(ids)]))),
    authoredDistricts: sortedObject(new Map(districtPools.map(([key, ids]) => [key, summarizeIds(ids)]))),
  };
}

export function buildWorldCoverageReport({
  registry = readJson(DEFAULT_REGISTRY_PATH),
  catalogDir = DEFAULT_CATALOG_OUT_DIR,
  manifest = fs.existsSync(path.join(catalogDir, 'catalog_manifest.json'))
    ? readJson(path.join(catalogDir, 'catalog_manifest.json')) : { schemaVersion: 1, entries: {} },
  recipes = readLandformRecipes(),
  findings = readQualityFindings(),
  tags = new Map(),
  strict = false,
} = {}) {
  if (registry.schemaVersion !== 1 || !Array.isArray(registry.entries) ||
      registry.totalEntries !== registry.entries.length) throw new Error('Invalid full catalog registry');
  if (manifest.schemaVersion !== 1 || !manifest.entries || typeof manifest.entries !== 'object' ||
      Array.isArray(manifest.entries)) throw new Error('Invalid bake manifest');
  const errors = [];
  const resPrefix = deriveResPrefix(catalogDir);
  const seen = new Set();
  const rows = [];
  for (const entry of registry.entries) {
    const { id, category, packId } = entry;
    if (typeof id !== 'string' || !/^[a-z0-9_]+$/.test(id) || seen.has(id) || isRetiredAssetId(id)) {
      errors.push(`Invalid, duplicate or retired registry ID: ${id}`);
      continue;
    }
    seen.add(id);
    const recipe = recipes.get(id);
    if ((category === 'biome_wonder') !== Boolean(recipe)) errors.push(`${id}: missing or misplaced biome recipe`);
    let tag = tags.get(id);
    if (!tag && (category !== 'biome_wonder' || recipe)) {
      try { tag = prefillWorldTags(entry, recipe); }
      catch (error) { errors.push(error.message); }
    }
    const issues = findings.get(id);
    const route = worldBakeRoute(entry, entry.worldBakeRoute, recipe, tag, issues);
    const record = Object.hasOwn(manifest.entries, id) ? manifest.entries[id] : null;
    if (route !== WORLD_GLB_ROUTE && (entry.glbRelPath || entry.metaRelPath || record)) {
      errors.push(`${id}: ${route} exposes world mesh paths or a bake manifest record`);
    }
    let result;
    if (route === WORLD_GLB_ROUTE) {
      if (entry.glbRelPath !== `res://assets/catalog/${id}.glb` ||
          entry.metaRelPath !== `res://assets/catalog/${id}.meta.json`) {
        errors.push(`${id}: non-flat registry paths`);
      }
      result = checkInstalledMesh(entry, record, catalogDir, resPrefix);
      if (result.status === 'damaged' || (record && result.status === 'missing')) {
        errors.push(`${id}: ${result.reason}`);
      }
    } else if (route === LANDFORM_ROUTE && recipe?.scaleSemantic === 'landform_prototype') {
      const pending = recipe.reviewStatus === WORLD_REVIEW_PENDING || tag?.reviewStatus === WORLD_REVIEW_PENDING;
      result = { status: pending ? 'recipe_pending_review' : 'recipe_reviewed', generator: recipe.generator };
    } else if (route === CALIBRATION_ROUTE) {
      result = { status: 'calibration_only' };
    } else if (route === QUALITY_BLOCKED_ROUTE) {
      if (!issues?.length) errors.push(`${id}: quality_blocked route has no quality finding`);
      result = { status: 'blocked', reason: QUALITY_BLOCKED_ROUTE, issues: issues ?? [] };
    } else if (route === UNCLASSIFIED_LANDFORM_ROUTE) {
      result = { status: 'blocked', reason: UNCLASSIFIED_LANDFORM_ROUTE };
    } else if (Object.hasOwn(SYSTEM_ROUTE_TABLE, route)) {
      result = { status: 'typed', consumer: SYSTEM_ROUTE_TABLE[route].target };
    } else {
      result = { status: 'blocked', reason: 'no_executable_bake_route' };
    }
    rows.push({
      assetId: id, category, packId, route, ...result,
      mode: tag?.world?.integration?.mode ?? null,
      reviewStatus: tag?.reviewStatus ?? WORLD_REVIEW_PENDING,
      biomes: tag?.world?.biomes ?? [],
      cultures: tag?.world?.cultures ?? [],
      zones: tag?.world?.zones ?? [],
    });
  }
  for (const id of recipes.keys()) if (!seen.has(id)) errors.push(`Orphan landform recipe: ${id}`);
  for (const id of tags.keys()) if (!seen.has(id)) errors.push(`Orphan world tag: ${id}`);
  for (const id of findings.keys()) if (!seen.has(id)) errors.push(`Orphan quality finding: ${id}`);
  for (const id of Object.keys(manifest.entries)) {
    if (isRetiredAssetId(id)) errors.push(`Retired alias in bake manifest: ${id}`);
  }
  rows.sort((a, b) => compare(a.assetId, b.assetId));
  const summary = countStatuses(rows);
  const complete = errors.length === 0 && rows.every(row =>
    ['baked', 'typed', 'recipe_reviewed', 'calibration_only'].includes(row.status));
  const rules = readJson(new URL('full_catalog_biome_rules.json', data));
  const coverage = placementEvidence(
    readJson(new URL('round4_habitat.json', data)), readJson(new URL('round5_habitat.json', data)),
    readJson(new URL('round5_city.json', data)), readJson(new URL('capital_site_plan.json', data)),
    readJson(new URL('world_atlas_v1.json', data)), rules.biome_aliases, rows,
  );
  return {
    schemaVersion: 1, registrySha256: registry.contentSha256, catalogDir, complete,
    ok: strict ? complete : errors.length === 0,
    summary, errors, entries: rows,
    byCategory: groupRows(rows, row => [row.category]),
    byBiome: groupRows(rows, row => row.biomes.length ? row.biomes : ['unassigned']),
    byCulture: groupRows(rows, row => row.cultures.length ? row.cultures : ['unassigned']),
    byZone: groupRows(rows, row => row.zones.length ? row.zones : ['unassigned']),
    ...coverage,
  };
}

function main() {
  const { values } = parseArgs({ options: {
    registry: { type: 'string', default: DEFAULT_REGISTRY_PATH },
    'catalog-dir': { type: 'string', default: DEFAULT_CATALOG_OUT_DIR },
    tags: { type: 'string' },
    out: { type: 'string' },
    json: { type: 'boolean' },
    strict: { type: 'boolean' },
  } });
  const report = buildWorldCoverageReport({
    registry: readJson(values.registry), catalogDir: path.resolve(values['catalog-dir']),
    tags: readWorldTags(values.tags), strict: values.strict,
  });
  if (values.out) writeJsonAtomic(path.resolve(values.out), report);
  if (values.json) console.log(JSON.stringify(report, null, 2));
  else console.log(JSON.stringify({
    ok: report.ok, complete: report.complete, summary: report.summary, errors: report.errors,
    byCategory: report.byCategory, byBiome: report.byBiome, bySettlement: report.bySettlement,
  }, null, 2));
  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); }
  catch (error) {
    console.error(`[check-world-coverage] ${error.message}`);
    process.exitCode = 1;
  }
}
