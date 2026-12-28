/**
 * @file tests/shipwrecks-and-sea-stacks-pack.test.js
 * Contract, geometry integrity, grounding (LOD0 & LOD1), rawPruned === 0 (LOD0 & LOD1),
 * <= 2% bounds drift, drawCalls <= 12, honest clear openings, walkable SurfaceSpans,
 * canonical semantic material hygiene (zero matte_voxel, zero static fluids), and
 * source hygiene verification for `pack_shipwrecks_and_sea_stacks`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  ASSET_PACK_DOMAINS,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import semanticTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { normalizeSurfaceSpan } from '../src/physics/SpatialWorld.js';
import { ArchitecturalBuildingBase, WorldContentRegistry } from '../src/registry/PolymorphicBaseClasses.js';
import pack, {
  PACK_ID,
  PACK_VERSION,
  PACK_DOMAIN,
  SHIPWRECK_BIOME_LINKS,
  ENTRIES,
  buildAtomicBuffers,
} from '../src/content/packs/maritime/shipwrecks_and_sea_stacks/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PACK_DIR = path.resolve(__dirname, '../src/content/packs/maritime/shipwrecks_and_sea_stacks');
const RULES_PATH = path.resolve(__dirname, '../godot/data/full_catalog_biome_rules.json');

const CANONICAL_MAT_KEYS = new Set(semanticTable.materials.map((m) => m.key));
const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);

const EXPECTED_SETPIECES = [
  {
    id: 'mar_beached_galleon_stern_wreck',
    polityId: 'black_sail_brotherhood',
    targetSizeM: { x: 7.2, y: 5.4, z: 4.8 },
    minVerts: 80000,
    minMats: 11,
    minSpans: 4,
    clearCheck: null,
  },
  {
    id: 'mar_sea_stack_arch_and_tide_shrine',
    polityId: 'kingdom_greyharbor_south',
    targetSizeM: { x: 6.4, y: 6.0, z: 4.2 },
    minVerts: 80000,
    minMats: 11,
    minSpans: 4,
    clearCheck: { x0: 50, x1: 86, y0: 10, y1: 52, z0: 22, z1: 70, label: 'central sea arch (>=1.85m)' },
  },
  {
    id: 'mar_harbor_chain_boom_watchtower',
    polityId: 'kingdom_greyharbor_south',
    targetSizeM: { x: 5.2, y: 6.6, z: 5.2 },
    minVerts: 60000,
    minMats: 11,
    minSpans: 4,
    clearCheck: { x0: 30, x1: 48, y0: 17, y1: 45, z0: 59, z1: 68, label: 'guard doorway (>=0.95m)' },
  },
  {
    id: 'mar_blacksail_smuggler_cliff_vault',
    polityId: 'black_sail_brotherhood',
    targetSizeM: { x: 6.2, y: 5.2, z: 4.8 },
    minVerts: 80000,
    minMats: 11,
    minSpans: 4,
    clearCheck: { x0: 54, x1: 78, y0: 6, y1: 44, z0: 54, z1: 72, label: 'vault plank gate (>=1.25m)' },
  },
];

const SPACED_MIDDOT = ' \u00b7 ';
const EMOJI_RE = /\p{Extended_Pictographic}/u;
const THREE_IMPORT_RE = /(?:from\s+['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\))/;

function assertFiniteArray(arr, label) {
  assert.ok(arr && arr.length > 0, `${label} must be non-empty`);
  for (let i = 0; i < arr.length; i += 1) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] must be finite`);
  }
}

test('pack metadata, SHIPWRECK_BIOME_LINKS, validateAssetPackDescriptor, load, and registerInto pass cleanly', async () => {
  assert.equal(PACK_ID, 'pack_shipwrecks_and_sea_stacks');
  assert.equal(PACK_VERSION, '1.0.0');
  assert.equal(PACK_DOMAIN, 'maritime');
  assert.ok(ASSET_PACK_DOMAINS.includes(PACK_DOMAIN));
  assert.equal(pack.contractVersion, CONTRACT_VERSION);
  assert.equal(pack.packId, PACK_ID);
  assert.equal(pack.packVersion, PACK_VERSION);
  assert.equal(pack.domain, 'maritime');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.forbidStaticWater, true);
  assert.equal(ENTRIES.length, 4);
  assert.deepEqual(ENTRIES.map((e) => e.id), EXPECTED_SETPIECES.map((s) => s.id));

  const rules = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));
  assert.ok(rules.sub_biomes.coastal_saltmarsh_harbor, 'coastal_saltmarsh_harbor missing from biome rules');

  for (const s of EXPECTED_SETPIECES) {
    const link = SHIPWRECK_BIOME_LINKS[s.id];
    assert.ok(link, `missing SHIPWRECK_BIOME_LINKS.${s.id}`);
    assert.equal(link.biomeId, 'coastal_saltmarsh_harbor');
    assert.equal(link.polityId, s.polityId);
    assert.equal(link.factionId, s.polityId);
  }

  const report = validateAssetPackDescriptor(pack);
  assert.equal(report.ok, true, `validateAssetPackDescriptor errors: ${JSON.stringify(report.errors)}`);
  assert.equal(report.errors.length, 0);

  const loaded = await pack.load();
  assert.equal(loaded.packId, PACK_ID);
  assert.equal(loaded.instances.length, 4);
  for (const inst of loaded.instances) {
    assert.ok(inst instanceof ArchitecturalBuildingBase);
    assert.equal(inst.forbidStaticWater, true);
  }
  loaded.dispose();
  assert.equal(loaded.disposed, true);

  const registry = new WorldContentRegistry();
  const count = pack.registerInto(registry);
  assert.equal(count, 4);
});

test('all 4 shipwreck/sea-stack setpieces satisfy grounding, rawPruned===0 at LOD0 & LOD1, <=2% drift, drawCalls<=12, honest clearances, walkable SurfaceSpans, zero matte & zero static fluids', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let pruneEvents = [];
  VoxelCraftGrid.prototype.pruneFloatingVoxels = function patchedPrune(opts) {
    const res = origPrune.call(this, opts);
    pruneEvents.push({ dims: [this.dimX, this.dimY, this.dimZ], pruned: res.pruned, kept: res.kept });
    return res;
  };

  try {
    for (const s of EXPECTED_SETPIECES) {
      const entry = ENTRIES.find((e) => e.id === s.id);
      assert.ok(entry, `missing entry ${s.id}`);
      assert.equal(entry.category, 'complex');
      assert.equal(entry.baseClass, 'ArchitecturalBuildingBase');
      assert.equal(entry.forbidStaticWater, true);
      assert.equal(entry.buildingMeta.forbidStaticWater, true);
      assert.ok(entry.buildingMeta.doorClearWidthM >= 0.95, `${s.id} doorClearWidthM < 0.95`);
      assert.ok(Array.isArray(entry.surfaceSpans) && entry.surfaceSpans.length >= s.minSpans);
      for (const span of entry.surfaceSpans) {
        const norm = normalizeSurfaceSpan(span);
        assert.ok(Number.isFinite(norm.topY), `${s.id} span topY finite`);
        assert.equal(span.walkable, true, `${s.id} span must be walkable`);
      }

      pruneEvents = [];
      let capturedGrid = null;
      const h0 = entry.buildVisual({
        lodLevel: 0,
        inspectGrid: (g) => { capturedGrid = g; },
      });
      assert.ok(h0 && h0.object3D, `${s.id} missing object3D`);
      assert.equal(h0.craftTier, 'v3_mastercraft');
      assert.equal(h0.stats.hasBakedAO, true);
      assert.equal(h0.forbidStaticWater, true);
      assert.ok(capturedGrid, `${s.id} must pass root grid to inspectGrid`);

      assert.ok(pruneEvents.length >= 2, `${s.id} must run LOD0 and LOD1 prune checks`);
      assert.equal(pruneEvents[0].pruned, 0, `${s.id} LOD0 rawPruned must be 0, got ${pruneEvents[0].pruned}`);
      assert.equal(pruneEvents[1].pruned, 0, `${s.id} LOD1 rawPruned must be 0, got ${pruneEvents[1].pruned}`);
      assert.equal(h0.stats.prunedFloatingVoxels, 0, `${s.id} stats.prunedFloatingVoxels must be 0`);
      assert.equal(h0.stats.lod1PrunedFloatingVoxels, 0, `${s.id} stats.lod1PrunedFloatingVoxels must be 0`);

      if (s.clearCheck) {
        const { x0, x1, y0, y1, z0, z1, label } = s.clearCheck;
        let blocked = 0;
        for (let z = z0; z <= z1; z += 1) {
          for (let y = y0; y <= y1; y += 1) {
            for (let x = x0; x <= x1; x += 1) {
              if (capturedGrid.isSolid(x, y, z)) blocked += 1;
            }
          }
        }
        assert.equal(blocked, 0, `${s.id} ${label} blocked by ${blocked} cells`);
      }

      const h1 = entry.buildVisual({ lodLevel: 1 });
      assert.ok(h1 && h1.object3D, `${s.id} LOD1 missing object3D`);

      const atomic = buildAtomicBuffers(s.id, { lodLevel: 0 });
      assert.ok(Array.isArray(atomic.buffers) && atomic.buffers.length > 0);
      assert.ok(atomic.buffers.length <= 12, `${s.id} drawCalls ${atomic.buffers.length} must be <= 12`);
      assert.ok(atomic.buffers.length >= s.minMats, `${s.id} expected >= ${s.minMats} materials, got ${atomic.buffers.length}`);
      assert.ok(h0.stats.drawCalls <= 12, `${s.id} handle drawCalls ${h0.stats.drawCalls} must be <= 12`);

      for (const mk of atomic.voxelGrid.materialKeys) {
        assert.ok(CANONICAL_MAT_KEYS.has(mk), `${s.id} non-canonical materialKey "${mk}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(mk), false, `${s.id} forbidden materialKey "${mk}"`);
      }

      let totalVerts = 0;
      let totalTris = 0;
      for (const buf of atomic.buffers) {
        assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${s.id} buffer non-canonical "${buf.materialKey}"`);
        assert.equal(FORBIDDEN_MAT_KEYS.has(buf.materialKey), false, `${s.id} buffer forbidden "${buf.materialKey}"`);
        assertFiniteArray(buf.positions, `${s.id}.${buf.materialKey}.positions`);
        assertFiniteArray(buf.normals, `${s.id}.${buf.materialKey}.normals`);
        assertFiniteArray(buf.colors, `${s.id}.${buf.materialKey}.colors`);
        assertFiniteArray(buf.indices, `${s.id}.${buf.materialKey}.indices`);

        const vCount = buf.positions.length / 3;
        assert.equal(buf.normals.length, buf.positions.length);
        assert.equal(buf.colors.length, buf.positions.length);
        assert.equal(buf.indices.length % 3, 0);
        for (let i = 0; i < buf.indices.length; i += 1) {
          assert.ok(buf.indices[i] < vCount, `${s.id}.${buf.materialKey} index out of bounds`);
        }
        totalVerts += vCount;
        totalTris += buf.indices.length / 3;
      }

      assert.ok(totalVerts >= s.minVerts, `${s.id} LOD0 verts ${totalVerts} below ${s.minVerts}`);
      assert.ok(totalTris > 0, `${s.id} has no triangles`);
      assert.ok(h0.stats.aoModulatedVertexRatio > 0.25, `${s.id} AO ratio too low: ${h0.stats.aoModulatedVertexRatio}`);
      assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < totalVerts, `${s.id} invalid LOD1 reduction`);

      assert.ok(Math.abs(h0.bounds.min.y) <= 0.001, `${s.id} LOD0 min.y must be 0, got ${h0.bounds.min.y}`);
      assert.ok(Math.abs(h1.bounds.min.y) <= 0.001, `${s.id} LOD1 min.y must be 0, got ${h1.bounds.min.y}`);

      for (const axis of ['x', 'y', 'z']) {
        const declaredSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
        const builtSpan = h0.bounds.max[axis] - h0.bounds.min[axis];
        const relDrift = Math.abs(builtSpan - declaredSpan) / Math.max(0.001, declaredSpan);
        assert.ok(relDrift <= 0.02, `${s.id} ${axis} span drift ${(relDrift * 100).toFixed(2)}% > 2%`);
        const briefDrift = Math.abs(builtSpan - s.targetSizeM[axis]) / s.targetSizeM[axis];
        assert.ok(briefDrift <= 0.02, `${s.id} ${axis} size ${builtSpan.toFixed(3)}m vs target ${s.targetSizeM[axis]}m`);
      }

      assert.ok(Array.isArray(entry.fluidContainers) && entry.fluidContainers.length === 0);
      assert.ok(Array.isArray(entry.fluidSources) && entry.fluidSources.length === 0);
      if (entry.atomicSpec) {
        const allowed = new Set(['version', 'ports', 'item']);
        for (const k of Object.keys(entry.atomicSpec)) {
          assert.ok(allowed.has(k), `${s.id} atomicSpec has disallowed key: ${k}`);
        }
      }

      h0.dispose();
      h0.dispose();
      assert.equal(h0.disposed, true);
      h1.dispose();
    }
  } finally {
    VoxelCraftGrid.prototype.pruneFloatingVoxels = origPrune;
  }
});

test('source hygiene: zero three imports, zero spaced middots, zero Unicode emoji, zero matte references', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.equal(files.length, 5);
  const matteRe = new RegExp(`\\b${['matte', 'voxel'].join('_')}\\b`);
  for (const fname of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, fname), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `${fname} must not import three`);
    assert.equal(matteRe.test(src), false, `${fname} must not reference matte material`);
    assert.equal(src.includes(SPACED_MIDDOT), false, `${fname} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(src), false, `${fname} must not contain Unicode emoji`);
  }
});
