import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditEntrySemantics, auditWorldSemantics } from '../scripts/engineering/lib/world-semantics.mjs';

const pool = JSON.parse(readFileSync(resolve('godot/data/world_asset_pool_v1.json'), 'utf8'));
const registry = JSON.parse(readFileSync(resolve('godot/data/full_catalog_registry.json'), 'utf8'));
const constraints = JSON.parse(readFileSync(resolve('data/asset_standards/world_role_constraints.v1.json'), 'utf8'));

test('catches synthetic c9_exh_carved_compass_fountain misclassified as furnishing/storage while live entry passes', () => {
  const poolEntry = pool.entries.find(e => e.assetId === 'c9_exh_carved_compass_fountain');
  const regEntry = registry.entries.find(e => e.id === 'c9_exh_carved_compass_fountain');
  assert.ok(poolEntry, 'c9_exh_carved_compass_fountain must exist in world_asset_pool_v1.json');
  assert.ok(regEntry, 'c9_exh_carved_compass_fountain must exist in full_catalog_registry.json');

  // Remediated live catalog entry is clean (role === decoration)
  const liveRes = auditEntrySemantics(poolEntry, { registryEntry: regEntry });
  assert.equal(liveRes.ok, true);
  assert.equal(liveRes.errorCount, 0);
  assert.equal(poolEntry.world?.role, 'decoration');

  // Synthetic negative fixture: misclassifying the fountain as furnishing/storage is still deterministically caught
  const syntheticMisclassified = {
    ...poolEntry,
    world: {
      ...poolEntry.world,
      role: 'storage',
    },
  };
  const negRes = auditEntrySemantics(syntheticMisclassified, { registryEntry: regEntry });
  assert.equal(negRes.ok, false);
  assert.ok(negRes.errorCount >= 1);
  const waterViolation = negRes.violations.find(v => v.ruleId === 'SEM_WATER_FEATURE_ROLE');
  assert.ok(waterViolation, 'expected SEM_WATER_FEATURE_ROLE violation');
  assert.equal(waterViolation.severity, 'error');
  assert.equal(waterViolation.suggestion.role, 'decoration');
});

test('passes valid canonical fixtures with zero errors', () => {
  const fixtures = [
    {
      assetId: 'c9_exh_carved_compass_fountain',
      category: 'furnishing',
      boundsM: [2.14, 1.87, 2.14],
      tags: ['compass', 'fountain', 'hub_plaza'],
      world: {
        role: 'decoration',
        zones: ['inner_city', 'market'],
        placement: { surface: 'ground', alignment: 'upright' },
        integration: { mode: 'socket', baseProfile: 'foundation' },
      },
    },
    {
      assetId: 'c1_furn_oak_cargo_crate',
      category: 'furnishing',
      boundsM: [1.1, 0.9, 1.1],
      tags: ['cargo', 'crate', 'storage'],
      world: {
        role: 'storage',
        zones: ['harbor', 'market'],
        placement: { surface: 'ground', alignment: 'upright' },
        integration: { mode: 'socket', baseProfile: 'foundation' },
      },
    },
    {
      assetId: 'c10_urb_brass_windproof_lamp',
      category: 'furnishing',
      boundsM: [0.4, 2.6, 0.4],
      tags: ['lamp', 'streetlamp'],
      world: {
        role: 'lighting',
        zones: ['inner_city'],
        placement: { surface: 'ground', alignment: 'upright' },
        integration: { mode: 'socket', baseProfile: 'foundation' },
      },
    },
    {
      assetId: 'c10_urb_stoneslab_alley_bench',
      category: 'furnishing',
      boundsM: [1.8, 0.85, 0.6],
      tags: ['bench', 'seat'],
      world: {
        role: 'seat',
        zones: ['inner_city'],
        placement: { surface: 'ground', alignment: 'upright' },
        integration: { mode: 'socket', baseProfile: 'foundation' },
      },
    },
    {
      assetId: 'c6_homeland_human_birch_farmhouse',
      category: 'building',
      boundsM: [10.5, 8.2, 9.4],
      tags: ['birch', 'farmhouse', 'dwelling'],
      world: {
        role: 'dwelling',
        zones: ['rural_outskirts'],
        placement: { surface: 'ground', alignment: 'upright' },
        integration: { mode: 'building_lot', baseProfile: 'foundation' },
      },
    },
  ];

  for (const fixture of fixtures) {
    const res = auditEntrySemantics(fixture);
    assert.equal(res.errorCount, 0, 'Expected 0 errors for ' + fixture.assetId + ', got: ' + JSON.stringify(res.violations));
    assert.equal(res.ok, true);
  }
});

