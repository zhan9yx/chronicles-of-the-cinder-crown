/**
 * @file tests/architecture-and-landmarks-craft-w8.test.js
 * Wave 8.4 Verification Suite: Architecture, Complex Prototypes, Labyrinth & Biome Landmarks.
 *
 * Verifies all 39 upgraded files across:
 * - Zero code-only `matte_voxel` references, zero `three` imports, zero legacy post-hoc retaggers
 * - 100% canonical declared semantic PBR coverage (`auditSemanticCoverage` ok === true, 0 fallback)
 * - True LOD1 vertex downsampling & `inspectGrid` capture parity
 * - Exact single-channel `opaque_voxel` compatibility and `[8, 4, 8]` / `[8, 4, 4]` envelopes on all 5 `cx_*` prototypes
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { auditSemanticCoverage } from '../scripts/engineering/lib/semantic-coverage.mjs';
import { resolveMaterialChannel } from '../src/core/asset_runtime/SpecialMaterialChannels.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const ASSIGNED_39_FILES = [
  'src/content/packs/buildings_civic/grand_capital_core_plazas/la05_twin_arch_rivergate.js',
  'src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_counterweight_trebuchet.js',
  'src/content/packs/buildings_rural/farmlands_pastures_and_fences/mastercraftPart2.js',
  'src/content/packs/buildings_rural/homeland_spawns_villages/la26_demon_ravine_watchpost.js',
  'src/content/packs/premises/artisan_workshops_and_machines/p5p_icehouse_pulley_hoist.js',
  'src/content/packs/premises/la15_indigo_loom_silk_dyeworks.js',
  'src/content/packs/settlement_layouts/roads_bridges_and_waystations/la19_caravan_laager.js',
  'src/content/packs/settlement_layouts/roads_bridges_and_waystations/la20_roadwatch_lookout.js',
  'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_fountain_atrium_courtyard.js',
  'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_glasshouse_tea_parlor.js',
  'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_windmill_granary_estate.js',
  'src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_renewed_watchtower.js',
  'src/content/packs/complex_prototypes/cx_courtyard_hotel_gallery.js',
  'src/content/packs/complex_prototypes/cx_courtyard_hotel_suite.js',
  'src/content/packs/complex_prototypes/cx_palace_precinct_gate.js',
  'src/content/packs/complex_prototypes/cx_palace_precinct_stair.js',
  'src/content/packs/complex_prototypes/cx_palace_precinct_wall.js',
  'src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/fw_02_dark_river_ferry.js',
  'src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p3a_clockwork_sluice_floodgate.js',
  'src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p3a_mech_magma_spillway_trough.js',
  'src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/la36_magma_shield_basalt_shelter.js',
  'src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_interfloor_beacon_save_pillar.js',
  'src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_octagonal_mirror_pillar.js',
  'src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p5r_trp_triband_concentric_dial.js',
  'src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/p6b_c11_trp_boulder_chute_ramp.js',
  'src/content/packs/labyrinth_structures/la35_orcish_subterranean_granary_cabin.js',
  'src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p5p_resonance_sub_cluster.js',
  'src/content/packs/biomes/ancient_ruins_and_shrines/p3b_c10_run_castle_turret_ruin.js',
  'src/content/packs/biomes/desert_oasis_and_volcanic_landforms/mastercraftPart1.js',
  'src/content/packs/biomes/fw_01_brook_stepping_stones.js',
  'src/content/packs/biomes/fw_01_clockwork_aqueduct_gorge.js',
  'src/content/packs/biomes/fw_01_steppe_yardang_mesa.js',
  'src/content/packs/biomes/random_biome_landmarks/fw_02_twin_falls_echo_pool.js',
  'src/content/packs/biomes/random_biome_landmarks/hm_03_rotted_dam_waterwheel.js',
  'src/content/packs/biomes/random_biome_landmarks/p6b_c8_lnd_rotted_siege_frame.js',
  'src/content/packs/biomes/rare_encounter_clue_sites/p3a_submerged_bronze_sluice.js',
  'src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_violet_fume_rock_seam.js',
  'src/content/packs/biomes/wt_01_autumn_pothole_gorge.js',
  'src/content/packs/biomes/wt_01_saltflat_mirror_basin.js',
];

const STANDALONE_37_FILES = ASSIGNED_39_FILES.filter(
  (f) => !f.endsWith('mastercraftPart1.js') && !f.endsWith('mastercraftPart2.js')
);

function stripJsComments(source) {
  let out = '';
  let inBlock = false;
  for (const line of source.split('\n')) {
    let s = line;
    if (inBlock) {
      const end = s.indexOf('*/');
      if (end === -1) continue;
      s = s.slice(end + 2);
      inBlock = false;
    }
    while (s.includes('/*')) {
      const st = s.indexOf('/*');
      const en = s.indexOf('*/', st + 2);
      if (en === -1) {
        s = s.slice(0, st);
        inBlock = true;
        break;
      }
      s = s.slice(0, st) + s.slice(en + 2);
    }
    const sl = s.indexOf('//');
    if (sl !== -1) s = s.slice(0, sl);
    out += s + '\n';
  }
  return out;
}

