/**
 * @file tests/packs/cultures/pelagic_coral_sanctuary_regatta.test.js
 * Verification suite for Track C Subagent C4-10 (`pack_c4_culture_pelagic_coral_sanctuary_regatta`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
} from '../../../src/content/packs/cultures/pelagic_coral_sanctuary_regatta/index.js';
import { verifyRegattaZeroFloatingVoxels6Bfs } from '../../../src/content/packs/cultures/pelagic_coral_sanctuary_regatta/regattaVoxelMesher.js';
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
  SEAFARING_PROPULSION_RIG_TYPES,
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
const PACK_DIR = path.join(
  REPO_ROOT,
  'src/content/packs/cultures/pelagic_coral_sanctuary_regatta'
);

const EXPECTED_TWELVE_IDS = Object.freeze([
  'c4_pi_bld_canoehouse_outrigger_boathall',
  'c4_pi_bld_basalt_tidal_pearl_workshop',
  'c4_pi_furn_mother_of_pearl_inlay_bench',
  'c4_pi_furn_giant_clam_pearl_lamp_pedestal',
  'c4_pi_garment_pandanus_woven_sarong_skirt',
  'c4_pi_garment_turtle_carapace_navigator_cape',
  'c4_pi_wep_coral_pronged_reef_trident',
  'c4_pi_inst_sharkskin_pahu_festival_drum',
  'c4_pi_dish_citrus_marinated_tuna_giant_shell',
  'c4_pi_dish_taro_coconut_pudding_pandanus_tray',
  'c4_pi_vessel_twin_hull_voyaging_catamaran',
  'c4_pi_island_geothermal_lagoon_turtle_cove',
]);

function assertUnitQuaternion(q, label) {
  assert.ok(q && typeof q === 'object', `Missing quaternion on ${label}`);
  const norm = Math.hypot(q.x, q.y, q.z, q.w);
  assert.ok(
    Math.abs(norm - 1.0) < 1e-6,
    `Expected unit quaternion (|q| = 1) on ${label}, received |q| = ${norm}`
  );
}

test('Contract Gate: validateAssetPackDescriptor passes 100% across all 12 Pelagic Regatta & Giant-Clam assets', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c4_culture_pelagic_coral_sanctuary_regatta');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'cultures');
  assert.deepEqual(pack.polityIds, ['kingdom_greyharbor_south']);
  assert.equal(pack.lazyLoadable, true);

  const exactBaseClassesUsedByEntries = Array.from(new Set(pack.entries.map((e) => e.baseClass)));
  assert.deepEqual([...pack.baseClassesUsed].sort(), exactBaseClassesUsedByEntries.sort());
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
    assert.equal(entry.id.startsWith('c4_pi_'), true);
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
    assert.equal(entry.iconRecipe.recipeId.startsWith('icon_c4_pi_'), true);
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
    const relFromPacks = `cultures/pelagic_coral_sanctuary_regatta/${fileName}`;
    const repoRelPath = `src/content/packs/cultures/pelagic_coral_sanctuary_regatta/${fileName}`;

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
        imp.resolved.startsWith('src/content/packs/cultures/pelagic_coral_sanctuary_regatta/');
      assert.equal(
        isSameSubdir || allowedExternalImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" (resolved "${imp.resolved}") in ${repoRelPath}`
      );
    }
  }

  const selfSource = fs.readFileSync(__filename, 'utf8');
  assert.equal(validateTextHygiene(selfSource, 'pelagic_coral_sanctuary_regatta.test.js').ok, true);
});

test('Registry Bridge & PackLoader Gate: registerIntoWorldContentRegistry registers all 12 assets across 6 registry maps', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c4_culture_pelagic_coral_sanctuary_regatta');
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
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test-pelagic-regatta' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 12);

  const worldRegistry2 = new WorldContentRegistry();
  assert.equal(loadedRecord.registerInto(worldRegistry2).registeredCount, 12);
  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});

test('Architecture 6-BFS, Craft Furnishings, Festival Garments, Quaternion Weapons, Feast & Catamaran-Lagoon Gate', () => {
  const byId = new Map(pack.entries.map((e) => [e.id, e]));

  // 1. Buildings: submerged -2.4m plinth, doorClearWidthM >= 1.35m, T_junction & jettied_upper, 6-BFS 0 floating voxels
  for (const [bldId, expectedTopo] of [
    ['c4_pi_bld_canoehouse_outrigger_boathall', 'T_junction'],
    ['c4_pi_bld_basalt_tidal_pearl_workshop', 'jettied_upper'],
  ]) {
    const entry = byId.get(bldId);
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.bounds.min.y, -2.4);
    assert.ok(entry.buildingMeta.doorClearWidthM >= 1.35);
    assert.equal(entry.buildingMeta.zeroFloatingVoxelsVerified, true);

    const bfs = verifyRegattaZeroFloatingVoxels6Bfs(bldId);
    assert.equal(bfs.ok, true);
    assert.equal(bfs.floatingVoxelCount, 0);

    const inst = entry.createInstance();
    assert.ok(inst instanceof ArchitecturalMassingAndDecayBase);
    assert.equal(inst.massingTopology, expectedTopo);
    const massing = inst.computeMassingSubVolumes(23);
    assert.equal(massing.isMatchboxSingleBox, false);
    assert.ok(massing.subVolumeCount >= 2);
    assert.equal(massing.boundingBox.foundationBottomY, -2.4);
  }

  // Verify 6-BFS 0 floating voxels across ALL 12 blueprints
  for (const id of EXPECTED_TWELVE_IDS) {
    const bfs = verifyRegattaZeroFloatingVoxels6Bfs(id);
    assert.equal(bfs.ok, true, `Floating voxels detected in ${id}`);
    assert.equal(bfs.floatingVoxelCount, 0);
  }

  // 2. Craft Furnishings: 2x1 workbench_anvil & 1x1 lighting with grounded y=0 & interactionSockets
  const benchEntry = byId.get('c4_pi_furn_mother_of_pearl_inlay_bench');
  const lampEntry = byId.get('c4_pi_furn_giant_clam_pearl_lamp_pedestal');
  assert.equal(benchEntry.bounds.min.y, 0);
  assert.equal(lampEntry.bounds.min.y, 0);
  assert.equal(benchEntry.furnishingMeta.functionalSlotType, 'workbench_anvil');
  assert.equal(benchEntry.furnishingMeta.footprintW, 2);
  assert.equal(benchEntry.furnishingMeta.footprintD, 1);
  assert.equal(lampEntry.furnishingMeta.functionalSlotType, 'lighting');
  assert.equal(lampEntry.furnishingMeta.footprintW, 1);
  assert.equal(lampEntry.furnishingMeta.footprintD, 1);
  assert.ok(lampEntry.furnishingMeta.contributionSpec.lightRadiusM >= 5.5);
  assert.ok(benchEntry.furnishingMeta.interactionSockets.length >= 1);
  assert.ok(lampEntry.furnishingMeta.interactionSockets.length >= 1);

  const benchInst = benchEntry.createInstance();
  const lampInst = lampEntry.createInstance();
  assert.ok(benchInst instanceof PlaceableInteriorFurnishingBase);
  assert.ok(lampInst instanceof PlaceableInteriorFurnishingBase);
  assert.equal(
    benchInst.canPlaceInPremisesGrid({ gridW: 8, gridD: 8, ceilingH: 3.0 }, 2, 2, 0).allowed,
    true
  );

  // 3. Festival Garments: lower_outfit (shellLayer 2, 0.022m) & cloak_backpiece (shellLayer 4, 0.056m)
  const sarongEntry = byId.get('c4_pi_garment_pandanus_woven_sarong_skirt');
  const capeEntry = byId.get('c4_pi_garment_turtle_carapace_navigator_cape');
  assert.equal(sarongEntry.bounds.min.y, 0);
  assert.equal(capeEntry.bounds.min.y, 0);
  assert.equal(sarongEntry.garmentMeta.slot, 'lower_outfit');
  assert.equal(sarongEntry.garmentMeta.shellLayer, 2);
  assert.equal(sarongEntry.garmentMeta.shellOffsetMeters, 0.022);
  assert.equal(capeEntry.garmentMeta.slot, 'cloak_backpiece');
  assert.equal(capeEntry.garmentMeta.shellLayer, 4);
  assert.equal(capeEntry.garmentMeta.shellOffsetMeters, 0.056);

  for (const gEntry of [sarongEntry, capeEntry]) {
    assert.equal(gEntry.garmentMeta.dyeChannels.primary, true);
    assert.equal(gEntry.garmentMeta.dyeChannels.secondary, true);
    assert.ok(gEntry.garmentMeta.bodyMask.every((r) => BODY_REGIONS.includes(r)));
    const gInst = gEntry.createInstance();
    assert.ok(gInst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.equal(gInst.attemptTrueEyeAppraisal({ roll: 15 }).appraised, true);
  }

  // 4. Reef Trident & Pahu Festival Drum: unit-quaternion attachmentProfile
  const tridentEntry = byId.get('c4_pi_wep_coral_pronged_reef_trident');
  const drumEntry = byId.get('c4_pi_inst_sharkskin_pahu_festival_drum');
  assert.equal(tridentEntry.bounds.min.y, 0);
  assert.equal(drumEntry.bounds.min.y, 0);
  assert.equal(tridentEntry.attachmentProfile.primarySocket, 'grip.R');
  assert.equal(tridentEntry.attachmentProfile.secondarySocket, 'grip.L');
  assert.equal(tridentEntry.attachmentProfile.stowSocket, 'back.high');
  assert.equal(drumEntry.attachmentProfile.primarySocket, 'grip.L');
  assert.equal(drumEntry.attachmentProfile.secondarySocket, 'grip.R');
  assert.equal(drumEntry.attachmentProfile.stowSocket, 'back.low');

  for (const wEntry of [tridentEntry, drumEntry]) {
    const ap = wEntry.attachmentProfile;
    assertUnitQuaternion(ap.primaryGrip.rotation, `${wEntry.id}.primaryGrip`);
    assertUnitQuaternion(ap.secondaryGrip.rotation, `${wEntry.id}.secondaryGrip`);
    assertUnitQuaternion(ap.stowGrip.rotation, `${wEntry.id}.stowGrip`);
    const wInst = wEntry.createInstance();
    assert.ok(wInst instanceof IsekaiRelicAndGuildArtifactBase);
    assert.strictEqual(wInst.attachmentProfile, ap);
  }

  // 5. Coastal Feast Dishes: single draw call (declaredDrawCalls === 1), grounded y=0, tasting lines contain 0 digits
  for (const dishId of [
    'c4_pi_dish_citrus_marinated_tuna_giant_shell',
    'c4_pi_dish_taro_coconut_pudding_pandanus_tray',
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
    const reaction = dishInst.getCompanionTastingReaction('companion_sailor_navigator', cooked.dishQuality);
    assert.equal(/\d/.test(reaction.lineZh), false);
  }

  // 6. Twin-Hull Star-Voyaging Catamaran (draft 0.85m, twin_mast_square_brig) + Geothermal Turtle Cove (anchorage 1.90m)
  const catamaranEntry = byId.get('c4_pi_vessel_twin_hull_voyaging_catamaran');
  const coveEntry = byId.get('c4_pi_island_geothermal_lagoon_turtle_cove');
  assert.equal(catamaranEntry.allowSubmergedBelowZero, true);
  assert.equal(catamaranEntry.bounds.min.y, -0.85);
  assert.equal(coveEntry.allowSubmergedBelowZero, true);
  assert.equal(coveEntry.bounds.min.y, -2.2);

  const catamaranInst = catamaranEntry.createInstance();
  const coveInst = coveEntry.createInstance();
  assert.ok(catamaranInst instanceof SeafaringVesselArchetypeBase);
  assert.ok(coveInst instanceof OffshoreIslandAndSeaEncounterBase);
  assert.equal(catamaranInst.draftDepthM, 0.85);
  assert.equal(catamaranInst.propulsionRigType, SEAFARING_PROPULSION_RIG_TYPES.TWIN_MAST_SQUARE_BRIG);
  assert.equal(coveInst.anchorageDepthM, 1.9);

  const stationRoles = new Set(catamaranInst.getDeckStationAnchors().map((s) => s.role));
  assert.equal(stationRoles.has('helm'), true);
  assert.equal(stationRoles.has('sail_trim'), true);
  assert.equal(stationRoles.has('crew_deck'), true);
  assert.equal(stationRoles.has('pet_station'), true);

  // Twin-mast brig rig peaks running before tailwind compared to dead headwind
  const tailwindMult = catamaranInst.evaluateWindSailPolarMultiplier(0.25, 0.9);
  const headwindMult = catamaranInst.evaluateWindSailPolarMultiplier(Math.PI, 0.0);
  assert.ok(tailwindMult > headwindMult);

  // 0.85m-draft catamaran anchors directly inside 1.90m geothermal turtle cove, whereas 1.80m deep galleon cannot
  const catamaranDock = coveInst.canVesselAnchorDirectly(catamaranInst);
  assert.equal(catamaranDock.directDockAllowed, true);
  assert.equal(catamaranDock.requiresRowboatLanding, false);
  const deepShipDock = coveInst.canVesselAnchorDirectly({ draftDepthM: 1.8 });
  assert.equal(deepShipDock.directDockAllowed, false);
  assert.equal(deepShipDock.requiresRowboatLanding, true);

  const lagoonSim = catamaranInst.simulateVoyageProvisionsAndDraft({
    seaDepthM: 1.9,
    crewCount: 6,
    petCount: 1,
  });
  assert.equal(lagoonSim.groundedOnShoal, false);
  assert.ok(lagoonSim.effectiveSpeedMps > 0);
});

test('3D Micro-Voxel Visual Build & Zero-Leak Lifecycle Gate: exact budget parity, outward normals & idempotent dispose()', () => {
  const scope = new ResourceScope('pelagic_regatta_visual_test');
  let sharedMatDisposedCount = 0;
  const sharedMaterials = {
    voxel_regatta_basalt_coral_masonry: {
      isMaterial: true,
      dispose() {
        sharedMatDisposedCount += 1;
      },
    },
    voxel_regatta_driftwood_koa_timber: {
      isMaterial: true,
      dispose() {
        sharedMatDisposedCount += 1;
      },
    },
    voxel_regatta_island_feast_platter: {
      isMaterial: true,
      dispose() {
        sharedMatDisposedCount += 1;
      },
    },
  };

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 29,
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
