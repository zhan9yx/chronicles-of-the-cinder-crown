// Deterministic, data-only world tag projection. Never infer scale from mesh size or an ID.
import { isDeepStrictEqual } from 'node:util';
import schema from '../../../data/asset_standards/world_integration.v1.schema.json' with { type: 'json' };
import aliasTable from '../../../data/asset_standards/asset_id_aliases.v1.json' with { type: 'json' };
import rules from '../../../godot/data/full_catalog_biome_rules.json' with { type: 'json' };
import { dictionary, showcaseGroupFor } from './world-tag-terms.mjs';
import roleSources from '../../../data/asset_standards/world_role_sources.v1.json' with { type: 'json' };
import armory from '../../../godot/data/armory_v1.json' with { type: 'json' };
import trophies from '../../../godot/data/trophy_catalog_v1.json' with { type: 'json' };

export { showcaseGroupFor } from './world-tag-terms.mjs';

const definitions = schema.$defs;
const idPattern = new RegExp(definitions.entry.properties.assetId.pattern);
const affinities = ['biomes', 'cultures', 'zones'];
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const ascending = (a, b) => a < b ? -1 : a > b ? 1 : 0;

// Offline only. Semantic evidence can suggest a facet, never grant admission.
function bindings(category, groups) {
  const index = new Map();
  for (const [role, tokens] of Object.entries(groups)) {
    if (!dictionary.categories[category].roles.includes(role)) throw Error('Invalid role ' + role);
    for (const token of tokens) {
      if (index.has(token)) throw Error('Ambiguous role source ' + token);
      index.set(token, role);
    }
  }
  return index;
}
const slots = new Map(Object.entries(roleSources.slots).map(([c, groups]) => [c, bindings(c, groups)]));
const kinds = bindings('weapon_tool', roleSources.equipmentKinds);
const armor = new Set(Object.values(trophies.recipes).filter(r => r.kind === 'armor').map(r => r.asset_id));
function suggestedRole({ id, category, slot, tags = [] }) {
  if (category === 'weapon_tool') return kinds.get(armory.entries[id]?.kind) ?? null;
  if (category === 'garment' && armor.has(id)) return 'armor';
  const roles = dictionary.categories[category].roles.filter(role =>
    role !== category && !['calibration', 'landform'].includes(role) && Array.isArray(tags) && tags.includes(role));
  const host = slots.get(category)?.get(slot);
  if (host && !roles.includes(host)) roles.push(host);
  return roles.length === 1 ? roles[0] : null;
}

function suggest(value, aliases, allowed) {
  const canonical = Object.hasOwn(aliases, value) ? aliases[value] : value;
  return allowed.includes(canonical) ? [canonical] : [];
}

export function prefillWorldTags(entry, recipe = null) {
  const { id: assetId, category, boundsM } = entry;
  if (!Object.hasOwn(dictionary.categories, category)) throw Error(assetId + ' unknown category ' + category);
  const wonder = category === 'biome_wonder';
  const calibration = entry.packId === 'pack_hero_avatar_exemplars';
  const macro = recipe?.scaleSemantic === 'landform_prototype';
  if (wonder !== Boolean(recipe) || (wonder && (recipe.assetId !== assetId ||
    !definitions.entry.properties.scaleSemantic.enum.includes(recipe.scaleSemantic) ||
    recipe.previewOnlyMesh !== macro || (macro && 'integration' in recipe)))) {
    throw Error(assetId + ' missing or inconsistent landform recipe');
  }
  const modes = dictionary.categories[category].modes;
  const mode = calibration ? 'preview_only' : wonder ? (macro ? 'landform_generator' : recipe.integration?.mode) : modes[0];
  if (!modes.includes(mode) || (mode === 'landform_generator') !== macro) {
    throw Error(assetId + ' invalid landform mode');
  }
  return {
    assetId, category, boundsM: [...boundsM], previewOnlyMesh: macro || calibration,
    ...(wonder && { scaleSemantic: recipe.scaleSemantic }),
    reviewStatus: 'pending_cloud_review',
    world: {
      role: calibration ? 'calibration' : macro ? 'landform' : suggestedRole(entry),
      biomes: suggest(entry.biome, rules.biome_aliases, dictionary.biomes),
      cultures: suggest(entry.culture, rules.culture_aliases, dictionary.cultures),
      zones: [],
      placement: { surface: null, alignment: null, slopeMaxDeg: null, minSpacingM: null },
      integration: { mode, baseProfile: null },
      rarity: null,
    },
  };
}

