import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { ASSET_PACK_DOMAINS, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { normalizeSurfaceSpan } from '../src/physics/SpatialWorld.js';
import {
  BIOME_NEST_LINKS,
  ENTRIES,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  pack,
} from '../src/content/packs/settlement_layouts/biome_monster_nests_and_dens/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/settlement_layouts/biome_monster_nests_and_dens'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
const SEMANTIC_TABLE_PATH = path.resolve(
  __dirname,
  '../docs/architecture_research/semantic_material_table.json'
);

const EXPECTED_SPECS = {
  nest_mire_lizardfolk_stilt_totem_hut: {
    tier: 'T2_camp',
    species: 'lizardfolk',
    biomeId: 'mistfen_willow_mire',
    atlasBeltId: 'mist_marsh',
    subBiome: 'mistfen_willow_mire',
    polityId: 'neutral_mistfen_apothecary_coven',
    w: [5.48, 5.72],
    h: [5.09, 5.31],
    d: [5.09, 5.31],
    minSpans: 3,
    minDoorClearWidthM: 0.95,
    requiredMaterials: ['soil', 'stone', 'foliage', 'timber', 'thatch', 'scale', 'plaster', 'feather', 'emissive_rune', 'brass'],
  },
  nest_highland_troll_boulder_cave_mound: {
    tier: 'T2_camp',
    species: 'troll',
    biomeId: 'highland_windswept_larch',
    atlasBeltId: 'white_horn_foothills',
    subBiome: 'highland_windswept_larch',
    polityId: 'neutral_astral_monastic_order',
    w: [6.07, 6.33],
    h: [4.50, 4.70],
    d: [5.48, 5.72],
    minSpans: 3,
    minDoorClearWidthM: 0.95,
    requiredMaterials: ['stone', 'ashlar', 'foliage', 'timber', 'plaster', 'iron', 'brass', 'fur', 'emissive_rune'],
  },
  nest_cliff_harpy_eyrie_roost_spire: {
    tier: 'T2_camp',
    species: 'harpy',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    subBiome: 'amber_canyon_badlands',
    polityId: 'neutral_steppe_nomad_khanate',
    w: [4.70, 4.90],
    h: [6.27, 6.53],
    d: [4.70, 4.90],
    minSpans: 3,
    minDoorClearWidthM: 0.95,
    requiredMaterials: ['stone', 'sand', 'timber', 'thatch', 'feather', 'plaster', 'glaze', 'brass', 'fabric', 'forged_metal'],
  },
  nest_alpine_frost_yeti_ice_hollow: {
    tier: 'T3_stronghold',
    species: 'yeti',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    subBiome: 'alpine_frost_ridge',
    polityId: 'neutral_astral_monastic_order',
    w: [5.68, 5.92],
    h: [4.70, 4.90],
    d: [5.09, 5.31],
    minSpans: 3,
    minDoorClearWidthM: 0.95,
    requiredMaterials: ['stone', 'snow', 'ice', 'glaze', 'emissive_rune', 'plaster', 'timber', 'iron', 'fur', 'fabric', 'brass'],
  },
  nest_desert_dune_scorpion_burrow_mound: {
    tier: 'T2_camp',
    species: 'scorpion',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    subBiome: 'amber_canyon_badlands',
    polityId: 'neutral_steppe_nomad_khanate',
    w: [5.48, 5.72],
    h: [3.72, 3.88],
    d: [5.29, 5.51],
    minSpans: 3,
    minDoorClearWidthM: 0.95,
    requiredMaterials: ['sand', 'stone', 'ashlar', 'soil', 'plaster', 'timber', 'iron', 'brass', 'scale', 'glaze', 'fabric'],
  },
};

const REQUIRED_BIOME_TARGETS = [
  'mistfen_willow_mire',
  'highland_windswept_larch',
  'terracotta_canyon',
  'alpine_snowpeak',
  'amber_canyon_badlands',
];

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'magma']);

