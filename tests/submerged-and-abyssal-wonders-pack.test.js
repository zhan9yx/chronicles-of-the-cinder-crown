/**
 * @file tests/submerged-and-abyssal-wonders-pack.test.js
 * Contract, grounding, connectivity, zero-pruning (LOD0 and downsampled LOD1),
 * bounds-drift, draw-call, material-integrity, dry-fluid-container, and hygiene
 * tests for `pack_submerged_and_abyssal_wonders` (4 geological and crystalline
 * biome wonders).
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
import * as packMod from '../src/content/packs/biomes/submerged_and_abyssal_wonders/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/biomes/submerged_and_abyssal_wonders');

const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const CANONICAL_SOLID_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && !FLUID_KEYS.has(k))
);

const EXPECTED_TARGETS = Object.freeze({
  wnd_coastal_giant_coral_amphitheater: 'coastal_saltmarsh_harbor',
  wnd_deepwell_split_amethyst_geode: 'underdark_mycelium_cavern',
  wnd_canyon_leviathan_rib_arch: 'amber_canyon_badlands',
  wnd_mistfen_petrified_spirit_root_arch: 'mistfen_willow_mire',
});
const EXPECTED_IDS = Object.keys(EXPECTED_TARGETS);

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

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, ['index.js', 'wonderPrimitives.js', 'wondersA.js', 'wondersB.js']);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    const codeOnly = content
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    assert.ok(!codeOnly.includes('matte_voxel'), `forbidden matte_voxel literal in ${file}`);
    assert.ok(!codeOnly.includes('unknown_solid'), `forbidden unknown_solid literal in ${file}`);
    assert.ok(!/['"](?:water|oil|magma)['"]/.test(codeOnly), `forbidden static fluid material key in ${file}`);
  }
});

test('pack descriptor exports, LANDFORM_BIOME_LINKS, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_submerged_and_abyssal_wonders');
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
  assert.equal(extracted.length, 4);
  assert.deepEqual(extracted.map((e) => e.id).sort(), [...EXPECTED_IDS].sort());

  const links = packMod.LANDFORM_BIOME_LINKS;
  for (const [id, biome] of Object.entries(EXPECTED_TARGETS)) {
    assert.ok(links[biome], `missing LANDFORM_BIOME_LINKS biome entry for ${biome}`);
    assert.ok(links[biome].assetIds.includes(id), `${biome} link missing ${id}`);
    const meta = links[id];
    assert.ok(meta, `missing LANDFORM_BIOME_LINKS asset entry for ${id}`);
    assert.ok(meta.targetSubBiomes.includes(biome), `${id} missing target biome ${biome}`);
    assert.equal(meta.forbidStaticWater, true, `${id} must enforce forbidStaticWater: true`);
    assert.ok(typeof meta.silhouetteRole === 'string' && meta.silhouetteRole.length > 0);
  }
  assert.equal(links.wnd_coastal_giant_coral_amphitheater.dryBasinGlaze, true);
});

test('PackLoader lazy loads and registers all 4 BiomeAndLandformBase wonders', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './biomes/submerged_and_abyssal_wonders/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_submerged_and_abyssal_wonders');
  assert.equal(record.entries.length, 4);

  const registeredBiomes = [];
  const mockWorldRegistry = {
    registerBiome(item) {
      assert.ok(item instanceof BiomeAndLandformBase);
      registeredBiomes.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 4);
  assert.deepEqual([...registeredBiomes].sort(), [...EXPECTED_IDS].sort());

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 4 wonders: rawPruned === 0 at LOD0 & downsampled LOD1, single component, minY === 0, <= 2% bounds drift, drawCalls <= 12, canonical solid materials', () => {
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
    assert.equal(handle.forbidStaticWater, true);
    assert.equal(handle.rawPruned, 0, `${entry.id} had LOD0 rawPruned=${handle.rawPruned}`);
    assert.equal(handle.prunedFloatingVoxels.pruned, 0, `${entry.id} prunedFloatingVoxels=${handle.prunedFloatingVoxels.pruned}`);
    assert.ok(capturedGrid, `${entry.id} did not invoke inspectGrid`);
    assert.equal(countSixConnectedComponents(capturedGrid), 1, `${entry.id} has multiple disconnected LOD0 components`);
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.distinctColorCount >= 16, `${entry.id} has too few distinct colors: ${handle.stats.distinctColorCount}`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 12, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 12`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} LOD0 minY=${handle.bounds.min.y} !== 0`);
    assert.equal(entry.voxelSizeMeters, 0.05);

    if (entry.id === 'wnd_coastal_giant_coral_amphitheater') {
      assert.equal(entry.fluidContainers.length, 2);
      assert.equal(handle.fluidContainers.length, 2);
      for (const fc of handle.fluidContainers) {
        assert.equal(fc.initialMass, 0);
        assert.equal(fc.dryShell, true);
        assert.equal(fc.forbidStaticWater, true);
      }
    } else {
      assert.deepEqual(entry.fluidContainers, []);
      assert.deepEqual(handle.fluidContainers, []);
    }

    // Check descriptor metadata bounds vs built LOD0 bounds
    for (const axis of ['x', 'y', 'z']) {
      const builtSpan = handle.bounds.max[axis] - handle.bounds.min[axis];
      const metaSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const drift = Math.abs(builtSpan - metaSpan) / Math.max(0.1, builtSpan);
      assert.ok(
        drift <= 0.02,
        `${entry.id} metadata bounds drift on ${axis}: ${(drift * 100).toFixed(2)}% (built=${builtSpan}, meta=${metaSpan})`
      );
    }

    assert.equal(handle.object3D.buffers.length, handle.stats.drawCalls);
    for (const buf of handle.object3D.buffers) {
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} emitted forbidden fluid material "${buf.materialKey}"`);
      assert.ok(CANONICAL_SOLID_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }

    // Downsampled LOD1 connectivity and zero-pruning gate
    const g1 = capturedGrid.downsample(2);
    const prune1 = g1.pruneFloatingVoxels({ policy: 'ground' });
    assert.equal(prune1.pruned, 0, `${entry.id} downsampled LOD1 had pruned=${prune1.pruned}`);
    assert.equal(countSixConnectedComponents(g1), 1, `${entry.id} downsampled LOD1 has multiple disconnected components`);

    const matSet = new Set(handle.object3D.buffers.map((b) => b.materialKey));
    if (entry.id === 'wnd_coastal_giant_coral_amphitheater') {
      for (const mk of ['stone', 'ashlar', 'plaster', 'glaze', 'foliage', 'sand', 'emissive_rune']) {
        assert.ok(matSet.has(mk), `${entry.id} missing required material "${mk}"`);
      }
    }
    if (entry.id === 'wnd_deepwell_split_amethyst_geode') {
      for (const mk of ['stone', 'ashlar', 'plaster', 'glaze', 'emissive_rune', 'soil']) {
        assert.ok(matSet.has(mk), `${entry.id} missing required material "${mk}"`);
      }
    }
    if (entry.id === 'wnd_canyon_leviathan_rib_arch') {
      for (const mk of ['stone', 'ashlar', 'plaster', 'sand', 'foliage', 'timber', 'endgrain']) {
        assert.ok(matSet.has(mk), `${entry.id} missing required material "${mk}"`);
      }
    }
    if (entry.id === 'wnd_mistfen_petrified_spirit_root_arch') {
      for (const mk of ['stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'emissive_rune', 'soil', 'plaster']) {
        assert.ok(matSet.has(mk), `${entry.id} missing required material "${mk}"`);
      }
    }

    // Dual build() signature, LOD1 decimation, grounding, bounds drift <= 2.0%, and emissive survival
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${hLod1.bounds.min.y} !== 0`);
    assert.ok(hLod1.stats.drawCalls > 0 && hLod1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${hLod1.stats.drawCalls}`);

    for (const axis of ['x', 'y', 'z']) {
      const s0 = handle.bounds.max[axis] - handle.bounds.min[axis];
      const s1 = hLod1.bounds.max[axis] - hLod1.bounds.min[axis];
      const drift = Math.abs(s1 - s0) / Math.max(0.1, s0);
      assert.ok(
        drift <= 0.02,
        `${entry.id} LOD0->LOD1 bounds drift on ${axis}: ${(drift * 100).toFixed(2)}% (lod0=${s0}, lod1=${s1})`
      );
    }

    const lod1Mats = new Set(hLod1.object3D.buffers.map((b) => b.materialKey));
    if (entry.id !== 'wnd_canyon_leviathan_rib_arch') {
      assert.ok(lod1Mats.has('emissive_rune'), `${entry.id} lost emissive_rune at LOD1`);
    }

    for (const buf of hLod1.object3D.buffers) {
      assert.ok(!FLUID_KEYS.has(buf.materialKey));
      assert.ok(CANONICAL_SOLID_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 non-canonical material "${buf.materialKey}"`);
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