test('catches lighting, noticeboard, vehicle, statue, and flora semantic contradictions', () => {
  const cases = [
    {
      name: 'lantern as storage',
      entry: {
        assetId: 'test_iron_street_lantern',
        category: 'furnishing',
        boundsM: [0.5, 2.4, 0.5],
        world: { role: 'storage', zones: ['inner_city'], placement: { surface: 'ground' }, integration: { mode: 'socket' } },
      },
      expectedRule: 'SEM_LIGHTING_ROLE',
    },
    {
      name: 'chandelier as seat',
      entry: {
        assetId: 'test_gilded_hall_chandelier',
        category: 'furnishing',
        boundsM: [1.4, 1.2, 1.4],
        world: { role: 'seat', zones: ['interior'], placement: { surface: 'ceiling' }, integration: { mode: 'socket' } },
      },
      expectedRule: 'SEM_LIGHTING_ROLE',
    },
    {
      name: 'noticeboard as bed',
      entry: {
        assetId: 'test_plaza_guild_noticeboard',
        category: 'furnishing',
        boundsM: [1.6, 2.1, 0.4],
        world: { role: 'bed', zones: ['inner_city'], placement: { surface: 'ground' }, integration: { mode: 'socket' } },
      },
      expectedRule: 'SEM_SIGN_NOTICE_ROLE',
    },
    {
      name: 'wagon as furnishing/seat',
      entry: {
        assetId: 'test_merchant_covered_wagon',
        category: 'furnishing',
        boundsM: [2.4, 2.6, 4.5],
        world: { role: 'seat', zones: ['market'], placement: { surface: 'ground' }, integration: { mode: 'socket' } },
      },
      expectedRule: 'SEM_VEHICLE_AS_FURNISHING',
    },
    {
      name: 'statue as storage',
      entry: {
        assetId: 'test_marble_founder_statue',
        category: 'furnishing',
        boundsM: [1.5, 3.2, 1.5],
        world: { role: 'storage', zones: ['inner_city'], placement: { surface: 'ground' }, integration: { mode: 'socket' } },
      },
      expectedRule: 'SEM_MONUMENT_STATUE_ROLE',
    },
    {
      name: 'tree as building',
      entry: {
        assetId: 'test_ancient_silver_oak_tree',
        category: 'building',
        boundsM: [5.0, 7.5, 5.0],
        world: { role: 'dwelling', zones: ['wilderness'], placement: { surface: 'ground' }, integration: { mode: 'building_lot' } },
      },
      expectedRule: 'SEM_FLORA_AS_BUILDING',
    },
    {
      name: 'fountain with not_applicable zone',
      entry: {
        assetId: 'test_plaza_tiered_fountain',
        category: 'furnishing',
        boundsM: [2.5, 2.2, 2.5],
        world: { role: 'decoration', zones: ['not_applicable'], placement: { surface: 'ground' }, integration: { mode: 'socket' } },
      },
      expectedRule: 'SEM_WATER_FEATURE_ZONE',
    },
  ];

  for (const tc of cases) {
    const res = auditEntrySemantics(tc.entry);
    assert.equal(res.ok, false, tc.name + ' should fail');
    assert.ok(
      res.violations.some(v => v.ruleId === tc.expectedRule && v.severity === 'error'),
      tc.name + ' expected ' + tc.expectedRule + ', got ' + JSON.stringify(res.violations)
    );
  }
});

