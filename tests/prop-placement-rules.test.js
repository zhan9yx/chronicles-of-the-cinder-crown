import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_OUT_PATH as DEFAULT_SURFACE_INDEX_PATH,
  DEFAULT_REGISTRY_PATH,
  buildPropSurfaceIndex,
  serializePropSurfaceIndex,
} from '../scripts/export/extract-prop-surface-index.mjs';
import { writeGlb } from '../scripts/export/lib/glb-writer.mjs';
import {
  DEFAULT_BIOME_RULES_PATH,
  DEFAULT_RULES_PATH,
  DEFAULT_SCHEMA_PATH,
  validatePropPlacementRules,
  verifyFromDisk,
} from '../scripts/engineering/verify-prop-placement-rules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const EXTRACTOR_CLI = path.join(REPO_ROOT, 'scripts', 'export', 'extract-prop-surface-index.mjs');
const VERIFIER_CLI = path.join(REPO_ROOT, 'scripts', 'engineering', 'verify-prop-placement-rules.mjs');

test('extract-prop-surface-index.mjs is byte-for-byte deterministic and matches committed prop_surface_index.json', () => {
  assert.equal(fs.existsSync(DEFAULT_SURFACE_INDEX_PATH), true, 'godot/data/prop_surface_index.json must exist');
  const idx1 = buildPropSurfaceIndex({ registryPath: DEFAULT_REGISTRY_PATH });
  const idx2 = buildPropSurfaceIndex({ registryPath: DEFAULT_REGISTRY_PATH });
  const text1 = serializePropSurfaceIndex(idx1);
  const text2 = serializePropSurfaceIndex(idx2);
  const onDisk = fs.readFileSync(DEFAULT_SURFACE_INDEX_PATH, 'utf8');

  assert.equal(text1, text2, 'Repeat extractor runs must be byte-for-byte identical');
  assert.equal(idx1.content_sha256, idx2.content_sha256);
  const registry = JSON.parse(fs.readFileSync(DEFAULT_REGISTRY_PATH, 'utf8'));
  assert.equal(idx1.total_entries, registry.totalEntries);
  assert.deepEqual(Object.keys(idx1.entries).sort(), registry.entries.map(e => e.id).sort());
  assert.ok(idx1.baked_entry_count >= 300, `Expected >= 300 baked entries, got ${idx1.baked_entry_count}`);
  assert.ok(idx1.entries_with_atomic_surfaces >= 50, `Expected >= 50 atomic surface assets, got ${idx1.entries_with_atomic_surfaces}`);
  assert.ok(idx1.total_atomic_surface_ports >= 150, `Expected >= 150 surface/display ports, got ${idx1.total_atomic_surface_ports}`);
  assert.ok(idx1.entries_with_approach_sockets >= 170, `Expected >= 170 assets with approach sockets, got ${idx1.entries_with_approach_sockets}`);
  // Real authored ports replace fallback surfaces as more assets are baked.
  // Test the fallback path against a separate, intentionally empty catalog.
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-unbaked-catalog-'));
  try {
    const unbaked = buildPropSurfaceIndex({ catalogDir: emptyDir });
    assert.equal(unbaked.baked_entry_count, 0);
    assert.ok(unbaked.entries_with_flat_top_fallback >= 10);
    assert.equal(unbaked.entries.c3_sk_furn_madder_carpet_low_feast_table.surface_policy, 'flat_top_fallback');
  } finally {
    fs.rmdirSync(emptyDir);
  }
  const fallback = Object.values(idx1.entries).filter(e => e.surface_policy === 'flat_top_fallback');
  assert.equal(fallback.length, idx1.entries_with_flat_top_fallback);
  assert.ok(fallback.every(e => e.surfaces.length === 1 && !e.has_fluid_containers));
  assert.equal(text1, onDisk, 'Committed prop_surface_index.json must match live extraction byte-for-byte');

  // Verify authoritative dining table & integrated seating extraction
  const trestle = idx1.entries.c1_furn_trestle_feast_dining_table;
  assert.equal(trestle.is_baked, true);
  assert.equal(trestle.integrated_seating, false);
  assert.equal(trestle.surface_policy, 'atomic_ports');
  assert.equal(trestle.surfaces.length, 6);
  assert.equal(trestle.approach_sockets.length, 4);

  const benchTable = idx1.entries.c3_it_furn_ironbound_pine_feast_bench_table;
  assert.equal(benchTable.is_baked, true);
  assert.equal(benchTable.integrated_seating, true);
  assert.equal(benchTable.surface_policy, 'atomic_ports');

  const cafeSet = idx1.entries.c9_exh_parasol_cafe_table_set;
  assert.equal(cafeSet.is_baked, true);
  assert.equal(cafeSet.integrated_seating, true);

  const patioTea = idx1.entries.c6_home_patio_tea_table;
  assert.equal(patioTea.is_baked, true);
  assert.equal(patioTea.integrated_seating, true);

  const lowFeast = idx1.entries.c3_sk_furn_madder_carpet_low_feast_table;
  assert.equal(lowFeast.integrated_seating, true);
  assert.equal(lowFeast.surface_policy, lowFeast.is_baked ? 'atomic_ports' : 'flat_top_fallback');
  assert.ok(lowFeast.surfaces.length > 0);

  const hearth = idx1.entries.c1_furn_roasting_spit_tavern_hearth;
  assert.equal(hearth.surface_policy, 'none', 'Hearths must never receive flat_top_fallback surfaces');

  const basin = idx1.entries.c10_urb_octagonal_water_basin;
  assert.equal(basin.has_fluid_containers, true);
  assert.equal(basin.dry_fluid_only, true);
  assert.equal(basin.fluid_container_count, 1);

  // Verify CLI --check succeeds cleanly
  const checkOut = execFileSync(process.execPath, [EXTRACTOR_CLI, '--check'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const checkJson = JSON.parse(checkOut);
  assert.equal(checkJson.ok, true);
  assert.equal(checkJson.checked, true);
});

test('prop surfaces require the active bake while preserving authored ports and dry-fluid checks', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-prop-surf-test-'));
  try {
    const regPath = path.join(tmpDir, 'reg.json');
    const catDir = path.join(tmpDir, 'catalog');
    fs.mkdirSync(catDir);

    const regPayload = {
      schemaVersion: 1,
      totalEntries: 3,
      contentSha256: 'abc123',
      entries: [
        {
          id: 'syn_table_baked',
          category: 'vessel',
          worldBakeRoute: 'world_glb',
          packId: 'p1',
          culture: 'universal',
          biome: '',
          tags: ['table'],
          slot: 'dining_table',
          roomKit: '',
          sizeClass: 'medium',
          boundsM: [1.8, 0.8, 0.9],
          voxelSizeM: 0.016,
          hasFluidContainers: false,
          hasClothParts: false,
          glbRelPath: 'res://assets/catalog/syn_table_baked.glb',
          metaRelPath: 'res://assets/catalog/syn_table_baked.meta.json',
        },
        {
          id: 'syn_desk_unbaked',
          category: 'flora',
          worldBakeRoute: 'world_glb',
          packId: 'p1',
          culture: 'universal',
          biome: '',
          tags: ['desk'],
          slot: 'counter',
          roomKit: '',
          sizeClass: 'medium',
          boundsM: [1.4, 0.9, 0.7],
          voxelSizeM: 0.016,
          hasFluidContainers: false,
          hasClothParts: false,
          glbRelPath: 'res://assets/catalog/syn_desk_unbaked.glb',
          metaRelPath: 'res://assets/catalog/syn_desk_unbaked.meta.json',
        },
        {
          id: 'syn_wet_trough',
          category: 'prop',
          worldBakeRoute: 'world_glb',
          packId: 'p1',
          culture: 'universal',
          biome: '',
          tags: ['trough'],
          slot: '',
          roomKit: '',
          sizeClass: 'small',
          boundsM: [1.0, 0.7, 0.6],
          voxelSizeM: 0.016,
          hasFluidContainers: true,
          hasClothParts: false,
          glbRelPath: 'res://assets/catalog/syn_wet_trough.glb',
          metaRelPath: 'res://assets/catalog/syn_wet_trough.meta.json',
        },
      ],
    };
    fs.writeFileSync(regPath, JSON.stringify(regPayload), 'utf8');

    const [tableEntry, deskEntry, wetEntry] = regPayload.entries;
    const manifestEntries = {};
    const writeAsset = ({ id, packId, category, glbRelPath, metaRelPath }, metadata, published = true) => {
      const glb = writeGlb({ name: id });
      fs.writeFileSync(path.join(catDir, `${id}.glb`), glb);
      fs.writeFileSync(path.join(catDir, `${id}.meta.json`), JSON.stringify({
        entryId: id,
        packId,
        category,
        stats: { glbBytes: glb.length },
        ...metadata,
      }), 'utf8');
      if (published) {
        manifestEntries[id] = { id, packId, category, glbPath: glbRelPath, metaPath: metaRelPath };
      }
    };

    writeAsset(tableEntry, {
      bounds: { min: { x: -0.9, y: 0, z: -0.45 }, max: { x: 0.9, y: 0.8, z: 0.45 }, size: { x: 1.8, y: 0.8, z: 0.9 } },
      interactionSockets: [
        {
          id: 'sock_side',
          role: 'seat',
          approachLocal: { position: { x: -0.7, y: 0, z: 0.4 }, rotation: { x: 0, y: 0.7071, z: 0, w: 0.7071 } },
          approachRadius: 0.66,
        },
      ],
      atomicSpec: {
        ports: [
          { id: 'seat_1', kind: 'seat', at: [-0.7, 0.45, 0] },
          { id: 'surf_1', kind: 'surface', at: [0, 0.8, 0], clearanceM: [0.8, 0.4, 0.5], accepts: ['plate', 'mug'] },
        ],
      },
      fluidContainers: [],
      fluidSources: [],
    });
    writeAsset(deskEntry, {
      atomicSpec: { ports: [{ id: 'orphan_surface', kind: 'surface', at: [0, 0.9, 0], accepts: ['mug'] }] },
    }, false);
    writeAsset(wetEntry, {
      bounds: { min: { x: -0.5, y: 0, z: -0.3 }, max: { x: 0.5, y: 0.7, z: 0.3 } },
      fluidContainers: [{ id: 'wet_cavity', closedShell: true, initialVolumeLiters: 12 }],
    });
    fs.writeFileSync(path.join(catDir, 'catalog_manifest.json'), JSON.stringify({
      schemaVersion: 1,
      entries: manifestEntries,
    }), 'utf8');

    const idx = buildPropSurfaceIndex({ registryPath: regPath, catalogDir: catDir });
    assert.equal(idx.total_entries, 3);
    assert.equal(idx.baked_entry_count, 2);

    const bakedTbl = idx.entries.syn_table_baked;
    assert.equal(bakedTbl.world_bake_route, 'world_glb');
    assert.equal(bakedTbl.is_baked, true);
    assert.equal(bakedTbl.integrated_seating, true);
    assert.equal(bakedTbl.surface_policy, 'atomic_ports');
    assert.equal(bakedTbl.approach_sockets.length, 1);
    assert.ok(Math.abs(bakedTbl.approach_sockets[0].yaw - 1.5708) < 0.01);

    const desk = idx.entries.syn_desk_unbaked;
    assert.equal(desk.is_baked, false);
    assert.equal(desk.surface_policy, 'flat_top_fallback');
    assert.equal(desk.surfaces.length, 1);
    assert.deepEqual(desk.surfaces[0].clearance_m, [1.24, 0.85, 0.54]);

    const wet = idx.entries.syn_wet_trough;
    assert.equal(wet.has_fluid_containers, true);
    assert.equal(wet.dry_fluid_only, false);
    assert.equal(wet.surface_policy, 'none');

    tableEntry.worldBakeRoute = 'weather_fx';
    fs.writeFileSync(regPath, JSON.stringify(regPayload), 'utf8');
    const effect = buildPropSurfaceIndex({ registryPath: regPath, catalogDir: catDir });
    assert.equal(effect.entries.syn_table_baked.is_baked, false);
    assert.equal(effect.entries.syn_table_baked.surface_policy, 'none');

    fs.unlinkSync(path.join(catDir, `${wetEntry.id}.glb`));
    const missingMesh = buildPropSurfaceIndex({ registryPath: regPath, catalogDir: catDir });
    assert.equal(missingMesh.entries.syn_wet_trough.is_baked, false);
    assert.equal(missingMesh.entries.syn_wet_trough.fluid_container_count, 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('verify-prop-placement-rules.mjs passes production rules with 0 errors and catches all 10 --self-check counterexamples', () => {
  const res = verifyFromDisk({
    rulesPath: DEFAULT_RULES_PATH,
    schemaPath: DEFAULT_SCHEMA_PATH,
    registryPath: DEFAULT_REGISTRY_PATH,
    surfaceIndexPath: DEFAULT_SURFACE_INDEX_PATH,
    biomeRulesPath: DEFAULT_BIOME_RULES_PATH,
    selfCheck: true,
  });

  assert.equal(res.ok, true, `Expected overall ok=true, errors: ${JSON.stringify(res.validation.errors)}`);
  assert.equal(res.validation.errorCount, 0);
  assert.equal(res.validation.stats.roomArchetypeCount, 14);
  assert.ok(res.validation.stats.vignetteTemplateCount >= 10);
  assert.equal(res.validation.stats.exteriorZoneCount, 5);
  assert.equal(res.validation.stats.biomeRoomKitCount, 14);
  assert.ok(res.validation.stats.uniqueReferencedCatalogIds >= 100);
  assert.ok(res.validation.stats.bakedReferencedCatalogIds >= 80);
  assert.equal(res.validation.stats.localResourcePairs, res.validation.stats.bakedReferencedCatalogIds);

  assert.equal(res.selfCheck.ok, true, `Self-check failed: ${JSON.stringify(res.selfCheck)}`);
  assert.equal(res.selfCheck.totalCases, 10);
  assert.equal(res.selfCheck.passedCases, 10);
  assert.equal(res.selfCheck.failedCases, 0);
  const missing = res.selfCheck.cases.find(c => c.name === 'missing_baked_fallback');
  assert.deepEqual(missing.actualCodes, ['MISSING_BAKED_FALLBACK']);
  const bounds = res.selfCheck.cases.find(c => c.name === 'invalid_placement_bounds');
  assert.deepEqual(bounds.actualCodes, ['INVALID_PLACEMENT_BOUNDS']);

  // Verify CLI --json and --self-check exit 0 cleanly
  const jsonOut = execFileSync(process.execPath, [VERIFIER_CLI, '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const parsedJson = JSON.parse(jsonOut);
  assert.equal(parsedJson.ok, true);
  assert.equal(parsedJson.errorCount, 0);

  const scOut = execFileSync(process.execPath, [VERIFIER_CLI, '--self-check'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  const parsedSc = JSON.parse(scOut);
  assert.equal(parsedSc.ok, true);
  assert.equal(parsedSc.selfCheck.passedCases, 10);
});

test('placement eligibility depends on resource route and physical capabilities across categories', () => {
  const load = filename => JSON.parse(fs.readFileSync(filename, 'utf8'));
  const rules = load(DEFAULT_RULES_PATH);
  const schema = load(DEFAULT_SCHEMA_PATH);
  const registry = load(DEFAULT_REGISTRY_PATH);
  const surfaceIndex = load(DEFAULT_SURFACE_INDEX_PATH);
  const check = (extra = {}) => {
    surfaceIndex.content_sha256 = createHash('sha256').update(JSON.stringify(surfaceIndex.entries)).digest('hex');
    return validatePropPlacementRules({ rules, schema, registry, surfaceIndex, ...extra });
  };

  // Isolate classification from geometry: a valid indoor table keeps the same
  // capabilities and world resource in every category, even before its own bake.
  const tableId = rules.role_pools.dining_table[0];
  const table = registry.entries.find(e => e.id === tableId);
  const meta = surfaceIndex.entries[tableId];
  meta.is_baked = false;
  surfaceIndex.baked_entry_count--;
  for (const category of new Set(registry.entries.map(e => e.category))) {
    table.category = meta.category = category;
    assert.deepEqual(check().errors, [], category);
  }

  const effect = registry.entries.find(e => e.worldBakeRoute === 'weather_fx');
  assert.ok(effect);
  rules.role_pools.dining_table.push(effect.id);
  assert.deepEqual(check().errors.map(e => e.code), ['INVALID_PLACEMENT_RESOURCE']);
  rules.role_pools.dining_table.pop();
  const liveWorldResources = new Set(registry.entries.map(e => e.id));
  const missing = rules.role_pools.dining_table[1];
  liveWorldResources.delete(missing);
  assert.ok(check({ liveWorldResources }).errors.some(e =>
    e.code === 'MISSING_PLACEMENT_RESOURCE' && e.message.includes(missing)));

  for (const id of rules.role_pools.dining_table) surfaceIndex.entries[id].surfaces = [];
  assert.ok(check().errors.some(e =>
    e.code === 'MISSING_MOUNTABLE_SURFACE' && e.path.includes('dining_feast_cluster')));
});

test('full_catalog_biome_rules.json preserves all 9 legacy room_kits and expands cleanly to all 14 archetypes', () => {
  const biomeRules = JSON.parse(fs.readFileSync(DEFAULT_BIOME_RULES_PATH, 'utf8'));
  const propRules = JSON.parse(fs.readFileSync(DEFAULT_RULES_PATH, 'utf8'));

  const legacy9 = ['tavern', 'smithy', 'apothecary', 'bakery', 'guild_hall', 'shrine', 'residence', 'warehouse', 'dock'];
  const new5 = ['library_study', 'noble_hall', 'shop_market_interior', 'guardhouse_barracks', 'bathhouse_courtyard'];

  for (const key of [...legacy9, ...new5]) {
    assert.ok(biomeRules.room_kits[key], `Expected room_kit "${key}" in full_catalog_biome_rules.json`);
    const cfg = biomeRules.room_kits[key];
    assert.ok(cfg.category_weights && typeof cfg.category_weights === 'object');
    const weightSum = Object.values(cfg.category_weights).reduce((acc, v) => acc + Number(v), 0);
    assert.ok(Math.abs(weightSum - 1.0) < 1e-6, `room_kit "${key}" category_weights sum must equal 1.0 (got ${weightSum})`);
    assert.ok(Array.isArray(cfg.preferred_tags) && cfg.preferred_tags.length >= 8);
    assert.ok(Array.isArray(cfg.preferred_id_tokens) && cfg.preferred_id_tokens.length >= 6);
  }

  assert.equal(Object.keys(biomeRules.room_kits).length, 14);

  for (const [archId, archCfg] of Object.entries(propRules.room_archetypes)) {
    const resolvedArch = biomeRules.room_kit_aliases[archId] || archId;
    assert.ok(biomeRules.room_kits[resolvedArch], `Canonical archetype "${archId}" must resolve in biome rules`);
    for (const al of archCfg.aliases) {
      const resolvedAlias = biomeRules.room_kit_aliases[al] || al;
      assert.ok(biomeRules.room_kits[resolvedAlias], `Alias "${al}" for "${archId}" must resolve in biome rules`);
    }
  }
});

test('all WP-PROP-02 deliverables pass strict character hygiene (0 spaced middle dots, 0 Unicode emoji)', () => {
  const emojiRe = /\p{Extended_Pictographic}/u;
  const files = [
    'godot/data/prop_placement_rules.schema.json',
    'godot/data/prop_placement_rules.json',
    'godot/data/prop_surface_index.json',
    'godot/data/full_catalog_biome_rules.json',
    'scripts/export/extract-prop-surface-index.mjs',
    'scripts/engineering/verify-prop-placement-rules.mjs',
    'tests/prop-placement-rules.test.js',
  ];
  for (const rel of files) {
    const abs = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Deliverable missing: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    // Note: test source code may reference the unicode escape sequence '\u00b7' as a string literal,
    // so check raw literal ' \u00b7 ' only outside JS escape checks (JSON data files must never contain it at all).
    if (rel.endsWith('.json')) {
      assert.equal(content.includes(' \u00b7 '), false, `${rel} must contain 0 spaced middle dots`);
      assert.equal(emojiRe.test(content), false, `${rel} must contain 0 Unicode emoji`);
    } else {
      assert.equal(content.includes(' \u00b7 '), false, `${rel} must contain 0 literal spaced middle dots`);
      assert.equal(emojiRe.test(content), false, `${rel} must contain 0 literal Unicode emoji`);
    }
  }
});
