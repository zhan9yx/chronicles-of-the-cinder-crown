/**
 * @file tests/packs/c11/carriages_ships_and_airships.test.js
 * Contract, discoveryMeta, driver/passenger/cargo interactionSockets, SeafaringVesselArchetypeBase
 * polar/draft behavior, static hygiene, 4-level import isolation, >= 12 exposed colors,
 * 6-BFS zero-floating-voxel, and ResourceScope lifecycle tests for Wave 8 Track C Round C11
 * Subagent 5: `pack_c11_carriages_ships_and_airships` (28 entries).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import pack, {
  pack as namedPack,
  ALL_TRANSPORT_ENTRIES,
  LAND_CARRIAGE_ENTRIES,
  SEAFARING_VESSEL_ENTRIES,
  SKY_AIRSHIP_ENTRIES,
  verifyTransportPackContract,
} from '../../../src/content/packs/maritime/carriages_ships_and_airships/index.js';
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
  IsekaiRelicAndGuildArtifactBase,
  SEAFARING_PROPULSION_RIG_LIST,
  SeafaringVesselArchetypeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const SUBPACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/maritime/carriages_ships_and_airships'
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

test('pack_c11_carriages_ships_and_airships passes validateAssetPackDescriptor for all 28 entries (10 land + 10 sea + 8 sky)', () => {
  assert.equal(pack, namedPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c11_carriages_ships_and_airships');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'maritime');
  assert.equal(pack.lazyLoadable, true);

  assert.equal(LAND_CARRIAGE_ENTRIES.length, 10);
  assert.equal(SEAFARING_VESSEL_ENTRIES.length, 10);
  assert.equal(SKY_AIRSHIP_ENTRIES.length, 8);
  assert.equal(ALL_TRANSPORT_ENTRIES.length, 28);
  assert.equal(pack.entries.length, 28);

  const check = verifyTransportPackContract();
  assert.equal(check.ok, true, JSON.stringify(check.errors, null, 2));
  const direct = validateAssetPackDescriptor(pack);
  assert.equal(direct.ok, true, JSON.stringify(direct.errors, null, 2));
});

test('static hygiene, 4-level import isolation, 0 middle-dot, 0 smooth primitives, and 0 banned IP/jargon words across subpack JS files', () => {
  const allowedExternalSpecs = new Set([
    '../../../../registry/PolymorphicBaseClasses.js',
    '../../../../contracts/validators.js',
    '../../../../core/VoxelCraftKernel.js',
    '../../../../core/VoxelV3SurfaceCraft.js',
    '../../../../core/VoxelV3RigKernel.js',
  ]);
  const forbiddenWordRe = /\b(?:sphere|cylinder|cone|torus|capsule|ring|circle|mithril|githyanki)\b/i;
  const forbiddenZhRe = /\u5409斯洋基|吉普赛|\u8ff7宫饭|\u5fae体素模型/;

  const jsFiles = collectJsFiles(SUBPACK_DIR);
  assert.equal(jsFiles.length, 6);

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
    assert.equal(forbiddenWordRe.test(source), false, `Forbidden smooth/IP word in ${repoRel}`);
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

test('all 28 vehicles enforce domain=maritime, c11_veh_ prefix, driver/passenger/cargo interactionSockets, stable i18nKey, and T1-T4 discoveryMeta', () => {
  const tiersSeen = new Set();
  const troupeEntry = pack.entries.find((e) => e.id === 'c11_veh_painted_troupe_caravan');
  assert.ok(troupeEntry);
  assert.equal(troupeEntry.name, '彩绘巡演篷车');

  for (const entry of pack.entries) {
    assert.ok(entry.id.startsWith('c11_veh_'), `Expected c11_veh_ prefix on ${entry.id}`);
    assert.equal(entry.domain, 'maritime');
    assert.ok(entry.category === 'vessel' || entry.category === 'prop');
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c11_veh_'));

    assert.match(entry.name, /^[\u4e00-\u9fff]{2,6}$/, `Invalid name "${entry.name}"`);
    assert.ok(
      entry.lore.length >= 25 && entry.lore.length <= 60,
      `${entry.id} lore length=${entry.lore.length} out of [25, 60]`
    );
    assert.equal(entry.lore.includes('\u00b7'), false);

    const expectedNameKey = `pack.c11.maritime.${entry.id}.name`;
    const expectedLoreKey = `pack.c11.maritime.${entry.id}.lore`;
    assert.equal(entry.i18nKey, expectedNameKey);
    assert.equal(entry.i18nLoreKey, expectedLoreKey);

    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 3);
    const socketActions = new Set(entry.interactionSockets.map((s) => s.actionId));
    for (const reqRole of ['driver_helm', 'passenger_seat', 'cargo_hold']) {
      assert.equal(socketActions.has(reqRole), true, `${entry.id} missing socket ${reqRole}`);
    }

    const dm = entry.discoveryMeta;
    assert.ok(dm, `Missing discoveryMeta on ${entry.id}`);
    const dmRes = validateAssetDiscoveryMeta(dm);
    assert.equal(dmRes.ok, true, JSON.stringify(dmRes.errors));

    assert.equal(dm.schemaVersion, 1);
    assert.ok([1, 2, 3, 4].includes(dm.rarityTier), `Expected 1..4 rarityTier on ${entry.id}`);
    assert.equal(dm.provenanceEligible, true);
    assert.equal(dm.rewardCategory, 'life_masterwork');
    assert.equal(dm.hubAnchorTag, 'hub_grand_freeport');
    assert.equal(dm.blueprintEligible, true);
    assert.equal(dm.companionEligible, false);
    assert.equal(dm.i18nKey, expectedNameKey);
    assert.equal(dm.i18nLoreKey, expectedLoreKey);
    assert.ok(Array.isArray(dm.biomeTags) && dm.biomeTags.length >= 1);
    assert.ok(Array.isArray(dm.cultureTags) && dm.cultureTags.length >= 1);

    for (const forbidden of FORBIDDEN_DISCOVERY_FIELDS) {
      assert.equal(forbidden in dm, false, `Forbidden field "${forbidden}" in ${entry.id}.discoveryMeta`);
    }

    tiersSeen.add(dm.rarityTier);
  }

  assert.deepEqual([...tiersSeen].sort(), [1, 2, 3, 4]);
});

test('registerIntoWorldContentRegistry registers all 28 vehicles across SeafaringVesselArchetypeBase and IsekaiRelicAndGuildArtifactBase covering all 4 propulsion rigs', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c11_carriages_ships_and_airships');
  assert.equal(report.domain, 'maritime');
  assert.equal(report.registeredCount, 28);
  assert.deepEqual(report.byBaseClass, {
    SeafaringVesselArchetypeBase: 13,
    IsekaiRelicAndGuildArtifactBase: 15,
  });

  const rigsSeen = new Set();
  for (const inst of registry.seafaringVessels.values()) {
    assert.ok(inst instanceof SeafaringVesselArchetypeBase);
    rigsSeen.add(inst.propulsionRigType);
    const mult = inst.evaluateWindSailPolarMultiplier(0.2, 0.8);
    assert.ok(Number.isFinite(mult) && mult > 0);
  }
  for (const rig of SEAFARING_PROPULSION_RIG_LIST) {
    assert.equal(rigsSeen.has(rig), true, `Expected rig ${rig} to be represented`);
  }

  for (const inst of registry.isekaiRelicsAndArtifacts.values()) {
    assert.ok(inst instanceof IsekaiRelicAndGuildArtifactBase);
  }

  const scope = new ResourceScope('test_c11_vehicles_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.entryCount, 28);
  assert.equal(loaded.instances.length, 28);
  assert.equal(scope.getStats().activeHandles, 0);
  scope.dispose();
});

test('all 28 vehicles enforce >= 12 exposed colors, 6-BFS 0 floating voxels, grounded/waterline bounds alignment, budget compliance, and 0-leak dispose()', () => {
  const seafaringSet = new Set(SEAFARING_VESSEL_ENTRIES.map((e) => e.id));

  // Exercise every original budget renderer, including the dual-tier entries.
  for (const asset of pack.entries) {
    const entry = asset.budgetVariant ?? asset;
    const cap = ASSET_BUDGETS[entry.category];
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.ok(entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.ok(entry.budget.declaredVertices <= cap.maxVertices);
    assert.ok(entry.budget.declaredDrawCalls <= cap.maxDrawCalls);

    const scope = new ResourceScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({ scope });
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.userData.hasBakedAO, true);
    const stats = handle.object3D.userData.voxelStats;

    assert.equal(stats.prunedFloatingVoxels, 0, `${entry.id} had pre-prune floating voxels`);
    assert.equal(stats.floatingVoxelsAfterPrune, 0, `${entry.id} had floating voxels`);
    assert.ok(
      stats.distinctColors >= 12,
      `${entry.id} distinctColors=${stats.distinctColors} must be >= 12`
    );
    assert.ok(
      stats.vertexCount > 0 &&
        stats.vertexCount <= entry.budget.declaredVertices &&
        stats.vertexCount <= cap.maxVertices,
      `${entry.id} vertexCount=${stats.vertexCount} exceeds ${entry.budget.declaredVertices}`
    );
    assert.ok(
      stats.primitiveStamps <= entry.budget.declaredPrimitives &&
        stats.primitiveStamps <= cap.maxPrimitives,
      `${entry.id} primitiveStamps=${stats.primitiveStamps} exceeds ${entry.budget.declaredPrimitives}`
    );
    assert.ok(stats.drawCalls >= 2 && stats.drawCalls <= cap.maxDrawCalls);

    if (seafaringSet.has(entry.id)) {
      assert.equal(entry.allowSubmergedBelowZero, true);
      assert.ok(entry.bounds.min.y < 0);
      assert.ok(Math.abs(stats.boundsMinY - entry.bounds.min.y) <= 1e-4);
    } else {
      assert.equal(entry.bounds.min.y, 0);
      assert.equal(stats.boundsMinY, 0);
    }

    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4);
      assert.ok(bb.max.x <= entry.bounds.max.x + 1e-4);
      assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4);
      assert.ok(bb.max.y <= entry.bounds.max.y + 1e-4);
      assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4);
      assert.ok(bb.max.z <= entry.bounds.max.z + 1e-4);
    }

    assert.ok(scope.getStats().activeHandles > 0);
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    scope.dispose();
  }
});
