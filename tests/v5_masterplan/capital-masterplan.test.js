import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  REPO_ROOT,
  runDefaultAudit,
  validateMasterplanData,
} from '../../scripts/engineering/check-capital-masterplan.mjs';

function loadJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
}

test('Greyharbor capital masterplan and 5-capital registry pass full strict audit', () => {
  const result = runDefaultAudit();
  assert.equal(result.ok, true, `Expected clean audit, got errors: ${JSON.stringify(result.errors, null, 2)}`);
  assert.equal(result.errors.length, 0);
  assert.equal(result.stats.districts, 8);
  assert.ok(result.stats.roads >= 12, `Expected >= 12 authored roads, got ${result.stats.roads}`);
  assert.equal(result.stats.plazas, 3);
  assert.ok(result.stats.buildings >= 60, `Expected >= 60 buildings, got ${result.stats.buildings}`);
  assert.ok(result.stats.props >= 120, `Expected >= 120 props, got ${result.stats.props}`);
  assert.equal(result.stats.cameras, 8);
  assert.equal(result.stats.mcMonumentsCovered, 20);
  assert.equal(result.stats.buildingOverlaps, 0);
  assert.equal(result.stats.buildingRoadIntrusions, 0);
  assert.equal(result.stats.propBuildingViolations, 0);
  assert.equal(result.stats.propPropViolations, 0);
  assert.equal(result.stats.propRoadViolations, 0);
  assert.equal(result.stats.doorwayObstructions, 0);
  assert.equal(result.stats.plazaRingIntrusions, 0);
  assert.equal(result.stats.cameraObstructions, 0);

  for (const sw of result.stats.streetwallSpans) {
    assert.ok(sw.coverageRatio >= 0.85, `${sw.edge} coverage ${sw.coverageRatio} < 0.85`);
    assert.ok(sw.maxGapM <= 5.0, `${sw.edge} maxGap ${sw.maxGapM}m > 5.0m`);
    assert.ok(sw.distinctHeights >= 3, `${sw.edge} distinctHeights ${sw.distinctHeights} < 3`);
  }
});

test('5-capital registry enforces strictly non-random blueprints for all 5 capitals', () => {
  const registry = loadJson('data/worldgen/capitals/capitals_registry.v1.json');
  assert.equal(registry.capitals.length, 5);
  assert.equal(registry.wildernessPolicy.proceduralFallbackAllowedInCapitals, false);
  assert.equal(registry.wildernessPolicy.randomScatterAllowedInCapitals, false);
  assert.equal(registry.wildernessPolicy.outsideCapitalMasterplanBounds, 'seeded_procedural_allowed');

  const ids = registry.capitals.map((c) => c.cityId);
  assert.deepEqual(ids, [
    'pilot_port_hydro_megacity',
    'capital_morningstar_dawncrest',
    'capital_emeraldbough_whitebirch',
    'capital_copperanvil_ironvein',
    'capital_ironthorn_frostgate',
  ]);
  for (const cap of registry.capitals) {
    assert.equal(cap.proceduralFallbackAllowed, false);
    assert.equal(cap.randomScatterAllowed, false);
  }
});

test('Validator rejects proceduralFallbackAllowed=true and randomScatterAllowed=true', () => {
  const mp = loadJson('data/worldgen/capitals/greyharbor_masterplan.v1.json');
  const bad1 = structuredClone(mp);
  bad1.proceduralFallbackAllowed = true;
  const r1 = validateMasterplanData({ masterplan: bad1 });
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.code === 'PROCEDURAL_FALLBACK_FORBIDDEN'));

  const bad2 = structuredClone(mp);
  bad2.randomScatterAllowed = true;
  const r2 = validateMasterplanData({ masterplan: bad2 });
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.code === 'RANDOM_SCATTER_FORBIDDEN'));
});

test('Validator rejects fake or non-world_glb catalog assetIds', () => {
  const mp = loadJson('data/worldgen/capitals/greyharbor_masterplan.v1.json');
  const catalog = loadJson('godot/data/full_catalog_registry.json');
  const bad = structuredClone(mp);
  bad.buildings[0].assetId = 'nonexistent_fake_building_xyz';
  const nonGlb = catalog.entries.find((e) => e.worldBakeRoute !== 'world_glb');
  assert.ok(nonGlb, 'Catalog should contain at least one non-world_glb entry for negative test');
  bad.props[0].assetId = nonGlb.id;
  const r = validateMasterplanData({ masterplan: bad, catalog });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.code === 'BUILDING_ASSET_MISSING'));
  assert.ok(r.errors.some((e) => e.code === 'PROP_ASSET_NOT_WORLD_GLB'));
});

test('Validator catches overlaps, doorway blocks, plaza event ring intrusions, lamp rhythm drift, and camera LOS blocks', () => {
  const mp = loadJson('data/worldgen/capitals/greyharbor_masterplan.v1.json');
  const mutated = structuredClone(mp);

  // 1. Force building overlap
  mutated.buildings[1].posM = mutated.buildings[0].posM.slice();
  // 2. Force prop into Market Plaza 2.0-4.4m reserved event ring
  const bench = mutated.props.find((p) => p.id === 'prop_mkt_seat_ring_01');
  bench.posM = [48.5 + 3.2, 12.0, -452.2];
  // 3. Force prop blocking doorway
  const sign = mutated.props.find((p) => p.id === 'prop_comm_sign_bridgehead');
  sign.posM = mutated.buildings[20].entranceWorldPos.slice();
  // 4. Break lamp rhythm spacing
  const lamp = mutated.props.find((p) => p.id === 'prop_comm_lamp_nw_02');
  lamp.posM[0] = mutated.props.find((p) => p.id === 'prop_comm_lamp_nw_01').posM[0] + 5.0;
  // 5. Force knee-height camera
  mutated.masterplan_cameras[2].eyeM[1] = mutated.masterplan_cameras[2].pavementYM + 0.65;

  const r = validateMasterplanData({ masterplan: mutated });
  assert.equal(r.ok, false);
  const codes = new Set(r.errors.map((e) => e.code));
  assert.ok(codes.has('BUILDING_OVERLAP'), 'Should catch BUILDING_OVERLAP');
  assert.ok(codes.has('PLAZA_EVENT_RING_INTRUSION'), 'Should catch PLAZA_EVENT_RING_INTRUSION');
  assert.ok(codes.has('DOORWAY_OBSTRUCTION'), 'Should catch DOORWAY_OBSTRUCTION');
  assert.ok(codes.has('LAMP_SPACING_OUT_OF_RANGE'), 'Should catch LAMP_SPACING_OUT_OF_RANGE');
  assert.ok(codes.has('CAMERA_BAD_EYE_HEIGHT'), 'Should catch CAMERA_BAD_EYE_HEIGHT');
});

test('Masterplan data and scripts obey repository hygiene (no spaced middot or emoji)', () => {
  const filesToCheck = [
    'data/worldgen/capitals/capital_masterplan.schema.json',
    'data/worldgen/capitals/capitals_registry.v1.json',
    'data/worldgen/capitals/greyharbor_masterplan.v1.json',
    'rust/seed_core/src/urban_grammar/capital_masterplan.rs',
    'godot/scripts/v5_capital_masterplan_loader.gd',
    'scripts/engineering/check-capital-masterplan.mjs',
  ];
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const rel of filesToCheck) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(' \u00b7 '), false, `${rel} contains forbidden spaced middot`);
    assert.equal(emojiRegex.test(text), false, `${rel} contains forbidden Unicode emoji`);
  }
});
