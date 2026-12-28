/**
 * @file tests/underdark-and-deepwell-props-pack.test.js
 * Contract, Underdark/Deepwell linkage, dry-shell fluidContainers invariant,
 * grounding (minY === 0 LOD0 & LOD1), connectivity (rawPruned === 0 LOD0 & LOD1),
 * bounds drift (<= 2%), draw-call budget (<= 12), emissive_rune & full material
 * survival at LOD0 & LOD1, zero matte_voxel, zero static fluids, zero Three.js
 * imports, and source hygiene tests for `pack_underdark_and_deepwell_props`.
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
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  INTERIOR_FURNISHING_SLOT_TYPE_LIST,
  PlaceableInteriorFurnishingBase,
} from '../src/registry/PolymorphicBaseClasses.js';
import {
  classifySizeClass,
  extractPackEntries,
} from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/subterranean/underdark_and_deepwell_props/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import worldAtlas from '../godot/data/world_atlas_v1.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/subterranean/underdark_and_deepwell_props');

const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);
const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => !FORBIDDEN_MAT_KEYS.has(k))
);
const FLUID_KEYS = new Set(['water', 'oil', 'magma']);

const EXPECTED_IDS = [
  'udk_drow_spidersilk_weaving_loom',
  'udk_myconid_spore_fermenting_vat',
  'udk_deepdelve_crystal_cutting_bench',
  'udk_karst_darkriver_lantern_piling',
  'udk_abyssal_obsidian_waymarker_totem',
];

const EXPECTED_LINKS = {
  udk_drow_spidersilk_weaving_loom: {
    polityId: 'underdark_drow_enclave',
    primarySubBiome: 'underdark_mycelium_cavern',
    hasEmissive: true,
  },
  udk_myconid_spore_fermenting_vat: {
    polityId: 'neutral_mistfen_apothecary_coven',
    primarySubBiome: 'underdark_mycelium_cavern',
    hasEmissive: true,
  },
  udk_deepdelve_crystal_cutting_bench: {
    polityId: 'commonwealth_copperanvil',
    primarySubBiome: 'deepwell_salt_karst_darkriver',
    hasEmissive: true,
  },
  udk_karst_darkriver_lantern_piling: {
    polityId: 'commonwealth_copperanvil',
    primarySubBiome: 'deepwell_salt_karst_darkriver',
    hasEmissive: true,
  },
  udk_abyssal_obsidian_waymarker_totem: {
    polityId: 'underdark_drow_enclave',
    primarySubBiome: 'underdark_mycelium_cavern',
    hasEmissive: true,
  },
};

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\(['"]three(?:\/[^'"]*)?['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(files.sort(), [
    'index.js',
    'underdarkPropsA.js',
    'underdarkPropsB.js',
  ]);

  const bannedLiterals = ['matte_voxel', 'water', 'oil', 'magma'];
  for (const file of files) {
    const src = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.equal(THREE_IMPORT_RE.test(src), false, `forbidden three import in ${file}`);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `forbidden spaced middot in ${file}`);
    assert.equal(EMOJI_RE.test(src), false, `forbidden Unicode emoji in ${file}`);
    for (const word of bannedLiterals) {
      assert.equal(src.includes(`'${word}'`), false, `forbidden '${word}' literal in ${file}`);
      assert.equal(src.includes(`"${word}"`), false, `forbidden "${word}" literal in ${file}`);
    }
  }

  const testSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(testSrc), false, 'forbidden spaced middot in test file');
  assert.equal(EMOJI_RE.test(testSrc), false, 'forbidden Unicode emoji in test file');
});

test('pack descriptor, UNDERDARK_PROP_LINKS, dry-shell fluidContainers, and validateAssetPackDescriptor pass cleanly', () => {
  assert.equal(packMod.PACK_ID, 'pack_underdark_and_deepwell_props');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.deepEqual(packMod.PACK_BASE_CLASSES_USED, ['PlaceableInteriorFurnishingBase']);
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(packMod.verifyUnderdarkAndDeepwellPropsPackContract().ok, true);

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 5);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );

  const links = packMod.UNDERDARK_PROP_LINKS;
  const atlasSiteIds = new Set(worldAtlas.sites.map((s) => s.id));
  assert.equal(Object.keys(links).length, 5);
  for (const id of EXPECTED_IDS) {
    const link = links[id];
    const exp = EXPECTED_LINKS[id];
    assert.ok(link, `missing UNDERDARK_PROP_LINKS entry for ${id}`);
    assert.equal(link.polityId, exp.polityId);
    assert.equal(link.primarySubBiome, exp.primarySubBiome);
    assert.equal(link.hasEmissive, exp.hasEmissive);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(packMod.UNDERDARK_POLITY_IDS.includes(link.polityId));
    assert.ok(atlasSiteIds.has(link.hubSiteId), `unknown atlas hubSiteId ${link.hubSiteId} for ${id}`);
    if (link.capitalCityId !== null) {
      assert.ok(atlasSiteIds.has(link.capitalCityId), `unknown atlas capitalCityId ${link.capitalCityId} for ${id}`);
    }
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.includes(link.primarySubBiome));
    assert.ok(HEX_COLOR_RE.test(link.emissiveHex), `${id} invalid emissiveHex ${link.emissiveHex}`);
    assert.ok(Number.isFinite(link.kelvin) && link.kelvin >= 1500);
  }

  const vatEntry = packMod.ENTRIES.find((e) => e.id === 'udk_myconid_spore_fermenting_vat');
  assert.ok(vatEntry);
  assert.equal(Array.isArray(vatEntry.fluidContainers), true);
  assert.equal(vatEntry.fluidContainers.length, 1);
  assert.equal(vatEntry.fluidContainers[0].initialMass, 0);
  assert.equal(vatEntry.fluidContainers[0].dryShell, true);
  assert.equal(vatEntry.fluidContainers[0].forbidStaticWater, true);
});

test('PackLoader lazy loads and registers all 5 Underdark props into mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './subterranean/underdark_and_deepwell_props/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.UNDERDARK_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_underdark_and_deepwell_props');
  assert.equal(record.entries.length, 5);

  const registered = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      assert.ok(INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(item.functionalSlotType));
      assert.equal(item.forbidStaticWater, true);
      registered.push(item.id);
    },
  };
  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 5);
  assert.equal(registered.length, 5);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 5 Underdark props pass finite buffers, minY===0 LOD0/LOD1, rawPruned===0 LOD0/LOD1, <=2% drift, drawCalls<=12, emissive & material survival', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let lastLod1Pruned = 0;

  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.voxelSizeMeters, 0.03);
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
    assert.ok(INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta?.functionalSlotType));
    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 2);
    assert.ok(entry.underdarkLink, `missing underdarkLink on ${entry.id}`);

    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.equal(h0.forbidStaticWater, true);
    assert.ok(h0.stats.vertexCount > 15000, `${entry.id} vertexCount too low: ${h0.stats.vertexCount}`);
    assert.ok(h0.stats.triangleCount > 7500, `${entry.id} triangleCount too low: ${h0.stats.triangleCount}`);
    assert.ok(h0.stats.distinctColorCount >= 60, `${entry.id} distinctColorCount too low: ${h0.stats.distinctColorCount}`);
    assert.ok(h0.stats.aoModulatedVertexRatio > 0.2, `${entry.id} aoRatio too low: ${h0.stats.aoModulatedVertexRatio}`);
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 12, `${entry.id} drawCalls=${h0.stats.drawCalls} exceeds 12`);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned=${h0.rawPruned}`);
    assert.equal(h0.droppedVoxels, 0, `${entry.id} LOD0 droppedVoxels=${h0.droppedVoxels}`);
    assert.equal(h0.pruneStats.pruned, 0, `${entry.id} LOD0 pruneStats.pruned=${h0.pruneStats.pruned}`);
    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y}`);

    const builtW = h0.bounds.max.x - h0.bounds.min.x;
    const builtH = h0.bounds.max.y - h0.bounds.min.y;
    const builtD = h0.bounds.max.z - h0.bounds.min.z;
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} bounds drift > 2%: built=[${builtW.toFixed(3)},${builtH.toFixed(3)},${builtD.toFixed(3)}] decl=[${entry.dimensions.widthM},${entry.dimensions.heightM},${entry.dimensions.depthM}] w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)}`
    );
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    assert.ok(Array.isArray(h0.object3D.buffers) && h0.object3D.buffers.length === h0.stats.drawCalls);
    const emittedMats0 = new Set();
    let emissiveVerts0 = 0;
    for (const buf of h0.object3D.buffers) {
      assert.ok(!FORBIDDEN_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted forbidden material ${buf.materialKey}`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} emitted static fluid ${buf.materialKey}`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      emittedMats0.add(buf.materialKey);
      if (buf.materialKey === 'emissive_rune') emissiveVerts0 += buf.vertexCount;
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      const maxV = buf.positions.length / 3;
      for (let i = 0; i < buf.indices.length; i += 1) {
        assert.ok(Number.isInteger(buf.indices[i]) && buf.indices[i] >= 0 && buf.indices[i] < maxV);
      }
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.ok(emissiveVerts0 > 0, `${entry.id} missing emissive_rune at LOD0`);
    assert.deepEqual(
      [...emittedMats0].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} sharedMaterialKeys mismatch`
    );

    if (entry.id === 'udk_myconid_spore_fermenting_vat') {
      assert.equal(h0.fluidContainers[0].initialMass, 0);
      assert.equal(h0.fluidContainers[0].dryShell, true);
      assert.equal(h0.fluidContainers[0].forbidStaticWater, true);
    }

    lastLod1Pruned = -1;
    VoxelCraftGrid.prototype.pruneFloatingVoxels = function (opts) {
      const res = origPrune.call(this, opts);
      const d = this.downsample(2);
      const dRes = origPrune.call(d, { policy: 'ground' });
      lastLod1Pruned = typeof dRes === 'number' ? dRes : (dRes?.pruned ?? dRes?.removed ?? 0);
      return res;
    };
    let h1;
    try {
      h1 = entry.build(entry.id, { lodLevel: 1 });
    } finally {
      VoxelCraftGrid.prototype.pruneFloatingVoxels = origPrune;
    }

    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(h1.stats.drawCalls > 0 && h1.stats.drawCalls <= 12, `${entry.id} LOD1 drawCalls=${h1.stats.drawCalls}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id} LOD1 minY=${h1.bounds.min.y}`);
    assert.equal(h1.rawPruned, 0, `${entry.id} LOD1 rawPruned=${h1.rawPruned}`);
    assert.equal(lastLod1Pruned, 0, `${entry.id} downsampled LOD1 connectivity pruned=${lastLod1Pruned}`);
    const emittedMats1 = new Set();
    let emissiveVerts1 = 0;
    for (const buf of h1.object3D.buffers) {
      assert.ok(!FORBIDDEN_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 emitted forbidden ${buf.materialKey}`);
      assert.ok(!FLUID_KEYS.has(buf.materialKey), `${entry.id} LOD1 emitted static fluid ${buf.materialKey}`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} LOD1 non-canonical "${buf.materialKey}"`);
      emittedMats1.add(buf.materialKey);
      if (buf.materialKey === 'emissive_rune') emissiveVerts1 += buf.vertexCount;
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} LOD1 non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.ok(emissiveVerts1 > 0, `${entry.id} missing emissive_rune at LOD1`);
    assert.deepEqual(
      [...emittedMats1].sort(),
      [...emittedMats0].sort(),
      `${entry.id} LOD1 dropped a material present at LOD0`
    );
    h1.dispose();

    scope.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
  }
});
