/**
 * @file tests/sacred-groves-and-biome-trees-pack.test.js
 * Contract, grounding, 6-connectivity, zero-pruning, LOD0/LOD1 bounds-drift,
 * snow/glaze/emissive LOD1 survival, draw-call, material-integrity, dry-shell,
 * and source-hygiene tests for `pack_sacred_groves_and_biome_trees` (6 hero trees).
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
import * as packMod from '../src/content/packs/flora/sacred_groves_and_biome_trees/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/flora/sacred_groves_and_biome_trees');

const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const CANONICAL_SOLID_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && !FLUID_KEYS.has(k))
);

const EXPECTED_TARGETS = Object.freeze({
  tre_meadow_sunblossom_courtyard_cherry: 'wildflower_meadow',
  tre_alpine_frostneedle_giant_spruce: 'alpine_frost_ridge',
  tre_oasis_crowned_date_palm: 'amber_canyon_badlands',
  tre_canyon_windtwisted_red_juniper: 'terracotta_canyon',
  tre_mistfen_buttressed_moss_cypress: 'mistfen_willow_mire',
  tre_silverwoods_starblossom_silverwood: 'ancient_dense_pinewood',
});
const EXPECTED_IDS = Object.keys(EXPECTED_TARGETS);

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const FORBIDDEN_PAINT_STYLE_RE = /\bpaint\s*\(\s*['"](?:fabric|foliage|soil|sand|stone|snow|ice|emissive_rune)['"]/;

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

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel/fluid/invalid paint styles', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'index.js',
    'treeSculptHelpers.js',
    'treesAridMireAndSacred.js',
    'treesTemperateAndAlpine.js',
  ]);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji in ${file}`);
    const codeOnly = content
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    assert.ok(!codeOnly.includes('matte_voxel'), `forbidden matte_voxel literal in ${file}`);
    assert.ok(!codeOnly.includes('unknown_solid'), `forbidden unknown_solid literal in ${file}`);
    assert.ok(!/['"](?:water|oil|magma)['"]/.test(codeOnly), `forbidden static fluid material key in ${file}`);
    assert.ok(!FORBIDDEN_PAINT_STYLE_RE.test(codeOnly), `forbidden non-surface paint() style in ${file}`);
  }
});

test('pack descriptor exports, SACRED_GROVE_BIOME_LINKS, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_sacred_groves_and_biome_trees');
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
  assert.equal(extracted.length, 6);
  assert.deepEqual(extracted.map((e) => e.id).sort(), [...EXPECTED_IDS].sort());

  const links = packMod.SACRED_GROVE_BIOME_LINKS;
  for (const [id, biome] of Object.entries(EXPECTED_TARGETS)) {
    assert.ok(links[biome], `missing SACRED_GROVE_BIOME_LINKS biome entry for ${biome}`);
    assert.ok(links[biome].assetIds.includes(id), `${biome} link missing ${id}`);
    const meta = links[id];
    assert.ok(meta, `missing SACRED_GROVE_BIOME_LINKS asset entry for ${id}`);
    assert.ok(meta.targetSubBiomes.includes(biome), `${id} missing target biome ${biome}`);
    assert.ok(Array.isArray(meta.canonicalSubBiomes) && meta.canonicalSubBiomes.length > 0);
    assert.equal(meta.forbidStaticWater, true, `${id} must enforce forbidStaticWater: true`);
    assert.ok(typeof meta.silhouetteRole === 'string' && meta.silhouetteRole.length > 0);
  }
});

test('PackLoader lazy loads and registers all 6 BiomeAndLandformBase hero trees', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './flora/sacred_groves_and_biome_trees/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_sacred_groves_and_biome_trees');
  assert.equal(record.entries.length, 6);

  const registeredBiomes = [];
  const mockWorldRegistry = {
    registerBiome(item) {
      assert.ok(item instanceof BiomeAndLandformBase);
      registeredBiomes.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 6);
  assert.deepEqual([...registeredBiomes].sort(), [...EXPECTED_IDS].sort());

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 6 biome hero trees: rawPruned === 0, single component, yMin === 0 at LOD0 & LOD1, <= 2% drift, signature materials survive LOD1, drawCalls <= 12', () => {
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
    assert.deepEqual(entry.fluidContainers, []);
    assert.deepEqual(handle.fluidContainers, []);
    assert.deepEqual(handle.fluidSources, []);
    assert.equal(handle.rawPruned, 0, `${entry.id} had rawPruned=${handle.rawPruned}`);
    assert.equal(handle.object3D.userData.rawPruned, 0);
    assert.ok(capturedGrid, `${entry.id} did not invoke inspectGrid`);
    assert.equal(countSixConnectedComponents(capturedGrid), 1, `${entry.id} has disconnected floating components`);
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.distinctColorCount >= 24, `${entry.id} too few distinct colors: ${handle.stats.distinctColorCount}`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 12, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 12`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} LOD0 minY=${handle.bounds.min.y} !== 0`);
    assert.equal(entry.voxelSizeMeters, 0.05);

    // Metadata bounds sync <= 2.0%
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
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.ok(CANONICAL_SOLID_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }

    const matSet = new Set(handle.object3D.buffers.map((b) => b.materialKey));

    // Dual build() signature, LOD1 decimation, grounding, <= 2% LOD0->LOD1 drift, and signature material survival
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${hLod1.bounds.min.y} !== 0`);
    assert.ok(hLod1.stats.drawCalls > 0 && hLod1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${hLod1.stats.drawCalls}`);

    for (const axis of ['x', 'y', 'z']) {
      const span0 = handle.bounds.max[axis] - handle.bounds.min[axis];
      const span1 = hLod1.bounds.max[axis] - hLod1.bounds.min[axis];
      const drift = Math.abs(span1 - span0) / Math.max(0.1, span0);
      assert.ok(
        drift <= 0.02,
        `${entry.id} LOD0->LOD1 bounds drift on ${axis}: ${(drift * 100).toFixed(2)}% (lod0=${span0}, lod1=${span1})`
      );
    }

    const matSet1 = new Set(hLod1.object3D.buffers.map((b) => b.materialKey));

    if (entry.id === 'tre_meadow_sunblossom_courtyard_cherry') {
      for (const mk of ['ashlar', 'stone', 'soil', 'timber', 'endgrain', 'foliage']) {
        assert.ok(matSet.has(mk), `${entry.id} LOD0 missing "${mk}"`);
        assert.ok(matSet1.has(mk), `${entry.id} LOD1 missing "${mk}"`);
      }
    }
    if (entry.id === 'tre_alpine_frostneedle_giant_spruce') {
      for (const mk of ['stone', 'timber', 'foliage', 'snow', 'ice']) {
        assert.ok(matSet.has(mk), `${entry.id} LOD0 missing "${mk}"`);
        assert.ok(matSet1.has(mk), `${entry.id} LOD1 missing "${mk}"`);
      }
    }
    if (entry.id === 'tre_oasis_crowned_date_palm') {
      for (const mk of ['sand', 'stone', 'timber', 'endgrain', 'foliage', 'glaze']) {
        assert.ok(matSet.has(mk), `${entry.id} LOD0 missing "${mk}"`);
        assert.ok(matSet1.has(mk), `${entry.id} LOD1 missing "${mk}"`);
      }
    }
    if (entry.id === 'tre_canyon_windtwisted_red_juniper') {
      for (const mk of ['stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'glaze']) {
        assert.ok(matSet.has(mk), `${entry.id} LOD0 missing "${mk}"`);
        assert.ok(matSet1.has(mk), `${entry.id} LOD1 missing "${mk}"`);
      }
    }
    if (entry.id === 'tre_mistfen_buttressed_moss_cypress') {
      for (const mk of ['soil', 'stone', 'timber', 'endgrain', 'foliage', 'silk', 'emissive_rune']) {
        assert.ok(matSet.has(mk), `${entry.id} LOD0 missing "${mk}"`);
        assert.ok(matSet1.has(mk), `${entry.id} LOD1 missing "${mk}"`);
      }
    }
    if (entry.id === 'tre_silverwoods_starblossom_silverwood') {
      for (const mk of ['ashlar', 'stone', 'timber', 'endgrain', 'foliage', 'silk', 'emissive_rune']) {
        assert.ok(matSet.has(mk), `${entry.id} LOD0 missing "${mk}"`);
        assert.ok(matSet1.has(mk), `${entry.id} LOD1 missing "${mk}"`);
      }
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

    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
