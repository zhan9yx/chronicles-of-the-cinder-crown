import schema from '../../../data/asset_standards/world_integration.v1.schema.json' with { type: 'json' };
import { dictionary, showcaseGroupFor } from '../../../scripts/engineering/lib/world-tag-terms.mjs';

const entryFields = schema.$defs.entry.properties;
const schemaVersion = schema.properties.schemaVersion.const;
export const WORLD_CATEGORIES = Object.freeze(Object.keys(dictionary.categories));
export const WORLD_SCALE_SEMANTICS = Object.freeze([...entryFields.scaleSemantic.enum]);

export function isWorldCategory(category) {
  return Object.hasOwn(dictionary.categories, category);
}

export function worldRolesFor(category) {
  return isWorldCategory(category) ? dictionary.categories[category].roles : [];
}

export function projectShowcaseWorldTags({ category, scaleSemantic = null, previewOnlyMesh, reviewStatus, world }) {
  const showcaseGroup = showcaseGroupFor({ category, world });
  if (!isWorldCategory(category) || !world ||
      (world.role !== null && showcaseGroup === null) ||
      !dictionary.categories[category].modes.includes(world.integration?.mode) ||
      !world.placement || !['biomes', 'cultures', 'zones'].every((field) =>
        Array.isArray(world[field]) && world[field].every((term) => dictionary[field].includes(term)),
      ) ||
      !entryFields.reviewStatus.enum.includes(reviewStatus) ||
      typeof previewOnlyMesh !== 'boolean' ||
      (category === 'biome_wonder' ? !WORLD_SCALE_SEMANTICS.includes(scaleSemantic) : scaleSemantic !== null)) {
    throw new Error(`Invalid showcase world tags for category ${category}`);
  }
  return { category, subCategory: world.role, showcaseGroup, scaleSemantic, previewOnlyMesh, reviewStatus, world };
}

export function indexShowcaseWorldTags(document) {
  if (document?.schemaVersion !== schemaVersion || !Array.isArray(document.entries)) {
    throw new Error('Invalid showcase world tag sidecar');
  }

  const tagsById = new Map();
  for (const record of document.entries) {
    const assetId = record?.assetId;
    if (typeof assetId !== 'string' || !assetId || tagsById.has(assetId)) {
      throw new Error(`Invalid or duplicate showcase world tag ID: ${assetId}`);
    }
    try {
      tagsById.set(assetId, projectShowcaseWorldTags(record));
    } catch (error) {
      throw new Error(`Cannot load world tags for ${assetId}`, { cause: error });
    }
  }
  return tagsById;
}

export function galleryQualityExclusions(tagsById, qualityAssetIds) {
  const excludedIds = new Set(qualityAssetIds);
  for (const [id, tags] of tagsById) {
    if (tags.world.integration.mode === 'preview_only') excludedIds.add(id);
  }
  return excludedIds;
}

// The Pages load receives the smaller projection in the index.
// Plain Vite dev and older indexes can read the original sidecars on demand.
export async function loadShowcaseWorldTags() {
  const loadJson = async (url) => {
    const response = await fetch(url, { credentials: 'same-origin' });
    if (!response.ok) throw new Error(`Cannot load ${url.pathname}: ${response.status}`);
    return response.json();
  };
  const [tags, quality] = await Promise.all([
    loadJson(new URL('../../../godot/data/world_asset_pool_v1.json', import.meta.url)),
    loadJson(new URL('../../../data/asset_standards/quality_findings.v1.json', import.meta.url)),
  ]);
  const tagsById = indexShowcaseWorldTags(tags);
  const nonStandardIds = galleryQualityExclusions(tagsById, quality.findings.map(finding => finding.assetId));
  return { tagsById, nonStandardIds };
}
