import test from 'node:test';
import assert from 'node:assert/strict';
import { auditWorldTags, prefillWorldTags, showcaseGroupFor } from '../scripts/engineering/lib/world-tags.mjs';
import dictionary from '../data/asset_standards/world_tag_dictionary.v1.json' with { type: 'json' };
import schema from '../data/asset_standards/world_integration.v1.schema.json' with { type: 'json' };
import recipeSchema from '../data/worldgen/landforms/recipe.schema.json' with { type: 'json' };
import rules from '../godot/data/full_catalog_biome_rules.json' with { type: 'json' };
import archetypes from '../data/worldgen/landforms/archetypes.v1.json' with { type: 'json' };

const prop = {
  id: 'market_crate', category: 'prop', packId: 'market', boundsM: [1, 2, 3],
  culture: 'polity_morningstar', biome: 'coastal_bay', worldBakeRoute: 'world_glb',
};
const list = entries => ({ schemaVersion: 1, entries });
test('showcase groups use only the controlled category and role', () => {
  assert.equal(showcaseGroupFor({ category: 'garment', world: { role: 'hair' } }), 'garment/hair');
  assert.equal(showcaseGroupFor({ category: 'building', world: { role: 'hair' } }), null);
  assert.equal(showcaseGroupFor(prefillWorldTags(prop)), null);
});
const registry = entries => ({ ...list(entries), totalEntries: entries.length });
function sample() {
  const record = prefillWorldTags(prop);
  record.reviewStatus = 'reviewed';
  Object.assign(record.world, { role: 'container', zones: ['market'], rarity: 'common' });
  Object.assign(record.world.placement, { surface: 'table', alignment: 'upright' });
  record.world.integration.baseProfile = 'none';
  return { registry: registry([prop]), recipes: list([]), input: list([record]), strict: true };
}

test('World dictionary covers all upstream taxonomies and only supported modes', () => {
  const same = (a, b) => assert.deepEqual([...a].sort(), [...b].sort());
  same(Object.keys(dictionary.categories), rules.all_categories);
  same(Object.keys(dictionary.categories), schema.$defs.entry.properties.category.enum);
  same(new Set(Object.values(dictionary.categories).flatMap(c => c.modes)),
    schema.$defs.integration.properties.mode.enum);
  same(dictionary.rarities, schema.$defs.world.properties.rarity.enum.filter(Boolean));
  for (const [key, source] of [['zones', 'districts'], ['biomes', 'biomes'], ['cultures', 'cultures']]) {
    for (const term of Object.keys(rules[source])) assert.ok(dictionary[key].includes(term), term);
  }
  const recipe = recipeSchema.$defs.recipe.properties;
  same(recipe.generator.enum, Object.keys(archetypes.generators));
  same(recipe.integration.properties.mode.enum, archetypes.integrationModes);
  same(recipe.scaleSemantic.enum, schema.$defs.entry.properties.scaleSemantic.enum);
});

test('Prefill keeps unrecognised affinities unresolved and cannot clear the strict gate', () => {
  const fixture = { registry: registry([{ ...prop, culture: '', biome: 'unmapped' }]), recipes: list([]) };
  const { ok, prefill, report } = auditWorldTags(fixture);
  assert.equal(ok, true);
  assert.equal(report.complete, false);
  assert.equal(report.pending, 1);
  assert.equal(report.reviewed, 0);
  assert.equal(report.missingCounts['world.role'], 1);
  assert.deepEqual(prefill.entries[0].world.biomes, []);
  assert.deepEqual(prefill.entries[0].world.cultures, []);
  assert.equal(auditWorldTags({ ...fixture, strict: true, input: prefill }).ok, false);
  prefill.entries[0].reviewStatus = 'reviewed';
  assert.equal(auditWorldTags({ ...fixture, input: prefill }).ok, false);
});

test('A complete sidecar matches measured fields and explicitly normalised affinities', () => {
  const { ok, report, prefill } = auditWorldTags(sample());
  assert.equal(ok, true);
  assert.equal(report.complete, true);
  assert.equal(report.reviewed, 1);
  assert.deepEqual(prefill.entries[0].world.biomes, ['coastal_harbor']);
  assert.deepEqual(prefill.entries[0].world.cultures, ['kingdom_morningstar']);
});

test('Malformed records fail even in audit mode', () => {
  for (const mutate of [
    r => { r.boundsM[1] = 8; }, r => { r.previewOnlyMesh = true; },
    r => { r.scaleSemantic = 'world_scale'; }, r => { r.category = 'garment'; },
    r => { r.world.zones = ['market', 'market']; }, r => { r.world.biomes = ['universal', 'coastal_harbor']; },
    r => { r.world.cultures = ['not_applicable', 'universal']; }, r => { r.world.role = 'weapon'; },
    r => { r.world.placement.slopeMaxDeg = 91; }, r => { r.world.placement.minSpacingM = -1; },
    r => { r.world.integration.mode = 'actor'; }, r => { r.world.placement.surface = 'missing'; },
    r => { r.world.placement = null; }, r => { r.world.integration.baseProfile = ''; },
    r => { r.world.rarity = 'super'; }, r => { delete r.world.placement.minSpacingM; },
    r => { r.world.triangleCount = 32; }, r => { r.reviewStatus = 'approved'; },
  ]) {
    const data = sample();
    mutate(data.input.entries[0]);
    assert.equal(auditWorldTags({ ...data, strict: false }).ok, false, String(mutate));
  }
});

