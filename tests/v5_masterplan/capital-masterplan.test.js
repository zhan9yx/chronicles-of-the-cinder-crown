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

const ALL_FIVE_CAPITALS = [
  'pilot_port_hydro_megacity',
  'capital_morningstar_dawncrest',
  'capital_emeraldbough_whitebirch',
  'capital_copperanvil_ironvein',
  'capital_ironthorn_frostgate',
];

const ALL_FIVE_BLUEPRINTS = [
  'data/worldgen/capitals/greyharbor_masterplan.v1.json',
  'data/worldgen/capitals/morningstar_masterplan.v1.json',
  'data/worldgen/capitals/emeraldbough_masterplan.v1.json',
  'data/worldgen/capitals/copperanvil_masterplan.v1.json',
  'data/worldgen/capitals/ironthorn_masterplan.v1.json',
];

test('All 5/5 capital masterplans and 5-capital registry pass full strict audit with 0 errors', () => {
  const result = runDefaultAudit();
  assert.equal(result.ok, true, `Expected clean 5-capital audit, got errors: ${JSON.stringify(result.errors, null, 2)}`);
  assert.equal(result.errors.length, 0);
  assert.equal(result.summary.totalCapitals, 5);
  assert.equal(result.summary.authoredCapitals, 5);
  assert.equal(result.summary.passedCapitals, 5);

  for (const cid of ALL_FIVE_CAPITALS) {
    const capRes = result.capitals[cid];
    assert.ok(capRes, `Missing audit result for ${cid}`);
    assert.equal(capRes.ok, true, `${cid} failed audit: ${JSON.stringify(capRes.errors, null, 2)}`);
    assert.equal(capRes.errors.length, 0);
    assert.ok(capRes.stats.districts >= 6 && capRes.stats.districts <= 8, `${cid} districts=${capRes.stats.districts}`);
    assert.ok(capRes.stats.roads >= 10, `${cid} roads=${capRes.stats.roads} < 10`);
    assert.ok(capRes.stats.plazas >= 2 && capRes.stats.plazas <= 3, `${cid} plazas=${capRes.stats.plazas}`);
    assert.ok(capRes.stats.buildings >= 60, `${cid} buildings=${capRes.stats.buildings} < 60`);
    assert.ok(capRes.stats.props >= 120, `${cid} props=${capRes.stats.props} < 120`);
    assert.equal(capRes.stats.cameras, 8, `${cid} cameras=${capRes.stats.cameras} != 8`);
    assert.equal(capRes.stats.buildingOverlaps, 0, `${cid} buildingOverlaps`);
    assert.equal(capRes.stats.buildingRoadIntrusions, 0, `${cid} buildingRoadIntrusions`);
    assert.equal(capRes.stats.propBuildingViolations, 0, `${cid} propBuildingViolations`);
    assert.equal(capRes.stats.propPropViolations, 0, `${cid} propPropViolations`);
    assert.equal(capRes.stats.propRoadViolations, 0, `${cid} propRoadViolations`);
    assert.equal(capRes.stats.doorwayObstructions, 0, `${cid} doorwayObstructions`);
    assert.equal(capRes.stats.plazaRingIntrusions, 0, `${cid} plazaRingIntrusions`);
    assert.equal(capRes.stats.cameraObstructions, 0, `${cid} cameraObstructions`);

    assert.ok(capRes.stats.streetwallSpans.length >= 4, `${cid} expected >= 4 audited streetwall spans`);
    for (const sw of capRes.stats.streetwallSpans) {
      assert.ok(sw.coverageRatio >= 0.85, `${cid} ${sw.edge} coverage ${sw.coverageRatio} < 0.85`);
      assert.ok(sw.maxGapM <= 5.0, `${cid} ${sw.edge} maxGap ${sw.maxGapM}m > 5.0m`);
    }
  }

  // Greyharbor preserves all 20 mc01..mc20 monuments
  assert.equal(result.capitals.pilot_port_hydro_megacity.stats.mcMonumentsCovered, 20);
  assert.equal(result.capitals.pilot_port_hydro_megacity.stats.districts, 8);
});