test('pack_biome_monster_nests_and_dens passes validateAssetPackDescriptor and binds all 5 biomes', async () => {
  assert.equal(PACK_ID, 'pack_biome_monster_nests_and_dens');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN), `Invalid PACK_DOMAIN: ${PACK_DOMAIN}`);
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

  const coveredTargets = new Set();
  assert.deepEqual(Object.keys(BIOME_NEST_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());

  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = BIOME_NEST_LINKS[id];
    assert.ok(link, `Missing BIOME_NEST_LINKS entry for ${id}`);
    assert.equal(link.tier, spec.tier);
    assert.equal(link.species, spec.species);
    assert.equal(link.atlasBeltId, spec.atlasBeltId);
    assert.equal(link.polityId, spec.polityId);
    assert.ok(link.subBiomeIds.includes(spec.subBiome), `${id} missing subBiome ${spec.subBiome}`);
    assert.ok(beltIds.has(link.atlasBeltId), `Belt ${link.atlasBeltId} missing from world_atlas_v1.json`);
    for (const b of link.beltIds) {
      assert.ok(beltIds.has(b), `${id} beltId "${b}" missing from world_atlas_v1.json`);
      coveredTargets.add(b);
    }
    for (const sb of link.subBiomeIds) {
      assert.ok(rules.sub_biomes[sb], `${id} subBiomeId "${sb}" missing from full_catalog_biome_rules.json`);
      coveredTargets.add(sb);
    }
    for (const t of link.biomeTargets) {
      coveredTargets.add(t);
    }
  }

  for (const target of REQUIRED_BIOME_TARGETS) {
    assert.ok(coveredTargets.has(target), `Required biome target "${target}" not covered by BIOME_NEST_LINKS`);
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
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 5 biome monster nests build cleanly with finite buffers, minY=0 LOD0/LOD1, zero pruned, <=2% drift, <=12 drawCalls, canonical materials, and walkable SurfaceSpans', () => {
  const semTable = JSON.parse(fs.readFileSync(SEMANTIC_TABLE_PATH, 'utf8'));
  const canonicalKeys = new Set(semTable.materials.map((m) => m.key));
  canonicalKeys.delete(FORBIDDEN_MATTE_KEY);

  const seenIds = new Set();

  for (const entry of ENTRIES) {
    assert.ok(EXPECTED_SPECS[entry.id], `Unexpected entry id: ${entry.id}`);
    seenIds.add(entry.id);
    const spec = EXPECTED_SPECS[entry.id];
    assert.equal(entry.biomeId, spec.biomeId);
    assert.equal(entry.atlasBeltId, spec.atlasBeltId);
    assert.equal(entry.polityId, spec.polityId);
    assert.equal(entry.lairTier, spec.tier);
    assert.equal(entry.category, 'complex');
    assert.equal(entry.baseClass, 'ArchitecturalBuildingBase');
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.buildingMeta.forbidStaticWater, true);
    assert.ok(
      entry.buildingMeta.doorClearWidthM >= spec.minDoorClearWidthM,
      `${entry.id} doorClearWidthM ${entry.buildingMeta.doorClearWidthM} < ${spec.minDoorClearWidthM}`
    );

    assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= spec.minSpans);
    for (const rawSpan of entry.surfaceSpans) {
      const normalized = normalizeSurfaceSpan(rawSpan);
      assert.ok(Number.isFinite(normalized.topY), `${entry.id} span topY not finite`);
      assert.equal(rawSpan.walkable, true, `${entry.id} span must be marked walkable`);
    }

    const handle = entry.buildVisual({ lodLevel: 0 });
    assert.ok(handle && handle.object3D, `${entry.id} must return handle with object3D`);
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.equal(handle.forbidStaticWater, true);
    assert.equal(handle.prunedFloatingVoxels, 0, `${entry.id} LOD0 pruned ${handle.prunedFloatingVoxels} floating voxels`);
    assert.ok(Array.isArray(handle.surfaceSpans) && handle.surfaceSpans.length >= spec.minSpans);

    const { buffers } = handle.object3D;
    assert.ok(Array.isArray(buffers) && buffers.length > 0, `${entry.id} must emit non-empty buffers`);
    assert.ok(buffers.length <= 12, `${entry.id} drawCalls ${buffers.length} exceeds <= 12`);
    assert.equal(handle.stats.drawCalls, buffers.length);
    assert.ok(handle.stats.vertexCount > 35000, `${entry.id} should be richly sculpted (got ${handle.stats.vertexCount})`);
    assert.ok(handle.stats.distinctColorCount >= 40, `${entry.id} should have rich material shading`);
    assert.ok(handle.stats.aoModulatedVertexRatio > 0.25, `${entry.id} should carry baked vertex AO`);

    const emittedKeys = new Set();
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (const buf of buffers) {
      emittedKeys.add(buf.materialKey);
      assert.notEqual(buf.materialKey, FORBIDDEN_MATTE_KEY, `${entry.id} emitted forbidden untagged material`);
      assert.ok(canonicalKeys.has(buf.materialKey), `${entry.id} emitted non-canonical key "${buf.materialKey}"`);
      assert.equal(
        FORBIDDEN_FLUID_KEYS.has(buf.materialKey),
        false,
        `${entry.id} must not pre-bake static fluid key "${buf.materialKey}"`
      );

      for (const attr of ['positions', 'normals', 'colors']) {
        const arr = buf[attr];
        assert.ok(arr && arr.length > 0, `${entry.id}:${buf.materialKey} missing ${attr}`);
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id}:${buf.materialKey} non-finite ${attr}[${i}]`);
        }
      }
      assert.ok(buf.indices && buf.indices.length > 0 && buf.indices.length % 3 === 0);
      const maxVert = buf.positions.length / 3;
      for (let i = 0; i < buf.indices.length; i += 1) {
        const idx = buf.indices[i];
        assert.ok(Number.isInteger(idx) && idx >= 0 && idx < maxVert, `${entry.id} invalid index ${idx}`);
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

    for (const reqKey of spec.requiredMaterials) {
      assert.ok(emittedKeys.has(reqKey), `${entry.id} missing expected semantic material "${reqKey}"`);
    }

    assert.equal(minY, 0, `${entry.id} LOD0 minY=${minY} must sit strictly grounded at 0`);
    const width = maxX - minX;
    const height = maxY - minY;
    const depth = maxZ - minZ;

    assert.ok(width >= spec.w[0] && width <= spec.w[1], `${entry.id} width ${width} outside [${spec.w}]`);
    assert.ok(depth >= spec.d[0] && depth <= spec.d[1], `${entry.id} depth ${depth} outside [${spec.d}]`);
    assert.ok(height >= spec.h[0] && height <= spec.h[1], `${entry.id} height ${height} outside [${spec.h}]`);

    const declW = entry.bounds.max.x - entry.bounds.min.x;
    const declH = entry.bounds.max.y - entry.bounds.min.y;
    const declD = entry.bounds.max.z - entry.bounds.min.z;
    assert.ok(Math.abs(width - declW) / declW <= 0.02, `${entry.id} width drift too large (${width} vs ${declW})`);
    assert.ok(Math.abs(height - declH) / declH <= 0.02, `${entry.id} height drift too large (${height} vs ${declH})`);
    assert.ok(Math.abs(depth - declD) / declD <= 0.02, `${entry.id} depth drift too large (${depth} vs ${declD})`);

    handle.dispose();
    assert.equal(handle.disposed, true);

    const lod1 = entry.buildVisual({ lodLevel: 1 });
    assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount < handle.stats.vertexCount);
    assert.equal(lod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${lod1.bounds.min.y} must stay grounded`);
    assert.equal(lod1.prunedFloatingVoxels, 0, `${entry.id} LOD1 pruned ${lod1.prunedFloatingVoxels} floating voxels`);
    assert.ok(lod1.object3D.buffers.length <= 12, `${entry.id} LOD1 drawCalls ${lod1.object3D.buffers.length} exceeds <= 12`);
    const lod1Keys = lod1.object3D.buffers.map((b) => b.materialKey);
    assert.equal(lod1Keys.includes(FORBIDDEN_MATTE_KEY), false, `${entry.id} LOD1 emitted untagged material`);
    for (const k of lod1Keys) {
      assert.equal(FORBIDDEN_FLUID_KEYS.has(k), false, `${entry.id} LOD1 emitted static fluid "${k}"`);
    }
    lod1.dispose();
  }

  assert.equal(seenIds.size, Object.keys(EXPECTED_SPECS).length);
});

test('source files obey zero three imports, zero untagged fallback, zero spaced middots, and zero emoji', () => {
  const packFiles = fs.readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));

  assert.equal(packFiles.length, 6);
  const forbiddenRe = new RegExp(`\\b${FORBIDDEN_MATTE_KEY}\\b`);

  for (const filePath of [...packFiles, __filename]) {
    const src = fs.readFileSync(filePath, 'utf8');
    if (filePath !== __filename) {
      assert.equal(THREE_IMPORT_RE.test(src), false, `Forbidden three import in ${filePath}`);
      assert.equal(forbiddenRe.test(src), false, `Forbidden untagged key in ${filePath}`);
    }
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middot in ${filePath}`);
    assert.equal(EMOJI_RE.test(src), false, `Forbidden Unicode emoji in ${filePath}`);
  }
});
