#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { isRetiredAssetId } from '../../src/content/packs/AssetIdAliases.js';
import { prefillWorldTags } from './lib/world-tags.mjs';
import {
  DEFAULT_BAKE_CACHE_FILENAME,
  DEFAULT_CATALOG_OUT_DIR,
  deriveResPrefix,
  writeJsonAtomic,
} from '../export/bake-catalog.mjs';
import { DEFAULT_REGISTRY_PATH } from '../export/build-full-catalog-registry.mjs';
import { hasArtifactHeader, inspectDiskWorldGlb } from '../export/world-bake/artifacts.mjs';
import { loadFailedManifest, summarizeFailedEntries } from '../export/world-bake/failed-manifest.mjs';
import { SYSTEM_ROUTE_TABLE } from '../export/lib/preview-routes.mjs';
import {
  CALIBRATION_ROUTE,
  LANDFORM_ROUTE,
  QUALITY_BLOCKED_ROUTE,
  UNCLASSIFIED_LANDFORM_ROUTE,
  VALID_WORLD_BAKE_ROUTE_SET,
  WORLD_GLB_ROUTE,
  WORLD_REVIEW_PENDING,
  readLandformRecipes,
  readQualityFindings,
  readWorldTagReviews,
  readWorldTags,
  worldBakeRoute,
} from '../export/world-bake/routes.mjs';

const readJson = filename => JSON.parse(fs.readFileSync(filename, 'utf8'));
const dataDir = new URL('../../godot/data/', import.meta.url);
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortedObject = map => Object.fromEntries([...map].sort(([a], [b]) => compare(a, b)));

const DINING_ROLES = new Set(['food', 'drink', 'tableware', 'cookware']);
const BIOME_LOCAL_MODES = new Set(['embedded_landmark', 'terrain_stamp', 'ecology_cluster']);
const FORBIDDEN_PRODUCTION_MATERIAL_KEYS = new Set(['matte_voxel', 'matte', 'unknown_solid']);
const FORBIDDEN_PRODUCTION_MATERIAL_IDS = new Set([1, 29]);

function findForbiddenSidecarMaterials(meta) {
  if (!meta || !Array.isArray(meta.semanticMaterials)) return [];
  const hits = [];
  for (const row of meta.semanticMaterials) {
    if (!row || !(row.voxelCount > 0)) continue;
    if (FORBIDDEN_PRODUCTION_MATERIAL_IDS.has(row.semanticId) ||
        FORBIDDEN_PRODUCTION_MATERIAL_KEYS.has(row.semanticKey) ||
        FORBIDDEN_PRODUCTION_MATERIAL_KEYS.has(row.rawMaterialKey)) {
      hits.push({
        rawMaterialKey: row.rawMaterialKey ?? null,
        semanticKey: row.semanticKey ?? null,
        semanticId: row.semanticId ?? null,
        voxelCount: row.voxelCount,
      });
    }
  }
  return hits;
}

function loadBakeCacheEntries(catalogDir) {
  const cachePath = path.join(catalogDir, DEFAULT_BAKE_CACHE_FILENAME);
  if (!fs.existsSync(cachePath)) return {};
  try {
    const raw = readJson(cachePath);
    const entries = raw?.entries ?? raw;
    return entries && typeof entries === 'object' && !Array.isArray(entries) ? entries : {};
  } catch {
    return {};
  }
}

