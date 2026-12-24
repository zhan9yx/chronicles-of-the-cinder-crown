import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { compileLandformCatalog, verifyLandformSources } from '../scripts/export/landform-recipes/compile.mjs';

const text = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const registry = JSON.parse(text('godot/data/full_catalog_registry.json'));
const decisions = JSON.parse(text('scripts/export/landform-recipes/decisions.v1.json'));
const vocabulary = JSON.parse(text('data/worldgen/landforms/archetypes.v1.json'));
const catalog = compileLandformCatalog(registry);
const source = registry.entries.filter(row => row.category === 'biome_wonder');
const crater = 'c1_biome_astral_meteor_fulgurite_crater';
const milestone = 'c5_bio_rutted_cobble_verge_milestone';

test('landform decisions exactly cover the active wonder registry and reproduce the checked-in catalog', async () => {
  assert.equal(source.length, 223);
  assert.deepEqual(catalog.entries.map(e => e.assetId), source.map(e => e.id).sort());
  assert.equal(text('data/worldgen/landforms/catalog.v1.json'), JSON.stringify(catalog, null, 2) + '\n');
  assert.deepEqual(compileLandformCatalog({ ...registry, entries: [...source].reverse() }), catalog);
  assert.equal(new Set(catalog.entries.map(r => r.evidence.rationale)).size, source.length);
  assert.ok(catalog.entries.every(r => r.reviewStatus === 'pending_cloud_review'));
  await verifyLandformSources(catalog);
});

test('terrain uses independent world-scale dimensions and never inherits a gallery asset path', () => {
  const macros = catalog.entries.filter(e => e.scaleSemantic === 'landform_prototype');
  assert.equal(macros.length, 56);
  assert.deepEqual(new Set(macros.map(e => e.generator)), new Set(Object.keys(vocabulary.generators)));
  for (const row of macros) {
    assert.equal(row.previewOnlyMesh, true);
    assert.ok(!('integration' in row));
    assert.ok(row.worldShape.diameterM[0] > Math.max(...row.evidence.previewBoundsM));
    assert.ok(row.features.every(f => vocabulary.generators[row.generator].features.includes(f)));
  }
  assert.doesNotMatch(JSON.stringify(catalog), /\.glb|res:\/\//i);
  const ring = macros.find(e => e.assetId === crater);
  assert.equal(ring.generator, 'impact');
  assert.deepEqual(ring.features, ['crater_floor', 'raised_rim', 'ejecta']);
  const modified = source.map(r => r.id === crater ? { ...r, boundsM: [10, 5, 10] } : r);
  const changed = compileLandformCatalog({ ...registry, entries: modified }).entries.find(r => r.assetId === crater);
  assert.deepEqual(changed.worldShape, ring.worldShape);
  assert.notDeepEqual(changed.evidence.previewBoundsM, ring.evidence.previewBoundsM);
});

test('local route preserves road and habitat scale, including non-geological clues', () => {
  const local = catalog.entries.filter(e => e.scaleSemantic === 'world_scale');
  assert.equal(local.length, 167);
  assert.ok(local.every(e => !e.previewOnlyMesh && !('worldShape' in e) && !('generator' in e)));
  const mode = id => local.find(e => e.assetId === id).integration.mode;
  assert.equal(mode(milestone), 'terrain_stamp');
  assert.equal(mode('c5_bio_dry_stone_lichen_field_wall'), 'terrain_stamp');
  assert.equal(mode('c5_bio_mossy_flagstone_terrace_steps'), 'terrain_stamp');
  assert.equal(mode('c10_alp_cliff_welcome_pine'), 'ecology_cluster');
  assert.equal(mode('c6_lab_gear_lift_platform'), 'embedded_landmark');
  assert.equal(mode('c9_clu_vitrified_lightning_pit'), 'terrain_stamp');
});

test('reject inventory drift, orphan decisions, duplicate IDs and invalid source evidence', () => {
  const compile = entries => compileLandformCatalog({ ...registry, entries });
  const row = source[0];
  assert.throws(() => compile(source.slice(1)), /missing biome_wonder/);
  assert.throws(() => compile([...source, { ...row, id: 'new_unreviewed_basin' }]), /unclassified/);
  assert.throws(() => compile([...source, row]), /duplicate registry/);
  assert.throws(() => compile([{ ...row, tags: [] }, ...source.slice(1)]), /source tag/);
  assert.throws(() => compile([{ ...row, boundsM: [1, 0, 1] }, ...source.slice(1)]), /preview bounds/);
  const copy = structuredClone(decisions);
  const group = Object.values(copy.packs)[0];
  group.push(group[0]);
  assert.throws(() => compileLandformCatalog(registry, copy), /duplicate decision/);
});

test('reject invalid scale, cross-generator features, unregistered profiles and fake review overrides', () => {
  function reject(id, patch, reason) {
    const copy = structuredClone(decisions);
    Object.assign(Object.values(copy.packs).flat().find(d => d.assetId === id), patch);
    assert.throws(() => compileLandformCatalog(registry, copy), reason);
  }
  for (const diameterM of [[29, 90], [30, 1501], [75, 60], [30, NaN], [100]]) {
    reject(crater, { diameterM }, /diameter/);
  }
  for (const features of [[], ['reef'], ['ejecta', 'ejecta']]) reject(crater, { features }, /features/);
  reject(crater, { generator: 'constructor' }, /unknown generator/);
  reject(crater, { materialProfile: 'unknown' }, /material profile/);
  reject(crater, { ecologyProfile: 'unknown' }, /ecology profile/);
  reject(crater, { reviewStatus: 'reviewed' }, /unexpected/);
  reject(crater, { rationale: ' ' }, /rationale/);
  reject(milestone, { mode: 'glb' }, /integration mode/);
  reject(milestone, { generator: 'impact' }, /mixed recipe/);
});
