/**
 * @file tests/packs/cultures/mistfen_spore_alchemists_market.test.js
 * Unit and contract verification suite for Track C C4-08 (Resculpt Wave R2-10h1):
 * `pack_c4_culture_mistfen_spore_alchemists_market` (Mistfen Floating Bamboo Herb Bazaar,
 * Hanging-Gourd Elixir Apothecarion, Poled Bamboo Raft & Bioluminescent Spore-Toad pack).
 *
 * Run with:
 *   node --test tests/packs/cultures/mistfen_spore_alchemists_market.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BODY_REGIONS,
  FASHION_SLOTS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  HiredNpcStaffContractBase,
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
  LeasablePremisesArchetypeBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  SeafaringVesselArchetypeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  PackRegistry,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/index.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';

import defaultPack, {
  pack,
  MISTFEN_MARKET_BASE_CLASSES_USED,
  MISTFEN_POLITY_ID,
} from '../../../src/content/packs/cultures/mistfen_spore_alchemists_market/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const MISTFEN_MARKET_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/mistfen_spore_alchemists_market'
);

const EXPECTED_ENTRIES = Object.freeze([
  {
    id: 'c4_mf_bld_floating_bamboo_herb_bazaar',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    minY: -2.4,
  },
  {
    id: 'c4_mf_prem_alembic_elixir_apothecarion',
    category: 'building',
    baseClass: 'LeasablePremisesArchetypeBase',
    minY: -2.2,
  },
  {
    id: 'c4_mf_furn_hundred_herb_drawer_cabinet',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    minY: 0,
  },
  {
    id: 'c4_mf_furn_copper_gourd_alembic_still',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    minY: 0,
  },
  {
    id: 'c4_mf_garment_veiled_bamboo_apothecary_hat',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    minY: 0,
  },
  {
    id: 'c4_mf_garment_herb_pouch_sash_apron',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    minY: 0,
  },
  {
    id: 'c4_mf_wep_jade_pestle_censer_wand',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    minY: 0,
  },
  {
    id: 'c4_mf_inst_mist_bamboo_tube_zither',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    minY: 0,
  },
  {
    id: 'c4_mf_dish_herbal_tortoise_jelly_honey_bowl',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    minY: 0,
  },
  {
    id: 'c4_mf_dish_five_flower_cooling_tea_bamboo_jug',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    minY: 0,
  },
  {
    id: 'c4_mf_vessel_poled_bamboo_apothecary_raft',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    minY: -0.35,
  },
  {
    id: 'c4_mf_mon_lantern_spore_mire_toad',
    category: 'creature',
    baseClass: 'IsekaiMonsterEcologyArchetypeBase',
    minY: 0,
  },
]);

function collectDirJsFiles(dirPath) {
  const out = [];
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const abs = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      out.push(...collectDirJsFiles(abs));
    } else if (item.isFile() && item.name.endsWith('.js')) {
      out.push(abs);
    }
  }
  out.sort();
  return out;
}

function pointInsideAabb(pt, bounds) {
  return (
    pt.x > bounds.min.x + 1e-4 &&
    pt.x < bounds.max.x - 1e-4 &&
    pt.y > bounds.min.y + 1e-4 &&
    pt.y < bounds.max.y - 1e-4 &&
    pt.z > bounds.min.z + 1e-4 &&
    pt.z < bounds.max.z - 1e-4
  );
}

function assertUnitQuaternion(q, label) {
  const norm = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(
    Math.abs(norm - 1.0) < 1e-5,
    `Expected unit quaternion for ${label}, got norm=${norm}`
  );
}

test('1. Contract validation: validateAssetPackDescriptor(pack) passes 100% with exact 7 baseClassesUsed and 12 c4_mf_* entries', () => {
  assert.equal(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_mistfen_spore_alchemists_market');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, [MISTFEN_POLITY_ID]);
  assert.equal(pack.baseClassesUsed.length, 7);
  assert.deepEqual(pack.baseClassesUsed, MISTFEN_MARKET_BASE_CLASSES_USED);
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.entries.length, 12);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 validation errors, got: ${JSON.stringify(validation.errors, null, 2)}`
  );
  assert.equal(validation.errors.length, 0);

  const observedBaseClasses = new Set();
  for (let i = 0; i < EXPECTED_ENTRIES.length; i += 1) {
    const exp = EXPECTED_ENTRIES[i];
    const entry = pack.entries[i];
    assert.equal(entry.id, exp.id);
    assert.ok(entry.id.startsWith('c4_mf_'));
    assert.equal(entry.domain, 'cultures');
    assert.equal(entry.category, exp.category);
    assert.equal(entry.baseClass, exp.baseClass);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, exp.minY);
    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.ok(entry.iconRecipe.recipeId.startsWith('icon_c4_mf_'));
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
    observedBaseClasses.add(entry.baseClass);
  }
  assert.equal(
    observedBaseClasses.size,
    pack.baseClassesUsed.length,
    'pack.baseClassesUsed must match the exact set of baseClasses used by entries'
  );
});

test('2. Source hygiene & 4-level relative import isolation: auditPackJsSource scans 0 violations', () => {
  const jsFiles = collectDirJsFiles(MISTFEN_MARKET_DIR);
  assert.ok(jsFiles.length >= 3);

  const allowedResolvedTargets = new Set([
    path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js'),
    path.join(REPO_ROOT, 'src/contracts/validators.js'),
    path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js'),
  ]);

  for (const absFile of jsFiles) {
    const source = fs.readFileSync(absFile, 'utf8');
    const relFromPacks = path
      .relative(path.join(REPO_ROOT, 'src/content/packs'), absFile)
      .split(path.sep)
      .join('/');
    const repoRelPath = path.relative(REPO_ROOT, absFile).split(path.sep).join('/');

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      errors,
      [],
      `auditPackJsSource violations in ${repoRelPath}: ${JSON.stringify(errors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot chars`);

    const importRegex = /\bfrom\s+['"]([^'"]+)['"]/g;
    let match;
    while ((match = importRegex.exec(source)) !== null) {
      const spec = match[1];
      const resolvedAbs = path.resolve(path.dirname(absFile), spec);
      const isSameDir =
        spec.startsWith('./') &&
        path.dirname(resolvedAbs) === MISTFEN_MARKET_DIR &&
        spec.endsWith('.js');
      assert.ok(
        allowedResolvedTargets.has(resolvedAbs) || isSameDir,
        `Forbidden import "${spec}" in ${repoRelPath}`
      );
    }
  }
});

test('3. Polymorphic mechanics: L_wing bazaar, 52 GP/wk leasable apothecarion (0 affinity leak), furnishings, garments, weapons, dishes, raft & frost-weak spore toad', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1) Floating Bamboo Herb Bazaar (L_wing, -2.4m, doorClearWidthM >= 1.6)
  const bazaar = byId.get('c4_mf_bld_floating_bamboo_herb_bazaar');
  assert.equal(bazaar.allowSubmergedBelowZero, true);
  assert.equal(bazaar.bounds.min.y, -2.4);
  assert.ok(bazaar.buildingMeta.doorClearWidthM >= 1.6);
  const bazaarPortal = bazaar.buildingMeta.portals[0];
  for (const col of bazaar.colliders) {
    assert.equal(
      pointInsideAabb({ x: bazaarPortal.center.x, y: 1.0, z: bazaarPortal.center.z - 0.06 }, col.bounds),
      false
    );
  }
  const bazaarInst = bazaar.createInstance();
  assert.ok(bazaarInst instanceof ArchitecturalMassingAndDecayBase);
  assert.equal(bazaarInst.massingTopology, 'L_wing');
  assert.ok(bazaarInst.computeMassingSubVolumes(11).subVolumeCount >= 2);

  // 2) Leasable Hanging-Gourd Elixir Apothecarion (-2.2m, doorClearWidthM >= 1.6, 52 GP/wk, 0 raw affinity leak)
  const apoth = byId.get('c4_mf_prem_alembic_elixir_apothecarion');
  assert.equal(apoth.allowSubmergedBelowZero, true);
  assert.equal(apoth.bounds.min.y, -2.2);
  assert.ok(apoth.buildingMeta.doorClearWidthM >= 1.6);
  const apothSocketRoles = new Set(apoth.interactionSockets.map((s) => s.socketRole));
  assert.equal(apothSocketRoles.has('premises_lease_plaque'), true);

  const apothInst = apoth.createInstance();
  assert.ok(apothInst instanceof LeasablePremisesArchetypeBase);
  assert.equal(apothInst.leaseEconomySpec.weeklyRentGp, 52);
  const leaseTermsLow = apothInst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 18 });
  const leaseTermsHigh = apothInst.evaluateLeaseTerms({ weeks: 2, landlordHiddenAffinity: 85 });
  assert.equal(leaseTermsLow.exposesRawAffinityNumber, false);
  assert.equal(leaseTermsHigh.exposesRawAffinityNumber, false);
  assert.equal('landlordHiddenAffinity' in leaseTermsHigh, false);
  assert.equal(leaseTermsHigh.depositWaived, true);

  const signVacant = apothInst.resolveSignboardWorldState({ x: 10, y: 0, z: -5 }, { isLeased: false });
  const signLeased = apothInst.resolveSignboardWorldState(
    { x: 10, y: 0, z: -5 },
    { isLeased: true, customShopNameZh: '青囊百草堂' }
  );
  assert.equal(signVacant.isLeased, false);
  assert.equal(signLeased.displayPlaqueZh, '青囊百草堂');

  // 3) Furnishings placed inside the leasable apothecarion
  const cabinetEntry = byId.get('c4_mf_furn_hundred_herb_drawer_cabinet');
  const alembicEntry = byId.get('c4_mf_furn_copper_gourd_alembic_still');
  assert.equal(cabinetEntry.furnishingMeta.functionalSlotType, 'counter');
  assert.equal(cabinetEntry.furnishingMeta.footprintW, 3);
  assert.equal(cabinetEntry.furnishingMeta.footprintD, 1);
  assert.equal(alembicEntry.furnishingMeta.functionalSlotType, 'workbench_anvil');
  assert.equal(alembicEntry.furnishingMeta.footprintW, 2);
  assert.equal(alembicEntry.furnishingMeta.footprintD, 1);

  const cabinetInst = cabinetEntry.createInstance();
  const alembicInst = alembicEntry.createInstance();
  assert.ok(cabinetInst instanceof PlaceableInteriorFurnishingBase);
  assert.ok(alembicInst instanceof PlaceableInteriorFurnishingBase);
  assert.equal(
    cabinetInst.canPlaceInPremisesGrid(apothInst.interiorGridSpec, 2, 3, 0, new Set()).allowed,
    true
  );

  const herbalistClerk = new HiredNpcStaffContractBase({
    id: 'test_mistfen_herbal_clerk',
    name: '药童阿芷',
    staffRole: 'shopkeeper',
    baseDailyWageGp: 7,
  });
  const shopOps = apothInst.computeOperatingCapacityAndFootfall(
    [cabinetInst, alembicInst],
    [herbalistClerk],
    { playerOnDuty: true }
  );
  assert.equal(shopOps.canOperateCommercial, true);
  assert.ok(shopOps.dailyCustomerFootfall >= 12);

  // 4) Garments
  const veiledHat = byId.get('c4_mf_garment_veiled_bamboo_apothecary_hat');
  assert.equal(veiledHat.garmentMeta.slot, 'headwear_hat');
  assert.equal(veiledHat.garmentMeta.shellLayer, 3);
  assert.equal(veiledHat.garmentMeta.shellOffsetMeters, 0.032);
  assert.ok(FASHION_SLOTS.includes(veiledHat.garmentMeta.slot));
  assert.ok(veiledHat.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));

  const sashApron = byId.get('c4_mf_garment_herb_pouch_sash_apron');
  assert.equal(sashApron.garmentMeta.slot, 'waist_ornament');
  assert.equal(sashApron.garmentMeta.shellLayer, 3);
  assert.equal(sashApron.garmentMeta.shellOffsetMeters, 0.034);
  assert.ok(sashApron.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
  assert.deepEqual(sashApron.garmentMeta.dyeChannels, {
    primary: true,
    secondary: true,
    hardwareFixed: true,
  });

  // 5) Weapons/Tools & Instruments with unit-quaternion attachmentProfile
  const jadeWand = byId.get('c4_mf_wep_jade_pestle_censer_wand');
  assert.equal(jadeWand.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(jadeWand.attachmentProfile.stowSocket, 'belt.R');
  assertUnitQuaternion(jadeWand.attachmentProfile.primaryGrip.rotation, 'wand.primaryGrip');
  assertUnitQuaternion(jadeWand.attachmentProfile.stowGrip.rotation, 'wand.stowGrip');

  const tubeZither = byId.get('c4_mf_inst_mist_bamboo_tube_zither');
  assert.equal(tubeZither.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(tubeZither.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(tubeZither.attachmentProfile.stowSocket, 'back.low');
  assertUnitQuaternion(tubeZither.attachmentProfile.primaryGrip.rotation, 'zither.primaryGrip');
  assertUnitQuaternion(tubeZither.attachmentProfile.secondaryGrip.rotation, 'zither.secondaryGrip');
  assertUnitQuaternion(tubeZither.attachmentProfile.stowGrip.rotation, 'zither.stowGrip');

  // 6) Cooling Teas & Herbal Desserts (declaredDrawCalls === 1)
  for (const dishId of [
    'c4_mf_dish_herbal_tortoise_jelly_honey_bowl',
    'c4_mf_dish_five_flower_cooling_tea_bamboo_jug',
  ]) {
    const dishEntry = byId.get(dishId);
    assert.equal(dishEntry.budget.declaredDrawCalls, 1);
    const dishInst = dishEntry.createInstance();
    assert.ok(dishInst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(dishInst.entryKind, 'dish');
    const cooked = dishInst.evaluatePrepAndCookingOutcome(17, { chefSkillBonus: 2 });
    assert.equal(cooked.safeToEat, true);
    assert.equal(cooked.dishQuality, 'senshi_masterpiece_feast');
  }

  // 7) Poled Bamboo Apothecary Raft (vessel, draftDepthM: 0.35, bounds.min.y: -0.35, helm/crew_deck/pet_station)
  const raftEntry = byId.get('c4_mf_vessel_poled_bamboo_apothecary_raft');
  assert.equal(raftEntry.allowSubmergedBelowZero, true);
  assert.equal(raftEntry.bounds.min.y, -0.35);
  assert.ok(raftEntry.tags.includes('oar_rowboat'));
  const raftInst = raftEntry.createInstance();
  assert.ok(raftInst instanceof SeafaringVesselArchetypeBase);
  assert.equal(raftInst.draftDepthM, 0.35);
  assert.equal(raftInst.propulsionRigType, 'oar_skiff');
  assert.equal(raftInst.propulsionSubtype, 'oar_rowboat');

  const deckStations = raftInst.getDeckStationAnchors({ x: 0, y: 0, z: 0, rotationY: 0 });
  const deckRoles = new Set(deckStations.map((s) => s.role));
  assert.equal(deckRoles.has('helm'), true);
  assert.equal(deckRoles.has('crew_deck'), true);
  assert.equal(deckRoles.has('pet_station'), true);

  const shallowMarshRun = raftInst.simulateVoyageProvisionsAndDraft({
    crewCount: 2,
    petCount: 1,
    hoursAtSea: 4,
    seaDepthM: 0.65,
    windAngleRad: Math.PI,
  });
  assert.equal(shallowMarshRun.groundedOnShoal, false);
  assert.ok(shallowMarshRun.effectiveSpeedMps > 2.0);

  // 8) Lantern-Spore Mire Toad (creature, ac: 14, frost weakness, harvestable glowing spore sac)
  const toadEntry = byId.get('c4_mf_mon_lantern_spore_mire_toad');
  assert.equal(toadEntry.bounds.min.y, 0);
  assert.equal(toadEntry.creatureMeta.rigCategory, 'quadruped');
  assert.equal(toadEntry.creatureMeta.plainNamingVerified, true);
  const toadInst = toadEntry.createInstance();
  assert.ok(toadInst instanceof IsekaiMonsterEcologyArchetypeBase);
  assert.equal(toadInst.combatStats.ac, 14);

  const frostTrigger = toadInst.evaluateEcologicalWeaknessTrigger({
    tags: ['frost'],
    element: 'cold',
    skillRoll: 15,
  });
  assert.equal(frostTrigger.triggered, true);
  assert.equal(frostTrigger.allChecksPassed, true);
  assert.ok(frostTrigger.effectiveDamageMultiplier >= 1.5);
  assert.ok(frostTrigger.disabledAbilities.includes('bioluminescent_spore_miasma'));

  const harvestNoFrost = toadInst.getHarvestableCulinaryParts(12, { usedEcologicalWeakness: false });
  const harvestWithFrost = toadInst.getHarvestableCulinaryParts(13, { usedEcologicalWeakness: true });
  assert.equal(
    harvestNoFrost.harvestedParts.some((p) => p.ingredientId === 'ing_mistfen_glow_spore_sac'),
    false
  );
  assert.equal(
    harvestWithFrost.harvestedParts.some((p) => p.ingredientId === 'ing_mistfen_glow_spore_sac'),
    true
  );
});

test('4. WorldContentRegistry multi-base-class registration dispatches all 12 entries across 7 target Maps', () => {
  const worldRegistry = new WorldContentRegistry();
  const regResult = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(regResult.packId, 'pack_c4_culture_mistfen_spore_alchemists_market');
  assert.equal(regResult.domain, 'cultures');
  assert.equal(regResult.registeredCount, 12);

  const counts = worldRegistry.getSummaryCounts();
  assert.equal(counts.architecturalMassingArchetypes, 1);
  assert.equal(counts.leasablePremisesArchetypes, 1);
  assert.equal(counts.interiorFurnishings, 2);
  assert.equal(counts.isekaiRelicsAndArtifacts, 4);
  assert.equal(counts.monsterCulinaryEntries, 2);
  assert.equal(counts.seafaringVessels, 1);
  assert.equal(counts.isekaiMonsterEcologies, 1);
});

test('5. buildVisual(ctx), V2 VoxelCraftKernel baked AO, 6-neighborhood zero-floating BFS, cutaway roof, and zero-leak dispose()', async () => {
  const rootScope = new ResourceScope('test_mistfen_market_scope', { sessionId: 'sess_c4_08' });

  for (let i = 0; i < pack.entries.length; i += 1) {
    const entry = pack.entries[i];
    const exp = EXPECTED_ENTRIES[i];
    const childScope = rootScope.createChildScope(`scope_${entry.id}`);
    const handle = entry.buildVisual({
      scope: childScope,
      prosperityState: 'flourishing',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.ok(handle.object3D && handle.object3D.isObject3D === true);
    assert.equal(handle.object3D.craftTier, 'v2_sculpted');

    const audit = handle.object3D.userData.voxelAudit;
    assert.equal(audit.floatingVoxelCount, 0, `${entry.id} has floating voxels`);
    assert.equal(audit.zeroFloatingVoxelsVerified, true);
    assert.equal(audit.hasBakedAO, true);
    assert.ok(
      audit.mergedPrimitiveCount <= entry.budget.declaredPrimitives &&
        audit.mergedPrimitiveCount <= entry.budget.maxPrimitives
    );
    assert.ok(
      audit.vertexCount <= entry.budget.declaredVertices &&
        audit.vertexCount <= entry.budget.maxVertices,
      `${entry.id} vertexCount=${audit.vertexCount} exceeds declared=${entry.budget.declaredVertices} / max=${entry.budget.maxVertices}`
    );
    assert.ok(
      audit.drawCallCount <= entry.budget.declaredDrawCalls &&
        audit.drawCallCount <= entry.budget.maxDrawCalls
    );

    if (entry.category === 'dish_tableware') {
      assert.equal(audit.drawCallCount, 1);
      assert.ok(audit.vertexCount >= 420 && audit.vertexCount <= 2200);
    }
    if (entry.category === 'creature') {
      assert.ok(audit.vertexCount >= 1600 && audit.vertexCount <= 6800);
    }

    let minY = Infinity;
    for (const mesh of handle.object3D.children) {
      const pos = mesh.geometry.attributes.position.array;
      for (let p = 0; p < pos.length; p += 3) {
        const vx = pos[p];
        const vy = pos[p + 1];
        const vz = pos[p + 2];
        if (vy < minY) minY = vy;
        assert.ok(vx >= entry.bounds.min.x - 1e-3 && vx <= entry.bounds.max.x + 1e-3);
        assert.ok(vy >= entry.bounds.min.y - 1e-3 && vy <= entry.bounds.max.y + 1e-3);
        assert.ok(vz >= entry.bounds.min.z - 1e-3 && vz <= entry.bounds.max.z + 1e-3);
      }
    }
    assert.ok(
      Math.abs(minY - exp.minY) < 1e-3,
      `${entry.id} expected minY=${exp.minY}, got ${minY}`
    );

    if (entry.category === 'building') {
      assert.ok(handle.object3D.userData.roofMesh);
      handle.object3D.userData.setRoofCutaway(true);
      assert.equal(handle.object3D.userData.roofMesh.visible, false);
      handle.object3D.userData.setRoofCutaway(false);
      assert.equal(handle.object3D.userData.roofMesh.visible, true);
    }

    assert.ok(childScope.getStats().activeHandles > 0);
    handle.dispose();
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(handle.object3D.children.length, 0);
    assert.equal(childScope.getStats().activeHandles, 0);
    assert.equal(childScope.getStats().totalEstimatedGpuBytes, 0);
    childScope.dispose();
  }

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: 'pack_c4_culture_mistfen_spore_alchemists_market',
          domain: 'cultures',
          modulePath: './cultures/mistfen_spore_alchemists_market/index.js',
          enabled: true,
          loader: async () =>
            import('../../../src/content/packs/cultures/mistfen_spore_alchemists_market/index.js'),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, resourceScope: rootScope });
  const loadedRecord = await loader.loadPack('pack_c4_culture_mistfen_spore_alchemists_market');
  assert.equal(loadedRecord.entries.length, 12);
  assert.equal(loadedRecord.loaded.instances.length, 12);

  loader.unloadPack('pack_c4_culture_mistfen_spore_alchemists_market');
  rootScope.dispose();
  assert.equal(rootScope.disposed, true);
});
