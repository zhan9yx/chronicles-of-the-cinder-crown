/**
 * @file tests/civic-living-vignettes-pack.test.js
 * Contract, grounding, zero-dropped-voxels, zero-matte_voxel, dry-fluid-shell,
 * AI anchor link, and PackLoader compatibility tests for `pack_civic_living_vignettes`.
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
import { PlaceableInteriorFurnishingBase } from '../src/registry/PolymorphicBaseClasses.js';
import {
  classifySizeClass,
  extractPackEntries,
} from '../scripts/export/build-full-catalog-registry.mjs';
import * as packMod from '../src/content/packs/props_civic/civic_living_vignettes/index.js';
import semanticMaterialTable from '../docs/architecture_research/semantic_material_table.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/props_civic/civic_living_vignettes');
const NPC_SOCIAL_RS = path.join(REPO_ROOT, 'rust/seed_core/src/npc_social_group.rs');

const CANONICAL_MAT_KEYS = new Set(
  semanticMaterialTable.materials
    .map((m) => m.key)
    .filter((k) => k !== 'matte_voxel' && k !== 'unknown_solid' && k !== 'water' && k !== 'oil' && k !== 'magma')
);

const EXPECTED_IDS = [
  'cvig_town_square_fountain_bench_arc',
  'cvig_tavern_outdoor_hearth_table_set',
  'cvig_bard_wooden_busking_stage',
  'cvig_guard_patrol_bell_sentry_box',
  'cvig_market_canvas_rain_shelter_awning',
  'cvig_caravan_waypost_hitching_rail',
];

const THREE_IMPORT_RE = /(?:import\s+(?:[\s\S]*?\s+from\s+)?['"]three['"]|require\(['"]three['"]\))/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;

test('source hygiene: zero three imports, zero spaced middots, zero emoji, zero matte_voxel literals', () => {
  const files = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.js'));
  assert.deepEqual(
    files.sort(),
    ['civicVignettesA.js', 'civicVignettesB.js', 'index.js']
  );

  for (const file of files) {
    const content = fs.readFileSync(path.join(PACK_DIR, file), 'utf8');
    assert.ok(!THREE_IMPORT_RE.test(content), `forbidden three import found in ${file}`);
    assert.ok(!SPACED_MIDDOT_RE.test(content), `forbidden spaced middot found in ${file}`);
    assert.ok(!EMOJI_RE.test(content), `forbidden emoji found in ${file}`);
    assert.ok(!content.includes("'matte_voxel'"), `forbidden matte_voxel string found in ${file}`);
    assert.ok(!content.includes('"matte_voxel"'), `forbidden matte_voxel string found in ${file}`);
    assert.ok(!content.includes("'water'"), `forbidden static water material string found in ${file}`);
    assert.ok(!content.includes('"water"'), `forbidden static water material string found in ${file}`);
  }
});

test('pack descriptor exports and validateAssetPackDescriptor contract pass', () => {
  assert.equal(packMod.PACK_ID, 'pack_civic_living_vignettes');
  assert.equal(packMod.PACK_VERSION, '1.0.0');
  assert.equal(packMod.PACK_DOMAIN, 'furnishings');
  assert.ok(ASSET_PACK_DOMAINS.includes(packMod.PACK_DOMAIN));
  assert.equal(packMod.NINE_CANONICAL_POLITY_IDS.length, 9);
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

  const extracted = extractPackEntries(packMod);
  assert.equal(extracted.length, 6);
  assert.deepEqual(
    extracted.map((e) => e.id).sort(),
    [...EXPECTED_IDS].sort()
  );
});

test('CIVIC_AI_ANCHOR_LINKS maps all 6 vignettes to valid npc_social_group.rs functions and anchor kinds', () => {
  const links = packMod.CIVIC_AI_ANCHOR_LINKS;
  assert.equal(Object.keys(links).length, 6);

  const rustSrc = fs.readFileSync(NPC_SOCIAL_RS, 'utf8');
  const validFns = new Set(
    [...rustSrc.matchAll(/pub fn ([a-z0-9_]+)\s*\(/g)].map((m) => m[1])
  );
  const validKinds = new Set(
    [...rustSrc.matchAll(/Self::[A-Za-z]+\s*=>\s*"([a-z0-9_]+)"/g)].map((m) => m[1])
  );

  for (const id of EXPECTED_IDS) {
    const link = links[id];
    assert.ok(link, `missing CIVIC_AI_ANCHOR_LINKS entry for ${id}`);
    assert.equal(link.rustModule, 'rust/seed_core/src/npc_social_group.rs');
    assert.ok(validFns.has(link.behaviorFn), `unknown Rust behavior fn ${link.behaviorFn} for ${id}`);
    for (const sec of link.secondaryBehaviorFns) {
      assert.ok(validFns.has(sec), `unknown Rust secondary fn ${sec} for ${id}`);
    }
    assert.ok(validKinds.has(link.socialAnchorKind), `unknown SocialAnchorKind ${link.socialAnchorKind} for ${id}`);
    for (const alt of link.alternateAnchorKinds) {
      assert.ok(validKinds.has(alt), `unknown alternate SocialAnchorKind ${alt} for ${id}`);
    }
    assert.ok(Number.isFinite(link.recommendedRadiusM) && link.recommendedRadiusM >= 1.5 && link.recommendedRadiusM <= 5.0);
    assert.ok(Number.isInteger(link.recommendedCapacity) && link.recommendedCapacity >= 2);
  }
});

test('PackLoader lazy loads and registers all 6 entries into a mock WorldContentRegistry', async () => {
  const registry = new PackRegistry();
  registry.registerManifestEntry({
    packId: packMod.PACK_ID,
    domain: packMod.PACK_DOMAIN,
    packVersion: packMod.PACK_VERSION,
    modulePath: './props_civic/civic_living_vignettes/index.js',
    baseClassesUsed: [...packMod.PACK_BASE_CLASSES_USED],
    polityIds: [...packMod.NINE_CANONICAL_POLITY_IDS],
    enabled: true,
    loader: async () => packMod,
  });

  const loader = new PackLoader({ registry });
  const record = await loader.loadPack(packMod.PACK_ID);
  assert.equal(record.packId, 'pack_civic_living_vignettes');
  assert.equal(record.entries.length, 6);

  const furnishings = [];
  const mockWorldRegistry = {
    registerPlaceableInteriorFurnishing(item) {
      assert.ok(item instanceof PlaceableInteriorFurnishingBase);
      furnishings.push(item.id);
    },
  };

  const regSummary = registerIntoWorldContentRegistry(record, mockWorldRegistry);
  assert.equal(regSummary.registeredCount, 6);
  assert.equal(furnishings.length, 6);

  loader.dispose();
  assert.equal(loader.isLoaded(packMod.PACK_ID), false);
});

test('all 6 vignettes build cleanly: grounded minY===0, <=2% drift, drawCalls<=16, 0 dropped, 0 matte_voxel, dry fluid shells', () => {
  for (const entry of packMod.ENTRIES) {
    assert.equal(entry.baseClass, 'PlaceableInteriorFurnishingBase');
    assert.equal(entry.placement.groundedAtY, 0);
    assert.ok(entry.aiAnchorLink, `missing aiAnchorLink on ${entry.id}`);

    const scope = new ResourceScope(`test:${entry.id}`);
    const handle = entry.buildVisual({ lodLevel: 0, scope });
    assert.equal(handle.craftTier, 'v3_mastercraft');
    assert.ok(handle.stats.vertexCount > 0, `${entry.id} has 0 vertices`);
    assert.ok(handle.stats.triangleCount > 0, `${entry.id} has 0 triangles`);
    assert.ok(handle.stats.drawCalls > 0 && handle.stats.drawCalls <= 16, `${entry.id} drawCalls=${handle.stats.drawCalls} exceeds 16`);
    assert.equal(handle.droppedVoxels, 0, `${entry.id} dropped ${handle.droppedVoxels} floating voxels`);
    assert.equal(handle.bounds.min.y, 0, `${entry.id} not strictly grounded minY=${handle.bounds.min.y}`);

    // Verify metadata bounds match built runtime bounds tightly (<= 2% drift)
    const builtW = handle.bounds.max.x - handle.bounds.min.x;
    const builtH = handle.bounds.max.y - handle.bounds.min.y;
    const builtD = handle.bounds.max.z - handle.bounds.min.z;
    const driftW = Math.abs(builtW - entry.dimensions.widthM) / Math.max(0.1, builtW);
    const driftH = Math.abs(builtH - entry.dimensions.heightM) / Math.max(0.1, builtH);
    const driftD = Math.abs(builtD - entry.dimensions.depthM) / Math.max(0.1, builtD);
    assert.ok(
      driftW <= 0.02 && driftH <= 0.02 && driftD <= 0.02,
      `${entry.id} bounds drift > 2%: w=${driftW.toFixed(4)} h=${driftH.toFixed(4)} d=${driftD.toFixed(4)}`
    );
    assert.ok(['medium', 'large', 'huge'].includes(classifySizeClass([builtW, builtH, builtD])));

    // Dry closed-shell basin verification
    if (entry.forbidStaticWater) {
      assert.equal(handle.forbidStaticWater, true, `${entry.id} missing handle.forbidStaticWater`);
      assert.ok(Array.isArray(handle.fluidContainers) && handle.fluidContainers.length >= 1);
      for (const fc of handle.fluidContainers) {
        assert.equal(fc.closedShell, true);
        assert.equal(fc.dry, true);
        assert.equal(fc.dryShell, true);
        assert.equal(fc.forbidStaticWater, true);
        assert.equal(fc.initialVolumeLiters, 0);
        assert.equal(fc.initialMass, 0);
      }
    }

    // Finite buffer checks + zero matte_voxel + zero water + canonical material keys
    assert.ok(Array.isArray(handle.object3D.buffers) && handle.object3D.buffers.length === handle.stats.drawCalls);
    const emittedMats = new Set();
    for (const buf of handle.object3D.buffers) {
      assert.notEqual(buf.materialKey, 'matte_voxel', `${entry.id} emitted matte_voxel`);
      assert.notEqual(buf.materialKey, 'water', `${entry.id} emitted static water`);
      assert.ok(CANONICAL_MAT_KEYS.has(buf.materialKey), `${entry.id} emitted non-canonical material "${buf.materialKey}"`);
      emittedMats.add(buf.materialKey);
      assert.ok(buf.vertexCount > 0);
      assert.ok(buf.indices.length > 0 && buf.indices.length % 3 === 0);
      for (const arr of [buf.positions, buf.normals, buf.colors]) {
        for (let i = 0; i < arr.length; i += 1) {
          assert.ok(Number.isFinite(arr[i]), `${entry.id} non-finite float in ${buf.materialKey}`);
        }
      }
    }
    assert.deepEqual(
      [...emittedMats].sort(),
      [...entry.budget.sharedMaterialKeys].sort(),
      `${entry.id} declared sharedMaterialKeys mismatch emitted buffers`
    );

    // Verify dual build() signature & LOD1 decimation + grounding
    const hLod1 = entry.build(entry.id, { lodLevel: 1 });
    assert.ok(hLod1.stats.vertexCount > 0 && hLod1.stats.vertexCount < handle.stats.vertexCount, `${entry.id} LOD1 did not decimate`);
    assert.equal(hLod1.bounds.min.y, 0, `${entry.id} LOD1 ungrounded minY=${hLod1.bounds.min.y}`);
    hLod1.dispose();

    // Verify scope disposal cleans up handle idempotently
    scope.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.buffers.length, 0);
  }
});
