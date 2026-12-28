/**
 * @file tests/underdark-settlements-and-ashfall.test.js
 * Verification suite for `pack_underdark_settlements_and_portals` (4 structures)
 * and standalone weather curtain `w16_volcanic_ashfall_curtain`.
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
import {
  ArchitecturalBuildingBase,
  SubterraneanSparseEnclaveBase,
} from '../src/registry/PolymorphicBaseClasses.js';
import * as packMod from '../src/content/packs/subterranean/underdark_settlements_and_portals/index.js';
import * as ashfallMod from '../src/content/packs/weather_curtains/standalone/w16_volcanic_ashfall_curtain.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/subterranean/underdark_settlements_and_portals');
const ASHFALL_FILE = path.join(REPO_ROOT, 'src/content/packs/weather_curtains/standalone/w16_volcanic_ashfall_curtain.js');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  'reg_udk_drow_basalt_manor_house',
  'reg_udk_myconid_spore_dome_dwelling',
  'reg_udk_outer_sidewell_bronze_hatch',
  'reg_udk_karst_darkriver_ferry_dock',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

function assertHandleIntegrity(label, handle, expectedBounds = null) {
  assert.equal(handle.craftTier, 'v3_mastercraft', `${label} craftTier`);
  assert.ok(handle.stats.vertexCount > 0, `${label} has 0 vertices`);
  assert.ok(handle.stats.triangleCount > 0, `${label} has 0 triangles`);
  assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 22, `${label} drawCalls=${handle.stats.drawCalls} exceeds 22`);
  assert.ok(handle.bounds.min.y >= -0.02 && handle.bounds.min.y <= 0.05, `${label} ungrounded yMin=${handle.bounds.min.y}`);

  if (expectedBounds) {
    const builtW = handle.bounds.max.x - handle.bounds.min.x;
    const builtH = handle.bounds.max.y - handle.bounds.min.y;
    const builtD = handle.bounds.max.z - handle.bounds.min.z;
    const expW = expectedBounds.max.x - expectedBounds.min.x;
    const expH = expectedBounds.max.y - expectedBounds.min.y;
    const expD = expectedBounds.max.z - expectedBounds.min.z;
    assert.ok(Math.abs(builtW - expW) / Math.max(0.1, builtW) <= 0.08, `${label} width drift`);
    assert.ok(Math.abs(builtH - expH) / Math.max(0.1, builtH) <= 0.08, `${label} height drift`);
    assert.ok(Math.abs(builtD - expD) / Math.max(0.1, builtD) <= 0.08, `${label} depth drift`);
  }

  assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
  for (const buf of handle.object3D.buffers) {
    assert.notEqual(buf.materialKey, 'matte_voxel', `${label} emitted matte_voxel`);
    assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${label} emitted non-canonical material "${buf.materialKey}"`);
    assert.ok(buf.vertexCount > 0, `${label} empty vertex buffer`);
    assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0, `${label} invalid index count`);
    for (const arr of [buf.positions, buf.normals, buf.colors]) {
      for (let i = 0; i < arr.length; i += 1) {
        assert.ok(Number.isFinite(arr[i]), `${label} non-finite value in ${buf.materialKey}`);
      }
    }
  }
}

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel literals', () => {
  const packFiles = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).map((f) => path.join(PACK_DIR, f));
  const allFiles = [...packFiles, ASHFALL_FILE];
  assert.equal(allFiles.length, 6);

  for (const filePath of allFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(REPO_ROOT, filePath);
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import in ${rel}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot in ${rel}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji in ${rel}`);
    assert.ok(!content.includes("'matte_voxel'"), `forbidden matte_voxel literal in ${rel}`);
    assert.ok(!content.includes('"matte_voxel"'), `forbidden matte_voxel literal in ${rel}`);
  }
});

test('pack descriptor, REGIONAL_BIOME_LINKS, and 14 Outer Side-Well nodes pass contract validation', () => {
  assert.equal(packMod.PACK_ID, 'pack_underdark_settlements_and_portals');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'subterranean');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(validation.ok, true, `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`);

  assert.deepEqual(packMod.ENTRIES.map((e) => e.id).sort(), [...EXPECTED_IDS].sort());

  const links = packMod.REGIONAL_BIOME_LINKS;
  assert.ok(links.underdark_mycelium_cavern.assetIds.includes('reg_udk_drow_basalt_manor_house'));
  assert.ok(links.underdark_mycelium_cavern.assetIds.includes('reg_udk_myconid_spore_dome_dwelling'));
  assert.ok(links.underdark_mycelium_cavern.assetIds.includes('reg_udk_outer_sidewell_bronze_hatch'));
  assert.ok(links.deepwell_salt_karst_darkriver.assetIds.includes('reg_udk_karst_darkriver_ferry_dock'));
  assert.ok(links.deepwell_salt_karst_darkriver.assetIds.includes('reg_udk_outer_sidewell_bronze_hatch'));
  assert.equal(links.outerSideWellNodes.length, 14);
  assert.equal(new Set(links.outerSideWellNodes.map((n) => n.atlasSiteId)).size, 14);
});

test('PackLoader lazy loads and registers all 4 Underdark entries cleanly', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './subterranean/underdark_settlements_and_portals/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.UNDERDARK_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.entries.length, 4);

  const buildings = [];
  const enclaves = [];
  const mockWorldRegistry = {
    registerBuildingArchetype(inst) {
      assert.ok(inst instanceof ArchitecturalBuildingBase);
      buildings.push(inst.id);
    },
    registerSubterraneanSparseEnclave(inst) {
      assert.ok(inst instanceof SubterraneanSparseEnclaveBase);
      enclaves.push(inst.id);
    },
  };

  const summary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(summary.registeredCount, 4);
  assert.equal(buildings.length, 2);
  assert.equal(enclaves.length, 2);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 4 Underdark structures build cleanly at LOD0 & LOD1 with closed atomicSpec', () => {
  for (const entry of packMod.ENTRIES) {
    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({ lodLevel: 0, scope });
    assertHandleIntegrity(entry.id, h0, entry.bounds);

    assert.deepEqual(Object.keys(h0.atomicSpec).sort(), ['ports', 'version']);
    const socketIds = new Set(h0.interactionSockets.map((s) => s.id));
    for (const port of h0.atomicSpec.ports) {
      assert.ok(socketIds.has(port.socket), `${entry.id} port references missing socket ${port.socket}`);
    }

    const h1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(h1.bounds.min.y >= -0.02 && h1.bounds.min.y <= 0.05, `${entry.id} LOD1 ungrounded yMin=${h1.bounds.min.y}`);
    h1.dispose();

    scope.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
  }
});

test('w16_volcanic_ashfall_curtain matches standalone weather curtain contract and builds cleanly', () => {
  assert.equal(ashfallMod.entryId, 'w16_volcanic_ashfall_curtain');
  assert.equal(ashfallMod.ITEM_ID, 'w16_volcanic_ashfall_curtain');
  assert.equal(ashfallMod.VOXEL_SIZE, 0.05);
  assert.equal(typeof ashfallMod.build, 'function');
  assert.equal(typeof ashfallMod.buildVisual, 'function');
  assert.equal(typeof ashfallMod.default, 'function');
  assert.ok(Array.isArray(ashfallMod.fluidContainers) && ashfallMod.fluidContainers.length === 0);
  assert.ok(Array.isArray(ashfallMod.fluidSources) && ashfallMod.fluidSources.length === 0);
  assert.ok(ashfallMod.anomalyOverrideSpec.eventGated === true);
  assert.ok(ashfallMod.atmosphereProfile.volumetricFog.enabled === true);
  assert.ok(ashfallMod.atmosphereProfile.gpuParticles3D.amount > 1000);
  assert.ok(ashfallMod.atmosphereProfile.secondaryGpuParticles3D.amount > 300);
  assert.deepEqual(Object.keys(ashfallMod.atomicSpec).sort(), ['ports', 'version']);

  const h0 = ashfallMod.buildVisual({ lodLevel: 0 });
  assertHandleIntegrity(ashfallMod.entryId, h0);
  const h1 = ashfallMod.build(ashfallMod.entryId, { lodLevel: 1 });
  assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, 'w16 LOD1 did not decimate');
  assert.ok(h1.bounds.min.y >= -0.02 && h1.bounds.min.y <= 0.05, `w16 LOD1 ungrounded yMin=${h1.bounds.min.y}`);
  h0.dispose();
  h1.dispose();
});
