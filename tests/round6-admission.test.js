import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { readQualityFindings } from '../scripts/export/world-bake/routes.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const json = path => JSON.parse(read(path));

test('production policies contain no category freezes or active waivers', () => {
  const standards = json('data/asset_standards/registry.v1.json');
  const active = [
    ...(standards.exemptions?.entries ?? []),
    ...json('docs/architecture_research/pack_three_allowlist.json').files,
  ];
  for (const retired of ['exemptions.v1.json', 'release_scope.v1.json']) {
    assert.equal(existsSync(new URL('../data/asset_standards/' + retired, import.meta.url)), false);
  }
  const consumers = [
    'scripts/engineering/lib/category-standard-checks.mjs',
    'scripts/engineering/lib/asset-standard-registry.mjs',
    'scripts/engineering/verify-prop-placement-rules.mjs',
    'scripts/export/bake-catalog.mjs', 'scripts/export/bake-rich-world.mjs',
    'scripts/export/bake-round4-habitat.mjs', 'scripts/export/bake-round5.mjs',
    'rust/seed_core/src/prop_placement/types.rs', 'rust/seed_core/src/prop_placement/rules_codec.rs',
    'godot/data/prop_placement_rules.json', 'godot/data/prop_placement_rules.schema.json',
    'godot/data/rich_world_bake_ids.json',
  ];
  const stale = consumers.filter(file =>
    /delay[-_ ]?5|action[_-]?lockExcluded|\[EXEMPTED\]|exemptRuleIds|release_scope\.v1|exemptions\.v1/i.test(read(file)));
  assert.deepEqual(stale, []);
  assert.deepEqual(active, []);
  console.log('active_exemptions=' + active.length, 'legacy_category_gates=' + stale.length);
});

test('quality findings are all quarantined and cannot be silently dropped', () => {
  assert.throws(() => readQualityFindings(new URL('./nonexistent-findings.json', import.meta.url)), /ENOENT/);
  const affected = readQualityFindings();
  const registry = json('godot/data/full_catalog_registry.json');
  const blocked = registry.entries.filter(row => row.worldBakeRoute === 'quality_blocked');
  assert.deepEqual(new Set(blocked.map(row => row.id)), new Set(affected.keys()));
  for (const row of blocked) {
    assert.equal(row.glbRelPath, '');
    assert.equal(row.metaRelPath, '');
  }
});