test('5-capital registry enforces strictly authored non-random blueprints for all 5/5 capitals', () => {
  const registry = loadJson('data/worldgen/capitals/capitals_registry.v1.json');
  assert.equal(registry.capitals.length, 5);
  assert.equal(registry.wildernessPolicy.proceduralFallbackAllowedInCapitals, false);
  assert.equal(registry.wildernessPolicy.randomScatterAllowedInCapitals, false);
  assert.equal(registry.wildernessPolicy.outsideCapitalMasterplanBounds, 'seeded_procedural_allowed');

  const ids = registry.capitals.map((c) => c.cityId);
  assert.deepEqual(ids, ALL_FIVE_CAPITALS);
  for (const cap of registry.capitals) {
    assert.equal(cap.status, 'authored_full', `${cap.cityId} expected status authored_full`);
    assert.equal(cap.proceduralFallbackAllowed, false);
    assert.equal(cap.randomScatterAllowed, false);
    assert.equal(cap.blueprintRef, cap.blueprintPath);
    assert.ok(fs.existsSync(path.join(REPO_ROOT, cap.blueprintPath)), `${cap.blueprintPath} missing`);

    const mp = loadJson(cap.blueprintPath);
    assert.equal(mp.cityId, cap.cityId);
    assert.equal(mp.proceduralFallbackAllowed, false);
    assert.equal(mp.randomScatterAllowed, false);
    assert.equal(mp.buildings.length, cap.authoredBuildings);
    assert.equal(mp.props.length, cap.authoredProps);
    assert.equal(mp.masterplan_cameras.length, cap.authoredCameras);
  }
});

test('Validator rejects proceduralFallbackAllowed=true and randomScatterAllowed=true across blueprints', () => {
  for (const rel of ALL_FIVE_BLUEPRINTS) {
    const mp = loadJson(rel);
    const bad1 = structuredClone(mp);
    bad1.proceduralFallbackAllowed = true;
    const r1 = validateMasterplanData({ masterplan: bad1 });
    assert.equal(r1.ok, false, `${rel} should reject proceduralFallbackAllowed=true`);
    assert.ok(r1.errors.some((e) => e.code === 'PROCEDURAL_FALLBACK_FORBIDDEN'));

    const bad2 = structuredClone(mp);
    bad2.randomScatterAllowed = true;
    const r2 = validateMasterplanData({ masterplan: bad2 });
    assert.equal(r2.ok, false, `${rel} should reject randomScatterAllowed=true`);
    assert.ok(r2.errors.some((e) => e.code === 'RANDOM_SCATTER_FORBIDDEN'));
  }
});

test('Validator rejects fake or non-world_glb catalog assetIds', () => {
  const mp = loadJson('data/worldgen/capitals/morningstar_masterplan.v1.json');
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

test('All 5 capital masterplan data and scripts obey repository hygiene (no spaced middot or emoji)', () => {
  const filesToCheck = [
    'data/worldgen/capitals/capital_masterplan.schema.json',
    'data/worldgen/capitals/capitals_registry.v1.json',
    ...ALL_FIVE_BLUEPRINTS,
    'rust/seed_core/src/urban_grammar/capital_masterplan.rs',
    'godot/scripts/v5_capital_masterplan_loader.gd',
    'scripts/engineering/check-capital-masterplan.mjs',
    'tests/v5_masterplan/capital-masterplan.test.js',
    'godot/tests/v5_masterplan/headless_v5_capital_masterplan.gd',
  ];
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  for (const rel of filesToCheck) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(' \u00b7 '), false, `${rel} contains forbidden spaced middot`);
    assert.equal(emojiRegex.test(text), false, `${rel} contains forbidden Unicode emoji`);
  }
});
