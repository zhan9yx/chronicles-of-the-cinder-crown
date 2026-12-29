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
const DEFAULT_REVIEWS_PATH = fileURLToPath(new URL(
  '../../data/asset_standards/world_tag_reviews.v1.json',
  import.meta.url,
));
const DEFAULT_POOL_PATH = fileURLToPath(new URL(
  '../../godot/data/world_asset_pool_v1.json',
  import.meta.url,
));
const DICTIONARY_PATH = fileURLToPath(new URL(
  '../../data/asset_standards/world_tag_dictionary.v1.json',
  import.meta.url,
));
const CONSTRAINTS_PATH = fileURLToPath(new URL(
  '../../data/asset_standards/world_role_constraints.v1.json',
  import.meta.url,
));

const STRUCTURE_CATEGORIES = new Set(['building', 'complex']);
const NEUTRAL_TAG_TERM_RE = /^[a-z0-9][a-z0-9_]*$/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const PROVISIONAL_CITY_OR_PROPER_RE = /(?:caravan_crossing|dawncrest|solstice|greymoor|frostgate|cindervale|ironhearth|ashford|oakhollow|stormhaven|silverpine|morningstar|greyharbor|copperanvil|ironthorn|emeraldbough|baldur|waterdeep|aincrad|novigrad|whiterun|windhelm|solitude|riften|markarth)/i;