function checkShape(value, definition, path, errors) {
  if (!isObject(value)) {
    errors.push(path + ' expected object');
    return false;
  }
  for (const key of definition.required) {
    if (!Object.hasOwn(value, key)) errors.push(path + '.' + key + ' required');
  }
  for (const key of Object.keys(value)) {
    if (!Object.hasOwn(definition.properties, key)) errors.push(path + '.' + key + ' unknown field');
  }
  return true;
}

function inspectRecord(record, expected) {
  const errors = [];
  const missing = [];
  const result = { assetId: expected.assetId, missing, errors };
  if (!checkShape(record, definitions.entry, 'entry', errors)) return result;
  for (const field of ['assetId', 'category', 'boundsM', 'previewOnlyMesh', 'scaleSemantic']) {
    if (!isDeepStrictEqual(record[field], expected[field])) errors.push(field + ' differs from source');
  }
  if (!definitions.entry.properties.reviewStatus.enum.includes(record.reviewStatus)) errors.push('invalid reviewStatus');
  const world = record.world;
  if (!checkShape(world, definitions.world, 'world', errors)) return result;
  const term = (path, value, vocabulary) => {
    if (value === null) missing.push(path);
    else if (!vocabulary.includes(value)) errors.push(path + ' outside dictionary');
  };
  term('world.role', world.role, dictionary.categories[expected.category].roles);
  if (expected.previewOnlyMesh ? world.role !== expected.world.role : ['landform', 'calibration'].includes(world.role)) {
    errors.push('world.role inconsistent with preview route');
  }
  term('world.rarity', world.rarity, dictionary.rarities);
  for (const field of affinities) {
    const values = world[field];
    if (!Array.isArray(values) || values.some(v => !dictionary[field].includes(v)) ||
        new Set(values).size !== values.length ||
        (values.length > 1 && values.some(v => v === 'universal' || v === 'not_applicable'))) {
      errors.push('world.' + field + ' invalid, duplicate or conflicting terms');
    } else if (!values.length) missing.push('world.' + field);
  }
  const { placement, integration } = world;
  if (checkShape(placement, definitions.placement, 'world.placement', errors)) {
    term('world.placement.surface', placement.surface, dictionary.surfaces);
    term('world.placement.alignment', placement.alignment, dictionary.alignments);
    for (const field of ['slopeMaxDeg', 'minSpacingM']) {
      const value = placement[field];
      const { minimum, maximum = Infinity } = definitions.placement.properties[field];
      if (value !== null && (!Number.isFinite(value) || value < minimum || value > maximum)) {
        errors.push('world.placement.' + field + ' out of range');
      }
    }
  }
  if (checkShape(integration, definitions.integration, 'world.integration', errors)) {
    if (integration.mode !== expected.world.integration.mode) errors.push('world.integration.mode differs from route');
    term('world.integration.baseProfile', integration.baseProfile, dictionary.baseProfiles);
  }
  if (record.reviewStatus === 'reviewed' && missing.length) errors.push('reviewed with unresolved fields');
  return result;
}

function indexRecords(data, label, errors) {
  const byId = new Map();
  if (!checkShape(data, schema, label, errors) || data.schemaVersion !== 1 || !Array.isArray(data.entries)) {
    errors.push(label + ' expected schemaVersion 1 and entries[]');
    return byId;
  }
  let previous = '';
  for (const item of data.entries) {
    const id = item?.assetId;
    if (typeof id !== 'string' || !idPattern.test(id)) errors.push(label + ' invalid assetId ' + id);
    else if (byId.has(id)) errors.push(label + ' duplicate ' + id);
    else {
      if (id < previous) errors.push(label + ' not sorted at ' + id);
      byId.set(id, item);
      previous = id;
    }
  }
  return byId;
}

