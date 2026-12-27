import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { ASSET_PACK_DOMAINS, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { normalizeSurfaceSpan } from '../src/physics/SpatialWorld.js';
import {
  ENTRIES,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  TRIBAL_TOTEM_LINKS,
  pack,
} from '../src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/settlement_layouts/tribal_monster_totems_and_shrines'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
const SEMANTIC_TABLE_PATH = path.resolve(
  __dirname,
  '../docs/architecture_research/semantic_material_table.json'
);

const EXPECTED_SPECS = {
  ttm_goblin_skull_wardrum_dais: {
    faction: 'goblin',
    tier: 'T2_camp',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    subBiome: 'dawncrest_alluvial_farmland',
    polityId: 'kingdom_morningstar',
    w: 4.0,
    h: 4.8,
    d: 3.8,
    requiredMaterials: ['soil', 'stone', 'foliage', 'timber', 'endgrain', 'thatch', 'plaster', 'fur', 'brass', 'fabric', 'emissive_rune'],
  },
  ttm_orc_bloodiron_cleaver_monolith: {
    faction: 'orc',
    tier: 'T3_stronghold',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    subBiome: 'amber_canyon_badlands',
    polityId: 'marches_ironthorn',
    w: 4.0,
    h: 5.6,
    d: 3.8,
    requiredMaterials: ['stone', 'ashlar', 'sand', 'iron', 'forged_metal', 'brass', 'timber', 'fur', 'fabric', 'plaster', 'emissive_rune'],
  },
  ttm_lizardfolk_mire_sun_idol: {
    faction: 'lizardfolk',
    tier: 'T2_camp',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    subBiome: 'mistfen_willow_mire',
    polityId: 'neutral_mistfen_apothecary_coven',
    w: 4.2,
    h: 5.2,
    d: 3.6,
    requiredMaterials: ['soil', 'stone', 'ashlar', 'foliage', 'timber', 'thatch', 'scale', 'feather', 'glaze', 'brass', 'emissive_rune'],
  },
  ttm_harpy_gale_windchime_perch: {
    faction: 'harpy',
    tier: 'T2_camp',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    subBiome: 'alpine_frost_ridge',
    polityId: 'neutral_astral_monastic_order',
    w: 3.8,
    h: 5.8,
    d: 3.8,
    requiredMaterials: ['stone', 'ashlar', 'snow', 'ice', 'timber', 'thatch', 'fur', 'plaster', 'feather', 'brass', 'emissive_rune'],
  },
  ttm_sunken_bell_ossuary_brazier: {
    faction: 'undead',
    tier: 'T3_stronghold',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    subBiome: 'ancient_dense_pinewood',
    polityId: 'concord_emerald_bough',
    w: 4.0,
    h: 5.6,
    d: 3.6,
    requiredMaterials: ['soil', 'stone', 'ashlar', 'foliage', 'plaster', 'iron', 'forged_metal', 'brass', 'fabric', 'emissive_rune'],
  },
};

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'magma']);
const VALID_PAINT_PRESETS = new Set([
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'silk',
  'fur',
  'feather',
  'scale',
  'glaze',
]);

