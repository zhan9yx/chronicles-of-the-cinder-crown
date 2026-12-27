import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateAssetPackDescriptor } from '../src/contracts/validators.js';
import {
  ENTRIES,
  LANDMARK_BIOME_LINKS,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  pack,
} from '../src/content/packs/props_wilds/wilderness_ecological_landmarks/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/props_wilds/wilderness_ecological_landmarks'
);

const EXPECTED_SPECS = {
  wld_eco_ancient_waystone_arch: {
    subBiome: 'dawncrest_alluvial_farmland',
    belt: 'windward_meadows',
    w: [4.8, 5.8],
    d: [2.8, 3.6],
    h: [4.6, 5.4],
  },
  wld_eco_dragonbone_ravine_ribcage: {
    subBiome: 'amber_canyon_badlands',
    belt: 'red_mesa',
    w: [8.0, 9.2],
    d: [5.8, 6.8],
    h: [4.9, 5.8],
  },
  wld_eco_frozen_shipwreck_prow: {
    subBiome: 'alpine_frost_ridge',
    belt: 'snow_divide',
    w: [6.8, 8.0],
    d: [3.9, 4.9],
    h: [5.0, 6.0],
  },
  wld_eco_cinder_fallen_crown_monolith: {
    subBiome: 'cinder_charred_thicket',
    belt: 'copper_uplands',
    w: [6.6, 7.8],
    d: [5.7, 6.7],
    h: [5.2, 6.2],
  },
  wld_eco_hollow_giant_treestump_shrine: {
    subBiome: 'ancient_dense_pinewood',
    belt: 'eastmere_woods',
    w: [5.5, 6.6],
    d: [5.4, 6.4],
    h: [4.2, 5.0],
  },
};

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;

test('pack_wilderness_ecological_landmarks passes validateAssetPackDescriptor and biome links match atlas', async () => {
  assert.equal(PACK_ID, 'pack_wilderness_ecological_landmarks');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'furnishings');
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, PACK_DOMAIN);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(ENTRIES.length, 5);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Pack validation failed: ${JSON.stringify(validation.errors, null, 2)}`);
  assert.equal(validation.errors.length, 0);

  // Verify every linked sub_biome_id exists in Wave 1A full_catalog_biome_rules.json
  const rulesPath = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
  const rules = JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
  const atlasPath = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
  const atlas = JSON.parse(fs.readFileSync(atlasPath, 'utf8'));
  const atlasBelts = new Set(atlas.belts.map((b) => b.id));

  assert.deepEqual(Object.keys(LANDMARK_BIOME_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());
  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = LANDMARK_BIOME_LINKS[id];
    assert.ok(link.subBiomeIds.includes(spec.subBiome), `${id} missing subBiome ${spec.subBiome}`);
    assert.ok(link.beltIds.includes(spec.belt), `${id} missing belt ${spec.belt}`);
    for (const sb of link.subBiomeIds) {
      assert.ok(rules.sub_biomes[sb], `${id} references unknown sub_biome_id "${sb}"`);
    }
    assert.ok(atlasBelts.has(spec.belt), `${id} primary belt "${spec.belt}" missing in world_atlas_v1.json`);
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

test('all 5 ecological landmarks build cleanly with finite buffers, grounded yMin=0, <=2% drift, <=18 drawCalls, zero pruned & zero matte_voxel', () => {
  const seenIds = new Set();

  for (const entry of ENTRIES) {
    assert.ok(EXPECTED_SPECS[entry.id], `Unexpected entry id: ${entry.id}`);
    seenIds.add(entry.id);
    const spec = EXPECTED_SPECS[entry.id];
    assert.equal(entry.biomeId, spec.subBiome);
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);

    const handle = entry.buildVisual({ lodLevel: 0 });
    assert.ok(handle && handle.object3D, `${entry.id} must return handle with object3D`);
    assert.equal(handle.craftTier, 'v3_mastercraft');
    const prunedCount = typeof handle.prunedFloatingVoxels === 'number'
      ? handle.prunedFloatingVoxels
      : (handle.prunedFloatingVoxels?.pruned ?? 0);
    assert.equal(prunedCount, 0, `${entry.id} unexpectedly pruned ${prunedCount} floating voxels`);

    const { buffers } = handle.object3D;
    assert.ok(Array.isArray(buffers) && buffers.length > 0, `${entry.id} must emit non-empty buffers`);
    assert.ok(buffers.length <= 18, `${entry.id} drawCalls ${buffers.length} exceeds <= 18`);
    assert.equal(handle.stats.drawCalls, buffers.length);
    assert.ok(handle.stats.vertexCount > 40000, `${entry.id} should be richly sculpted`);
    assert.ok(handle.stats.distinctColorCount >= 40, `${entry.id} should have rich material shading`);
    assert.ok(handle.stats.aoModulatedVertexRatio > 0.25, `${entry.id} should carry baked vertex AO`);

    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (const buf of buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted forbidden matte_voxel`);
      assert.notEqual(buf.materialKey, 'water', `${entry.id} must not pre-bake static water`);
      assert.notEqual(buf.materialKey, 'water_surface', `${entry.id} must not pre-bake static water`);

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

    assert.ok(Math.abs(minY) <= 0.005, `${entry.id} minY=${minY} must sit grounded at 0`);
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
    assert.ok(Math.abs(lod1.bounds.min.y) <= 0.005, `${entry.id} LOD1 minY=${lod1.bounds.min.y}`);
    lod1.dispose();
  }

  assert.equal(seenIds.size, Object.keys(EXPECTED_SPECS).length);
});

test('source files obey zero three imports, zero matte_voxel, zero spaced middots, and zero emoji', () => {
  const packFiles = fs.readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));

  assert.equal(packFiles.length, 6);

  for (const filePath of [...packFiles, __filename]) {
    const src = fs.readFileSync(filePath, 'utf8');
    if (filePath !== __filename) {
      assert.equal(THREE_IMPORT_RE.test(src), false, `Forbidden three import in ${filePath}`);
      assert.equal(/\bmatte_voxel\b/.test(src), false, `Forbidden matte_voxel in ${filePath}`);
    }
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middot in ${filePath}`);
    assert.equal(EMOJI_RE.test(src), false, `Forbidden Unicode emoji in ${filePath}`);
  }
});