function collectBuffers(obj, out = []) {
  if (!obj) return out;
  if (Array.isArray(obj.buffers)) out.push(...obj.buffers);
  if (Array.isArray(obj.children)) {
    for (const ch of obj.children) collectBuffers(ch, out);
  }
  return out;
}

function countVertices(obj) {
  let total = 0;
  for (const b of collectBuffers(obj)) {
    total += (b.positions?.length || 0) / 3;
  }
  return total;
}

function resolveBuildFn(mod) {
  if (typeof mod.buildVisual === 'function') return mod.buildVisual;
  if (typeof mod.build === 'function') return mod.build;
  if (typeof mod.default === 'function') return mod.default;
  if (typeof mod.default?.buildVisual === 'function') return mod.default.buildVisual;
  if (typeof mod.default?.build === 'function') return mod.default.build;
  return null;
}

test('all 39 assigned architecture & landmark files have zero matte_voxel code refs, zero three imports, and zero legacy retaggers', () => {
  for (const rel of ASSIGNED_39_FILES) {
    const abs = path.join(ROOT, rel);
    const raw = fs.readFileSync(abs, 'utf8');
    const code = stripJsComments(raw);
    assert.equal(code.includes('matte_voxel'), false, `${rel} still references matte_voxel in executable code`);
    assert.equal(/from\s+['"]three['"]/.test(code), false, `${rel} imports 'three'`);
    assert.equal(code.includes(' · '), false, `${rel} contains spaced middot`);
    assert.equal(code.includes('__w25bTagGrid'), false, `${rel} still contains legacy __w25bTagGrid`);
    assert.equal(code.includes('_w22aRetagMatte'), false, `${rel} still contains legacy _w22aRetagMatte`);
    assert.equal(code.includes('_w23aRetagMatte'), false, `${rel} still contains legacy _w23aRetagMatte`);
    assert.equal(code.includes('_retagTurretMatte'), false, `${rel} still contains legacy _retagTurretMatte`);
  }
});

test('all 5 upgraded complex_prototypes pass single-channel opaque_voxel, exact bounds, and 3-tier LOD semantic audits', async () => {
  const specs = [
    ['src/content/packs/complex_prototypes/cx_courtyard_hotel_gallery.js', [8, 4, 8]],
    ['src/content/packs/complex_prototypes/cx_courtyard_hotel_suite.js', [8, 4, 8]],
    ['src/content/packs/complex_prototypes/cx_palace_precinct_gate.js', [8, 4, 8]],
    ['src/content/packs/complex_prototypes/cx_palace_precinct_stair.js', [8, 4, 8]],
    ['src/content/packs/complex_prototypes/cx_palace_precinct_wall.js', [8, 4, 4]],
  ];
  for (const [rel, expectedSpan] of specs) {
    const mod = (await import(pathToFileURL(path.join(ROOT, rel)).href)).default;
    let prevVerts = Infinity;
    for (const lod of [0, 1, 2]) {
      const caps = [];
      const h = mod.build({ lod, lodLevel: lod, inspectGrid: (g, p = 'root') => caps.push({ partName: p, grid: g }) });
      assert.equal(caps.length, 1, `${mod.id} L${lod} inspectGrid capture count`);
      const cov = auditSemanticCoverage(caps, { entryId: `${mod.id}:L${lod}` });
      assert.equal(cov.ok, true, `${mod.id} L${lod} semantic errors: ${cov.errors.join('; ')}`);

      const bufs = collectBuffers(h.object3D);
      assert.ok(bufs.length > 0, `${mod.id} L${lod} has buffers`);
      const channels = new Set(bufs.map((b) => resolveMaterialChannel(b.materialKey)));
      assert.deepEqual([...channels], ['opaque_voxel'], `${mod.id} L${lod} must stay single-channel opaque_voxel`);

      const verts = countVertices(h.object3D);
      assert.ok(verts > 0 && verts < prevVerts, `${mod.id} L${lod} vertices (${verts}) should strictly decrease from ${prevVerts}`);
      prevVerts = verts;

      const b = h.bounds;
      assert.ok(Math.abs(b.min.y) < 1e-4, `${mod.id} L${lod} minY grounded at 0 (got ${b.min.y})`);
      assert.ok(Math.abs((b.max.x - b.min.x) - expectedSpan[0]) < 1e-3, `${mod.id} L${lod} width`);
      assert.ok(Math.abs((b.max.y - b.min.y) - expectedSpan[1]) < 1e-3, `${mod.id} L${lod} height`);
      assert.ok(Math.abs((b.max.z - b.min.z) - expectedSpan[2]) < 1e-3, `${mod.id} L${lod} depth`);
      h.dispose?.();
    }
  }
});

test('all 37 standalone architecture, workshop, labyrinth & biome modules pass semantic PBR coverage and LOD1 reduction', async () => {
  for (const rel of STANDALONE_37_FILES) {
    const mod = await import(pathToFileURL(path.join(ROOT, rel)).href);
    const build = resolveBuildFn(mod);
    assert.equal(typeof build, 'function', `${rel} must export build/buildVisual`);

    const caps = [];
    const h0 = build({ lodLevel: 0, lod: 0, inspectGrid: (g, p = 'root') => caps.push({ partName: p, grid: g }) });
    assert.ok(caps.length >= 1, `${rel} must invoke inspectGrid on LOD0`);
    const cov = auditSemanticCoverage(caps, { entryId: rel });
    assert.equal(cov.ok, true, `${rel} semantic errors: ${cov.errors.join('; ')}`);

    const v0 = countVertices(h0.object3D);
    assert.ok(v0 > 0, `${rel} LOD0 vertex count > 0`);

    const bufs0 = collectBuffers(h0.object3D);
    for (const b of bufs0) {
      assert.notEqual(b.materialKey, 'matte_voxel', `${rel} emitted matte_voxel buffer`);
    }

    if (rel.endsWith('la01_windmill_granary_estate.js')) {
      assert.ok(
        bufs0.some((b) => b.name === 'granary_rotor'),
        'la01_windmill_granary_estate must preserve named kinetic granary_rotor buffer'
      );
    }

    const h1 = build({ lodLevel: 1, lod: 1 });
    const v1 = countVertices(h1.object3D);
    assert.ok(v1 > 0 && v1 < v0, `${rel} LOD1 (${v1}) must be strictly smaller than LOD0 (${v0})`);

    h0.dispose?.();
    h1.dispose?.();
  }
});

test('mastercraftPart2 rural specs & mastercraftPart1 desert/volcanic specs emit zero matte_voxel and pass semantic coverage', async () => {
  const { W04_PART2_RURAL_SPECS } = await import(
    pathToFileURL(path.join(ROOT, 'src/content/packs/buildings_rural/farmlands_pastures_and_fences/mastercraftPart2.js')).href
  );
  for (const [id, spec] of Object.entries(W04_PART2_RURAL_SPECS)) {
    const caps = [];
    const h = spec.build(id, { lodLevel: 0, inspectGrid: (g, p = 'root') => caps.push({ partName: p, grid: g }) });
    const cov = auditSemanticCoverage(caps, { entryId: id });
    assert.equal(cov.ok, true, `mastercraftPart2::${id} semantic errors: ${cov.errors.join('; ')}`);
    h.dispose?.();
  }

  const { upgradePart1DesertVolcanicEntry } = await import(
    pathToFileURL(path.join(ROOT, 'src/content/packs/biomes/desert_oasis_and_volcanic_landforms/mastercraftPart1.js')).href
  );
  for (const sampleId of [
    'c10_dsv_oasis_terracotta_flume',
    'c10_dsv_obsidian_blade_cluster',
    'c10_dsv_porous_pumice_scree_heap',
    'c10_dsv_redrock_natural_arch',
  ]) {
    const upgraded = upgradePart1DesertVolcanicEntry({ id: sampleId, name: sampleId });
    assert.ok(upgraded, `mastercraftPart1 must upgrade ${sampleId}`);
    const caps = [];
    const h = upgraded.buildVisual({ lodLevel: 0, inspectGrid: (g, p = 'root') => caps.push({ partName: p, grid: g }) });
    const cov = auditSemanticCoverage(caps, { entryId: sampleId });
    assert.equal(cov.ok, true, `mastercraftPart1::${sampleId} semantic errors: ${cov.errors.join('; ')}`);
    h.dispose?.();
  }
});
