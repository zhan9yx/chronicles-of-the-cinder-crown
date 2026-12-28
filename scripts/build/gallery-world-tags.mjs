import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexShowcaseWorldTags, projectShowcaseWorldTags } from '../../src/dev/showcase/ShowcaseWorldTags.js';
import { dictionary } from '../engineering/lib/world-tag-terms.mjs';

export const WORLD_TAGS_PATH = 'godot/data/world_asset_pool_v1.json';
export const WAVE_EXPANSION_CATALOG_PATH = 'godot/data/wave_expansion_biome_catalog_v1.json';

const SUB_BIOME_TO_WORLD_BIOME = Object.freeze({
  coastal_saltmarsh_harbor: 'coastal_harbor',
  coastal_harbor: 'coastal_harbor',
  coastal_saltmarsh: 'coastal_harbor',
  tidal_reef_bay: 'coastal_harbor',
  whispering_forest: 'emerald_forest',
  ancient_dense_pinewood: 'emerald_forest',
  birch_sunlit_grove: 'emerald_forest',
  mistfen_willow_mire: 'emerald_forest',
  wildflower_meadow: 'steppe_grassland',
  dawncrest_alluvial_farmland: 'steppe_grassland',
  windscar_steppe_prairie: 'steppe_grassland',
  alpine_frost_ridge: 'highland_alpine',
  glacier_alpine_tundra: 'highland_alpine',
  amber_canyon_badlands: 'arid_desert',
  terracotta_canyon: 'arid_desert',
  oasis_desert: 'arid_desert',
  volcanic_ashfall: 'volcanic_ash',
  cinder_charred_thicket: 'volcanic_ash',
  volcanic_cinder_badlands: 'volcanic_ash',
  deepwell_underdark: 'deepwell_subterranean',
  underdark_mycelium_cavern: 'deepwell_subterranean',
  deepwell_salt_karst_darkriver: 'deepwell_subterranean',
});

function inferWaveExpansionRole(category, asset) {
  const catDef = dictionary.categories[category];
  if (!catDef) return null;
  const tags = new Set((asset.tags || []).map((t) => String(t).toLowerCase()));
  const roleStr = String(asset.role || '').toLowerCase();
  if (roleStr) tags.add(roleStr);
  if (category === 'weapon_tool') {
    if (tags.has('shield') || tags.has('grimoire') || tags.has('focus')) return 'shield';
    if (tags.has('instrument') || tags.has('bard')) return 'instrument';
    if (tags.has('tool') || tags.has('artisan')) return 'tool';
    return 'weapon';
  }
  if (category === 'fauna') {
    if (tags.has('mount') || tags.has('steed')) return 'mount';
    if (tags.has('livestock') || tags.has('farm')) return 'livestock';
    return 'wildlife';
  }
  if (category === 'pet') return 'companion';
  if (category === 'biome_wonder') return 'natural_landmark';
  for (const candidate of catDef.roles) {
    if (candidate !== 'landform' && candidate !== 'calibration' && tags.has(candidate)) {
      return candidate;
    }
  }
  return catDef.roles.find((r) => r !== 'landform' && r !== 'calibration') ?? null;
}

function projectWaveExpansionAsset(asset) {
  const category = Object.hasOwn(dictionary.categories, asset?.category) ? asset.category : 'prop';
  const catDef = dictionary.categories[category];
  const mode = category === 'biome_wonder' ? 'embedded_landmark' : catDef.modes[0];
  const biomes = [...new Set(
    (asset.subBiomes || [asset.primarySubBiome])
      .map((sb) => SUB_BIOME_TO_WORLD_BIOME[sb] || (dictionary.biomes.includes(sb) ? sb : null))
      .filter(Boolean),
  )];
  const cultures = [...new Set(
    (asset.polityIds || []).filter((id) => dictionary.cultures.includes(id)),
  )];
  const tierNum = Number(asset.tier);
  const rarity = Number.isFinite(tierNum)
    ? (tierNum >= 4 ? 'unique' : tierNum === 3 ? 'rare' : tierNum === 2 ? 'uncommon' : 'common')
    : 'uncommon';
  return projectShowcaseWorldTags({
    category,
    scaleSemantic: category === 'biome_wonder' ? 'world_scale' : null,
    previewOnlyMesh: false,
    reviewStatus: 'reviewed',
    world: {
      role: inferWaveExpansionRole(category, asset),
      biomes,
      cultures,
      zones: [],
      placement: { surface: null, alignment: null, slopeMaxDeg: null, minSpacingM: null },
      integration: { mode, baseProfile: null },
      rarity,
    },
  });
}

export function readGalleryWorldTags(root, { includeWaveExpansion = false } = {}) {
  const document = JSON.parse(readFileSync(resolve(root, WORLD_TAGS_PATH), 'utf8'));
  const tagsById = indexShowcaseWorldTags(document);
  if (includeWaveExpansion) {
    const expansionPath = resolve(root, WAVE_EXPANSION_CATALOG_PATH);
    if (existsSync(expansionPath)) {
      const expansion = JSON.parse(readFileSync(expansionPath, 'utf8'));
      for (const asset of Object.values(expansion?.assets || {})) {
        if (!asset?.id || tagsById.has(asset.id)) continue;
        tagsById.set(asset.id, projectWaveExpansionAsset(asset));
      }
    }
  }
  return tagsById;
}

/** Assert the gallery joins the sidecar by the exact live IDs from the enabled packs. */
export function auditGalleryWorldTags(entryIds, tagsById, { allowSubset = false } = {}) {
  const seen = new Set();
  let reviewed = 0;
  let withRole = 0;
  for (const id of entryIds) {
    if (seen.has(id)) throw new Error(`Duplicate asset in gallery world tag join: ${id}`);
    seen.add(id);
    const tags = tagsById.get(id);
    if (!tags) throw new Error(`Missing world tags for gallery asset: ${id}`);
    if (tags.reviewStatus === 'reviewed') reviewed += 1;
    if (tags.showcaseGroup !== null) withRole += 1;
  }
  if (!allowSubset) {
    for (const id of tagsById.keys()) {
      if (!seen.has(id)) throw new Error(`World tags have no enabled gallery asset: ${id}`);
    }
  }
  return { total: seen.size, reviewed, pending: seen.size - reviewed, withRole };
}
