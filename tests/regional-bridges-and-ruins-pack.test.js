import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { ASSET_PACK_DOMAINS, validateAssetPackDescriptor } from '../src/contracts/validators.js';
import { normalizeSurfaceSpan } from '../src/physics/SpatialWorld.js';
import {
  BRIDGE_RUIN_BIOME_LINKS,
  ENTRIES,
  PACK_DOMAIN,
  PACK_ID,
  PACK_VERSION,
  pack,
} from '../src/content/packs/settlement_layouts/regional_bridges_and_ruins/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(
  __dirname,
  '../src/content/packs/settlement_layouts/regional_bridges_and_ruins'
);
const ATLAS_PATH = path.resolve(__dirname, '../godot/data/world_atlas_v1.json');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');
const SEMANTIC_TABLE_PATH = path.resolve(
  __dirname,
  '../docs/architecture_research/semantic_material_table.json'
);

const EXPECTED_SPECS = {
  brg_emeraldbough_living_root_bridge: {
    atlasBeltId: 'silverwoods',
    subBiome: 'ancient_dense_pinewood',
    polityId: 'concord_emerald_bough',
    w: [8.2, 9.0],
    d: [2.9, 3.5],
    h: [3.1, 3.7],
    minSpans: 5,
  },
  brg_copperanvil_riveted_iron_truss_bridge: {
    atlasBeltId: 'copper_uplands',
    subBiome: 'highland_windswept_larch',
    polityId: 'commonwealth_copperanvil',
    w: [8.8, 9.6],
    d: [3.3, 4.0],
    h: [3.9, 4.5],
    minSpans: 3,
  },
  brg_desert_canyon_rope_suspension_span: {
    atlasBeltId: 'red_mesa',
    subBiome: 'amber_canyon_badlands',
    polityId: 'neutral_steppe_nomad_khanate',
    w: [8.4, 9.2],
    d: [2.5, 3.1],
    h: [3.3, 3.9],
    minSpans: 5,
  },
  ruin_astral_shattered_observatory_dome: {
    atlasBeltId: 'silverwoods',
    subBiome: 'ancient_dense_pinewood',
    polityId: 'neutral_astral_monastic_order',
    w: [7.5, 8.2],
    d: [7.5, 8.2],
    h: [6.1, 6.8],
    minSpans: 3,
  },
};

const REQUIRED_BIOME_TARGETS = [
  'ancient_dense_pinewood',
  'silverwoods',
  'copper_uplands',
  'amber_canyon_badlands',
  'highland_windswept_larch',
];

const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const FORBIDDEN_MATTE_KEY = ['matte', 'voxel'].join('_');
const FORBIDDEN_FLUID_KEYS = new Set(['water', 'water_surface', 'water_surface_jet', 'brine', 'oil', 'magma']);

test('pack_regional_bridges_and_ruins passes validateAssetPackDescriptor and covers all target biomes', async () => {
  assert.equal(PACK_ID, 'pack_regional_bridges_and_ruins');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN), `Invalid PACK_DOMAIN: ${PACK_DOMAIN}`);
  assert.equal(PACK_DOMAIN, 'settlement_layouts');
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, PACK_DOMAIN);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(ENTRIES.length, 4);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(validation.ok, true, `Pack validation failed: ${JSON.stringify(validation.errors, null, 2)}`);
  assert.equal(validation.errors.length, 0);

  const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
  const beltIds = new Set(atlas.belts.map((b) => b.id));
  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));

  const coveredTargets = new Set();
  assert.deepEqual(Object.keys(BRIDGE_RUIN_BIOME_LINKS).sort(), Object.keys(EXPECTED_SPECS).sort());

  for (const [id, spec] of Object.entries(EXPECTED_SPECS)) {
    const link = BRIDGE_RUIN_BIOME_LINKS[id];
    assert.ok(link, `Missing BRIDGE_RUIN_BIOME_LINKS entry for ${id}`);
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
    assert.ok(coveredTargets.has(target), `Required biome target "${target}" not covered by BRIDGE_RUIN_BIOME_LINKS`);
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

test('all 4 landmarks build cleanly with finite buffers, yMin=0 LOD0/LOD1, zero pruned, <=2% drift, <=16 drawCalls, canonical materials, and walkable SurfaceSpans', () => {
  const semTable = JSON.parse(fs.readFileSync(SEMANTIC_TABLE_PATH, 'utf8'));
  const canonicalKeys = new Set(semTable.materials.map((m) => m.key));
  canonicalKeys.delete(FORBIDDEN_MATTE_KEY);

  const seenIds = new Set();

  for (const entry of ENTRIES) {
    assert.ok(EXPECTED_SPECS[entry.id], `Unexpected entry id: ${entry.id}`);
    seenIds.add(entry.id);
    const spec = EXPECTED_SPECS[entry.id];
    assert.equal(entry.biomeId, spec.subBiome);
    assert.equal(entry.atlasBeltId, spec.atlasBeltId);
    assert.equal(entry.polityId, spec.polityId);
    assert.equal(entry.craftTier, 'v3_mastercraft');
    assert.equal(entry.hasBakedAO, true);

    assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= spec.minSpans);
    for (const rawSpan of entry.surfaceSpans) {
      const normalized = normalizeSurfaceSpan(rawSpan);
      assert.ok(Number.isFinite(normalized.topY), `${entry.id} span topY not finite`);
      assert.equal(rawSpan.walkable, true, `${entry.id} span must be marked walkable`);
    }

    const handle = entry.buildVisual({ lodLevel: 0 });
    assert.ok(handle && handle.object3D, `${entry.id} must return handle with object3D`);
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.equal(handle.prunedFloatingVoxels, 0, `${entry.id} pruned ${handle.prunedFloatingVoxels} floating voxels`);
    assert.ok(Array.isArray(handle.surfaceSpans) && handle.surfaceSpans.length >= spec.minSpans);

    const { buffers } = handle.object3D;
    assert.ok(Array.isArray(buffers) && buffers.length > 0, `${entry.id} must emit non-empty buffers`);
    assert.ok(buffers.length <= 16, `${entry.id} drawCalls ${buffers.length} exceeds <= 16`);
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
      assert.notEqual(buf.materialKey, FORBIDDEN_MATTE_KEY, `${entry.id} emitted forbidden matte material`);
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
    assert.equal(lod1.prunedFloatingVoxels, 0, `${entry.id} LOD1 build pruned ${lod1.prunedFloatingVoxels} voxels`);
    lod1.dispose();
  }

  assert.equal(seenIds.size, Object.keys(EXPECTED_SPECS).length);
});

test('source files obey zero three imports, zero matte fallback, zero spaced middots, and zero emoji', () => {
  const packFiles = fs.readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .map((f) => path.join(PACK_DIR, f));

  assert.equal(packFiles.length, 5);
  const forbiddenRe = new RegExp(`\\b${FORBIDDEN_MATTE_KEY}\\b`);

  for (const filePath of [...packFiles, __filename]) {
    const src = fs.readFileSync(filePath, 'utf8');
    if (filePath !== __filename) {
      assert.equal(THREE_IMPORT_RE.test(src), false, `Forbidden three import in ${filePath}`);
      assert.equal(forbiddenRe.test(src), false, `Forbidden matte key in ${filePath}`);
    }
    assert.equal(src.includes(' \u00b7 '), false, `Forbidden spaced middot in ${filePath}`);
    assert.equal(EMOJI_RE.test(src), false, `Forbidden Unicode emoji in ${filePath}`);
  }
});
