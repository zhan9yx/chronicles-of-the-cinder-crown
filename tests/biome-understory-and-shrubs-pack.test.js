/**
 * @file tests/biome-understory-and-shrubs-pack.test.js
 * Contract, grounding, connectivity, material integrity, and hygiene tests for
 * `pack_biome_understory_and_shrubs` (5 ecological sub-biome understory clusters).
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
import * as packMod from '../src/content/packs/flora/biome_understory_and_shrubs/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/flora/biome_understory_and_shrubs');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  'flr_und_oldgrowth_fern_and_shelf_log',
  'flr_und_mistfen_glow_reed_tussock',
  'flr_und_badlands_saguaro_and_agave',
  'flr_und_alpine_krummholz_juniper_mat',
  'flr_und_cinder_bramble_and_ember_cap',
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

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.equal(files.length, 6, 'expected index.js + 5 understory cluster modules');

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    assert.ok(!content.includes('matte_voxel'), `forbidden matte_voxel reference found in ${file}`);
  }
});

test('pack descriptor exports, UNDERSTORY_SUB_BIOME_LINKS, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_biome_understory_and_shrubs');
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

  const links = packMod.UNDERSTORY_SUB_BIOME_LINKS;
  assert.equal(Object.keys(links).length, 5);
  for (const id of EXPECTED_IDS) {
    const meta = links[id];
    assert.ok(meta, `missing UNDERSTORY_SUB_BIOME_LINKS for ${id}`);
    assert.ok(Array.isArray(meta.targetSubBiomes) && meta.targetSubBiomes.length >= 1);
    assert.ok(typeof meta.groundLayerClass === 'string' && meta.groundLayerClass.length > 0);
    assert.equal(meta.elevationRangeM.length, 2);
    assert.ok(meta.elevationRangeM[0] < meta.elevationRangeM[1]);
    assert.ok(meta.groundDuffSignature && typeof meta.groundDuffSignature.turfDuffBlend === 'number');
  }
  assert.ok(links.flr_und_oldgrowth_fern_and_shelf_log.targetSubBiomes.includes('ancient_dense_pinewood'));
  assert.ok(links.flr_und_mistfen_glow_reed_tussock.targetSubBiomes.includes('mistfen_willow_mire'));
  assert.ok(links.flr_und_badlands_saguaro_and_agave.targetSubBiomes.includes('amber_canyon_badlands'));
  assert.ok(links.flr_und_badlands_saguaro_and_agave.targetSubBiomes.includes('red_mesa'));
  assert.ok(links.flr_und_alpine_krummholz_juniper_mat.targetSubBiomes.includes('alpine_frost_ridge'));
  assert.ok(links.flr_und_alpine_krummholz_juniper_mat.targetSubBiomes.includes('highland_windswept_larch'));
  assert.ok(links.flr_und_cinder_bramble_and_ember_cap.targetSubBiomes.includes('cinder_charred_thicket'));
});

test('PackLoader lazy loads and registers all 5 BiomeAndLandformBase understory clusters', async () => {
  const registry = new PackRegistry();
  assert.equal(registry.has(packMod.PACK_ID), true, 'pack_biome_understory_and_shrubs must be registered in default manifest.json');
  registry.registerManifestEntry(
    {
      packId: packMod.PACK_ID,
      domain: packMod.PACK_DOMAIN,
      packVersion: packMod.PACK_VERSION,
      modulePath: './flora/biome_understory_and_shrubs/index.js',
      baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
      polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
      enabled: true,
      loader: async () => packMod,
    },
    { override: true }
  );

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_biome_understory_and_shrubs');
  assert.equal(record.entries.length, 5);

  const biomes = [];
  const mockWorldRegistry = {
    registerBiome(item) {
      assert.ok(item instanceof BiomeAndLandformBase);
      biomes.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 5);
  assert.deepEqual([...biomes].sort(), [...EXPECTED_IDS].sort());

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 understory clusters build cleanly: minY === 0 at LOD0 & LOD1, single component, <= 2% drift, drawCalls <= 12, zero matte_voxel', () => {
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
    assert.ok(capturedGrid, `${entry.id} did not invoke inspectGrid`);
    assert.equal(countSixConnectedComponents(capturedGrid), 1, `${entry.id} has floating detached voxel components`);
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 12, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 12`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} LOD0 minY must be 0, got ${handle.bounds.min.y}`);

    // Ensure metadata bounds match measured runtime bounds within <= 2% drift
    for (const axis of ['x', 'y', 'z']) {
      const builtSpan = handle.bounds.max[axis] - handle.bounds.min[axis];
      const metaSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const drift = Math.abs(builtSpan - metaSpan) / Math.max(0.1, builtSpan);
      assert.ok(drift <= 0.02, `${entry.id} bounds drift on ${axis}: ${drift}`);
    }

    // Verify zero matte_voxel, strictly canonical solid materials, and finite buffers
    assert.equal(handle.object3D.buffers.length, handle.stats.drawCalls);
    for (const buf of handle.object3D.buffers) {
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }

    // Dual build() signature and LOD1 decimation + exact y = 0 grounding
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 minY must be 0, got ${hLod1.bounds.min.y}`);
    hLod1.dispose();

    // Idempotent scope disposal
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
