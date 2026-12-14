/**
 * @file tests/packs/c10/farmlands_pastures_and_fences.test.js
 * Contract, discoveryMeta, buildingMeta, 10-layer 4-facade relief, static hygiene,
 * 4-level import isolation, >= 11 / >= 22 exposed color tones, 6-BFS connectivity,
 * V2 VoxelCraftKernel Baked-AO craft standards, and ResourceScope lifecycle tests for
 * Wave 8 Track C Round C10 Subagent 7: `pack_c10_farmlands_pastures_and_fences` (32 entries).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  pack as namedPack,
  ALL_FARMLAND_RURAL_ENTRIES,
  FARMLAND_PLOT_AND_FENCE_ENTRIES,
  RURAL_LABOR_AND_BUILDING_ENTRIES,
  verifyFarmlandsPackContract,
} from '../../../src/content/packs/buildings_rural/farmlands_pastures_and_fences/index.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import {
  ArchitecturalBuildingBase,
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/buildings_rural/farmlands_pastures_and_fences'
);

const FORBIDDEN_DISCOVERY_FIELDS = [
  'dropRate',
  'combatDamageBonus',
  'provenanceStamp',
  'dropWeight',
  'attackPower',
];

function collectJsFiles(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...collectJsFiles(full));
    else if (ent.isFile() && ent.name.endsWith('.js')) out.push(full);
  }
  return out.sort();
}

function pointInsideAabbStrict(pt, box) {
  return (
    pt.x > box.min.x + 1e-4 &&
    pt.x < box.max.x - 1e-4 &&
    pt.y > box.min.y + 1e-4 &&
    pt.y < box.max.y - 1e-4 &&
    pt.z > box.min.z + 1e-4 &&
    pt.z < box.max.z - 1e-4
  );
}

test('pack_c10_farmlands_pastures_and_fences passes validateAssetPackDescriptor for all 32 entries', () => {
  assert.equal(pack, namedPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c10_farmlands_pastures_and_fences');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'buildings_rural');
  assert.equal(pack.lazyLoadable, true);

  assert.equal(FARMLAND_PLOT_AND_FENCE_ENTRIES.length, 21);
  assert.equal(RURAL_LABOR_AND_BUILDING_ENTRIES.length, 11);
  assert.equal(ALL_FARMLAND_RURAL_ENTRIES.length, 32);
  assert.equal(pack.entries.length, 32);

  const check = verifyFarmlandsPackContract();
  assert.equal(check.ok, true, JSON.stringify(check.errors, null, 2));
  const direct = validateAssetPackDescriptor(pack);
  assert.equal(direct.ok, true, JSON.stringify(direct.errors, null, 2));
});

test('static hygiene, 4-level import isolation, 0 middle-dot, 0 smooth primitives, and 0 banned rural jargon across subpack JS files', () => {
  const allowedExternalSpecs = new Set([
    '../../../../registry/PolymorphicBaseClasses.js',
    '../../../../contracts/validators.js',
    '../../../../core/VoxelCraftKernel.js',
  ]);
  const forbiddenWordRe = /\b(?:sphere|cylinder|cone|torus|capsule|ring|circle|mithril)\b/i;
  const forbiddenZhRe = /\u6b20发达乡村|\u5fae体素模型|\u8ff7宫饭/;

  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.equal(jsFiles.length, 4);

  for (const absPath of jsFiles) {
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absPath)
      .split(path.sep)
      .join('/');
    const repoRel = path.relative(REPO_ROOT, absPath).split(path.sep).join('/');

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath: repoRel,
    });
    assert.equal(auditErrors.length, 0, `Audit errors in ${repoRel}: ${JSON.stringify(auditErrors)}`);

    const hygiene = validateTextHygiene(source, repoRel);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `Forbidden middle-dot found in ${repoRel}`);
    assert.equal(forbiddenWordRe.test(source), false, `Forbidden smooth/jargon word in ${repoRel}`);
    assert.equal(forbiddenZhRe.test(source), false, `Forbidden Zh phrase in ${repoRel}`);

    const noSmooth = validateNoSmoothPrimitives(source, repoRel);
    assert.equal(noSmooth.ok, true, JSON.stringify(noSmooth.errors));

    const importRe = /\b(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/g;
    let m;
    while ((m = importRe.exec(source)) !== null) {
      const spec = m[1];
      const isLocal = spec.startsWith('./') && !spec.includes('..');
      assert.ok(
        isLocal || allowedExternalSpecs.has(spec),
        `Disallowed import "${spec}" in ${repoRel}`
      );
    }
  }
});

test('all 32 entries enforce domain=buildings_rural, c10_frm_ prefix, stable i18nKey, 2-6 CJK names, 25-60 char lore, and valid T0-T2 discoveryMeta', () => {
  const tiersSeen = new Set();

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c10_frm_'), `Expected c10_frm_ prefix on ${entry.id}`);
    assert.equal(entry.domain, 'buildings_rural');
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c10_frm_'));

    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `Invalid name "${entry.name}"`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(entry.lore.includes('\u00b7'), false);

    const expectedNameKey = `pack.c10.buildings_rural.${entry.id}.name`;
    const expectedLoreKey = `pack.c10.buildings_rural.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    const dm = entry.discoveryMeta;
    assert.ok(dm, `Missing discoveryMeta on ${entry.id}`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors));

    assert.equal(dm.schemaVersion, 1);
    assert.ok([0, 1, 2].includes(dm.rarityTier), `Expected 0..2 rarityTier on ${entry.id}`);
    assert.equal(dm.provenanceEligible, false);
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);
    assert.deepEqual(dm.biomeTags, ['farmland_pasture', 'rural_village', 'river_meadow']);
    assert.deepEqual(dm.climateTags, ['temperate']);
    assert.deepEqual(dm.cultureTags, ['polity_morningstar', 'homestead_slow_life']);

    for (const forbidden of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(forbidden in dm, false, `Forbidden field "${forbidden}" in ${entry.id}.discoveryMeta`);
    }

    tiersSeen.add(dm.rarityTier);
  }

  assert.deepEqual([...tiersSeen].sort(), [0, 1, 2]);
});

test('registerIntoWorldContentRegistry registers all 32 polymorphic instances across 3 base classes and pack.load leaves 0 active handles', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c10_farmlands_pastures_and_fences');
  assert.equal(report.domain, 'buildings_rural');
  assert.equal(report.registeredCount, 32);
  assert.deepEqual(report.byBaseClass, {
    ArchitecturalBuildingBase: 2,
    BiomeAndLandformBase: 11,
    IsekaiRelicAndGuildArtifactBase: 19,
  });

  for (const inst of registry.buildingArchetypes.values()) {
    assert.ok(inst instanceof ArchitecturalBuildingBase);
  }
  for (const inst of registry.biomes.values()) {
    assert.ok(inst instanceof BiomeAndLandformBase);
  }
  for (const inst of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
  }

  const scope = new ResourceScope('test_c10_farmlands_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.entryCount, 32);
  assert.equal(loaded.instances.length, 32);
  assert.equal(scope.getStats().activeHandles, 0);
  scope.dispose();
});

test('all 32 entries enforce V2 Baked AO, 6-BFS 0 floating voxels, >= 11 exposed colors (>= 22, -2.25m skirt, door >= 1.6m, and 10-layer 4-facade relief on buildings), and 0-leak dispose()', () => {
  for (const entry of pack.entries) {
    const cap = ASSET_BUDGETS[entry.category];
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredVertices <= cap.maxVertices);
    assert.ok(entry.budget.declaredDrawCalls <= cap.maxDrawCalls);

    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });
    const stats = handle.object3D.userData.voxelStats;
    const relief = stats.facadeReliefStats;

    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(stats.hasBakedAO, true);
    assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} had pre-prune floating voxels`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} had floating voxels`);
    if (entry.category === 'flora') {
      // Under domain=buildings_rural, check-asset-craft routes flora crop plots to building bucket [2400, 18000]
      assert.ok(
        stats.vertexCount >= 2400 && stats.vertexCount <= 4200,
        `${entry.id} flora plot vertexCount=${stats.vertexCount} out of V2 [2400, 4200]`
      );
    } else {
      assert.ok(
        stats.vertexCount >= 2400 &&
          stats.vertexCount <= entry.budget.declaredVertices &&
          stats.vertexCount <= cap.maxVertices,
        `${entry.id} vertexCount=${stats.vertexCount} out of [2400, ${entry.budget.declaredVertices}]`
      );
    }
    assert.ok(
      stats.primitiveStamps <= entry.budget.declaredPrimitives &&
        stats.primitiveStamps <= cap.maxPrimitives,
      `${entry.id} primitiveStamps=${stats.primitiveStamps} exceeds ${entry.budget.declaredPrimitives}`
    );
    assert.ok(stats.drawCalls >= 1 && stats.drawCalls <= cap.maxDrawCalls);

    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4);
      assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4);
      assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4);
      assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4);
      assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4);
      assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4);
    }

    if (entry.category === 'building') {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.equal(entry.bounds.min.y, -2.25);
      assert.equal(stats.boundsMinY, -2.25);
      assert.ok(
        stats.distinctColors >= 22,
        `${entry.id} building distinctColors=${stats.distinctColors} must be >= 22`
      );
      assert.ok(
        relief.posXPlanesCount >= 10 &&
          relief.negXPlanesCount >= 10 &&
          relief.posZPlanesCount >= 10 &&
          relief.negZPlanesCount >= 10,
        `${entry.id} must have >= 10 relief planes on all 4 facades`
      );

      const bm = entry.buildingMeta;
      assert.ok(bm && bm.stories >= 1);
      assert.ok(bm.doorClearWidthM >= 1.6);
      assert.equal(bm.zeroFloatingVoxelsVerified, true);
      assert.equal(bm.floors.length, bm.stories);

      for (const portal of bm.portals) {
        assert.ok(portal.width >= 1.6);
        const probe = {
          x: portal.center.x - portal.normal.x * 0.25,
          y: 1.0,
          z: portal.center.z - portal.normal.z * 0.25,
        };
        for (const col of entry.colliders) {
          assert.equal(pointInsideAabbStrict(probe, col.bounds), false);
        }
      }
    } else {
      assert.equal(entry.bounds.min.y, 0);
      assert.equal(stats.boundsMinY, 0);
      assert.ok(
        stats.distinctColors >= 11,
        `${entry.id} distinctColors=${stats.distinctColors} must be >= 11`
      );
    }

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    scope.dispose();
  }
});
