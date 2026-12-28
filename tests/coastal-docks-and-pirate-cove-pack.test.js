import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  PACK_ID,
  PACK_VERSION,
  PACK_DOMAIN,
  REGIONAL_BIOME_LINKS,
  ENTRIES,
} from '../src/content/packs/maritime/coastal_docks_and_pirate_cove/index.js';
import { WorldContentRegistry } from '../src/registry/PolymorphicBaseClasses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/maritime/coastal_docks_and_pirate_cove');
const SEMANTIC_TABLE = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'docs/architecture_research/semantic_material_table.json'), 'utf8')
);
const CANONICAL_MATERIAL_KEYS = new Set(
  SEMANTIC_TABLE.materials
    .filter((m) => m.key !== 'matte_voxel' && m.key !== 'unknown_solid')
    .map((m) => m.key)
);

const EXPECTED_SPECS = [
  {
    id: 'reg_mar_modular_fishing_pier_bay',
    targetSizeM: [6.0, 3.6, 2.8],
    tolM: 0.45,
    minVerts: 40000,
  },
  {
    id: 'reg_mar_harbor_crane_wharf_head',
    targetSizeM: [6.6, 5.8, 7.4],
    tolM: 0.55,
    minVerts: 40000,
  },
  {
    id: 'reg_mar_blacksail_pirate_cove_dockhouse',
    targetSizeM: [8.4, 6.4, 6.8],
    tolM: 0.55,
    minVerts: 60000,
  },
  {
    id: 'reg_mar_smuggler_sea_cave_landing',
    targetSizeM: [6.2, 4.8, 3.6],
    tolM: 0.45,
    minVerts: 60000,
  },
];

const SPACED_MIDDOT = ' \u00b7 ';
const EMOJI_RE = /[\p{Extended_Pictographic}]/u;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;

test('pack metadata, regional biome links, and WorldContentRegistry registration', async () => {
  assert.equal(PACK_ID, 'pack_coastal_docks_and_pirate_cove');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'maritime');
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.domain, 'maritime');
  assert.equal(ENTRIES.length, 4);

  assert.ok(REGIONAL_BIOME_LINKS.primaryBiomes.includes('coastal_saltmarsh_harbor'));
  assert.ok(REGIONAL_BIOME_LINKS.primaryBiomes.includes('coastal_harbor'));
  for (const spec of EXPECTED_SPECS) {
    const links = REGIONAL_BIOME_LINKS.byEntryId[spec.id];
    assert.ok(Array.isArray(links), `missing biome links for ${spec.id}`);
    assert.ok(links.includes('coastal_saltmarsh_harbor'));
    assert.ok(links.includes('coastal_harbor'));
  }

  const loaded = await pack.load();
  assert.equal(loaded.instances.length, 4);
  loaded.dispose();
  assert.equal(loaded.disposed, true);

  const registry = new WorldContentRegistry();
  const count = pack.registerInto(registry);
  assert.equal(count, 4);
});

