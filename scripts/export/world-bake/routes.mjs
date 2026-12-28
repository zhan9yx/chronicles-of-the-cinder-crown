import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve_use, USE_KINDS } from '../lib/preview-routes.mjs';

export const LANDFORM_CATALOG_PATH = fileURLToPath(new URL(
  '../../../data/worldgen/landforms/catalog.v1.json', import.meta.url,
));
export const WAVE_EXPANSION_LANDFORM_CATALOG_PATH = fileURLToPath(new URL(
  '../../../data/worldgen/landforms/wave_expansion_catalog.v1.json', import.meta.url,
));
export const QUALITY_FINDINGS_PATH = fileURLToPath(new URL(
  '../../../data/asset_standards/quality_findings.v1.json', import.meta.url,
));
export const WORLD_TAG_REVIEWS_PATH = fileURLToPath(new URL(
  '../../../data/asset_standards/world_tag_reviews.v1.json', import.meta.url,
));
export const WORLD_GLB_ROUTE = 'world_glb';
export const LANDFORM_ROUTE = 'landform_recipe';
export const UNCLASSIFIED_LANDFORM_ROUTE = 'unclassified_landform';
export const MISSING_BUILD_ROUTE = 'missing_build';
export const CALIBRATION_ROUTE = 'calibration_only';
export const QUALITY_BLOCKED_ROUTE = 'quality_blocked';
export const WORLD_REVIEW_PENDING = 'pending_cloud_review';
export const VALID_WORLD_BAKE_ROUTES = Object.freeze([
  'world_glb',
  'landform_recipe',
  'layout',
  'polity_ui',
  'weather_fx',
  'water_weather_fx',
  'story_data',
  'avatar_expression',
  'wardrobe_ui',
  'calibration_only',
  'quality_blocked',
]);
export const VALID_WORLD_BAKE_ROUTE_SET = new Set(VALID_WORLD_BAKE_ROUTES);

function loadLandformRecipeFile(filename, byId) {
  if (!fs.existsSync(filename)) return;
  const catalog = JSON.parse(fs.readFileSync(filename, 'utf8'));
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) {
    throw new Error(`Invalid landform catalog: ${filename}`);
  }
  for (const recipe of catalog.entries) {
    if (typeof recipe.assetId !== 'string' || !recipe.assetId || byId.has(recipe.assetId) ||
        !['landform_prototype', 'world_scale'].includes(recipe.scaleSemantic) ||
        recipe.previewOnlyMesh !== (recipe.scaleSemantic === 'landform_prototype')) {
      throw new Error(`Invalid landform recipe: ${recipe.assetId}`);
    }
    byId.set(recipe.assetId, recipe);
  }
}

export function readLandformRecipes(filename = LANDFORM_CATALOG_PATH, { includeExpansion = true } = {}) {
  const byId = new Map();
  loadLandformRecipeFile(filename, byId);
  if (includeExpansion && filename === LANDFORM_CATALOG_PATH && fs.existsSync(WAVE_EXPANSION_LANDFORM_CATALOG_PATH)) {
    loadLandformRecipeFile(WAVE_EXPANSION_LANDFORM_CATALOG_PATH, byId);
  }
  return byId;
}

export function readWorldTags(filename) {
  if (!filename) return new Map();
  const catalog = JSON.parse(fs.readFileSync(filename, 'utf8'));
  if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) {
    throw new Error(`Invalid world tag catalog: ${filename}`);
  }
  const byId = new Map();
  for (const row of catalog.entries) {
    if (typeof row.assetId !== 'string' || !row.assetId || byId.has(row.assetId)) {
      throw new Error(`Invalid world tag ID: ${row.assetId}`);
    }
    byId.set(row.assetId, row);
  }
  return byId;
}

export function readWorldTagReviews(filename = WORLD_TAG_REVIEWS_PATH) {
  if (!fs.existsSync(filename)) return new Map();
  return readWorldTags(filename);
}

export function readQualityFindings(filename = QUALITY_FINDINGS_PATH) {
  const document = JSON.parse(fs.readFileSync(filename, 'utf8'));
  if (document.schemaVersion !== 1 || !Array.isArray(document.findings)) {
    throw new Error(`Invalid quality findings: ${filename}`);
  }
  const byId = new Map();
  for (const finding of document.findings) {
    if (![finding.assetId, finding.ruleId, finding.message].every(value => typeof value === 'string' && value.trim())) {
      throw new Error(`Invalid quality finding for ${finding.assetId}`);
    }
    if (!byId.has(finding.assetId)) byId.set(finding.assetId, []);
    byId.get(finding.assetId).push({ ruleId: finding.ruleId, message: finding.message });
  }
  return byId;
}

export function sourceBakeRoute(entry, packId) {
  if (packId === 'pack_hero_avatar_exemplars') return CALIBRATION_ROUTE;
  const route = resolve_use({ ...entry, packId });
  if (route.use_kind !== USE_KINDS.PHYSICAL) return route.system;
  return typeof entry.buildVisual === 'function' ? WORLD_GLB_ROUTE : MISSING_BUILD_ROUTE;
}

export function worldBakeRoute(entry, baseRoute, recipe, tag, findings) {
  if (findings?.length || baseRoute === QUALITY_BLOCKED_ROUTE) return QUALITY_BLOCKED_ROUTE;
  if (baseRoute === CALIBRATION_ROUTE) return baseRoute;
  if (entry.category === 'biome_wonder' && !recipe) return UNCLASSIFIED_LANDFORM_ROUTE;
  if ([entry, recipe, tag].some(row =>
    row?.scaleSemantic === 'landform_prototype' || row?.previewOnlyMesh === true)) {
    return LANDFORM_ROUTE;
  }
  return baseRoute;
}