test('catches physical scale sanity and fluid/atomicSpec port contradictions', () => {
  // 10m+ tower placed on table surface
  const giantOnTable = auditEntrySemantics({
    assetId: 'test_watch_tower',
    category: 'building',
    boundsM: [6.0, 12.5, 6.0],
    world: { role: 'fortification', zones: ['citadel'], placement: { surface: 'table' }, integration: { mode: 'building_lot' } },
  });
  assert.ok(giantOnTable.violations.some(v => v.ruleId === 'SCALE_LARGE_ON_TABLE_OR_SHELF'));

  // 0.3m food tagged as building_lot
  const tinyBuildingLot = auditEntrySemantics({
    assetId: 'test_roast_bread_loaf',
    category: 'dish_tableware',
    boundsM: [0.3, 0.15, 0.2],
    world: { role: 'food', zones: ['interior'], placement: { surface: 'table' }, integration: { mode: 'building_lot' } },
  });
  assert.ok(tinyBuildingLot.violations.some(v => v.ruleId === 'SCALE_TINY_BUILDING_LOT'));

  // Fluid container tagged as bed
  const fluidBed = auditEntrySemantics({
    assetId: 'test_stone_vessel',
    category: 'furnishing',
    boundsM: [1.2, 0.8, 1.2],
    fluidContainers: [{ id: 'main_bowl', capacityLiters: 40 }],
    world: { role: 'bed', zones: ['inner_city'], placement: { surface: 'ground' }, integration: { mode: 'socket' } },
  });
  assert.ok(fluidBed.violations.some(v => v.ruleId === 'PORT_FLUID_CONTAINER_AS_BED_OR_SEAT'));

  // atomicSpec seat port tagged as storage
  const seatPortAsStorage = auditEntrySemantics({
    assetId: 'test_carved_furniture_piece',
    category: 'furnishing',
    boundsM: [1.4, 0.9, 0.6],
    atomicSpec: { ports: [{ kind: 'seat', id: 'seat_0' }] },
    world: { role: 'storage', zones: ['interior'], placement: { surface: 'floor' }, integration: { mode: 'socket' } },
  });
  assert.ok(seatPortAsStorage.violations.some(v => v.ruleId === 'PORT_SEAT_ON_STORAGE_OR_LIGHTING'));
});

test('supports explicit reasoned per-ID allowlist (default empty)', () => {
  assert.deepEqual(constraints.allowlist, {});
  const entry = {
    assetId: 'test_custom_exception_fountain',
    category: 'furnishing',
    boundsM: [1.5, 1.2, 1.5],
    world: { role: 'storage', zones: ['inner_city'], placement: { surface: 'ground' }, integration: { mode: 'socket' } },
  };
  const customConstraints = {
    ...constraints,
    allowlist: {
      test_custom_exception_fountain: {
        ruleIds: ['SEM_WATER_FEATURE_ROLE'],
        reason: 'Intentional test fixture for allowlist verification',
        approvedBy: 'unit-test',
      },
    },
  };
  const res = auditEntrySemantics(entry, { constraints: customConstraints });
  assert.equal(res.ok, true);
  assert.equal(res.violations.length, 0);
  assert.equal(res.allowlisted.length, 1);
  assert.equal(res.allowlisted[0].ruleId, 'SEM_WATER_FEATURE_ROLE');
});

test('scans all live catalog entries (>= 3,575) and passes strict zero-error semantics gate', () => {
  const { report } = auditWorldSemantics({ pool, registry, strict: false });
  const expectedCount = registry.totalEntries;
  assert.ok(expectedCount >= 3575, `Expected catalog to contain >= 3575 entries, got ${expectedCount}`);
  assert.equal(report.totalScanned, expectedCount);
  assert.equal(report.poolCount, expectedCount);
  assert.equal(report.registryCount, expectedCount);
  assert.equal(report.errorCount, 0, 'Expected live catalog to have zero semantic errors after remediation');
  assert.equal(report.violations.length, 0);
  const strictRes = auditWorldSemantics({ pool, registry, strict: true });
  assert.equal(strictRes.ok, true);
  assert.equal(strictRes.report.errorCount, 0);
});
