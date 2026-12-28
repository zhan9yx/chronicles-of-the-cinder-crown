/**
 * @file tests/cultural-headgear-and-crowns-pack.test.js
 * Contract, grounding, rawPruned === 0, LOD1 drift <= 2%, hollow underside,
 * drawCalls <= 10, canonical PBR (zero matte_voxel / static fluids),
 * headMountSocket, AtomicSpec closed whitelist, HEADGEAR_POLITY_LINKS,
 * and PackLoader tests for `pack_cultural_headgear_and_crowns`.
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
import { IsekaiRelicAndGuildArtifactBase } from '../src/registry/PolymorphicBaseClasses.js';
import { readAtomicSpec } from '../src/world/interaction/AtomicSpec.js';
import { extractPackEntries } from '../scripts/export/build-full-catalog-registry.mjs';
import { resolveDeclaredMaterial } from '../scripts/export/lib/semantic-materials.mjs';
import {
  computeOccupiedGridBounds,
  countConnectedComponents,
} from '../src/content/packs/weapons_tools/monster_race_arsenal/sculptHelpers.js';
import * as packMod from '../src/content/packs/weapons_tools/cultural_headgear_and_crowns/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/weapons_tools/cultural_headgear_and_crowns');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_HEADGEAR = Object.freeze([
  ['hlm_morningstar_winged_knight_sallet', 'kingdom_morningstar', 'kingdom_morningstar', 'T3', false],
  ['hlm_copperanvil_horned_forge_greathelm', 'commonwealth_copperanvil', 'commonwealth_copperanvil', 'T3', true],
  ['hlm_silverwoods_antler_leaf_circlet', 'concord_emerald_bough', 'concord_emerald_bough', 'T2', true],
  ['hlm_blacksail_plumed_captain_tricorn', 'black_sail_brotherhood', 'kingdom_greyharbor_south', 'T2', false],
  ['hlm_silver_spire_astral_wizard_hat', 'silver_spire_academy', 'neutral_astral_monastic_order', 'T3', true],
  ['hlm_drow_obsidian_spider_diadem', 'underdark_drow_enclave', 'neutral_astral_monastic_order', 'T3', true],
]);

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three(?:\/|['"])|import\s*\(\s*['"]three(?:\/|['"])|require\(['"]three(?:\/|['"])\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const ALLOWED_ATOMIC_KEYS = new Set(['version', 'ports', 'item']);

function computeOccupancyHash(grid) {
  let h = 2166136261;
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const bit = cells[i] !== 0 ? 1 : 0;
    h ^= bit + (i & 0xff);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `${grid.dimX}x${grid.dimY}x${grid.dimZ}:${h.toString(16)}`;
}

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel or static fluid literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js')).sort();
  assert.deepEqual(files, ['headgearA.js', 'headgearB.js', 'index.js']);

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    for (const forbidden of ['matte_voxel', 'unknown_solid', 'water', 'oil', 'magma']) {
      assert.ok(!content.includes(`'${forbidden}'`), `forbidden '${forbidden}' literal found in ${file}`);
      assert.ok(!content.includes(`"${forbidden}"`), `forbidden "${forbidden}" literal found in ${file}`);
    }
  }
});

test('pack metadata, exports, HEADGEAR_POLITY_LINKS, AtomicSpec whitelist, and AssetPackContract validation pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_cultural_headgear_and_crowns');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'weapons_tools');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.equal(packMod.NINE_CANONICAL_POLITY_IDS.length, 9);
  assert.deepEqual(packMod.PACK_BASE_CLASSES_USED, ['IsekaiRelicAndGuildArtifactBase']);
  for (const cls of packMod.PACK_BASE_CLASSES_USED) {
    assert.ok(POLYMORPHIC_BASE_CLASSES.includes(cls), `unknown base class ${cls}`);
  }
  assert.equal(packMod.ENTRIES.length, 6);
  assert.equal(packMod.entries.length, 6);
  assert.equal(packMod.getEntries().length, 6);
  assert.equal(Object.keys(packMod.HEADGEAR_POLITY_LINKS).length, 6);

  const builtPack = packMod.createPack();
  assert.equal(builtPack.packId, packMod.PACK_ID);
  assert.equal(builtPack.entries.length, 6);
  assert.equal(builtPack.headgearPolityLinks, packMod.HEADGEAR_POLITY_LINKS);

  const validation = validateAssetPackDescriptor(packMod.pack);
  assert.equal(
    validation.ok,
    true,
    `validateAssetPackDescriptor failed: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 6);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    EXPECTED_HEADGEAR.map(([id]) => id).sort()
  );

  const byId = new Map(packMod.ENTRIES.map((e) => [e.id, e]));
  for (const [id, faction, polityId, tier] of EXPECTED_HEADGEAR) {
    const entry = byId.get(id);
    assert.ok(entry, `missing entry ${id}`);
    assert.equal(entry.faction, faction);
    assert.equal(entry.polityId, polityId);
    assert.equal(entry.tier, tier);
    assert.ok(packMod.NINE_CANONICAL_POLITY_IDS.includes(entry.polityId));

    const link = packMod.HEADGEAR_POLITY_LINKS[id];
    assert.ok(link, `missing HEADGEAR_POLITY_LINKS for ${id}`);
    assert.equal(link.faction, faction);
    assert.equal(link.polityId, polityId);
    assert.equal(link.tier, tier);
    assert.equal(link.headMountSocket.attachBone, 'head');
    assert.deepEqual(link.headMountSocket.offsetM, { x: 0, y: 0.08, z: 0 });
    assert.deepEqual(entry.headMountSocket.offsetM, { x: 0, y: 0.08, z: 0 });

    assert.ok(Object.isFrozen(entry.atomicSpec));
    for (const k of Object.keys(entry.atomicSpec)) {
      assert.ok(ALLOWED_ATOMIC_KEYS.has(k), `${id}: disallowed atomicSpec key "${k}"`);
    }
    const parsed = readAtomicSpec(entry);
    assert.equal(parsed.version, 1);
    assert.ok(parsed.item && !('ports' in parsed));
  }
});

test('PackLoader lazy loads, registers into WorldContentRegistry, checks appraisal state, and disposes cleanly', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './weapons_tools/cultural_headgear_and_crowns/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, packMod.PACK_ID);
  assert.equal(record.entries.length, 6);

  const registered = [];
  const mockWorldRegistry = {
    registerIsekaiRelicOrArtifact(inst) {
      assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
      registered.push(inst);
    },
  };

  const summary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(summary.registeredCount, 6);
  assert.equal(registered.length, 6);

  for (const inst of registered) {
    const masked = inst.inspectArtifactView(false);
    const revealed = inst.inspectArtifactView(true);
    assert.equal(masked.isAppraised, false);
    assert.equal(revealed.isAppraised, true);
    assert.equal(inst.equipmentMeta.equipmentSlot, 'head');
    assert.deepEqual(inst.headMountSocket.offsetM, { x: 0, y: 0.08, z: 0 });
  }

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 6 headgear pieces meet LOD0 & LOD1 grounding, rawPruned===0, <=2% drift, hollow undersides, drawCalls<=10, canonical PBR, and unique silhouettes', () => {
  const expectEmissiveMap = new Map(EXPECTED_HEADGEAR.map(([id, , , , em]) => [id, em]));
  const occupancyHashes = new Set();

  for (const entry of packMod.ENTRIES) {
    const built0 = entry.buildAtomicBuffers({ lodLevel: 0 });
    const built1 = entry.buildAtomicBuffers({ lodLevel: 1 });
    assert.ok(Array.isArray(built0.buffers) && built0.buffers.length > 0, `${entry.id}: empty LOD0 buffers`);
    assert.ok(Array.isArray(built1.buffers) && built1.buffers.length > 0, `${entry.id}: empty LOD1 buffers`);
    assert.ok(built0.stats.drawCalls > 0 && built0.stats.drawCalls <= 10, `${entry.id}: drawCalls=${built0.stats.drawCalls} exceeds <= 10`);
    assert.ok(built1.stats.drawCalls > 0 && built1.stats.drawCalls <= 10, `${entry.id}: LOD1 drawCalls=${built1.stats.drawCalls} exceeds <= 10`);
    assert.ok(built0.stats.distinctColorCount >= 20, `${entry.id}: low distinctColorCount=${built0.stats.distinctColorCount}`);
    assert.equal(built0.voxelGrid.voxelSizeMeters, 0.01);

    // Pre/post prune zero-dropped-voxel invariant at BOTH LOD0 and LOD1
    const audit = built0.pruneAudit;
    assert.equal(audit.prePruneComponents, 1, `${entry.id}: LOD0 prePruneComponents=${audit.prePruneComponents}`);
    assert.equal(audit.postPruneComponents, 1, `${entry.id}: LOD0 postPruneComponents=${audit.postPruneComponents}`);
    assert.equal(audit.rawPruned, 0, `${entry.id}: LOD0 rawPruned=${audit.rawPruned}`);
    assert.equal(audit.droppedVoxels, 0, `${entry.id}: LOD0 droppedVoxels=${audit.droppedVoxels}`);
    assert.equal(audit.lod1DroppedVoxels, 0, `${entry.id}: LOD1 rawPruned=${audit.lod1DroppedVoxels}`);
    assert.equal(countConnectedComponents(built0.voxelGrid), 1, `${entry.id}: LOD0 disconnected voxels`);

    const lod1Grid = built0.voxelGrid.downsample(2);
    assert.equal(countConnectedComponents(lod1Grid), 1, `${entry.id}: LOD1 disconnected voxels`);
    assert.equal(lod1Grid.pruneFloatingVoxels({ policy: 'ground' }).pruned, 0, `${entry.id}: LOD1 pruneFloatingVoxels != 0`);

    // Verify hollowed interior underside around center head opening (y = 0..3)
    const g0 = built0.voxelGrid;
    const cx = Math.floor(g0.dimX / 2);
    const cz = Math.floor(g0.dimZ / 2);
    for (let y = 0; y <= 3; y += 1) {
      for (let z = cz - 3; z <= cz + 3; z += 1) {
        for (let x = cx - 3; x <= cx + 3; x += 1) {
          assert.equal(Boolean(g0.isSolid(x, y, z)), false, `${entry.id}: center interior cell (${x},${y},${z}) must be hollow`);
        }
      }
    }

    const occ = computeOccupiedGridBounds(g0);
    assert.equal(occ.minY, 0, `${entry.id}: grid minY must be 0`);
    assert.ok(occ.solidVoxels >= 2000, `${entry.id}: unexpectedly low solid voxels (${occ.solidVoxels})`);
    occupancyHashes.add(computeOccupancyHash(g0));

    // Strictly canonical PBR materials + finite floats + exact sharedMaterialKeys parity
    const emittedMats0 = new Set();
    let hasEmissiveLod0 = false;
    let hasEmissiveLod1 = false;
    for (const buf of built0.buffers) {
      if (buf.materialKey === 'emissive_rune') hasEmissiveLod0 = true;
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id}: non-canonical material "${buf.materialKey}"`);
      const resolved = resolveDeclaredMaterial(buf.materialKey);
      assert.ok(resolved && resolved.key !== 'matte_voxel' && resolved.key !== 'unknown_solid');
      emittedMats0.add(buf.materialKey);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      assert.equal(buf.normals.length, buf.positions.length);
      assert.equal(buf.colors.length, buf.positions.length);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id}: non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.deepEqual(
      [...emittedMats0].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id}: sharedMaterialKeys mismatch emitted buffers`
    );

    for (const buf of built1.buffers) {
      if (buf.materialKey === 'emissive_rune') hasEmissiveLod1 = true;
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id}: LOD1 non-canonical material "${buf.materialKey}"`);
    }
    if (expectEmissiveMap.get(entry.id)) {
      assert.equal(hasEmissiveLod0, true, `${entry.id}: expected emissive_rune at LOD0`);
      assert.equal(hasEmissiveLod1, true, `${entry.id}: expected emissive_rune to survive LOD1`);
    }

    // Handle buildVisual / build + ResourceScope + grounding + <= 2% bounds drift
    const scope = new ResourceScope(`test:${entry.id}`);
    const h0 = entry.buildVisual({ lodLevel: 0, scope });
    const h1 = entry.build(entry.id, { lodLevel: 1 });
    assert.equal(h0.craftTier, 'v3_mastercraft');
    assert.equal(h0.rawPruned, 0);
    assert.equal(h0.droppedVoxels, 0);
    assert.equal(h0.bounds.min.y, 0, `${entry.id}: LOD0 min.y=${h0.bounds.min.y}`);
    assert.equal(h1.bounds.min.y, 0, `${entry.id}: LOD1 min.y=${h1.bounds.min.y}`);
    assert.ok(h1.stats.vertexCount > 0 && h1.stats.vertexCount < h0.stats.vertexCount, `${entry.id}: LOD1 did not decimate`);
    assert.deepEqual(h0.headMountSocket.offsetM, { x: 0, y: 0.08, z: 0 });

    for (const axis of ['x', 'y', 'z']) {
      const span0 = h0.bounds.max[axis] - h0.bounds.min[axis];
      const span1 = h1.bounds.max[axis] - h1.bounds.min[axis];
      assert.ok(span0 >= 0.24 && span0 <= 0.46, `${entry.id}: ${axis} span ${span0}m outside wearable headgear bounds`);
      const driftPct = Math.abs(span1 - span0) / Math.max(1e-6, span0);
      assert.ok(
        driftPct <= 0.02,
        `${entry.id}: LOD0->LOD1 ${axis} drift ${(driftPct * 100).toFixed(2)}% > 2%`
      );
    }

    h1.dispose();
    scope.dispose();
    assert.equal(h0.disposed, true);
    assert.equal(h0.object3D.buffers.length, 0);
  }

  assert.equal(occupancyHashes.size, 6, 'All 6 headgear silhouettes must have unique 3D occupancy hashes');
});