function loadRuntimeCatalogs() {
  const poolDoc = readJson(new URL('world_asset_pool_v1.json', dataDir));
  if (poolDoc.schemaVersion !== 1 || !Array.isArray(poolDoc.entries)) {
    throw new Error('Invalid godot/data/world_asset_pool_v1.json');
  }
  const poolById = new Map();
  for (const row of poolDoc.entries) {
    if (typeof row.assetId !== 'string' || !row.assetId || poolById.has(row.assetId)) {
      throw new Error(`Invalid or duplicate world_asset_pool_v1.json entry: ${row.assetId}`);
    }
    poolById.set(row.assetId, row);
  }

  const armoryDoc = readJson(new URL('armory_v1.json', dataDir));
  if (armoryDoc.schemaVersion !== 1 || !armoryDoc.entries || typeof armoryDoc.entries !== 'object') {
    throw new Error('Invalid godot/data/armory_v1.json');
  }
  const armoryIds = new Set(Object.keys(armoryDoc.entries));

  const wardrobeIndexDoc = readJson(new URL('wardrobe_index_v1.json', dataDir));
  if (wardrobeIndexDoc.schemaVersion !== 1 || !Array.isArray(wardrobeIndexDoc.wearables)) {
    throw new Error('Invalid godot/data/wardrobe_index_v1.json');
  }
  const wardrobeIndexIds = new Set(wardrobeIndexDoc.wearables.map(item => item.id));

  const wardrobeRuntimeDoc = readJson(new URL('wardrobe_runtime_v1.json', dataDir));
  if (!wardrobeRuntimeDoc.items || typeof wardrobeRuntimeDoc.items !== 'object') {
    throw new Error('Invalid godot/data/wardrobe_runtime_v1.json');
  }
  const wardrobeRuntimeIds = new Set(Object.keys(wardrobeRuntimeDoc.items));

  return { poolById, armoryIds, wardrobeIndexIds, wardrobeRuntimeIds };
}

function countStatuses(rows) {
  const counts = new Map();
  for (const { status } of rows) counts.set(status, (counts.get(status) ?? 0) + 1);
  return { total: rows.length, ...sortedObject(counts) };
}