// The CLI also compares the compiled recipe parameters and freshly loaded source registry.
export function auditWorldTags({ registry, recipes, input, strict = false, qualityFindings = new Map() }) {
  const errors = [];
  const byRecipe = indexRecords(recipes, 'recipes', errors);
  const byInput = input === undefined ? null : indexRecords(input, 'tags', errors);
  const prefill = { schemaVersion: 1, entries: [] };
  const rows = [];
  const seen = new Set();
  const missingCounts = {};
  let reviewed = 0;
  if (registry.schemaVersion !== 1 || !registry.entries?.length ||
      registry.totalEntries !== registry.entries.length) errors.push('registry version or count mismatch');
  for (const entry of [...registry.entries].sort((a, b) => ascending(a.id, b.id))) {
    const { id, boundsM } = entry;
    if (typeof id !== 'string' || !idPattern.test(id) || seen.has(id) || Object.hasOwn(aliasTable.aliases, id)) {
      errors.push('invalid, duplicate or retired registry ID ' + id);
      continue;
    }
    seen.add(id);
    if (!Array.isArray(boundsM) || boundsM.length !== 3 || !boundsM.every(n => Number.isFinite(n) && n > 0)) {
      errors.push(id + ' missing measured boundsM');
      continue;
    }
    let expected;
    try {
      expected = prefillWorldTags(entry, byRecipe.get(id));
    } catch (error) {
      errors.push(error.message);
      continue;
    }
    prefill.entries.push(expected);
    const record = byInput ? byInput.get(id) : expected;
    const result = inspectRecord(record, expected);
    const issues = qualityFindings.get(id) ?? [];
    const previewRoute = expected.world.integration.mode === 'preview_only' ? 'calibration_only' : 'landform_recipe';
    const requiredRoute = issues.length ? 'quality_blocked' : expected.previewOnlyMesh ? previewRoute : null;
    if (issues.length && record?.reviewStatus === 'reviewed') {
      result.errors.push('quality_blocked cannot be reviewed until findings are resolved');
    }
    if (requiredRoute) {
      if (entry.worldBakeRoute !== requiredRoute || entry.glbRelPath !== '' || entry.metaRelPath !== '') {
        result.errors.push('expected ' + requiredRoute + ' and no world mesh paths');
      }
    } else if (['calibration_only', 'landform_recipe', 'quality_blocked'].includes(entry.worldBakeRoute)) {
      result.errors.push('unexpected restricted route');
    }
    const ready = record?.reviewStatus === 'reviewed' && result.errors.length === 0;
    if (ready) reviewed++;
    for (const path of result.missing) missingCounts[path] = (missingCounts[path] || 0) + 1;
    rows.push({
      ...result, category: entry.category, packId: entry.packId, mode: expected.world.integration.mode,
      showcaseGroup: record ? showcaseGroupFor(record) : null,
      sourceBiome: entry.biome, sourceCulture: entry.culture,
      worldBakeRoute: entry.worldBakeRoute, ...(issues.length && { qualityIssues: issues }),
      status: result.errors.length ? 'invalid' : ready ? 'reviewed' : 'pending_cloud_review',
    });
    for (const issue of result.errors) errors.push(id + ' ' + issue);
  }
  for (const id of qualityFindings.keys()) if (!seen.has(id)) errors.push('orphan quality finding ' + id);
  for (const id of byRecipe.keys()) if (!seen.has(id)) errors.push('orphan recipe ' + id);
  if (byInput) for (const id of byInput.keys()) if (!seen.has(id)) errors.push('orphan tag ' + id);
  const total = registry.entries.length;
  const pending = rows.filter(row => row.status === 'pending_cloud_review').length;
  const invalid = total - pending - reviewed;
  const complete = errors.length === 0 && reviewed === total;
  const report = {
    schemaVersion: 1, registrySha256: registry.contentSha256, total, reviewed, pending, invalid,
    qualityBlocked: qualityFindings.size, complete, strict, missingCounts, errors, entries: rows,
  };
  return { ok: strict ? complete : errors.length === 0, prefill, report };
}
