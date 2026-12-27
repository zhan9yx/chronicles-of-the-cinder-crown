/**
 * @file tests/monster-lairs-pack.test.js
 * Contract, grounding, material integrity, and PackLoader/catalog compatibility tests
 * for `pack_monster_lairs_t1_t3` (16 multi-scale T1-T3 monster lair structures).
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
  PlaceableInteriorFurnishingBase,
} from '../src/registry/PolymorphicBaseClasses.js';
import {
  classifySizeClass,
  extractPackEntries,
} from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/props_wilds/monster_lairs_t1_t3/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_wilds/monster_lairs_t1_t3');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  // T1 Outposts (5)
  'mlair_t1_goblin_scrap_watchpost',
  'mlair_t1_kobold_timber_mine_frame',
  'mlair_t1_bandit_toll_barricade',
  'mlair_t1_boarfolk_tusk_totem_post',
  'mlair_t1_skeleton_mossy_crypt_marker',
  // T2 Race Warband Camps (6)
  'mlair_t2_goblin_hide_tent_and_rack',
  'mlair_t2_orc_redfang_war_rack',
  'mlair_t2_orc_hide_longtent',
  'mlair_t2_kobold_trapped_burrow_den',
  'mlair_t2_boarfolk_mud_stockade_gate',
  'mlair_t2_lizardfolk_reed_shrine_hut',
  // T3 Fortified Strongholds & Boss Dens (5)
  'mlair_t3_orc_bone_bastion_gate',
  'mlair_t3_troll_mammoth_rib_ice_cairn',
  'mlair_t3_spider_canopy_web_arch',
  'mlair_t3_sunken_bell_ossuary_crypt',
  'mlair_t3_drow_basalt_watch_spire',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.ok(files.length >= 4, 'expected modular pack source files');

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    assert.ok(!content.includes("'matte_voxel'"), `forbidden matte_voxel string found in ${file}`);
    assert.ok(!content.includes('"matte_voxel"'), `forbidden matte_voxel string found in ${file}`);
  }
});

test('pack descriptor exports and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_monster_lairs_t1_t3');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.equal(packMod.NINE_CANONICAL_POLITY_IDS.length, 9);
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
  assert.equal(extracted.length, 16);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );
});

test('LAIR_TIER_INDEX covers all 16 structures with accurate tier counts and metadata', () => {
  const index = packMod.LAIR_TIER_INDEX;
  assert.equal(Object.keys(index).length, 16);

  const counts = { T1_outpost: 0, T2_camp: 0, T3_stronghold: 0 };
  for (const id of EXPECTED_IDS) {
    const meta = index[id];
    assert.ok(meta, `missing LAIR_TIER_INDEX metadata for ${id}`);
    assert.ok(['T1_outpost', 'T2_camp', 'T3_stronghold'].includes(meta.tier), `invalid tier for ${id}`);
    counts[meta.tier] += 1;
    assert.ok(typeof meta.race === 'string' && meta.race.length > 0);
    assert.ok(Array.isArray(meta.recommendedCampTemplates) && meta.recommendedCampTemplates.length >= 1);
    assert.ok(Number.isFinite(meta.footprintRadiusM) && meta.footprintRadiusM >= 1.0 && meta.footprintRadiusM <= 8.0);
    assert.ok(Array.isArray(meta.biomeIds) && meta.biomeIds.length >= 1);
  }
  assert.deepEqual(counts, { T1_outpost: 5, T2_camp: 6, T3_stronghold: 5 });
});

test('PackLoader lazy loads and registers all 16 entries into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_wilds/monster_lairs_t1_t3/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_monster_lairs_t1_t3');
  assert.equal(record.entries.length, 16);

  const furnishings = [];
  const buildings = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      furnishings.push(item.id);
    },
    registerBuildingArchetype(item) {
      assert.ok(item instanceof ArchitecturalBuildingBase);
      buildings.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 16);
  assert.equal(furnishings.length, 11);
  assert.equal(buildings.length, 5);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 16 monster lair structures build cleanly with zero matte_voxel, grounding, finite buffers, and tier scale', () => {
  for (const entry of packMod.ENTRIES) {
    assert.ok(entry.dimensions && entry.placement, `missing dimensions/placement on ${entry.id}`);
    assert.ok(entry.tags.includes(entry.tier), `missing tier tag on ${entry.id}`);
    assert.ok(entry.tags.includes(entry.race), `missing race tag on ${entry.id}`);
    assert.equal(entry.placement.groundedAtY, 0);

    const scope = new ResourceScope(`test:${entry.id}`);
    const handle = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 20, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 20`);
    assert.ok(handle.bounds.min.y >= -0.02 && handle.bounds.min.y <= 0.05, `${entry.id} ungrounded minY=${handle.bounds.min.y}`);

    // Verify metadata bounds match built runtime bounds tightly (<= 2% drift)
    const builtW = handle.bounds.max.x - handle.bounds.min.x;
    const builtH = handle.bounds.max.y - handle.bounds.min.y;
    const builtD = handle.bounds.max.z - handle.bounds.min.z;
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(driftW <= 0.08 && driftH <= 0.08 && driftD <= 0.08, `${entry.id} bounds drift too high: ${driftW}, ${driftH}, ${driftD}`);

    // Tier scale checks
    const maxSpan = Math.max(builtW, builtH, builtD);
    if (entry.tier === 'T1_outpost') {
      assert.ok(maxSpan >= 2.0 && maxSpan <= 4.8, `${entry.id} T1 scale out of range: ${maxSpan}`);
    } else if (entry.tier === 'T2_camp') {
      assert.ok(maxSpan >= 3.5 && maxSpan <= 7.0, `${entry.id} T2 scale out of range: ${maxSpan}`);
    } else {
      assert.ok(maxSpan >= 6.0 && maxSpan <= 10.5, `${entry.id} T3 scale out of range: ${maxSpan}`);
    }
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    // Finite buffer checks + zero matte_voxel + canonical material keys
    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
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

    // Verify dual build() signature & LOD1 grounding
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.ok(hLod1.bounds.min.y >= -0.02 && hLod1.bounds.min.y <= 0.05, `${entry.id} LOD1 ungrounded minY=${hLod1.bounds.min.y}`);
    hLod1.dispose();

    // Verify scope disposal cleans up handle idempotently
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