test('pack_tribal_monster_totems_and_shrines passes validateAssetPackDescriptor and binds all 5 factions & biomes', async () => {
  assert.equal(PACK_ID, 'pack_tribal_monster_totems_and_shrines');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN));
  assert.equal(PACK_DOMAIN, 'settlement_layouts');
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, PACK_DOMAIN);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(ENTRIES.length, 5);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Pack validation failed: ${JSON.stringify(validation.errors, null, 2)}`);
  assert.equal(validation.errors.length, 0);

  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const beltIds = new Set(atlas.belts.map((b) => b.id));
  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));

  assert.deepEqual(Object.keys(TRIBAL_TOTEM_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());
  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = TRIBAL_TOTEM_LINKS[id];
    assert.ok(link, `Missing link for ${id}`);
    assert.equal(link.faction, spec.faction);
    assert.equal(link.tier, spec.tier);
    assert.equal(link.biomeId, spec.biomeId);
    assert.equal(link.atlasBeltId, spec.atlasBeltId);
    assert.equal(link.polityId, spec.polityId);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(beltIds.has(link.atlasBeltId), `Belt ${link.atlasBeltId} missing from world_atlas_v1.json`);
    for (const b of link.beltIds) assert.ok(beltIds.has(b), `${id} invalid beltId ${b}`);
    for (const sb of link.subBiomeIds) assert.ok(rules.sub_biomes[sb], `${id} invalid subBiome ${sb}`);
    assert.ok(link.subBiomeIds.includes(spec.subBiome));
  }

  const cleanups = [];
  const scope = {
    disposed: false,
    onDispose(fn) {
      cleanups.push(fn);
      return () => {
        const idx = cleanups.indexOf(fn);
        if (idx >= 0) cleanups.splice(idx, 1);
      };
    },
  };
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.entries.length, 5);
  assert.equal(loaded.instances.length, 5);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 5 totems pass grounding, zero rawPruned on LOD0 & LOD1, <=2% drift, <=12 drawCalls, canonical materials, and emissive_rune survival', () => {
  const semTable = JSON.parse(fs.readFileSync(SEMANTIC_TABLE_PATH, 'utf8'));
  const canonicalKeys = new Set(semTable.materials.map((m) => m.key));
  canonicalKeys.delete(FORBIDDEN_MATTE_KEY);

  const seenIds = new Set();

  for (const entry of ENTRIES) {
    assert.ok(!seenIds.has(entry.id), `Duplicate ID ${entry.id}`);
    seenIds.add(entry.id);
    const spec = EXPECTED_SPECS[entry.id];
    assert.ok(spec, `Unexpected entry ${entry.id}`);
    assert.equal(entry.faction, spec.faction);
    assert.equal(entry.biomeId, spec.biomeId);
    assert.equal(entry.atlasBeltId, spec.atlasBeltId);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.craftTier, 'v3_mastercraft');

    assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= 2);
    for (const rawSpan of entry.surfaceSpans) {
      const normalized = normalizeSurfaceSpan(rawSpan);
      assert.ok(Number.isFinite(normalized.topY));
      assert.equal(rawSpan.walkable, true);
    }

    let rawGrid = null;
    const h0 = entry.buildVisual({
      lodLevel: 0,
      inspectGrid(grid, nodeName) {
        if (nodeName === 'root') rawGrid = grid;
      },
    });
    assert.ok(rawGrid, `${entry.id} did not call inspectGrid(g, 'root')`);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned=${h0.rawPruned}`);
    assert.equal(h0.prunedFloatingVoxels, 0, `${entry.id} LOD0 prunedFloatingVoxels=${h0.prunedFloatingVoxels}`);

    // Explicitly verify downsampled LOD1 connectivity has ZERO floating pruned voxels!
    const lod1Grid = rawGrid.downsample(2);
    const lod1Pruned = lod1Grid.pruneFloatingVoxels({ policy: 'ground' });
    const lod1PrunedCount = typeof lod1Pruned === 'number' ? lod1Pruned : (lod1Pruned?.pruned ?? 0);
    assert.equal(lod1PrunedCount, 0, `${entry.id} downsampled LOD1 pruned ${lod1PrunedCount} floating voxels`);

    const measure = (handle) => {
      let minX = Infinity;
      let minY = Infinity;
      let minZ = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let maxZ = -Infinity;
      const mats = new Set();
      for (const buf of handle.object3D.buffers) {
        mats.add(buf.materialKey);
        assert.notEqual(buf.materialKey, FORBIDDEN_MATTE_KEY, `${entry.id} emitted forbidden untagged material`);
        assert.ok(canonicalKeys.has(buf.materialKey), `${entry.id} non-canonical material ${buf.materialKey}`);
        assert.equal(FORBIDDEN_FLUID_KEYS.has(buf.materialKey), false, `${entry.id} emitted static fluid ${buf.materialKey}`);
        for (const attr of ['positions', 'normals', 'colors']) {
          const arr = buf[attr];
          assert.ok(arr && arr.length > 0);
          for (let i = 0; i < arr.length; i += 1) assert.ok(Number.isFinite(arr[i]));
        }
        for (let i = 0; i < buf.positions.length; i += 3) {
          const x = buf.positions[i];
          const y = buf.positions[i + 1];
          const z = buf.positions[i + 2];
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
      return { minX, minY, minZ, maxX, maxY, maxZ, w: maxX - minX, h: maxY - minY, d: maxZ - minZ, mats };
    };

    const m0 = measure(h0);
    assert.ok(h0.object3D.buffers.length <= 12, `${entry.id} LOD0 drawCalls=${h0.object3D.buffers.length} > 12`);
    assert.equal(m0.minY, 0, `${entry.id} LOD0 minY=${m0.minY} !== 0`);
    assert.ok(h0.stats.vertexCount > 30000, `${entry.id} LOD0 vertexCount=${h0.stats.vertexCount} too low`);
    assert.ok(h0.stats.distinctColorCount >= 40, `${entry.id} distinctColorCount=${h0.stats.distinctColorCount} too low`);
    assert.ok(h0.stats.aoModulatedVertexRatio > 0.25, `${entry.id} AO ratio too low`);
    assert.ok(m0.mats.has('emissive_rune'), `${entry.id} missing emissive_rune at LOD0`);
    for (const rk of spec.requiredMaterials) assert.ok(m0.mats.has(rk), `${entry.id} missing ${rk} at LOD0`);

    assert.ok(Math.abs(m0.w - spec.w) / spec.w <= 0.02, `${entry.id} width ${m0.w} vs ${spec.w}`);
    assert.ok(Math.abs(m0.h - spec.h) / spec.h <= 0.02, `${entry.id} height ${m0.h} vs ${spec.h}`);
    assert.ok(Math.abs(m0.d - spec.d) / spec.d <= 0.02, `${entry.id} depth ${m0.d} vs ${spec.d}`);

    const h1 = entry.buildVisual({ lodLevel: 1 });
    const m1 = measure(h1);
    assert.ok(h1.object3D.buffers.length <= 12, `${entry.id} LOD1 drawCalls=${h1.object3D.buffers.length} > 12`);
    assert.equal(m1.minY, 0, `${entry.id} LOD1 minY=${m1.minY} !== 0`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount);
    assert.ok(m1.mats.has('emissive_rune'), `${entry.id} emissive_rune dropped at LOD1!`);

    const driftW = Math.abs(m1.w - m0.w) / m0.w;
    const driftH = Math.abs(m1.h - m0.h) / m0.h;
    const driftD = Math.abs(m1.d - m0.d) / m0.d;
    assert.ok(driftW <= 0.02, `${entry.id} LOD0->LOD1 width drift ${(driftW * 100).toFixed(2)}% > 2.0%`);
    assert.ok(driftH <= 0.02, `${entry.id} LOD0->LOD1 height drift ${(driftH * 100).toFixed(2)}% > 2.0%`);
    assert.ok(driftD <= 0.02, `${entry.id} LOD0->LOD1 depth drift ${(driftD * 100).toFixed(2)}% > 2.0%`);

    h0.dispose();
    h1.dispose();
  }
  assert.equal(seenIds.size, 5);
});

test('source hygiene: zero three imports, valid paint presets, zero matte fallback, zero spaced middots, zero emoji', () => {
  const packFiles = fs.readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));
  assert.equal(packFiles.length, 7);

  const forbiddenMatteRe = new RegExp(`\\b${FORBIDDEN_MATTE_KEY}\\b`);
  const paintCallRe = /\bpaint\(\s*['"]([^'"]+)['"]/g;

  for (const filePath of [...packFiles, __filename]) {
    const src = fs.readFileSync(filePath, 'utf8');
    if (filePath !== __filename) {
      assert.equal(THREE_IMPORT_RE.test(src), false, `Forbidden three import in ${filePath}`);
      assert.equal(forbiddenMatteRe.test(src), false, `Forbidden matte fallback in ${filePath}`);
      for (const m of src.matchAll(paintCallRe)) {
        assert.ok(VALID_PAINT_PRESETS.has(m[1]), `Invalid paint() preset "${m[1]}" in ${filePath}`);
      }
    }
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middot in ${filePath}`);
    assert.equal(EMOJI_RE.test(src), false, `Forbidden Unicode emoji in ${filePath}`);
  }
});
