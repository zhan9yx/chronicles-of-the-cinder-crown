import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ENTRIES,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  REGIONAL_BIOME_LINKS,
  pack,
} from '../src/content/packs/buildings_civic/regional_guild_and_enclaves/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/buildings_civic/regional_guild_and_enclaves'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');

const EXPECTED_SPECS = {
  reg_enc_copperanvil_foundry_gate: {
    atlasBeltId: 'copper_uplands',
    biomeId: 'highland_windswept_larch',
    polityId: 'commonwealth_copperanvil',
    w: [8.0, 8.8],
    d: [4.8, 5.6],
    h: [6.4, 7.2],
  },
  reg_enc_silverwoods_star_pavilion: {
    atlasBeltId: 'silverwoods',
    biomeId: 'ancient_dense_pinewood',
    polityId: 'concord_emerald_bough',
    w: [6.0, 6.8],
    d: [6.0, 6.8],
    h: [6.2, 7.0],
  },
  reg_enc_ironthorn_border_watchkeep: {
    atlasBeltId: 'white_horn_foothills',
    biomeId: 'alpine_frost_ridge',
    polityId: 'marches_ironthorn',
    w: [6.4, 7.2],
    d: [6.0, 6.8],
    h: [8.4, 9.2],
  },
  reg_enc_rivervale_millpond_waterhouse: {
    atlasBeltId: 'alluvial',
    biomeId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    w: [7.0, 7.8],
    d: [5.4, 6.2],
    h: [5.0, 5.8],
  },
};

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'magma']);

test('pack_regional_guild_and_enclaves metadata, atlas belts, and biome links match contract', async () => {
  assert.equal(PACK_ID, 'pack_regional_guild_and_enclaves');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'buildings_civic');
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, PACK_DOMAIN);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(ENTRIES.length, 4);

  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const beltIds = new Set(atlas.belts.map((b) => b.id));

  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = REGIONAL_BIOME_LINKS[id];
    assert.ok(link, `Missing REGIONAL_BIOME_LINKS entry for ${id}`);
    assert.equal(link.atlasBeltId, spec.atlasBeltId);
    assert.equal(link.subBiomeId, spec.biomeId);
    assert.equal(link.polityId, spec.polityId);
    assert.ok(beltIds.has(link.atlasBeltId), `Belt ${link.atlasBeltId} missing from world_atlas_v1.json`);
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
  assert.equal(loaded.entries.length, 4);
  assert.equal(loaded.instances.length, 4);
  assert.equal(loaded.disposed, false);
  loaded.dispose();
  assert.equal(loaded.disposed, true);
});

test('all 4 regional enclave buildings build cleanly with finite buffers, grounding, <=2% drift, <=20 drawCalls, and zero matte_voxel', () => {
  const seenIds = new Set();

  for (const entry of ENTRIES) {
    assert.ok(EXPECTED_SPECS[entry.id], `Unexpected entry id: ${entry.id}`);
    seenIds.add(entry.id);
    const spec = EXPECTED_SPECS[entry.id];
    assert.equal(entry.biomeId, spec.biomeId);
    assert.equal(entry.atlasBeltId, spec.atlasBeltId);
    assert.equal(entry.polityId, spec.polityId);
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);

    const handle = entry.buildVisual({ lodLevel: 0 });
    assert.ok(handle && handle.object3D, `${entry.id} must return handle with object3D`);
    assert.equal(handle.craftTier, 'v3_mastercraft');

    const { buffers } = handle.object3D;
    assert.ok(Array.isArray(buffers) && buffers.length > 0, `${entry.id} must emit non-empty buffers`);
    assert.ok(buffers.length <= 20, `${entry.id} drawCalls ${buffers.length} exceeds <= 20`);
    assert.equal(handle.stats.drawCalls, buffers.length);
    assert.ok(handle.stats.vertexCount > 40000, `${entry.id} should be richly sculpted`);
    assert.ok(handle.stats.distinctColorCount >= 60, `${entry.id} should have rich material shading`);
    assert.ok(handle.stats.aoModulatedVertexRatio > 0.2, `${entry.id} should carry baked vertex AO`);

    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    for (const buf of buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted forbidden matte_voxel`);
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

    assert.equal(minY, 0, `${entry.id} minY=${minY} must sit strictly grounded at 0`);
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
    assert.ok(lod1.stats.vertexCount > 0 && lod1.stats.vertexCount <= handle.stats.vertexCount);
    assert.equal(lod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${lod1.bounds.min.y} must stay grounded`);
    lod1.dispose();
  }

  assert.equal(seenIds.size, Object.keys(EXPECTED_SPECS).length);
});

test('source files obey zero three imports, zero matte_voxel, zero spaced middots, and zero emoji', () => {
  const packFiles = fs.readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));

  assert.equal(packFiles.length, 5);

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
