/**
 * @file tests/enchanted-gardens-and-orchards-pack.test.js
 * Contract, grounding, LOD0/LOD1 connectivity, material integrity, bounds drift,
 * and source hygiene tests for `pack_enchanted_gardens_and_orchards`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { PackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { BiomeAndLandformBase } from '../src/registry/PolymorphicBaseClasses.js';
import { extractPackEntries } from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/flora/enchanted_gardens_and_orchards/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/flora/enchanted_gardens_and_orchards');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const FLUID_MAT_KEYS = new Set(['water', 'oil', 'magma']);

const EXPECTED_IDS = [
  'flr_palace_cherry_blossom_courtyard_tree',
  'flr_orchard_golden_apple_trellis_tree',
  'flr_silverwoods_moonflower_trellis_arch',
  'flr_desert_date_palm_oasis_cluster',
  'flr_abbey_medicinal_herb_planter_bed',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

function countSixConnectedComponents(grid) {
  const { dimX, dimY, dimZ, cells } = grid;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  const sy = dimX * dimZ;
  const sz = dimX;
  let componentCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    componentCount += 1;
    let head = 0;
    let tail = 0;
    visited[i] = 1;
    queue[tail++] = i;
    while (head < tail) {
      const cur = queue[head++];
      const y = (cur / sy) | 0;
      const rem = cur - y * sy;
      const z = (rem / sz) | 0;
      const x = rem - z * sz;
      if (x > 0 && cells[cur - 1] && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
      if (x + 1 < dimX && cells[cur + 1] && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
      if (z > 0 && cells[cur - sz] && !visited[cur - sz]) { visited[cur - sz] = 1; queue[tail++] = cur - sz; }
      if (z + 1 < dimZ && cells[cur + sz] && !visited[cur + sz]) { visited[cur + sz] = 1; queue[tail++] = cur + sz; }
      if (y > 0 && cells[cur - sy] && !visited[cur - sy]) { visited[cur - sy] = 1; queue[tail++] = cur - sy; }
      if (y + 1 < dimY && cells[cur + sy] && !visited[cur + sy]) { visited[cur + sy] = 1; queue[tail++] = cur + sy; }
    }
  }
  return componentCount;
}

test('source hygiene: exact files, zero three imports, zero middots, zero emoji, zero matte_voxel literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, ['gardensA.js', 'gardensB.js', 'index.js']);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    assert.ok(!content.includes('matte_voxel'), `forbidden matte_voxel literal found in ${file}`);
    assert.ok(!/['"](?:water|oil|magma)['"]/.test(content), `forbidden static fluid key found in ${file}`);
  }
});

test('pack descriptor exports, GARDEN_ORCHARD_LINKS, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_enchanted_gardens_and_orchards');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'flora');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.deepEqual([...packMod.PACK_BASE_CLASSES_USED], ['BiomeAndLandformBase']);
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 5);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );

  const links = packMod.GARDEN_ORCHARD_LINKS;
  const expectedBiomes = {
    flr_palace_cherry_blossom_courtyard_tree: ['wildflower_meadow', 'kingdom_morningstar'],
    flr_orchard_golden_apple_trellis_tree: ['wildflower_meadow', 'kingdom_morningstar'],
    flr_silverwoods_moonflower_trellis_arch: ['whispering_forest', 'concord_emerald_bough'],
    flr_desert_date_palm_oasis_cluster: ['amber_canyon_badlands', 'kingdom_greyharbor_south'],
    flr_abbey_medicinal_herb_planter_bed: ['wildflower_meadow', 'kingdom_morningstar'],
  };

  for (const [id, [biome, polityId]] of Object.entries(expectedBiomes)) {
    assert.ok(links[biome], `missing GARDEN_ORCHARD_LINKS biome entry for ${biome}`);
    assert.ok(links[biome].assetIds.includes(id), `${biome} link missing ${id}`);
    const meta = links[id];
    assert.ok(meta, `missing GARDEN_ORCHARD_LINKS asset entry for ${id}`);
    assert.ok(meta.targetSubBiomes.includes(biome), `${id} missing target biome ${biome}`);
    assert.equal(meta.polityId, polityId, `${id} polityId mismatch`);
    assert.ok(typeof meta.silhouetteRole === 'string' && meta.silhouetteRole.length > 0);
  }
});

test('PackLoader lazy loads and registers all 5 BiomeAndLandformBase entries', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './flora/enchanted_gardens_and_orchards/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_enchanted_gardens_and_orchards');
  assert.equal(record.entries.length, 5);

  const registeredBiomes = [];
  const mockWorldRegistry = {
    registerBiome(item) {
      assert.ok(item instanceof BiomeAndLandformBase);
      registeredBiomes.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 5);
  assert.deepEqual([...registeredBiomes].sort(), [...EXPECTED_IDS].sort());

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 garden & orchard assets: rawPruned === 0 & minY === 0 at LOD0 & LOD1, <= 2% drift, drawCalls <= 12, zero matte/fluids', () => {
  for (const entry of packMod.ENTRIES) {
    const scope = new ResourceScope(`test:${entry.id}`);
    let capturedGrid = null;
    const handle = entry.buildVisual({
      lodLevel: 0,
      scope,
      inspectGrid: (g) => {
        capturedGrid = g;
      },
    });

    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.equal(handle.dryShell, true);
    assert.deepEqual(handle.fluidContainers, []);
    assert.deepEqual(handle.fluidSources, []);
    assert.equal(handle.rawPruned, 0, `${entry.id} LOD0 pruned ${handle.rawPruned} floating voxels`);
    assert.equal(handle.object3D.userData.rawPruned, 0);
    assert.ok(capturedGrid, `${entry.id} did not invoke inspectGrid`);
    assert.equal(countSixConnectedComponents(capturedGrid), 1, `${entry.id} LOD0 has disconnected components`);

    // Verify LOD1 downsampled grid also has zero pruned voxels & 1 connected component!
    const lod1Grid = capturedGrid.downsample(2);
    const lod1Pruned = lod1Grid.pruneFloatingVoxels({ policy: 'ground' }).pruned;
    assert.equal(lod1Pruned, 0, `${entry.id} LOD1 pruned ${lod1Pruned} floating voxels`);
    assert.equal(countSixConnectedComponents(lod1Grid), 1, `${entry.id} LOD1 has disconnected components`);

    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 12, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 12`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} LOD0 minY must be 0, got ${handle.bounds.min.y}`);

    // Bounds match metadata within <= 2% drift
    for (const axis of ['x', 'y', 'z']) {
      const builtSpan = handle.bounds.max[axis] - handle.bounds.min[axis];
      const metaSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const drift = Math.abs(builtSpan - metaSpan) / Math.max(0.1, builtSpan);
      assert.ok(
        drift <= 0.02,
        `${entry.id} bounds drift on ${axis}: ${(drift * 100).toFixed(2)}% (built=${builtSpan.toFixed(4)}, meta=${metaSpan.toFixed(4)})`
      );
    }

    // Strictly canonical materials, zero matte_voxel, zero static fluids, finite buffers
    assert.equal(handle.object3D.buffers.length, handle.stats.drawCalls);
    for (const buf of handle.object3D.buffers) {
      assert.ok(!FLUID_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted forbidden fluid "${buf.materialKey}"`);
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }

    // Required signature materials per brief
    const matSet = new Set(handle.object3D.buffers.map((b) => b.materialKey));
    if (entry.id === 'flr_palace_cherry_blossom_courtyard_tree') {
      assert.ok(matSet.has('ashlar') && matSet.has('brass') && matSet.has('foliage'));
    }
    if (entry.id === 'flr_orchard_golden_apple_trellis_tree') {
      assert.ok(matSet.has('glaze') && matSet.has('thatch') && matSet.has('iron'));
    }
    if (entry.id === 'flr_silverwoods_moonflower_trellis_arch') {
      assert.ok(matSet.has('silk') && matSet.has('emissive_rune') && matSet.has('ashlar'));
    }
    if (entry.id === 'flr_desert_date_palm_oasis_cluster') {
      assert.ok(matSet.has('sand') && matSet.has('glaze') && matSet.has('ashlar') && !matSet.has('water'));
    }
    if (entry.id === 'flr_abbey_medicinal_herb_planter_bed') {
      assert.ok(matSet.has('ashlar') && matSet.has('brass') && matSet.has('silk'));
    }

    // Dual build() signature and LOD1 decimation + exact y = 0 grounding + zero matte/fluids
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 minY must be 0, got ${hLod1.bounds.min.y}`);
    assert.ok(hLod1.stats.drawCalls <= 12);
    for (const buf of hLod1.object3D.buffers) {
      assert.ok(!FLUID_MAT_KEYS.has(buf.materialKey));
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 non-canonical material "${buf.materialKey}"`);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} LOD1 non-finite float in ${buf.materialKey}`);
        }
      }
    }
    hLod1.dispose();

    // Idempotent scope disposal
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