test('Coverage rejects missing, duplicate, orphaned and unsorted records', () => {
  const data = sample();
  const [row] = data.input.entries;
  for (const entries of [[], [row, row], [row, { ...row, assetId: 'orphan' }]]) {
    assert.equal(auditWorldTags({ ...data, input: list(entries), strict: false }).ok, false);
  }
  const second = { ...prop, id: 'another_crate' };
  const audit = auditWorldTags({
    ...data, registry: registry([prop, second]), input: list([row, { ...row, assetId: second.id }]),
  });
  assert.match(audit.report.errors.join(' '), /not sorted/);
});

test('Equal bounds cannot override declared landform semantics or permit static macro meshes', () => {
  const macro = {
    ...prop, category: 'biome_wonder', id: 'crater', worldBakeRoute: 'landform_recipe',
    glbRelPath: '', metaRelPath: '',
  };
  const local = { ...prop, category: 'biome_wonder', id: 'milestone' };
  const crater = { assetId: macro.id, scaleSemantic: 'landform_prototype', previewOnlyMesh: true };
  const stamp = { assetId: local.id, scaleSemantic: 'world_scale', previewOnlyMesh: false, integration: { mode: 'terrain_stamp' } };
  const data = { registry: registry([local, macro]), recipes: list([crater, stamp]) };
  const { ok, prefill } = auditWorldTags(data);
  assert.equal(ok, true);
  assert.deepEqual(prefill.entries.map(e => e.world.integration.mode), ['landform_generator', 'terrain_stamp']);
  assert.throws(() => prefillWorldTags(macro, { ...crater, previewOnlyMesh: false }));
  assert.throws(() => prefillWorldTags(macro, stamp));
  assert.throws(() => prefillWorldTags(local, { ...stamp, integration: { mode: 'landform_generator' } }));
  assert.equal(auditWorldTags({ ...data, recipes: list([stamp]) }).ok, false);
  assert.equal(auditWorldTags({ ...data, recipes: list([crater, stamp, stamp]) }).ok, false);
  prefill.entries[0].world.integration.mode = 'terrain_stamp';
  assert.equal(auditWorldTags({ ...data, input: prefill }).ok, false);
  macro.glbRelPath = 'res://assets/catalog/crater.glb';
  assert.equal(auditWorldTags(data).ok, false);
});

test('Calibration props remain in the audit and can never become world props', () => {
  const fixture = {
    ...prop, packId: 'pack_hero_avatar_exemplars', worldBakeRoute: 'calibration_only',
    glbRelPath: '', metaRelPath: '',
  };
  const data = { registry: registry([fixture]), recipes: list([]) };
  const { ok, prefill } = auditWorldTags(data);
  assert.equal(ok, true);
  const [row] = prefill.entries;
  assert.equal(row.previewOnlyMesh, true);
  assert.equal(row.world.role, 'calibration');
  assert.equal(row.world.integration.mode, 'preview_only');
  assert.equal(Object.hasOwn(row, 'scaleSemantic'), false);
  row.world.integration.mode = 'socket';
  assert.equal(auditWorldTags({ ...data, input: prefill }).ok, false);
  fixture.worldBakeRoute = 'world_glb';
  assert.equal(auditWorldTags(data).ok, false);
});

test('Active findings keep all affected IDs in the queue and prohibit approval independently of tags', () => {
  const data = sample();
  const findings = [{ ruleId: 'clearance', message: 'blocked' }, { ruleId: 'materials', message: 'missing' }];
  data.qualityFindings = new Map([[prop.id, findings]]);
  data.registry = registry([{ ...prop, worldBakeRoute: 'quality_blocked', glbRelPath: '', metaRelPath: '' }]);
  const attempt = auditWorldTags({ ...data, strict: false });
  assert.equal(attempt.ok, false);
  assert.match(attempt.report.errors[0], /quality_blocked/);
  data.input.entries[0].reviewStatus = 'pending_cloud_review';
  const result = auditWorldTags({ ...data, strict: false });
  assert.equal(result.ok, true);
  assert.equal(result.report.complete, false);
  assert.equal(result.report.qualityBlocked, 1);
  assert.equal(result.prefill.entries.length, 1);
  assert.deepEqual(result.report.entries[0].qualityIssues, findings);
  assert.equal(auditWorldTags(data).ok, false);
  assert.equal(auditWorldTags({ ...data, strict: false, qualityFindings: new Map() }).ok, false);
  data.registry = registry([prop]);
  assert.equal(auditWorldTags({ ...data, strict: false }).ok, false);
});