const read = file => JSON.parse(readFileSync(file, 'utf8'));
function write(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

function validateNewTagVocabularyHygiene(dictionary, errors) {
  const vocabKeys = ['settlementTiers', 'storyBands', 'footprintClasses', 'styleFamilies', 'compoundRoles'];
  for (const key of vocabKeys) {
    const terms = dictionary[key];
    if (!Array.isArray(terms) || terms.length === 0) {
      errors.push(`world_tag_dictionary.${key} must be a non-empty array`);
      continue;
    }
    const seen = new Set();
    for (const term of terms) {
      if (typeof term !== 'string' || !NEUTRAL_TAG_TERM_RE.test(term)) {
        errors.push(`world_tag_dictionary.${key} invalid neutral snake_case term: ${JSON.stringify(term)}`);
      }
      if (typeof term === 'string' && (term.includes('\u00b7') || EMOJI_RE.test(term))) {
        errors.push(`world_tag_dictionary.${key} contains forbidden middot or emoji: ${term}`);
      }
      if (typeof term === 'string' && PROVISIONAL_CITY_OR_PROPER_RE.test(term)) {
        errors.push(`world_tag_dictionary.${key} contains provisional city or faction proper name: ${term}`);
      }
      if (seen.has(term)) {
        errors.push(`world_tag_dictionary.${key} duplicate term: ${term}`);
      }
      seen.add(term);
    }
  }
}

function validateWorldScaleAndStyleTags(tagDoc, dictionary, constraints, errors) {
  validateNewTagVocabularyHygiene(dictionary, errors);

  const validTiers = new Set(dictionary.settlementTiers || []);
  const tierOrderIndex = new Map((dictionary.settlementTiers || []).map((t, i) => [t, i]));
  const validStories = new Set(dictionary.storyBands || []);
  const validFootprints = new Set(dictionary.footprintClasses || []);
  const validStyles = new Set(dictionary.styleFamilies || []);
  const validCompounds = new Set(dictionary.compoundRoles || []);
  const tierRules = constraints?.settlementTierConstraints?.tiers || {};

  const entries = Array.isArray(tagDoc?.entries) ? tagDoc.entries : [];
  const structureTierCounts = Object.fromEntries((dictionary.settlementTiers || []).map(t => [t, 0]));
  const styleFamilyCounts = Object.fromEntries((dictionary.styleFamilies || []).map(s => [s, 0]));
  const compoundRoleCounts = Object.fromEntries((dictionary.compoundRoles || []).map(c => [c, 0]));

  let watchtowerRecord = null;

  for (const entry of entries) {
    const id = entry?.assetId;
    const world = entry?.world;
    if (!world || typeof world !== 'object') continue;
    if (id === 'c9_blp_renewed_stone_watchtower') watchtowerRecord = entry;

    const isStruct = STRUCTURE_CATEGORIES.has(entry.category);
    const { settlementTiers, storyBand, footprintClass, styleFamily, compoundRole } = world;

    if (!Array.isArray(settlementTiers)) {
      errors.push(`${id} world.settlementTiers must be an array`);
    } else {
      const seen = new Set();
      let prevIdx = -1;
      for (const tier of settlementTiers) {
        if (!validTiers.has(tier)) {
          errors.push(`${id} world.settlementTiers contains invalid tier: ${tier}`);
          continue;
        }
        if (seen.has(tier)) {
          errors.push(`${id} world.settlementTiers contains duplicate tier: ${tier}`);
        }
        seen.add(tier);
        const idx = tierOrderIndex.get(tier);
        if (idx < prevIdx) {
          errors.push(`${id} world.settlementTiers not in canonical dictionary order at ${tier}`);
        }
        prevIdx = idx;
      }
      if (entry.previewOnlyMesh && settlementTiers.length > 0) {
        errors.push(`${id} previewOnlyMesh asset must have empty world.settlementTiers`);
      }
      if (isStruct && !entry.previewOnlyMesh && settlementTiers.length === 0) {
        errors.push(`${id} structure must declare at least one world.settlementTiers value`);
      }
    }

    if (typeof storyBand !== 'string' || !validStories.has(storyBand)) {
      errors.push(`${id} world.storyBand invalid or missing: ${JSON.stringify(storyBand)}`);
    } else if (!isStruct && storyBand !== 'prop_only') {
      errors.push(`${id} non-structure category=${entry.category} must use world.storyBand="prop_only", got ${storyBand}`);
    }

    if (typeof footprintClass !== 'string' || !validFootprints.has(footprintClass)) {
      errors.push(`${id} world.footprintClass invalid or missing: ${JSON.stringify(footprintClass)}`);
    }

    if (typeof styleFamily !== 'string' || !validStyles.has(styleFamily)) {
      errors.push(`${id} world.styleFamily invalid or missing: ${JSON.stringify(styleFamily)}`);
    } else {
      styleFamilyCounts[styleFamily] = (styleFamilyCounts[styleFamily] || 0) + 1;
    }

    if (typeof compoundRole !== 'string' || !validCompounds.has(compoundRole)) {
      errors.push(`${id} world.compoundRole invalid or missing: ${JSON.stringify(compoundRole)}`);
    } else {
      compoundRoleCounts[compoundRole] = (compoundRoleCounts[compoundRole] || 0) + 1;
    }

    if (isStruct && Array.isArray(settlementTiers) && Array.isArray(entry.boundsM) && entry.boundsM.length === 3) {
      const [bx, by, bz] = entry.boundsM;
      const maxH = Math.max(bx, bz);
      const zones = Array.isArray(world.zones) ? world.zones : [];
      for (const tier of settlementTiers) {
        if (Object.hasOwn(structureTierCounts, tier)) {
          structureTierCounts[tier]++;
        }
        const rule = tierRules[tier];
        if (!rule) continue;
        if (Number.isFinite(rule.maxBuildingHeightM) && by > rule.maxBuildingHeightM) {
          errors.push(`${id} height ${by}m exceeds ${tier} maxBuildingHeightM (${rule.maxBuildingHeightM}m)`);
        }
        if (Number.isFinite(rule.maxFootprintSpanM) && maxH > rule.maxFootprintSpanM) {
          errors.push(`${id} horizontal span ${maxH}m exceeds ${tier} maxFootprintSpanM (${rule.maxFootprintSpanM}m)`);
        }
        if (Array.isArray(rule.allowedStoryBands) && rule.allowedStoryBands.length && !rule.allowedStoryBands.includes(storyBand)) {
          errors.push(`${id} storyBand=${storyBand} not allowed in ${tier}`);
        }
        if (Array.isArray(rule.forbiddenStoryBands) && rule.forbiddenStoryBands.includes(storyBand)) {
          errors.push(`${id} storyBand=${storyBand} forbidden in ${tier}`);
        }
        if (Array.isArray(rule.forbiddenFootprintClasses) && rule.forbiddenFootprintClasses.includes(footprintClass)) {
          errors.push(`${id} footprintClass=${footprintClass} forbidden in ${tier}`);
        }
        if (Array.isArray(rule.forbiddenStyleFamiliesForStructures) && rule.forbiddenStyleFamiliesForStructures.includes(styleFamily)) {
          errors.push(`${id} styleFamily=${styleFamily} forbidden for structures in ${tier}`);
        }
        if (Array.isArray(rule.forbiddenBuildingRoles) && rule.forbiddenBuildingRoles.includes(world.role)) {
          errors.push(`${id} role=${world.role} forbidden for structures in ${tier}`);
        }
        if (Array.isArray(rule.forbiddenZonesForStructures) && zones.some(z => rule.forbiddenZonesForStructures.includes(z))) {
          errors.push(`${id} zones=${zones.join(',')} forbidden for structures in ${tier}`);
        }
      }
    }
  }

  // Verify explicit watchtower regression guard
  let watchtowerGuardOk = false;
  if (!watchtowerRecord) {
    errors.push('Missing required regression guard asset: c9_blp_renewed_stone_watchtower');
  } else {
    const wtTiers = watchtowerRecord.world?.settlementTiers || [];
    const wtHeight = watchtowerRecord.boundsM?.[1];
    if (wtTiers.includes('hamlet') || wtTiers.includes('village')) {
      errors.push(`c9_blp_renewed_stone_watchtower (${wtHeight}m) must NOT be permitted in hamlet or village`);
    } else if (watchtowerRecord.world?.styleFamily !== 'fortification_keep') {
      errors.push(`c9_blp_renewed_stone_watchtower must have styleFamily=fortification_keep, got ${watchtowerRecord.world?.styleFamily}`);
    } else {
      watchtowerGuardOk = true;
    }
  }

  // Verify every settlementTier has >= 10 valid buildings/structures
  for (const tier of dictionary.settlementTiers || []) {
    const minReq = Number.isFinite(tierRules[tier]?.minStructurePoolCount)
      ? tierRules[tier].minStructurePoolCount
      : 10;
    const count = structureTierCounts[tier] || 0;
    if (count < minReq) {
      errors.push(`settlementTier=${tier} has only ${count} valid structures (required >= ${minReq})`);
    }
  }

  // Verify every styleFamily and compoundRole is non-empty across the catalog
  for (const [style, count] of Object.entries(styleFamilyCounts)) {
    if (count === 0) {
      errors.push(`styleFamily=${style} has 0 entries in world tag pool`);
    }
  }
  for (const [cRole, count] of Object.entries(compoundRoleCounts)) {
    if (count === 0) {
      errors.push(`compoundRole=${cRole} has 0 entries in world tag pool`);
    }
  }

  return {
    checkedEntries: entries.length,
    structureTierCounts,
    styleFamilyCounts,
    compoundRoleCounts,
    watchtowerGuardOk,
  };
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
  const dictionary = read(DICTIONARY_PATH);
  const constraints = read(CONSTRAINTS_PATH);
  const scaleTagDoc = input ?? (existsSync(DEFAULT_REVIEWS_PATH) ? read(DEFAULT_REVIEWS_PATH) : null);
  let scaleTagSummary = null;
  if (!scaleTagDoc) {
    report.errors.push('Missing world tag reviews file: data/asset_standards/world_tag_reviews.v1.json');
  } else {
    scaleTagSummary = validateWorldScaleAndStyleTags(scaleTagDoc, dictionary, constraints, report.errors);
    if (scaleTagDoc.entries?.length !== registry.entries.length) {
      report.errors.push(`Scale tag entry count (${scaleTagDoc.entries?.length}) differs from registry (${registry.entries.length})`);
    }
  }
  if (input === undefined && existsSync(DEFAULT_REVIEWS_PATH) && existsSync(DEFAULT_POOL_PATH)) {
    const revBytes = readFileSync(DEFAULT_REVIEWS_PATH);
    const poolBytes = readFileSync(DEFAULT_POOL_PATH);
    if (!revBytes.equals(poolBytes)) {
      report.errors.push('godot/data/world_asset_pool_v1.json is not byte-identical to data/asset_standards/world_tag_reviews.v1.json');
    }
  }
  report.scaleTags = scaleTagSummary;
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
      scaleTagsChecked: scaleTagSummary?.checkedEntries ?? 0,
      watchtowerGuardOk: scaleTagSummary?.watchtowerGuardOk ?? false,
      structureTierCounts: scaleTagSummary?.structureTierCounts ?? {},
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