function summarizeStages(rows) {
  let registered = 0;
  let reviewed = 0;
  let compiled = 0;
  let runtimeResolvable = 0;
  let composedOrConsumed = 0;
  let worldPoolPresent = 0;
  let consumptionContractReady = 0;
  for (const row of rows) {
    if (row.stages.registered) registered += 1;
    if (row.stages.reviewed) reviewed += 1;
    if (row.stages.compiled) compiled += 1;
    if (row.stages.runtime_resolvable) runtimeResolvable += 1;
    if (row.stages.composed_or_consumed) composedOrConsumed += 1;
    if (row.worldPoolPresent) worldPoolPresent += 1;
    if (row.consumptionContractReady) consumptionContractReady += 1;
  }
  return {
    total: rows.length,
    registered,
    reviewed,
    compiled,
    runtime_resolvable: runtimeResolvable,
    composed_or_consumed: composedOrConsumed,
    worldPoolPresent,
    consumptionContractReady,
  };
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

function groupStages(rows, keyFn) {
  const groups = new Map();
  for (const row of rows) {
    const key = keyFn(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return sortedObject(new Map(Array.from(groups, ([key, group]) => [key, summarizeStages(group)])));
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

function evaluateConsumptionContract(entry, route, recipe, poolEntry, runtimeCatalogs) {
  if (route === CALIBRATION_ROUTE) {
    return { ok: true, path: 'calibration_exempt', exempt: true };
  }
  if (route === QUALITY_BLOCKED_ROUTE) {
    return { ok: false, path: 'quality_blocked', exempt: false };
  }
  if (Object.hasOwn(SYSTEM_ROUTE_TABLE, route)) {
    return {
      ok: Boolean(poolEntry),
      path: 'fx_story_expression',
      consumer: SYSTEM_ROUTE_TABLE[route].target,
      exempt: false,
    };
  }
  if (route === LANDFORM_ROUTE) {
    const ok = Boolean(recipe && recipe.scaleSemantic === 'landform_prototype' && recipe.generator);
    return { ok, path: 'landform_recipe', exempt: false };
  }
  const mode = poolEntry?.world?.integration?.mode ?? null;
  const role = poolEntry?.world?.role ?? null;
  switch (entry.category) {
    case 'building':
    case 'complex':
      return { ok: mode === 'building_lot', path: 'building_lot', exempt: false };
    case 'furnishing':
    case 'prop':
    case 'relic':
      return { ok: mode === 'socket', path: 'district_interior_socket', exempt: false };
    case 'biome_wonder':
      return { ok: BIOME_LOCAL_MODES.has(mode), path: 'local_detail_or_stamp', exempt: false };
    case 'flora':
      return { ok: mode === 'ecology_cluster', path: 'ecology_flora', exempt: false };
    case 'weapon_tool':
      return {
        ok: mode === 'equipment' && runtimeCatalogs.armoryIds.has(entry.id),
        path: 'armory_equip',
        exempt: false,
      };
    case 'garment':
      return {
        ok: mode === 'wardrobe' &&
          runtimeCatalogs.wardrobeIndexIds.has(entry.id) &&
          runtimeCatalogs.wardrobeRuntimeIds.has(entry.id),
        path: 'wardrobe_runtime',
        exempt: false,
      };
    case 'dish_tableware':
      return {
        ok: mode === 'socket' && DINING_ROLES.has(role),
        path: 'dining_recipe',
        exempt: false,
      };
    case 'creature':
    case 'fauna':
    case 'pet':
      return { ok: mode === 'actor', path: 'ecology_spawner', exempt: false };
    case 'vessel':
      return { ok: mode === 'vehicle', path: 'vehicle_navigation', exempt: false };
    default:
      return { ok: false, path: 'unmapped_category', exempt: false };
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
  tagReviews = readWorldTagReviews(),
  runtimeCatalogs = loadRuntimeCatalogs(),
  strict = false,
  strictMaterials = false,
} = {}) {
  if (registry.schemaVersion !== 1 || !Array.isArray(registry.entries) ||
      registry.totalEntries !== registry.entries.length) throw new Error('Invalid full catalog registry');
  if (manifest.schemaVersion !== 1 || !manifest.entries || typeof manifest.entries !== 'object' ||
      Array.isArray(manifest.entries)) throw new Error('Invalid bake manifest');
  const errors = [];
  const resPrefix = deriveResPrefix(catalogDir);
  const cacheEntries = loadBakeCacheEntries(catalogDir);
  const failedManifestState = loadFailedManifest(catalogDir);
  const failedManifestEntries = failedManifestState.entries;
  const forbiddenMaterialEntries = [];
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
    if ((category === 'biome_wonder') !== Boolean(recipe)) {
      errors.push(`${id}: missing or misplaced biome recipe`);
    }
    let tag = tags.get(id);
    if (!tag && (category !== 'biome_wonder' || recipe)) {
      try { tag = prefillWorldTags(entry, recipe); }
      catch (error) { errors.push(error.message); }
    }
    const reviewRecord = tags.get(id) ?? tagReviews.get(id) ?? null;
    const poolEntry = runtimeCatalogs.poolById.get(id) ?? null;
    const issues = findings.get(id);
    const route = worldBakeRoute(entry, entry.worldBakeRoute, recipe, tag, issues);
    const record = Object.hasOwn(manifest.entries, id) ? manifest.entries[id] : null;

    let routeValid = VALID_WORLD_BAKE_ROUTE_SET.has(entry.worldBakeRoute) && VALID_WORLD_BAKE_ROUTE_SET.has(route);
    if (!routeValid) {
      errors.push(`${id}: invalid or unmapped route "${!VALID_WORLD_BAKE_ROUTE_SET.has(entry.worldBakeRoute) ? entry.worldBakeRoute : route}"`);
    }
    let pathContractOk = true;
    if (route !== WORLD_GLB_ROUTE && (entry.glbRelPath || entry.metaRelPath || record)) {
      errors.push(`${id}: ${route} exposes world mesh paths or a bake manifest record`);
      pathContractOk = false;
    }

    let result;
    let compiled = false;
    let cacheVerified = false;
    let bakeFailure = null;
    let forbiddenMaterials = [];
    if (route === WORLD_GLB_ROUTE) {
      if (entry.glbRelPath !== `res://assets/catalog/${id}.glb` ||
          entry.metaRelPath !== `res://assets/catalog/${id}.meta.json`) {
        errors.push(`${id}: non-flat registry paths`);
        pathContractOk = false;
      }
      result = checkInstalledMesh(entry, record, catalogDir, resPrefix);
      const diskCheck = inspectDiskWorldGlb(entry, catalogDir, cacheEntries[id] ?? null);
      if (result.status === 'damaged' || (record && result.status === 'missing')) {
        errors.push(`${id}: ${result.reason}`);
      } else if (diskCheck.reason === 'source_digest_mismatch') {
        errors.push(`${id}: ${diskCheck.reason}`);
      }
      compiled = result.status !== 'damaged' && diskCheck.ok;
      cacheVerified = diskCheck.cacheVerified;
      if (diskCheck.ok && diskCheck.meta) {
        forbiddenMaterials = findForbiddenSidecarMaterials(diskCheck.meta);
        if (forbiddenMaterials.length > 0) {
          forbiddenMaterialEntries.push({
            assetId: id,
            packId,
            category,
            materials: forbiddenMaterials,
          });
          if (strictMaterials) {
            const keys = forbiddenMaterials.map((m) => `${m.rawMaterialKey ?? m.semanticKey}(${m.voxelCount})`).join(', ');
            errors.push(`${id}: forbidden production material in baked sidecar: ${keys}`);
          }
        }
      } else if (Object.hasOwn(failedManifestEntries, id)) {
        const rec = failedManifestEntries[id];
        bakeFailure = {
          failureKind: rec.failureKind || 'export_error',
          rawKey: rec.rawKey ?? null,
          ownershipLane: rec.ownershipLane || 'local_asset_fix',
          error: rec.error || 'Unknown bake failure',
        };
      }
    } else if (route === LANDFORM_ROUTE && recipe?.scaleSemantic === 'landform_prototype') {
      const pending = recipe.reviewStatus === WORLD_REVIEW_PENDING || tag?.reviewStatus === WORLD_REVIEW_PENDING;
      result = { status: pending ? 'recipe_pending_review' : 'recipe_reviewed', generator: recipe.generator };
      compiled = Boolean(recipe.generator);
    } else if (route === CALIBRATION_ROUTE) {
      result = { status: 'calibration_only' };
      compiled = true;
    } else if (route === QUALITY_BLOCKED_ROUTE) {
      if (!issues?.length) errors.push(`${id}: quality_blocked route has no quality finding`);
      result = { status: 'blocked', reason: QUALITY_BLOCKED_ROUTE, issues: issues ?? [] };
      compiled = false;
    } else if (route === UNCLASSIFIED_LANDFORM_ROUTE) {
      result = { status: 'blocked', reason: UNCLASSIFIED_LANDFORM_ROUTE };
      compiled = false;
    } else if (Object.hasOwn(SYSTEM_ROUTE_TABLE, route)) {
      result = { status: 'typed', consumer: SYSTEM_ROUTE_TABLE[route].target };
      compiled = Boolean(poolEntry);
    } else {
      result = { status: 'blocked', reason: 'no_executable_bake_route' };
      compiled = false;
    }

    if (!poolEntry && route !== QUALITY_BLOCKED_ROUTE && route !== CALIBRATION_ROUTE) {
      errors.push(`${id}: missing from world_asset_pool_v1.json`);
    }

    const registered = routeValid && pathContractOk;
    const reviewed = registered && reviewRecord?.reviewStatus === 'reviewed';
    const worldPoolPresent = Boolean(poolEntry);

    let dedicatedCatalogPresent = true;
    if (entry.category === 'weapon_tool' && route === WORLD_GLB_ROUTE) {
      dedicatedCatalogPresent = runtimeCatalogs.armoryIds.has(id);
      if (!dedicatedCatalogPresent) errors.push(`${id}: weapon_tool missing from armory_v1.json`);
    } else if (entry.category === 'garment' && route === WORLD_GLB_ROUTE) {
      dedicatedCatalogPresent = runtimeCatalogs.wardrobeIndexIds.has(id) &&
        runtimeCatalogs.wardrobeRuntimeIds.has(id);
      if (!dedicatedCatalogPresent) errors.push(`${id}: garment missing from wardrobe_index_v1.json or wardrobe_runtime_v1.json`);
    } else if (route === LANDFORM_ROUTE) {
      dedicatedCatalogPresent = Boolean(recipe);
    }

    const runtimeCatalogReady = registered && worldPoolPresent && dedicatedCatalogPresent && route !== QUALITY_BLOCKED_ROUTE;
    const runtimeResolvable = route === CALIBRATION_ROUTE
      ? registered
      : (runtimeCatalogReady && compiled);

    const consumption = evaluateConsumptionContract(entry, route, recipe, poolEntry, runtimeCatalogs);
    const composedOrConsumed = route === CALIBRATION_ROUTE
      ? registered
      : (runtimeResolvable && consumption.ok);

    rows.push({
      assetId: id,
      category,
      packId,
      route,
      ...result,
      cacheVerified,
      ...(bakeFailure ? { bakeFailed: true, bakeFailure } : {}),
      ...(forbiddenMaterials.length > 0 ? { forbiddenMaterials } : {}),
      worldPoolPresent,
      consumptionPath: consumption.path,
      consumptionContractReady: consumption.ok,
      stages: {
        registered,
        reviewed,
        compiled,
        runtime_resolvable: runtimeResolvable,
        composed_or_consumed: composedOrConsumed,
      },
      mode: poolEntry?.world?.integration?.mode ?? tag?.world?.integration?.mode ?? null,
      reviewStatus: reviewRecord?.reviewStatus ?? tag?.reviewStatus ?? WORLD_REVIEW_PENDING,
      biomes: poolEntry?.world?.biomes ?? tag?.world?.biomes ?? [],
      cultures: poolEntry?.world?.cultures ?? tag?.world?.cultures ?? [],
      zones: poolEntry?.world?.zones ?? tag?.world?.zones ?? [],
    });
  }

  const expansionCatalogUrl = new URL('wave_expansion_biome_catalog_v1.json', dataDir);
  const expansionAssetIds = fs.existsSync(expansionCatalogUrl)
    ? new Set(Object.keys(readJson(expansionCatalogUrl).assets || {}))
    : new Set();
  for (const id of recipes.keys()) {
    if (!seen.has(id) && !expansionAssetIds.has(id)) errors.push(`Orphan landform recipe: ${id}`);
  }
  for (const id of tags.keys()) if (!seen.has(id)) errors.push(`Orphan world tag: ${id}`);
  for (const id of findings.keys()) if (!seen.has(id)) errors.push(`Orphan quality finding: ${id}`);
  for (const id of Object.keys(manifest.entries)) {
    if (isRetiredAssetId(id)) errors.push(`Retired alias in bake manifest: ${id}`);
  }
  for (const id of runtimeCatalogs.poolById.keys()) {
    if (isRetiredAssetId(id)) errors.push(`Retired alias in world_asset_pool_v1.json: ${id}`);
  }

  rows.sort((a, b) => compare(a.assetId, b.assetId));
  const summary = countStatuses(rows);
  const stages = summarizeStages(rows);
  const byRoute = groupStages(rows, row => row.route);
  const byConsumptionPath = groupStages(rows, row => row.consumptionPath);

  const complete = errors.length === 0 &&
    stages.registered === rows.length &&
    stages.reviewed === rows.length &&
    stages.compiled === rows.length &&
    stages.runtime_resolvable === rows.length &&
    stages.composed_or_consumed === rows.length &&
    (!strictMaterials || forbiddenMaterialEntries.length === 0);

  const worldGlbEntries = byRoute[WORLD_GLB_ROUTE]?.total ?? 0;
  const nonMeshRouteEntries = rows.length - worldGlbEntries;
  const routeAccounting = {
    totalEntries: registry.totalEntries,
    accountedEntries: rows.length,
    worldGlbEntries,
    nonMeshRouteEntries,
    unaccountedEntries: Math.max(0, registry.totalEntries - rows.length),
  };
  const bakeFailures = {
    failedManifestPresent: failedManifestState.exists,
    ...summarizeFailedEntries(failedManifestEntries),
  };

  const rules = readJson(new URL('full_catalog_biome_rules.json', dataDir));
  const coverage = placementEvidence(
    readJson(new URL('round4_habitat.json', dataDir)),
    readJson(new URL('round5_habitat.json', dataDir)),
    readJson(new URL('round5_city.json', dataDir)),
    readJson(new URL('capital_site_plan.json', dataDir)),
    readJson(new URL('world_atlas_v1.json', dataDir)),
    rules.biome_aliases,
    rows,
  );

  return {
    schemaVersion: 2,
    registrySha256: registry.contentSha256,
    catalogDir,
    complete,
    ok: strict ? complete : errors.length === 0,
    summary,
    stages,
    routeAccounting,
    bakeFailures,
    productionForbiddenMaterialCount: forbiddenMaterialEntries.length,
    forbiddenMaterialEntries,
    byRoute,
    byConsumptionPath,
    errors,
    entries: rows,
    byCategory: groupRows(rows, row => [row.category]),
    byBiome: groupRows(rows, row => (row.biomes.length ? row.biomes : ['unassigned'])),
    byCulture: groupRows(rows, row => (row.cultures.length ? row.cultures : ['unassigned'])),
    byZone: groupRows(rows, row => (row.zones.length ? row.zones : ['unassigned'])),
    ...coverage,
  };
}

function pct(part, total) {
  if (!total) return '0.0%';
  return `${((part / total) * 100).toFixed(1)}%`;
}

export function formatHumanCoverageSummary(report) {
  const s = report.stages;
  const lines = [
    `Full-Catalog 5-Stage Coverage (${s.total} assets) | ok=${report.ok} | complete=${report.complete} | errors=${report.errors.length}`,
    `  1. registered:           ${s.registered}/${s.total} (${pct(s.registered, s.total)})`,
    `  2. reviewed:             ${s.reviewed}/${s.total} (${pct(s.reviewed, s.total)})`,
    `  3. compiled:             ${s.compiled}/${s.total} (${pct(s.compiled, s.total)})`,
    `  4. runtime_resolvable:   ${s.runtime_resolvable}/${s.total} (${pct(s.runtime_resolvable, s.total)})`,
    `  5. composed_or_consumed: ${s.composed_or_consumed}/${s.total} (${pct(s.composed_or_consumed, s.total)})`,
    `  [catalog readiness: world_pool=${s.worldPoolPresent}/${s.total}, consumption_contract=${s.consumptionContractReady}/${s.total}]`,
    '',
    'By Route:',
  ];
  for (const [route, counts] of Object.entries(report.byRoute)) {
    lines.push(
      `  ${route.padEnd(20)} total=${String(counts.total).padStart(4)} reg=${String(counts.registered).padStart(4)} rev=${String(counts.reviewed).padStart(4)} comp=${String(counts.compiled).padStart(4)} run=${String(counts.runtime_resolvable).padStart(4)} cons=${String(counts.composed_or_consumed).padStart(4)}`,
    );
  }
  if (report.bakeFailures?.totalFailed > 0) {
    lines.push('', `Bake Failures (${report.bakeFailures.totalFailed} recorded in failed_manifest.json):`);
    for (const [kind, count] of Object.entries(report.bakeFailures.byFailureKind || {})) {
      lines.push(`  - ${kind}: ${count}`);
    }
  }
  if (report.productionForbiddenMaterialCount > 0) {
    lines.push('', `Forbidden Production Materials (${report.productionForbiddenMaterialCount} baked world_glb assets)`);
  }
  if (report.errors.length > 0) {
    lines.push('', `Errors (${report.errors.length}):`);
    for (const err of report.errors.slice(0, 20)) lines.push(`  - ${err}`);
  }
  return lines.join('\n');
}

function main() {
  const { values } = parseArgs({
    options: {
      registry: { type: 'string', default: DEFAULT_REGISTRY_PATH },
      'catalog-dir': { type: 'string', default: DEFAULT_CATALOG_OUT_DIR },
      tags: { type: 'string' },
      out: { type: 'string' },
      json: { type: 'boolean' },
      strict: { type: 'boolean' },
      'strict-materials': { type: 'boolean' },
    },
  });
  const report = buildWorldCoverageReport({
    registry: readJson(values.registry),
    catalogDir: path.resolve(values['catalog-dir']),
    tags: readWorldTags(values.tags),
    strict: values.strict,
    strictMaterials: values['strict-materials'],
  });
  if (values.out) writeJsonAtomic(path.resolve(values.out), report);
  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatHumanCoverageSummary(report));
  }
  if (!report.ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); }
  catch (error) {
    console.error(`[check-world-coverage] ${error.message}`);
    process.exitCode = 1;
  }
}
