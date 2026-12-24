import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { auditGalleryWorldTags, readGalleryWorldTags, WORLD_TAGS_PATH } from '../scripts/build/gallery-world-tags.mjs';
import { encodeCatalogIndex } from '../scripts/build/showcase-index.mjs';
import { showcaseGroupFor } from '../scripts/engineering/lib/world-tags.mjs';
import { buildSampleDesktopCatalog, emit_gallery, resolveGalleryRoute } from '../scripts/export/export-gallery-index.mjs';
import { AssetMuseumViewer, filterCatalogItems, parseViewerUrlParams } from '../src/dev/assetViewerApp.js';
import { decodeCatalogIndex, loadPrebuiltCatalogIndex } from '../src/dev/showcase/CatalogIndexClient.js';
import { loadNeutralIndex } from '../src/dev/showcase/NeutralAssetSource.js';
import { resolveAnnotationPresetGroupId } from '../src/dev/showcase/AnnotationCategoryPresets.js';
import { classifyTopCategory, getCleanAssetTag, getShowcaseSublabel } from '../src/dev/showcase/ShowcaseTaxonomy.js';
import { galleryQualityExclusions, indexShowcaseWorldTags } from '../src/dev/showcase/ShowcaseWorldTags.js';
import { prefillWorldTags } from '../scripts/engineering/lib/world-tags.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const readJson = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const official = readJson(WORLD_TAGS_PATH);
const canonicalTags = readGalleryWorldTags(ROOT);
const prototype = official.entries.find(row => row.scaleSemantic === 'landform_prototype');
const localWonder = official.entries.find(row => row.scaleSemantic === 'world_scale');

test('semantic sources project equipment and wardrobe without granting review', () => {
  const catalog = readJson('godot/data/full_catalog_registry.json').entries;
  const armory = readJson('godot/data/armory_v1.json').entries;
  const armor = new Set(Object.values(readJson('godot/data/trophy_catalog_v1.json').recipes)
    .filter(row => row.kind === 'armor').map(row => row.asset_id));
  for (const entry of catalog.filter(e => ['garment', 'weapon_tool'].includes(e.category))) {
    const row = prefillWorldTags(entry);
    assert.ok(row.world.role, entry.id);
    assert.equal(row.reviewStatus, 'pending_cloud_review');
    if (armor.has(entry.id)) assert.equal(row.world.role, 'armor');
    if (entry.slot === 'hair') assert.equal(row.world.role, 'hair');
    if (armory[entry.id]?.kind === 'shield') assert.equal(row.world.role, 'shield');
  }
  const item = { category: 'flora', id: 'tree_shrub', boundsM: [1, 2, 1] };
  assert.equal(prefillWorldTags(item).world.role, null);
  assert.equal(prefillWorldTags({ ...item, tags: ['tree', 'shrub'] }).world.role, null);
  assert.equal(prefillWorldTags({ ...item, tags: ['flower'] }).world.role, 'flower');
});

test('gallery joins all live asset IDs to the exact world sidecar with zero pending reviews', () => {
  const { entries } = readJson('godot/data/full_catalog_registry.json');
  const audit = auditGalleryWorldTags(entries.map(entry => entry.id), canonicalTags);
  assert.equal(audit.total, entries.length);
  assert.equal(audit.reviewed, official.entries.filter(row => row.reviewStatus === 'reviewed').length);
  assert.equal(audit.pending + audit.reviewed, audit.total);
  assert.equal(audit.pending, 0);
  assert.ok(audit.withRole > 0);
  for (const row of official.entries) {
    const tags = canonicalTags.get(row.assetId);
    assert.equal(tags.showcaseGroup, showcaseGroupFor(row));
    assert.equal(tags.subCategory, row.world.role);
    assert.equal(tags.scaleSemantic, row.scaleSemantic ?? null);
    assert.deepEqual(tags.world, row.world);
  }
  const registryCategories = new Map(entries.map(entry => [entry.id, entry.category]));
  for (const [id, tags] of canonicalTags) assert.equal(tags.category, registryCategories.get(id));
});

