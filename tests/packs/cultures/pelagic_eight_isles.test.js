/**
 * @file tests/packs/cultures/pelagic_eight_isles.test.js
 * Verification suite for Track C Subagent C3-10 (`pack_c3_culture_pelagic_eight_isles`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, { pack } from '../../../src/content/packs/cultures/pelagic_eight_isles/index.js';
import { verifyZeroFloatingVoxels6Bfs } from '../../../src/content/packs/cultures/pelagic_eight_isles/pelagicVoxelMesher.js';
import {
  ASSET_BUDGETS,
  BODY_REGIONS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  MonsterCulinaryIngredientAndDishBase,
  OffshoreIslandAndSeaEncounterBase,
  PlaceableInteriorFurnishingBase,
  SeafaringVesselArchetypeBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import {
  PackLoader,
  registerIntoWorldContentRegistry,
} from '../../../src/content/packs/PackLoader.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import { parseModuleImports } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/cultures/pelagic_eight_isles');

const EXPECTED_TWELVE_IDS = Object.freeze([
  'c3_pi_bld_obsidian_coral_navigator_shrine',
  'c3_pi_bld_palm_thatch_pearl_diver_lodge',
  'c3_pi_furn_driftwood_pearl_barter_counter',
  'c3_pi_furn_woven_rattan_hammock_daybed',
  'c3_pi_garment_shell_beaded_voyager_tunic',
  'c3_pi_garment_sea_hawk_feather_headband',
  'c3_pi_wep_obsidian_tooth_shark_paddle_club',
  'c3_pi_inst_koa_wood_four_string_ukulele',
  'c3_pi_dish_banana_leaf_lava_roast_grouper',
  'c3_pi_dish_carved_coconut_pineapple_nectar',
  'c3_pi_vessel_outrigger_crabclaw_proa',
  'c3_pi_island_sunken_navigator_monolith_atoll',
]);

function assertUnitQuaternion(q, label) {
  assert.ok(q && typeof q === 'object', `Missing quaternion on ${label}`);
  const norm = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(
    Math.abs(norm - 1.0) < 1e-6,
    `Expected unit quaternion (|q| = 1) on ${label}, received |q| = ${norm}`
  );
}

test('Contract Gate: validateAssetPackDescriptor passes 100% across all 12 Pelagic Eight Isles cultural assets', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c3_culture_pelagic_eight_isles');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['kingdom_greyharbor_south']);
  assert.equal(pack.lazyLoadable, true);

  const exactBaseClassesInEntries = Array.from(new Set(pack.entries.map((e) => e.baseClass)));
  assert.deepEqual([...pack.baseClassesUsed].sort(), exactBaseClassesInEntries.sort());
  assert.equal(pack.baseClassesUsed.length, 6);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.entries.length, 12);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_TWELVE_IDS
  );

  const seenRecipeIds = new Set();
  for (const entry of pack.entries) {
    assert.equal(entry.id.startsWith('c3_pi_'), true);
    assert.equal(entry.domain, 'cultures');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });

    const cap = ASSET_BUDGETS[entry.category];
    assert.ok(cap, `Missing category budget for ${entry.category}`);
    assert.equal(entry.budget.maxPrimitives, cap.maxPrimitives);
    assert.ok(entry.budget.declaredPrimitives > 0 && entry.budget.declaredPrimitives <= cap.maxPrimitives);
    assert.equal(entry.budget.maxVertices, cap.maxVertices);
    assert.ok(entry.budget.declaredVertices > 0 && entry.budget.declaredVertices <= cap.maxVertices);
    assert.equal(entry.budget.maxDrawCalls, cap.maxDrawCalls);
    assert.ok(entry.budget.declaredDrawCalls >= 1 && entry.budget.declaredDrawCalls <= cap.maxDrawCalls);
    assert.equal(entry.budget.usesSmoothPrimitives, false);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);

    assert.equal(entry.iconRecipe.recipeId, `icon_${entry.id}`);
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c3_pi_'), true);
    assert.equal(seenRecipeIds.has(entry.iconRecipe.recipeId), false);
    seenRecipeIds.add(entry.iconRecipe.recipeId);
  }
});

test('Source Hygiene & 4-Level Import Isolation Gate: auditPackJsSource reports 0 violations across all pack JS files', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.equal(files.length, 4);

  const allowedExternalImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
    'src/core/VoxelCraftKernel.js',
  ]);

  for (const fileName of files) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `cultures/pelagic_eight_isles/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/pelagic_eight_isles/${fileName}`;

    const auditErrors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(
      auditErrors,
      [],
      `Expected 0 auditPackJsSource violations in ${repoRelPath}, got: ${JSON.stringify(auditErrors)}`
    );

    assert.equal(validateTextHygiene(source, repoRelPath).ok, true);
    assert.equal(validateNoSmoothPrimitives(source, repoRelPath).ok, true);

    const parsedImports = parseModuleImports(source, repoRelPath, REPO_ROOT);
    const allImports = [...parsedImports.staticImports, ...parsedImports.dynamicImports];
    for (const imp of allImports) {
      const isSameSubdir =
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith('src/content/packs/cultures/pelagic_eight_isles/');
      assert.equal(
        isSameSubdir || allowedExternalImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" (resolved "${imp.resolved}") in ${repoRelPath}`
      );
    }
  }

  const selfSource = fs.readFileSync(__filename, 'utf8');
  assert.equal(validateTextHygiene(selfSource, 'pelagic_eight_isles.test.js').ok, true);
});

test('Registry Bridge & PackLoader Gate: registerIntoWorldContentRegistry registers all 12 assets across 6 registry maps', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c3_culture_pelagic_eight_isles');
  assert.equal(summary.domain, 'cultures');
  assert.equal(summary.registeredCount, 12);
  assert.deepEqual(summary.byBaseClass, {
    ArchitecturalMassingAndDecayBase: 2,
    PlaceableInteriorFurnishingBase: 2,
    IsekaiRelicAndGuildArtifactBase: 4,
    MonsterCulinaryIngredientAndDishBase: 2,
    SeafaringVesselArchetypeBase: 1,
    OffshoreIslandAndSeaEncounterBase: 1,
  });

  assert.equal(worldRegistry.architecturalMassingArchetypes.size, 2);
  assert.equal(worldRegistry.interiorFurnishings.size, 2);
  assert.equal(worldRegistry.isekaiRelicsAndArtifacts.size, 4);
  assert.equal(worldRegistry.monsterCulinaryEntries.size, 2);
  assert.equal(worldRegistry.seafaringVessels.size, 1);
  assert.equal(worldRegistry.offshoreIslandsAndSeaEncounters.size, 1);

  const packRegistry = new PackRegistry({
    manifest: {
      schemaVersion: 1,
      contractVersion: 1,
      packs: [
        {
          packId: pack.packId,
          domain: pack.domain,
          packVersion: pack.packVersion,
          loader: async () => ({ pack, default: pack }),
        },
      ],
    },
  });
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test-pelagic-eight-isles' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 12);

  const worldRegistry2 = new WorldContentRegistry();
  assert.equal(loadedRecord.registerInto(worldRegistry2).registeredCount, 12);
  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});

test('Architecture, Furnishing, Garment, Weapon Quaternion, Feast & Maritime Simulation Gate', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1. Buildings: submerged -2.4m plinth, doorClearWidthM >= 1.35m, non-matchbox topologies, 6-BFS 0 floating voxels
  for (const [bldId, expectedTopo] of [
    ['c3_pi_bld_obsidian_coral_navigator_shrine', 'turret_gable'],
    ['c3_pi_bld_palm_thatch_pearl_diver_lodge', 'L_wing'],
  ]) {
    const entry = byId.get(bldId);
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.4);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.35);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    const bfs = verifyZeroFloatingVoxels6Bfs(bldId);
    assert.equal(bfs.ok, true);
    assert.equal(bfs.floatingVoxelCount, 0);

    const inst = entry.createInstance();
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    assert.equal(inst.massingTopology, expectedTopo);
    const massing = inst.computeMassingSubVolumes(19);
    assert.equal(massing.isMatchboxSingleBox, false);
    assert.ok(massing.subVolumeCount >= 2);
    assert.equal(massing.boundingBox.foundationBottomY, -2.4);
  }

  // Verify 6-BFS 0 floating voxels across ALL 12 cultural blueprints
  for (const id of EXPECTED_TWELVE_IDS) {
    const bfs = verifyZeroFloatingVoxels6Bfs(id);
    assert.equal(bfs.ok, true, `Floating voxels detected in ${id}`);
    assert.equal(bfs.floatingVoxelCount, 0);
  }

  // 2. Furnishings: 3x1 counter and 1x3 daybed with grounded y=0, interactionSockets, and 90-deg grid placement
  const counterEntry = byId.get('c3_pi_furn_driftwood_pearl_barter_counter');
  const daybedEntry = byId.get('c3_pi_furn_woven_rattan_hammock_daybed');
  assert.equal(counterEntry.bounds.min.y, 0);
  assert.equal(daybedEntry.bounds.min.y, 0);
  assert.equal(counterEntry.furnishingMeta.footprintW, 3);
  assert.equal(counterEntry.furnishingMeta.footprintD, 1);
  assert.equal(daybedEntry.furnishingMeta.footprintW, 1);
  assert.equal(daybedEntry.furnishingMeta.footprintD, 3);
  assert.ok(counterEntry.furnishingMeta.interactionSockets.length >= 1);
  assert.ok(daybedEntry.furnishingMeta.interactionSockets.length >= 1);

  const counterInst = counterEntry.createInstance();
  const daybedInst = daybedEntry.createInstance();
  assert.ok(counterInst instanceof PlaceableInteriorFurnishingBase);
  assert.ok(daybedInst instanceof PlaceableInteriorFurnishingBase);
  assert.equal(
    counterInst.canPlaceInPremisesGrid({ gridW: 8, gridD: 8, ceilingH: 3.0 }, 2, 2, 0).allowed,
    true
  );
  assert.equal(daybedInst.getRotatedFootprintBox(1, 1, 1).spanW, 3);

  // 3. Garments: shellLayer 2, exact shellOffsetMeters, canonical BODY_REGIONS, dual-channel dyes
  const tunicEntry = byId.get('c3_pi_garment_shell_beaded_voyager_tunic');
  const headbandEntry = byId.get('c3_pi_garment_sea_hawk_feather_headband');
  assert.equal(tunicEntry.bounds.min.y, 0);
  assert.equal(headbandEntry.bounds.min.y, 0);
  assert.equal(tunicEntry.garmentMeta.slot, 'upper_outfit');
  assert.equal(tunicEntry.garmentMeta.shellLayer, 2);
  assert.equal(tunicEntry.garmentMeta.shellOffsetMeters, 0.022);
  assert.equal(headbandEntry.garmentMeta.slot, 'headwear_hat');
  assert.equal(headbandEntry.garmentMeta.shellLayer, 2);
  assert.equal(headbandEntry.garmentMeta.shellOffsetMeters, 0.02);

  for (const gEntry of [tunicEntry, headbandEntry]) {
    assert.equal(gEntry.garmentMeta.dyeChannels.primary, true);
    assert.equal(gEntry.garmentMeta.dyeChannels.secondary, true);
    assert.ok(gEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    const gInst = gEntry.createInstance();
    assert.ok(gInst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(gInst.attemptTrueEyeAppraisal({ roll: 16 }).appraised, true);
  }

  // 4. Weapons & Instruments: unit-quaternion attachmentProfile (grip.R/grip.L + back.high/back.low)
  const paddleEntry = byId.get('c3_pi_wep_obsidian_tooth_shark_paddle_club');
  const ukuleleEntry = byId.get('c3_pi_inst_koa_wood_four_string_ukulele');
  assert.equal(paddleEntry.bounds.min.y, 0);
  assert.equal(ukuleleEntry.bounds.min.y, 0);
  assert.equal(paddleEntry.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(paddleEntry.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(paddleEntry.attachmentProfile.stowSocket, 'back.high');
  assert.equal(ukuleleEntry.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(ukuleleEntry.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(ukuleleEntry.attachmentProfile.stowSocket, 'back.low');

  for (const wEntry of [paddleEntry, ukuleleEntry]) {
    const ap = wEntry.attachmentProfile;
    assertUnitQuaternion(ap.primaryGrip.rotation, `${wEntry.id}.primaryGrip`);
    assertUnitQuaternion(ap.secondaryGrip.rotation, `${wEntry.id}.secondaryGrip`);
    assertUnitQuaternion(ap.stowGrip.rotation, `${wEntry.id}.stowGrip`);
    const wInst = wEntry.createInstance();
    assert.ok(wInst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.strictEqual(wInst.attachmentProfile, ap);
  }

  // 5. Island Feast Dishes: declaredDrawCalls === 1, bounds.min.y === 0, cooking outcome simulation
  for (const dishId of [
    'c3_pi_dish_banana_leaf_lava_roast_grouper',
    'c3_pi_dish_carved_coconut_pineapple_nectar',
  ]) {
    const dEntry = byId.get(dishId);
    assert.equal(dEntry.bounds.min.y, 0);
    assert.equal(dEntry.budget.declaredDrawCalls, 1);
    const dishInst = dEntry.createInstance();
    assert.ok(dishInst instanceof MonsterCulinaryIngredientAndDishBase);
    assert.equal(dishInst.entryKind, 'dish');
    const cooked = dishInst.evaluatePrepAndCookingOutcome(18, { chefSkillBonus: 3 });
    assert.equal(cooked.safeToEat, true);
    assert.equal(cooked.dishQuality, 'senshi_masterpiece_feast');
  }

  // 6. Outrigger Proa (draftDepthM 0.65, single_mast_lateen) + Navigator Monolith Atoll (anchorageDepthM 1.50)
  const proaEntry = byId.get('c3_pi_vessel_outrigger_crabclaw_proa');
  const atollEntry = byId.get('c3_pi_island_sunken_navigator_monolith_atoll');
  assert.equal(proaEntry.allowSubmergedBelowZero, true);
  assert.equal(proaEntry.bounds.min.y, -0.65);
  assert.equal(atollEntry.allowSubmergedBelowZero, true);
  assert.equal(atollEntry.bounds.min.y, -2.0);

  const proaInst = proaEntry.createInstance();
  const atollInst = atollEntry.createInstance();
  assert.ok(proaInst instanceof SeafaringVesselArchetypeBase);
  assert.ok(atollInst instanceof OffshoreIslandAndSeaEncounterBase);
  assert.equal(proaInst.draftDepthM, 0.65);
  assert.equal(proaInst.propulsionRigType, 'single_mast_lateen');
  assert.equal(atollInst.anchorageDepthM, 1.5);

  const stationRoles = new Set(proaInst.getDeckStationAnchors().map((s) => s.role));
  assert.equal(stationRoles.has('helm'), true);
  assert.equal(stationRoles.has('sail_trim'), true);
  assert.equal(stationRoles.has('pet_station'), true);

  // Beam crosswind outperforms dead headwind on crab-claw lateen rig
  const beamMult = proaInst.evaluateWindSailPolarMultiplier(Math.PI * 0.5, 0.5);
  const headwindMult = proaInst.evaluateWindSailPolarMultiplier(Math.PI, 0.0);
  assert.ok(beamMult > headwindMult);

  // Shallow-draft 0.65m proa docks directly inside 1.50m atoll lagoon, while deep 1.45m galleon cannot
  const proaDock = atollInst.canVesselAnchorDirectly(proaInst);
  assert.equal(proaDock.directDockAllowed, true);
  assert.equal(proaDock.requiresRowboatLanding, false);
  const deepShipDock = atollInst.canVesselAnchorDirectly({ draftDepthM: 1.45 });
  assert.equal(deepShipDock.directDockAllowed, false);
  assert.equal(deepShipDock.requiresRowboatLanding, true);

  const lagoonSim = proaInst.simulateVoyageProvisionsAndDraft({ seaDepthM: 1.5, crewCount: 4 });
  assert.equal(lagoonSim.groundedOnShoal, false);
  assert.ok(lagoonSim.effectiveSpeedMps > 0);
});

test('3D Micro-Voxel Visual Build & Zero-Leak Lifecycle Gate: exact budget parity, outward normals & idempotent dispose()', () => {
  const scope = new ResourceScope('pelagic_eight_isles_visual_test');
  let sharedMatDisposedCount = 0;
  const sharedMaterials = {
    voxel_pelagic_obsidian_coral_masonry: {
      isMaterial: true,
      dispose() {
        sharedMatDisposedCount += 1;
      },
    },
    voxel_pelagic_thatch_driftwood_timber: {
      isMaterial: true,
      dispose() {
        sharedMatDisposedCount += 1;
      },
    },
    voxel_pelagic_culinary_feast_matte: {
      isMaterial: true,
      dispose() {
        sharedMatDisposedCount += 1;
      },
    },
  };

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 11,
      polityId: 'kingdom_greyharbor_south',
      prosperityState: 'prosperous',
    });

    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.disposed, false);
    const root = handle.object3D;
    assert.equal(root.isObject3D, true);
    assert.deepEqual(root.position, { x: 0, y: 0, z: 0 });

    const stats = root.userData.stats;
    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.equal(stats.vertexCount, entry.budget.declaredVertices);
    assert.equal(stats.drawCallCount, entry.budget.declaredDrawCalls);

    let minBuiltY = Infinity;
    let maxBuiltY = -Infinity;
    const geos = [];
    const mats = [];

    for (const child of root.children) {
      assert.equal(child.isMesh, true);
      const geo = child.geometry;
      geos.push(geo);
      mats.push(child.material);
      minBuiltY = Math.min(minBuiltY, geo.boundingBox.min.y);
      maxBuiltY = Math.max(maxBuiltY, geo.boundingBox.max.y);

      // Verify right-handed outward triangle winding on every greedy quad
      const pos = geo.attributes.position.array;
      const norm = geo.attributes.normal.array;
      const idx = geo.index.array;
      for (let t = 0; t < idx.length; t += 3) {
        const i0 = idx[t] * 3;
        const i1 = idx[t + 1] * 3;
        const i2 = idx[t + 2] * 3;
        const ux = pos[i1] - pos[i0];
        const uy = pos[i1 + 1] - pos[i0 + 1];
        const uz = pos[i1 + 2] - pos[i0 + 2];
        const vx = pos[i2] - pos[i0];
        const vy = pos[i2 + 1] - pos[i0 + 1];
        const vz = pos[i2 + 2] - pos[i0 + 2];
        const cx = uy * vz - uz * vy;
        const cy = uz * vx - ux * vz;
        const cz = ux * vy - uy * vx;
        const dot = cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2];
        assert.ok(dot > 0, `Inward or degenerate triangle winding on ${entry.id}`);
      }
    }

    assert.ok(Math.abs(minBuiltY - entry.bounds.min.y) < 1e-5);
    assert.ok(Math.abs(maxBuiltY - entry.bounds.max.y) < 1e-5);
    assert.ok(scope.getStats().activeHandles > 0);

    handle.dispose();
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(root.children.length, 0);
    for (const g of geos) assert.equal(g.disposed, true);
    for (const m of mats) assert.equal(m.disposed, true);

    const sharedHandle = entry.buildVisual({ scope, sharedMaterials });
    sharedHandle.dispose();
    assert.equal(sharedMatDisposedCount, 0);
    assert.equal(scope.getStats().activeHandles, 0);
  }

  scope.dispose();
  assert.equal(scope.disposed, true);
});

test('Round C5 10-Layer MagicaVoxel Facade & Atoll Relief Gate: 2400..16000 greedy vertices, >=1.6m doors, >=12 tones, multi-depth relief planes, and 0 floating voxels', () => {
  for (const targetId of [
    'c3_pi_bld_obsidian_coral_navigator_shrine',
    'c3_pi_bld_palm_thatch_pearl_diver_lodge',
    'c3_pi_island_sunken_navigator_monolith_atoll',
  ]) {
    const entry = pack.entries.find((e) => e.id === targetId);
    const bfs = verifyZeroFloatingVoxels6Bfs(targetId);
    assert.equal(bfs.ok, true);
    assert.equal(bfs.floatingVoxelCount, 0);

    if (entry.category === 'building') {
      assert.ok(entry.buildingMeta.doorClearWidthM >= 1.6);
      assert.ok(entry.buildingMeta.portals.every((p) => p.width >= 1.6));
    }

    const handle = entry.buildVisual({ prosperityState: 'flourishing', variantSeed: 19 });
    const stats = handle.object3D.userData.stats;
    assert.ok(
      stats.vertexCount >= 2400 && stats.vertexCount <= 16000,
      `${targetId} vertexCount ${stats.vertexCount} must be within 2400..16000`
    );

    const xPlanes = new Set();
    const zPlanes = new Set();
    const tones = new Set();
    for (const child of handle.object3D.children) {
      const bb = child.geometry.boundingBox;
      assert.ok(bb.min.x >= entry.bounds.min.x - 1e-4 && bb.max.x <= entry.bounds.max.x + 1e-4);
      assert.ok(bb.min.y >= entry.bounds.min.y - 1e-4 && bb.max.y <= entry.bounds.max.y + 1e-4);
      assert.ok(bb.min.z >= entry.bounds.min.z - 1e-4 && bb.max.z <= entry.bounds.max.z + 1e-4);

      const pos = child.geometry.attributes.position.array;
      const nrm = child.geometry.attributes.normal.array;
      const col = child.geometry.attributes.color.array;
      for (let i = 0; i < pos.length; i += 3) {
        if (Math.abs(nrm[i]) > 0.9) xPlanes.add(Math.round(pos[i] * 100) / 100);
        if (Math.abs(nrm[i + 2]) > 0.9) zPlanes.add(Math.round(pos[i + 2] * 100) / 100);
        tones.add(`${Math.round(col[i] * 255)},${Math.round(col[i + 1] * 255)},${Math.round(col[i + 2] * 255)}`);
      }
    }
    assert.ok(xPlanes.size >= 14, `${targetId} expected >= 14 X relief planes, got ${xPlanes.size}`);
    assert.ok(zPlanes.size >= 14, `${targetId} expected >= 14 Z relief planes, got ${zPlanes.size}`);
    assert.ok(tones.size >= 12, `${targetId} expected >= 12 distinct cultural tones, got ${tones.size}`);
    handle.dispose();
  }
});