test('all 4 coastal maritime assets satisfy geometry, grounding, dimension, draw-call, and material contracts', () => {
  for (const spec of EXPECTED_SPECS) {
    const entry = ENTRIES.find((e) => e.id === spec.id);
    assert.ok(entry, `missing entry ${spec.id}`);

    const h0 = entry.buildVisual({ lodLevel: 0 });
    const h1 = entry.buildVisual({ lodLevel: 1 });
    assert.ok(h0 && h0.object3D, `${spec.id} missing object3D`);
    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.equal(h0.stats.hasBakedAO, true);
    assert.ok(h0.stats.vertexCount >= spec.minVerts, `${spec.id} too few vertices: ${h0.stats.vertexCount}`);
    assert.ok(h0.stats.triangleCount > 0, `${spec.id} has no triangles`);
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 22, `${spec.id} drawCalls out of range: ${h0.stats.drawCalls}`);
    assert.ok(h0.stats.aoModulatedVertexRatio > 0.2, `${spec.id} AO ratio too low: ${h0.stats.aoModulatedVertexRatio}`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${spec.id} invalid LOD1 vertex reduction`);

    // Grounded yMin near 0 at both LOD0 and LOD1
    assert.ok(Math.abs(h0.bounds.min.y) <= 0.001, `${spec.id} LOD0 yMin not grounded: ${h0.bounds.min.y}`);
    assert.ok(Math.abs(h1.bounds.min.y) <= 0.001, `${spec.id} LOD1 yMin not grounded: ${h1.bounds.min.y}`);

    // Realistic world dimensions matching brief
    const sizeX = h0.bounds.max.x - h0.bounds.min.x;
    const sizeZ = h0.bounds.max.z - h0.bounds.min.z;
    const sizeY = h0.bounds.max.y - h0.bounds.min.y;
    assert.ok(Math.abs(sizeX - spec.targetSizeM[0]) <= spec.tolM, `${spec.id} X ${sizeX.toFixed(3)}m vs ${spec.targetSizeM[0]}m`);
    assert.ok(Math.abs(sizeZ - spec.targetSizeM[1]) <= spec.tolM, `${spec.id} Z ${sizeZ.toFixed(3)}m vs ${spec.targetSizeM[1]}m`);
    assert.ok(Math.abs(sizeY - spec.targetSizeM[2]) <= spec.tolM, `${spec.id} Y ${sizeY.toFixed(3)}m vs ${spec.targetSizeM[2]}m`);

    // Strict pack-index vs built-bounds sync check
    for (const axis of ['x', 'y', 'z']) {
      assert.ok(Math.abs(entry.bounds.min[axis] - h0.bounds.min[axis]) <= 0.01, `${spec.id} min.${axis} mismatch`);
      assert.ok(Math.abs(entry.bounds.max[axis] - h0.bounds.max[axis]) <= 0.01, `${spec.id} max.${axis} mismatch`);
    }

    // Strict buffers & canonical semantic materials check (ZERO matte_voxel)
    for (const buf of h0.object3D.buffers) {
      assert.ok(!/matte/i.test(buf.materialKey), `${spec.id} emitted forbidden matte material: ${buf.materialKey}`);
      assert.ok(CANONICAL_MATERIAL_KEYS.has(buf.materialKey), `${spec.id} emitted non-canonical material: ${buf.materialKey}`);
      assert.equal(buf.positions.length, buf.vertexCount * 3);
      assert.equal(buf.normals.length, buf.vertexCount * 3);
      assert.equal(buf.colors.length, buf.vertexCount * 3);
      for (let i = 0; i < buf.positions.length; i += 1) {
        assert.ok(Number.isFinite(buf.positions[i]), `${spec.id} non-finite position`);
        assert.ok(Number.isFinite(buf.normals[i]), `${spec.id} non-finite normal`);
        assert.ok(Number.isFinite(buf.colors[i]), `${spec.id} non-finite color`);
      }
      for (let i = 0; i < buf.indices.length; i += 1) {
        assert.ok(buf.indices[i] < buf.vertexCount, `${spec.id} index out of bounds`);
      }
    }

    // Strict closed atomicSpec keys & zero pre-baked static water
    assert.ok(Array.isArray(entry.fluidContainers) && entry.fluidContainers.length === 0);
    if (entry.atomicSpec) {
      const allowed = new Set(['version', 'ports', 'item']);
      for (const k of Object.keys(entry.atomicSpec)) {
        assert.ok(allowed.has(k), `${spec.id} atomicSpec has disallowed key: ${k}`);
      }
    }

    // Idempotent dispose
    h0.dispose();
    h0.dispose();
    assert.equal(h0.disposed, true);
    h1.dispose();
  }
});

test('pack source hygiene: zero three imports, zero spaced middots, zero Unicode emoji', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.equal(files.length, 5);
  for (const fname of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, fname), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(src), `${fname} must not import three`);
    assert.ok(!src.includes(SPACED_MIDDOT), `${fname} contains forbidden spaced middot`);
    assert.ok(!EMOJI_RE.test(src), `${fname} contains forbidden Unicode emoji`);
  }
});
