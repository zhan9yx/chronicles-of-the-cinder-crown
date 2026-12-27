/**
 * @file tests/dungeon-mechanisms-and-seal-gates-pack.test.js
 * Contract, dungeon mechanism linkage, grounding (minY === 0 LOD0 & LOD1),
 * connectivity (rawPruned === 0 LOD0 & downsampled LOD1), bounds drift (<= 2%),
 * draw-call budget (<= 12), emissive_rune & full material survival at LOD0 & LOD1,
 * zero matte_voxel, zero static fluids, canonical INTERIOR_FURNISHING_SLOT_TYPES,
 * zero Three.js imports, and source hygiene tests for
 * `pack_dungeon_mechanisms_and_seal_gates`.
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
import * as packMod from '../src/content/packs/relics_artifacts/dungeon_mechanisms_and_seal_gates/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };
import worldAtlas from '../godot/data/world_atlas_v1.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/relics_artifacts/dungeon_mechanisms_and_seal_gates');

const FORBIDDEN_MAT_KEYS = new Set(['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']);
const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => !FORBIDDEN_MAT_KEYS.has(k))
);
const FLUID_KEYS = new Set(['water', 'oil', 'magma']);

const EXPECTED_IDS = [
  'dng_clockwork_pendulum_blade_arch',
  'dng_pressure_plate_dart_wall_shrine',
  'dng_runic_seal_vault_doorway',
  'dng_sunken_bell_iron_portcullis_gate',
  'dng_cinder_obsidian_brazier_lock_altar',
];

const EXPECTED_LINKS = Object.freeze({
  dng_clockwork_pendulum_blade_arch: {
    polityId: 'commonwealth_copperanvil',
    primarySubBiome: 'deepwell_underdark_cavern',
    slotType: 'decor',
    hasEmissive: true,
  },
  dng_pressure_plate_dart_wall_shrine: {
    polityId: 'sunspire_sultanate',
    primarySubBiome: 'amber_canyon_badlands',
    slotType: 'decor',
    hasEmissive: true,
  },
  dng_runic_seal_vault_doorway: {
    polityId: 'silver_spire_academy',
    primarySubBiome: 'ancient_dense_pinewood',
    slotType: 'lighting',
    hasEmissive: true,
  },
  dng_sunken_bell_iron_portcullis_gate: {
    polityId: 'neutral_sunken_bell_order',
    primarySubBiome: 'mistfen_willow_mire',
    slotType: 'decor',
    hasEmissive: true,
  },
  dng_cinder_obsidian_brazier_lock_altar: {
    polityId: 'cinder_abyss_cult',
    primarySubBiome: 'cinder_charred_thicket',
    slotType: 'lighting',
    hasEmissive: true,
  },
});

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/[^'"]*)?['"]|import\s*\(\s*['"]three(?:\/[^'"]*)?['"]\s*\)|require\(['"]three(?:\/[^'"]*)?['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;
const PAINT_CALL_RE = /\bpaint\(\s*['"]([^'"]+)['"]/g;
const FORBIDDEN_PAINT_PRESETS = new Set(['fabric', 'foliage', 'stone']);

test('source hygiene: zero three imports, zero middots, zero emoji, zero matte/fluid literals, valid paint presets', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(files.sort(), [
    'index.js',
    'mechanismsA.js',
    'mechanismsB.js',
    'shared.js',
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
    let m;
    while ((m = PAINT_CALL_RE.exec(src)) !== null) {
      assert.equal(
        FORBIDDEN_PAINT_PRESETS.has(m[1]),
        false,
        `forbidden paint('${m[1]}') preset in ${file}`
      );
    }
  }

  const testSrc = fs.readFileSync(__filename, 'utf8');
  assert.equal(SPACED_MIDDOT_RE.test(testSrc), false, 'forbidden spaced middot in test file');
  assert.equal(EMOJI_RE.test(testSrc), false, 'forbidden Unicode emoji in test file');
});

test('pack descriptor, DUNGEON_MECHANISM_LINKS, canonical slot types, and validateAssetPackDescriptor pass cleanly', () => {
  assert.equal(packMod.PACK_ID, 'pack_dungeon_mechanisms_and_seal_gates');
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
  assert.equal(packMod.verifyDungeonMechanismsAndSealGatesPackContract().ok, true);

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 5);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );

  const links = packMod.DUNGEON_MECHANISM_LINKS;
  const atlasSiteIds = new Set(worldAtlas.sites.map((s) => s.id));
  const atlasRoadIds = new Set(worldAtlas.roads.map((r) => r.id));
  assert.equal(Object.keys(links).length, 5);
  for (const id of EXPECTED_IDS) {
    const link = links[id];
    const exp = EXPECTED_LINKS[id];
    const entry = packMod.ENTRIES.find((e) => e.id === id);
    assert.ok(link, `missing DUNGEON_MECHANISM_LINKS entry for ${id}`);
    assert.ok(entry, `missing ENTRIES item for ${id}`);
    assert.equal(entry.furnishingMeta.functionalSlotType, exp.slotType);
    assert.ok(INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta.functionalSlotType));
    assert.equal(link.polityId, exp.polityId);
    assert.equal(link.primarySubBiome, exp.primarySubBiome);
    assert.equal(link.hasEmissive, exp.hasEmissive);
    assert.equal(link.forbidStaticWater, true);
    assert.ok(packMod.DUNGEON_MECHANISM_POLITY_IDS.includes(link.polityId));
    assert.ok(atlasSiteIds.has(link.hubSiteId), `unknown atlas hubSiteId ${link.hubSiteId} on ${id}`);
    if (link.capitalCityId !== null) {
      assert.ok(atlasSiteIds.has(link.capitalCityId), `unknown atlas capitalCityId ${link.capitalCityId} on ${id}`);
    }
    assert.ok(Array.isArray(link.roadIds) && link.roadIds.length >= 1);
    for (const rid of link.roadIds) {
      assert.ok(atlasRoadIds.has(rid), `unknown atlas roadId ${rid} on ${id}`);
    }
    assert.ok(Array.isArray(link.subBiomes) && link.subBiomes.includes(link.primarySubBiome));
    assert.ok(HEX_COLOR_RE.test(link.emissiveHex), `${id} invalid emissiveHex ${link.emissiveHex}`);
    assert.ok(Number.isFinite(link.kelvin) && link.kelvin >= 1500);
    assert.ok(entry.interactionSockets.length >= 3, `${id} needs >= 3 interactionSockets`);
  }
});

test('PackLoader lazy loads and registers all 5 dungeon mechanisms into mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './relics_artifacts/dungeon_mechanisms_and_seal_gates/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.DUNGEON_MECHANISM_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_dungeon_mechanisms_and_seal_gates');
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

test('all 5 mechanisms pass finite buffers, minY===0 LOD0/LOD1, rawPruned===0 LOD0/LOD1, <=2% LOD drift, drawCalls<=12, emissive & material survival', () => {
  const origPrune = VoxelCraftGrid.prototype.pruneFloatingVoxels;
  let lastLod1Pruned = 0;

  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.voxelSizeMeters, 0.03);
    assert.equal(entry.placement.groundedAtY, 0);
    assert.equal(entry.forbidStaticWater, true);
    assert.equal(entry.furnishingMeta.forbidStaticWater, true);
    assert.equal(entry.budget.declaredDrawCalls, 2);
    assert.ok(INTERIOR_FURNISHING_SLOT_TYPE_LIST.includes(entry.furnishingMeta?.functionalSlotType));
    assert.ok(entry.mechanismLink, `missing mechanismLink on ${entry.id}`);

    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.equal(h0.forbidStaticWater, true);
    assert.ok(h0.stats.vertexCount > 30000, `${entry.id} vertexCount too low: ${h0.stats.vertexCount}`);
    assert.ok(h0.stats.triangleCount > 15000, `${entry.id} triangleCount too low: ${h0.stats.triangleCount}`);
    assert.ok(h0.stats.distinctColorCount >= 80, `${entry.id} distinctColorCount too low: ${h0.stats.distinctColorCount}`);
    assert.ok(h0.stats.aoModulatedVertexRatio > 0.2, `${entry.id} aoRatio too low: ${h0.stats.aoModulatedVertexRatio}`);
    assert.ok(h0.stats.drawCalls > 0 && h0.stats.drawCalls <= 12, `${entry.id} drawCalls=${h0.stats.drawCalls} exceeds 12`);
    assert.equal(h0.rawPruned, 0, `${entry.id} LOD0 rawPruned=${h0.rawPruned}`);
    assert.equal(h0.droppedVoxels, 0, `${entry.id} LOD0 droppedVoxels=${h0.droppedVoxels}`);
    assert.equal(h0.pruneStats.pruned, 0, `${entry.id} LOD0 pruneStats.pruned=${h0.pruneStats.pruned}`);
    assert.equal(h0.bounds.min.y, 0, `${entry.id} LOD0 minY=${h0.bounds.min.y}`);

    const builtW0 = h0.bounds.max.x - h0.bounds.min.x;
    const builtH0 = h0.bounds.max.y - h0.bounds.min.y;
    const builtD0 = h0.bounds.max.z - h0.bounds.min.z;
    const declDriftW = Math.abs(builtW0 - entry.dimensions.widthM) / Math.max(0.1, builtW0);
    const declDriftH = Math.abs(builtH0 - entry.dimensions.heightM) / Math.max(0.1, builtH0);
    const declDriftD = Math.abs(builtD0 - entry.dimensions.depthM) / Math.max(0.1, builtD0);
    assert.ok(
      declDriftW <= 0.02 && declDriftH <= 0.02 && declDriftD <= 0.02,
      `${entry.id} declared bounds drift > 2%: built=[${builtW0.toFixed(3)},${builtH0.toFixed(3)},${builtD0.toFixed(3)}] decl=[${entry.dimensions.widthM},${entry.dimensions.heightM},${entry.dimensions.depthM}]`
    );
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW0, builtH0, builtD0])));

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

    lastLod1Pruned = -1;
    let inPrunePatch = false;
    VoxelCraftGrid.prototype.pruneFloatingVoxels = function (opts) {
      const res = origPrune.call(this, opts);
      if (!inPrunePatch && this.voxelSizeMeters <= entry.voxelSizeMeters * 1.1) {
        inPrunePatch = true;
        try {
          const d = this.downsample(2);
          const dRes = origPrune.call(d, { policy: 'ground' });
          lastLod1Pruned = typeof dRes === 'number' ? dRes : (dRes?.pruned ?? dRes?.removed ?? 0);
        } finally {
          inPrunePatch = false;
        }
      }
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

    const builtW1 = h1.bounds.max.x - h1.bounds.min.x;
    const builtH1 = h1.bounds.max.y - h1.bounds.min.y;
    const builtD1 = h1.bounds.max.z - h1.bounds.min.z;
    const lodDriftW = Math.abs(builtW1 - builtW0) / Math.max(0.1, builtW0);
    const lodDriftH = Math.abs(builtH1 - builtH0) / Math.max(0.1, builtH0);
    const lodDriftD = Math.abs(builtD1 - builtD0) / Math.max(0.1, builtD0);
    assert.ok(
      lodDriftW <= 0.02 && lodDriftH <= 0.02 && lodDriftD <= 0.02,
      `${entry.id} LOD0-to-LOD1 drift > 2%: w=${lodDriftW.toFixed(4)} h=${lodDriftH.toFixed(4)} d=${lodDriftD.toFixed(4)}`
    );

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