test('prebuilt gallery filters and labels survive misleading descriptor metadata and pack hydration', async () => {
  const fakeHair = {
    ...official.entries.find(row => row.category === 'garment'),
    assetId: 'hero_tower',
    world: { ...official.entries.find(row => row.category === 'garment').world, role: 'hair' },
  };
  const draft = { schemaVersion: 1, entries: [fakeHair, prototype, localWonder] };
  const byId = indexShowcaseWorldTags(draft);
  const packs = [{
    packId: 'pack_hero_avatar_exemplars', domain: 'buildings_civic',
    entries: draft.entries.map(row => ({ id: row.assetId, category: 'building', tags: ['hero'] })),
  }];
  const { json, hash } = encodeCatalogIndex(packs, { worldTagsById: byId });
  const payload = JSON.parse(json);
  const indexFile = `assets/showcase-catalog-index-${hash}.json`;
  const { items, hasWorldTags } = await loadPrebuiltCatalogIndex({
    baseHref: 'https://gallery.example/project/asset-viewer.html',
    doc: { querySelector: (selector) => ({ getAttribute: () => selector.includes('hash') ? hash : indexFile }) },
    cache: { fetchCachedJson: async (url) => {
      assert.equal(url, `https://gallery.example/project/${indexFile}`);
      return payload;
    } },
  });
  assert.equal(hasWorldTags, true);
  assert.equal(payload.worldTagAudit.total, 3);
  const item = items[0];
  assert.equal(classifyTopCategory(item), 'gear');
  assert.equal(getCleanAssetTag(item), '服饰');
  assert.equal(getShowcaseSublabel(item), '发型');
  assert.deepEqual(filterCatalogItems(items, { worldCategory: 'garment', showcaseGroup: 'garment/hair' }), [item]);
  assert.deepEqual(filterCatalogItems(items, { worldCategory: 'building' }), []);
  assert.deepEqual(filterCatalogItems(items, { worldCategory: 'biome_wonder', scaleSemantic: 'landform_prototype' }), [items[1]]);
  assert.match(getShowcaseSublabel(items[1]), /宏观地貌原型/);
  assert.match(getShowcaseSublabel(items[2]), /世界实尺度/);

  const realEntry = { id: item.entry.id, category: 'creature', subCategory: 'old_avatar' };
  const pack = { entries: [realEntry] };
  const viewer = { _entriesByPackId: new Map([[packs[0].packId, [item]]]) };
  AssetMuseumViewer.prototype._hydratePackItems.call(viewer, packs[0].packId, pack, {});
  assert.strictEqual(item.entry, realEntry);
  assert.equal(item.worldTags.showcaseGroup, 'garment/hair');
  assert.equal(classifyTopCategory({ entry: realEntry, domain: 'wardrobe', packId: packs[0].packId }), null);
  assert.equal(resolveAnnotationPresetGroupId({
    assetCategory: 'prop', showcaseGroup: null, targetId: 'hero_tower', packId: packs[0].packId,
  }), 'prop');

  const params = parseViewerUrlParams('?category=biome_wonder&role=landform&scaleSemantic=landform_prototype');
  assert.equal(params.category, 'biome_wonder');
  assert.equal(params.role, 'landform');
  assert.equal(params.scaleSemantic, 'landform_prototype');
});

test('gallery load audit rejects dropped, duplicate or foreign IDs and invalid tag vocabulary', () => {
  const [first, second] = official.entries;
  const byId = indexShowcaseWorldTags({ schemaVersion: 1, entries: [first, second] });
  assert.throws(() => auditGalleryWorldTags([first.assetId], byId), /no enabled gallery asset/);
  assert.throws(() => auditGalleryWorldTags([first.assetId, first.assetId], byId), /Duplicate asset/);
  assert.throws(() => auditGalleryWorldTags(['wrong_asset'], byId), /Missing world tags/);
  assert.equal(auditGalleryWorldTags([first.assetId], byId, { allowSubset: true }).total, 1);

  const invalid = { ...first, world: { ...first.world, role: 'invented_role' } };
  assert.throws(() => indexShowcaseWorldTags({ schemaVersion: 1, entries: [invalid] }), /Cannot load world tags/);
  const packs = [{ packId: 'test', entries: [{ id: first.assetId }] }];
  const { payload } = encodeCatalogIndex(packs, { worldTagsById: byId, allowWorldTagSubset: true });
  payload.entries[0][9] = 99;
  assert.equal(decodeCatalogIndex(payload), null);
});

test('neutral gallery export and on-demand details use the same world tags and quality exclusions', async () => {
  const [sample] = buildSampleDesktopCatalog();
  const findings = readJson('data/asset_standards/quality_findings.v1.json').findings;
  const excludedId = findings[0]?.assetId ?? 'hero_body_petite_088';
  assert.equal(galleryQualityExclusions(canonicalTags, ['synthetic_quality_blocked_id']).has('synthetic_quality_blocked_id'), true);
  const catalog = [prototype.assetId, localWonder.assetId, excludedId].map(id => ({ ...sample, id, chineseKey: id }));
  const gallery = emit_gallery('.', 'zh-CN', undefined, { catalog });
  const neutral = await loadNeutralIndex({
    indexUrl: gallery.indexUrl,
    fetchImpl: async () => new Response(JSON.stringify(gallery.index)),
  });
  for (const item of neutral.items) {
    const id = item.entry.id;
    const expected = canonicalTags.get(id);
    assert.deepEqual(item.worldTags, expected);
    assert.equal(item.entry.category, expected.category);
    assert.deepEqual(resolveGalleryRoute(gallery, { id }).detail.worldTags, expected);
  }
  assert.equal(filterCatalogItems(neutral.items).some(item => item.entry.id === excludedId), false);
  assert.equal(filterCatalogItems(neutral.items, { showNonStandard: true }).some(item => item.entry.id === excludedId), true);
});
