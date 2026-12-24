import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexShowcaseWorldTags } from '../../src/dev/showcase/ShowcaseWorldTags.js';

export const WORLD_TAGS_PATH = 'godot/data/world_asset_pool_v1.json';

export function readGalleryWorldTags(root) {
  const document = JSON.parse(readFileSync(resolve(root, WORLD_TAGS_PATH), 'utf8'));
  return indexShowcaseWorldTags(document);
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
