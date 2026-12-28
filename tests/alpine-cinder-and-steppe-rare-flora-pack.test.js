/**
 * @file tests/alpine-cinder-and-steppe-rare-flora-pack.test.js
 * Contract, RARE_BIOME_FLORA_LINKS, discoveryMeta, grounding, 6-connectivity,
 * zero-pruning (LOD0 & LOD1), <= 2% (0.00%) bounds-drift, emissive_rune LOD1
 * survival, draw-call (<= 8), material-integrity, dry-shell, and hygiene tests
 * for `pack_alpine_cinder_and_steppe_rare_flora`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  POLYMORPHIC_BASE_CLASSES,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
} from '../src/contracts/validators.js';
import { PackRegistry } from '../src/content/packs/PackRegistry.js';
import { PackLoader, registerIntoWorldContentRegistry } from '../src/content/packs/PackLoader.js';
import { ResourceScope } from '../src/core/ResourceScope.js';
import { BiomeAndLandformBase } from '../src/registry/PolymorphicBaseClasses.js';
import { extractPackEntries } from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/flora/alpine_cinder_and_steppe_rare_flora/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/flora/alpine_cinder_and_steppe_rare_flora');

const FLUID_KEYS = new Set(['water', 'oil', 'magma']);
const CANONICAL_SOLID_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && !FLUID_KEYS.has(k))
);

const VALID_PAINT_PRESETS = new Set([
  'ashlar', 'plaster', 'timber', 'endgrain', 'tile', 'thatch',
  'metal', 'silk', 'fur', 'feather', 'scale', 'glaze',
]);

const EXPECTED_SPEC = Object.freeze({
  flr_alpine_frostlotus_ice_bloom_cluster: {
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    belt: 'snow_divide',
    rarityTier: 3,
    glow: true,
    minGlowVertsLod1: 120,
    mats: ['ashlar', 'emissive_rune', 'foliage', 'glass', 'ice', 'snow', 'stone', 'timber'],
  },
  flr_cinder_embercap_basalt_fern_grove: {
    subBiome: 'volcanic_ashfall',
    polity: 'cinder_abyss',
    belt: 'copper_uplands',
    rarityTier: 4,
    glow: true,
    minGlowVertsLod1: 120,
    mats: ['ashlar', 'emissive_rune', 'foliage', 'glaze', 'sand', 'stone', 'timber'],
  },
  flr_canyon_golden_agave_and_sunbloom_arch: {
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    belt: 'red_mesa',
    rarityTier: 2,
    glow: false,
    mats: ['ashlar', 'endgrain', 'foliage', 'glaze', 'sand', 'silk', 'stone', 'timber'],
  },
  flr_meadow_giant_sunflower_and_berry_hedge: {
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    belt: 'sunlit_pastures',
    rarityTier: 1,
    glow: false,
    mats: ['foliage', 'glaze', 'sand', 'silk', 'soil', 'stone', 'timber'],
  },
  flr_steppe_windswept_silver_sage_cairn: {
    subBiome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    belt: 'terracotta_canyon',
    rarityTier: 2,
    glow: true,
    minGlowVertsLod1: 40,
    mats: ['ashlar', 'emissive_rune', 'endgrain', 'foliage', 'sand', 'stone', 'thatch', 'timber'],
  },
});
const EXPECTED_IDS = Object.keys(EXPECTED_SPEC);

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const PAINT_CALL_RE = /\bpaint\s*\(\s*['"]([^'"]+)['"]/g;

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

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel/fluids, only valid paint() presets', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, [
    'alpineCinderFlora.js',
    'canyonMeadowSteppeFlora.js',
    'index.js',
    'rareFloraHelpers.js',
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
    assert.ok(!/['"](?:water|oil|magma)['"]/.test(codeOnly), `forbidden static fluid key in ${file}`);
    for (const match of codeOnly.matchAll(PAINT_CALL_RE)) {
      assert.ok(
        VALID_PAINT_PRESETS.has(match[1]),
        `invalid VoxelV3SurfaceCraft.paint() preset "${match[1]}" in ${file}`
      );
    }
  }
});

test('pack descriptor exports, RARE_BIOME_FLORA_LINKS, discoveryMeta, and validateAssetPackDescriptor pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_alpine_cinder_and_steppe_rare_flora');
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
  assert.deepEqual(extracted.map((e) => e.id).sort(), [...EXPECTED_IDS].sort());

  const links = packMod.RARE_BIOME_FLORA_LINKS;
  assert.deepEqual(Object.keys(links).sort(), [...EXPECTED_IDS].sort());

  for (const [id, spec] of Object.entries(EXPECTED_SPEC)) {
    const link = links[id];
    assert.ok(link, `missing RARE_BIOME_FLORA_LINKS entry for ${id}`);
    assert.equal(link.subBiome, spec.subBiome);
    assert.equal(link.polity, spec.polity);
    assert.equal(link.belt, spec.belt);
    assert.equal(link.rarityTier, spec.rarityTier);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(typeof link.ecologicalRole === 'string' && link.ecologicalRole.length > 0);
    assert.ok(link.footprintMeters && link.footprintMeters.x > 0 && link.footprintMeters.y > 0 && link.footprintMeters.z > 0);

    const entry = packMod.ENTRIES.find((e) => e.id === id);
    assert.ok(entry?.discoveryMeta, `missing discoveryMeta on ${id}`);
    const dmRes = validateAssetDiscoveryMeta(entry.discoveryMeta);
    assert.equal(dmRes.ok, true, `discoveryMeta invalid for ${id}: ${JSON.stringify(dmRes.errors)}`);
    assert.ok(Number.isInteger(entry.discoveryMeta.rarityTier) && entry.discoveryMeta.rarityTier >= 1 && entry.discoveryMeta.rarityTier <= 4);
    assert.equal(entry.discoveryMeta.rarityTier, spec.rarityTier);
  }
});

test('PackLoader lazy loads and registers all 5 BiomeAndLandformBase rare biome flora landmarks', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './flora/alpine_cinder_and_steppe_rare_flora/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_alpine_cinder_and_steppe_rare_flora');
  assert.equal(record.entries.length, 5);

  const registeredBiomes = [];
  const mockWorldRegistry = {
    registerBiome(item) {
      assert.ok(item instanceof BiomeAndLandformBase);
      assert.ok(item.discoveryMeta && Number.isInteger(item.discoveryMeta.rarityTier));
      registeredBiomes.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 5);
  assert.deepEqual([...registeredBiomes].sort(), [...EXPECTED_IDS].sort());

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 rare biome flora: rawPruned === 0 at LOD0 & LOD1, single component, minY === 0, <= 2% drift, drawCalls <= 8, emissive_rune survives LOD1', () => {
  for (const entry of packMod.ENTRIES) {
    const spec = EXPECTED_SPEC[entry.id];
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
    assert.equal(handle.rawPruned, 0, `${entry.id} had LOD0 rawPruned=${handle.rawPruned}`);
    assert.equal(handle.object3D.userData.rawPruned, 0);
    assert.ok(capturedGrid, `${entry.id} did not invoke inspectGrid`);
    assert.equal(countSixConnectedComponents(capturedGrid), 1, `${entry.id} has multiple LOD0 components`);

    const d1Grid = capturedGrid.downsample(2);
    const d1Pruned = d1Grid.pruneFloatingVoxels({ policy: 'ground' }).pruned;
    assert.equal(d1Pruned, 0, `${entry.id} had LOD1 rawPruned=${d1Pruned}`);
    assert.equal(countSixConnectedComponents(d1Grid), 1, `${entry.id} has multiple LOD1 components`);

    assert.ok(handle.stats.vertexCount > 0 && handle.stats.vertexCount <= 160000, `${entry.id} verts0=${handle.stats.vertexCount}`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.distinctColorCount >= 24, `${entry.id} too few distinct colors: ${handle.stats.distinctColorCount}`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 8, `${entry.id} LOD0 drawCalls=${handle.stats.drawCalls} exceeds 8`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} LOD0 minY=${handle.bounds.min.y} !== 0`);
    assert.equal(entry.voxelSizeMeters, 0.05);

    // Metadata bounds sync <= 2.0% (targeting 0.00%)
    for (const axis of ['x', 'y', 'z']) {
      const builtSpan = handle.bounds.max[axis] - handle.bounds.min[axis];
      const metaSpan = entry.bounds.max[axis] - entry.bounds.min[axis];
      const drift = Math.abs(builtSpan - metaSpan) / Math.max(0.1, builtSpan);
      assert.ok(
        drift <= 0.02,
        `${entry.id} metadata bounds drift on ${axis}: ${(drift * 100).toFixed(2)}% (built=${builtSpan}, meta=${metaSpan})`
      );
      const linkSpan = entry.subBiomeLink.footprintMeters[axis];
      const linkDrift = Math.abs(builtSpan - linkSpan) / Math.max(0.1, builtSpan);
      assert.ok(linkDrift <= 0.02, `${entry.id} footprintMeters drift on ${axis}: ${(linkDrift * 100).toFixed(2)}%`);
    }

    assert.equal(handle.object3D.buffers.length, handle.stats.drawCalls);
    for (const buf of handle.object3D.buffers) {
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} emitted static fluid "${buf.materialKey}"`);
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.ok(CANONICAL_SOLID_MAT_KEYS.has(buf.materialKey), `${entry.id} non-canonical material "${buf.materialKey}"`);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }

    const matSet0 = new Set(handle.object3D.buffers.map((b) => b.materialKey));

    // Dual build() signature, LOD1 decimation, grounding, <= 2% LOD0->LOD1 drift, material survival
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 minY=${hLod1.bounds.min.y} !== 0`);
    assert.ok(hLod1.stats.drawCalls > 0 && hLod1.stats.drawCalls <= 8, `${entry.id} LOD1 drawCalls=${hLod1.stats.drawCalls} exceeds 8`);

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
    for (const mk of spec.mats) {
      assert.ok(matSet0.has(mk), `${entry.id} LOD0 missing material "${mk}"`);
      assert.ok(matSet1.has(mk), `${entry.id} LOD1 missing material "${mk}"`);
    }
    if (spec.glow) {
      assert.ok(matSet0.has('emissive_rune'), `${entry.id} LOD0 missing emissive_rune`);
      assert.ok(matSet1.has('emissive_rune'), `${entry.id} emissive_rune failed to survive LOD1`);
      const emBuf1 = hLod1.object3D.buffers.find((b) => b.materialKey === 'emissive_rune');
      assert.ok(
        emBuf1 && emBuf1.vertexCount >= spec.minGlowVertsLod1,
        `${entry.id} weak LOD1 emissive_rune (${emBuf1?.vertexCount ?? 0}v)`
      );
    }

    for (const buf of hLod1.object3D.buffers) {
      assert.ok(!FLUID_KEYS.has(buf.materialKey));
      assert.notEqual(buf.materialKey, 'matte_voxel');
      assert.ok(CANONICAL_SOLID_MAT_KEYS.has(buf.materialKey));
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
