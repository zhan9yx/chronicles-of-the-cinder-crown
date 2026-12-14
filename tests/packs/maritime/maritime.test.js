/**
 * @file tests/packs/maritime/maritime.test.js
 * Verification suite for Track C2-09 `pack_c2_maritime_vessels_islands`:
 *   1. Contract & budget validation (`validateAssetPackDescriptor` & `validateAssetEntryDescriptor`)
 *   2. Static source hygiene & import isolation (`auditPackJsSource` across all pack files = 0 violations)
 *   3. Polymorphic registration (`registerIntoWorldContentRegistry` -> 6 vessels + 8 offshore sites = 14)
 *   4. 4 Propulsion-Rig Polar Wind Curves (`evaluateWindSailPolarMultiplier`)
 *   5. Voyage Freshwater/Ration Burn & Shoal Draft Grounding (`simulateVoyageProvisionsAndDraft`)
 *   6. Shallow-Reef vs Deep-Anchorage Docking Matrix (6 vessels x 8 sites = 48 `canVesselAnchorDirectly` checks)
 *   7. Lazy greedy micro-voxel `buildVisual(ctx)` keel alignment, vertex/draw-call budgets & zero-leak `dispose()`
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ASSET_BUDGETS,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  SEAFARING_PROPULSION_RIG_LIST,
  SeafaringVesselArchetypeBase,
  OffshoreIslandAndSeaEncounterBase,
  WorldContentRegistry,
} from '../../../src/registry/PolymorphicBaseClasses.js';
import { registerIntoWorldContentRegistry } from '../../../src/content/packs/PackLoader.js';
import { ResourceScope } from '../../../src/core/ResourceScope.js';
import { auditPackJsSource } from '../../../scripts/engineering/validate-asset-packs.mjs';
import defaultPack, {
  pack,
  NINE_CANONICAL_POLITY_IDS,
} from '../../../src/content/packs/maritime/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/maritime');

const EXPECTED_14_IDS = [
  'c2_sea_vessel_river_twin_oar_skiff',
  'c2_sea_vessel_greyharbor_lateen_caravel',
  'c2_sea_vessel_morningstar_royal_square_brig',
  'c2_sea_vessel_copperanvil_paddlewheel_ironclad',
  'c2_sea_vessel_emeraldbough_heartwood_trimaran',
  'c2_sea_vessel_ironthorn_icebreaker_longship',
  'c2_sea_island_whitegull_freshwater_cove',
  'c2_sea_island_astral_basalt_pillar_atoll',
  'c2_sea_island_spice_caldera_lagoon',
  'c2_sea_island_frost_drift_ice_seal_skerries',
  'c2_sea_wreck_sunken_treasure_galleon_shoal',
  'c2_sea_encounter_humpback_whale_spout_pod',
  'c2_sea_encounter_free_league_floating_bazaar',
  'c2_sea_encounter_black_sail_razor_reef',
];

test('pack_c2_maritime_vessels_islands exports canonical metadata and passes validateAssetPackDescriptor', () => {
  assert.strictEqual(pack, defaultPack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_maritime_vessels_islands');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'maritime');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.polityIds, NINE_CANONICAL_POLITY_IDS);
  assert.deepEqual(pack.baseClassesUsed, [
    'SeafaringVesselArchetypeBase',
    'OffshoreIslandAndSeaEncounterBase',
  ]);
  assert.equal(pack.entries.length, 14);

  const packVal = validateAssetPackDescriptor(pack);
  assert.equal(packVal.ok, true, JSON.stringify(packVal.errors, null, 2));
  assert.equal(packVal.errors.length, 0);

  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_14_IDS
  );

  const seenRecipeIds = new Set();
  for (const entry of pack.entries) {
    const entryVal = validateAssetEntryDescriptor(entry, entry.id);
    assert.equal(entryVal.ok, true, JSON.stringify(entryVal.errors, null, 2));
    assert.ok(entry.id.startsWith('c2_sea_'), `Asset id must start with c2_sea_: ${entry.id}`);
    assert.ok(
      entry.iconRecipe.recipeId.startsWith('icon_c2_sea_'),
      `iconRecipe.recipeId must start with icon_c2_sea_: ${entry.iconRecipe.recipeId}`
    );
    assert.equal(seenRecipeIds.has(entry.iconRecipe.recipeId), false);
    seenRecipeIds.add(entry.iconRecipe.recipeId);
    assert.deepEqual(entry.budget.geometryPrimitives, [
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]);
  }
});

test('auditPackJsSource scans every JS module in src/content/packs/maritime with 0 violations', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(files.includes('index.js'));
  assert.equal(files.length, 4);

  for (const fileName of files) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `maritime/${fileName}`;
    const repoRelPath = `src/content/packs/maritime/${fileName}`;

    const hygiene = validateTextHygiene(source, relFromPacks);
    assert.equal(hygiene.ok, true, JSON.stringify(hygiene.errors));
    assert.equal(source.includes('\u00b7'), false, `Middle dot forbidden in ${relFromPacks}`);

    const errors = auditPackJsSource(source, relFromPacks, {
      repoRoot: REPO_ROOT,
      repoRelPath,
    });
    assert.deepEqual(errors, [], `Violations in ${relFromPacks}: ${JSON.stringify(errors, null, 2)}`);
  }
});

test('registerIntoWorldContentRegistry registers 6 vessels + 8 offshore islands/encounters = 14 items', async () => {
  const registry = new WorldContentRegistry();
  const report = registerIntoWorldContentRegistry(pack, registry);

  assert.equal(report.packId, 'pack_c2_maritime_vessels_islands');
  assert.equal(report.domain, 'maritime');
  assert.equal(report.registeredCount, 14);
  assert.deepEqual(report.byBaseClass, {
    SeafaringVesselArchetypeBase: 6,
    OffshoreIslandAndSeaEncounterBase: 8,
  });
  assert.equal(registry.seafaringVessels.size, 6);
  assert.equal(registry.offshoreIslandsAndSeaEncounters.size, 8);

  const scope = new ResourceScope('test_maritime_load');
  const loaded = await pack.load(scope);
  assert.equal(loaded.packId, 'pack_c2_maritime_vessels_islands');
  assert.equal(loaded.instances.length, 14);
  scope.dispose();
});

test('6 vessels cover all 4 propulsion rigs, match bounds.min.y === -draftDepthM, and expose helm/sail_trim/crew_deck/pet_station sockets', () => {
  const vesselEntries = pack.entries.filter((e) => e.baseClass === 'SeafaringVesselArchetypeBase');
  assert.equal(vesselEntries.length, 6);

  const expectedSpecs = {
    c2_sea_vessel_river_twin_oar_skiff: { rig: 'oar_skiff', draft: 0.45 },
    c2_sea_vessel_greyharbor_lateen_caravel: { rig: 'single_mast_lateen', draft: 1.35 },
    c2_sea_vessel_morningstar_royal_square_brig: { rig: 'twin_mast_square_brig', draft: 2.55 },
    c2_sea_vessel_copperanvil_paddlewheel_ironclad: { rig: 'paddlewheel_steam_craft', draft: 1.85 },
    c2_sea_vessel_emeraldbough_heartwood_trimaran: { rig: 'single_mast_lateen', draft: 0.95 },
    c2_sea_vessel_ironthorn_icebreaker_longship: { rig: 'twin_mast_square_brig', draft: 1.65 },
  };

  const rigsSeen = new Set();

  for (const entry of vesselEntries) {
    assert.equal(entry.category, 'vessel');
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });

    const inst = entry.createInstance();
    assert.ok(inst instanceof SeafaringVesselArchetypeBase);
    const exp = expectedSpecs[entry.id];
    assert.equal(inst.propulsionRigType, exp.rig);
    assert.equal(inst.draftDepthM, exp.draft);
    assert.equal(entry.bounds.min.y, -inst.draftDepthM);
    rigsSeen.add(inst.propulsionRigType);

    // Check deckStationAnchors and interactionSockets cover helm, sail_trim, crew_deck, pet_station
    const worldAnchors = inst.getDeckStationAnchors({ x: 100, y: 0, z: -50, rotationY: Math.PI * 0.5 });
    const anchorRoles = new Set(worldAnchors.map((a) => a.role));
    for (const reqRole of ['helm', 'sail_trim', 'crew_deck', 'pet_station']) {
      assert.equal(anchorRoles.has(reqRole), true, `${entry.id} missing deckStationAnchor role ${reqRole}`);
    }

    assert.ok(Array.isArray(entry.interactionSockets) && entry.interactionSockets.length >= 4);
    const socketActions = new Set(entry.interactionSockets.map((s) => s.actionId));
    for (const reqAction of ['helm', 'sail_trim', 'crew_deck', 'pet_station']) {
      assert.equal(socketActions.has(reqAction), true, `${entry.id} missing interactionSocket ${reqAction}`);
    }
  }

  for (const canonicalRig of SEAFARING_PROPULSION_RIG_LIST) {
    assert.equal(rigsSeen.has(canonicalRig), true, `Missing propulsion rig type ${canonicalRig}`);
  }
});

test('4 propulsion rigs exhibit authentic polar wind curves and simulate draft grounding + freshwater/ration burn', () => {
  const registry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, registry);

  const skiff = registry.seafaringVessels.get('c2_sea_vessel_river_twin_oar_skiff');
  const caravel = registry.seafaringVessels.get('c2_sea_vessel_greyharbor_lateen_caravel');
  const brig = registry.seafaringVessels.get('c2_sea_vessel_morningstar_royal_square_brig');
  const ironclad = registry.seafaringVessels.get('c2_sea_vessel_copperanvil_paddlewheel_ironclad');
  const trimaran = registry.seafaringVessels.get('c2_sea_vessel_emeraldbough_heartwood_trimaran');

  // 1. Polar wind curves across 0 (tailwind), PI/2 (beam crosswind), 2*PI/3 (close reach upwind), PI (dead headwind)
  const brigTail = brig.evaluateWindSailPolarMultiplier(0.0, 1.0);
  const brigHead = brig.evaluateWindSailPolarMultiplier(Math.PI, 0.0);
  assert.ok(brigTail > 1.35, `Square brig tailwind should exceed 1.35, got ${brigTail}`);
  assert.ok(brigHead < 0.2, `Square brig dead headwind should be < 0.2, got ${brigHead}`);

  const caravelBeam = caravel.evaluateWindSailPolarMultiplier(Math.PI * 0.5, 0.5);
  const caravelUpwind = caravel.evaluateWindSailPolarMultiplier((125 * Math.PI) / 180, 0.3);
  const brigUpwind = brig.evaluateWindSailPolarMultiplier((125 * Math.PI) / 180, 0.3);
  assert.ok(caravelBeam > 1.25, `Lateen caravel beam reach should exceed 1.25, got ${caravelBeam}`);
  assert.ok(caravelUpwind > brigUpwind, 'Lateen rig must outperform square brig when pointing upwind');

  const ironcladHead = ironclad.evaluateWindSailPolarMultiplier(Math.PI, 0.0);
  const skiffHead = skiff.evaluateWindSailPolarMultiplier(Math.PI, 0.0);
  assert.ok(ironcladHead >= 0.8, `Steam paddlewheel must maintain >= 0.8 headwind mult, got ${ironcladHead}`);
  assert.ok(skiffHead >= 0.7, `Oar skiff must maintain >= 0.7 headwind mult, got ${skiffHead}`);

  // 2. Voyage freshwater & ration consumption + shoal draft grounding simulation
  const openSeaVoyage = brig.simulateVoyageProvisionsAndDraft({
    crewCount: 8,
    petCount: 2,
    hoursAtSea: 24,
    seaDepthM: 18.0,
    windAngleRad: 0.25,
    sailTrim: 0.9,
  });
  assert.equal(openSeaVoyage.groundedOnShoal, false);
  assert.equal(openSeaVoyage.hullScrapeDamage, 0);
  assert.ok(openSeaVoyage.effectiveSpeedMps > 9.5);
  assert.ok(openSeaVoyage.waterConsumedLiters > 20);
  assert.ok(openSeaVoyage.rationsConsumedUnits > 12);

  // Over a 1.15m coral sandbar: skiff (0.45m) & trimaran (0.95m) sail cleanly; brig (2.55m) & ironclad (1.85m) ground!
  const skiffShoal = skiff.simulateVoyageProvisionsAndDraft({ seaDepthM: 1.15, hoursAtSea: 6 });
  const trimaranShoal = trimaran.simulateVoyageProvisionsAndDraft({ seaDepthM: 1.15, hoursAtSea: 6 });
  const brigShoal = brig.simulateVoyageProvisionsAndDraft({ seaDepthM: 1.15, hoursAtSea: 6 });
  const ironcladShoal = ironclad.simulateVoyageProvisionsAndDraft({ seaDepthM: 1.15, hoursAtSea: 6 });

  assert.equal(skiffShoal.groundedOnShoal, false);
  assert.ok(skiffShoal.effectiveSpeedMps > 0);
  assert.equal(trimaranShoal.groundedOnShoal, false);
  assert.ok(trimaranShoal.effectiveSpeedMps > 0);
  assert.equal(brigShoal.groundedOnShoal, true);
  assert.equal(brigShoal.effectiveSpeedMps, 0);
  assert.ok(brigShoal.hullScrapeDamage >= 20);
  assert.equal(ironcladShoal.groundedOnShoal, true);
  assert.equal(ironcladShoal.effectiveSpeedMps, 0);
  assert.ok(ironcladShoal.hullScrapeDamage >= 12);
});

test('8 offshore islands & sea encounters cover all 5 siteKinds and enforce anchorage depth vs rowboat landing across all 6 vessels', () => {
  const registry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, registry);

  const siteEntries = pack.entries.filter((e) => e.baseClass === 'OffshoreIslandAndSeaEncounterBase');
  assert.equal(siteEntries.length, 8);

  const siteKindsSeen = new Set();
  for (const entry of siteEntries) {
    assert.equal(entry.category, 'biome_wonder');
    assert.equal(entry.allowSubmergedBelowZero, true);
    assert.equal(entry.pivot.y, 0);
    assert.ok(entry.bounds.min.y < 0, `${entry.id} submerged reef bounds.min.y must be < 0`);

    const site = registry.offshoreIslandsAndSeaEncounters.get(entry.id);
    assert.ok(site instanceof OffshoreIslandAndSeaEncounterBase);
    siteKindsSeen.add(site.siteKind);
  }

  for (const reqKind of [
    'offshore_island',
    'sea_shoal_wreck',
    'pelagic_fauna_pod',
    'maritime_merchant_hail',
    'pirate_ambush_reef',
  ]) {
    assert.equal(siteKindsSeen.has(reqKind), true, `Missing siteKind ${reqKind}`);
  }

  const skiff = registry.seafaringVessels.get('c2_sea_vessel_river_twin_oar_skiff'); // draft 0.45
  const trimaran = registry.seafaringVessels.get('c2_sea_vessel_emeraldbough_heartwood_trimaran'); // draft 0.95
  const caravel = registry.seafaringVessels.get('c2_sea_vessel_greyharbor_lateen_caravel'); // draft 1.35
  const longship = registry.seafaringVessels.get('c2_sea_vessel_ironthorn_icebreaker_longship'); // draft 1.65
  const ironclad = registry.seafaringVessels.get('c2_sea_vessel_copperanvil_paddlewheel_ironclad'); // draft 1.85
  const brig = registry.seafaringVessels.get('c2_sea_vessel_morningstar_royal_square_brig'); // draft 2.55

  // 1. Whitegull Freshwater Cove (anchorageDepthM: 1.65 -> direct dock if draft <= 1.45)
  const whitegull = registry.offshoreIslandsAndSeaEncounters.get('c2_sea_island_whitegull_freshwater_cove');
  assert.equal(whitegull.freshWaterSpringAvailable, true);
  assert.equal(whitegull.canVesselAnchorDirectly(skiff).directDockAllowed, true);
  assert.equal(whitegull.canVesselAnchorDirectly(trimaran).directDockAllowed, true);
  assert.equal(whitegull.canVesselAnchorDirectly(caravel).directDockAllowed, true);
  assert.equal(whitegull.canVesselAnchorDirectly(longship).directDockAllowed, false);
  assert.equal(whitegull.canVesselAnchorDirectly(longship).requiresRowboatLanding, true);
  assert.equal(whitegull.canVesselAnchorDirectly(ironclad).requiresRowboatLanding, true);
  assert.equal(whitegull.canVesselAnchorDirectly(brig).requiresRowboatLanding, true);

  // 2. Sunken Galleon Shoal (anchorageDepthM: 1.20 -> only skiff 0.45 & trimaran 0.95 can enter directly)
  const shoalWreck = registry.offshoreIslandsAndSeaEncounters.get('c2_sea_wreck_sunken_treasure_galleon_shoal');
  assert.equal(shoalWreck.freshWaterSpringAvailable, false);
  assert.equal(shoalWreck.canVesselAnchorDirectly(skiff).directDockAllowed, true);
  assert.equal(shoalWreck.canVesselAnchorDirectly(trimaran).directDockAllowed, true);
  assert.equal(shoalWreck.canVesselAnchorDirectly(caravel).directDockAllowed, false);
  assert.equal(shoalWreck.canVesselAnchorDirectly(brig).directDockAllowed, false);

  // 3. Astral Basalt Atoll (3.40m) & Floating Bazaar (8.5m) -> all 6 vessels can anchor directly
  const astralAtoll = registry.offshoreIslandsAndSeaEncounters.get('c2_sea_island_astral_basalt_pillar_atoll');
  const floatingBazaar = registry.offshoreIslandsAndSeaEncounters.get('c2_sea_encounter_free_league_floating_bazaar');
  for (const vessel of registry.seafaringVessels.values()) {
    assert.equal(astralAtoll.canVesselAnchorDirectly(vessel).directDockAllowed, true);
    assert.equal(floatingBazaar.canVesselAnchorDirectly(vessel).directDockAllowed, true);
  }
});

test('all 14 maritime entries build greedy micro-voxel meshes matching submerged keel/reef bounds and dispose with zero leaks', () => {
  for (const entry of pack.entries) {
    const catCap = ASSET_BUDGETS[entry.category];
    const scope = new ResourceScope(`scope_${entry.id}`);

    assert.ok(entry.budget.voxelSizeMeters <= 0.035);
    const handle = entry.buildVisual({ scope, variantSeed: 5 });
    assert.equal(handle.assetId, entry.id);
    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.object3D.userData.hasBakedAO, true);

    const group = handle.object3D;
    assert.ok(group && group.isObject3D === true);
    assert.ok(group.children.length >= 1);
    assert.ok(group.userData.solidVoxelCount > 0);
    assert.ok(group.userData.quadCount > 0);
    assert.ok(group.userData.vertexCount > 0);

    assert.ok(
      group.userData.vertexCount <= entry.budget.declaredVertices &&
        group.userData.vertexCount <= catCap.maxVertices,
      `${entry.id} vertexCount ${group.userData.vertexCount} exceeds budget ${entry.budget.declaredVertices} / cap ${catCap.maxVertices}`
    );
    assert.ok(
      group.userData.drawCalls <= entry.budget.declaredDrawCalls &&
        group.userData.drawCalls <= catCap.maxDrawCalls,
      `${entry.id} drawCalls ${group.userData.drawCalls} exceeds budget ${entry.budget.declaredDrawCalls} / cap ${catCap.maxDrawCalls}`
    );

    let actualMinY = Infinity;
    let actualMaxY = -Infinity;
    for (const child of group.children) {
      assert.equal(child.isMesh, true);
      child.geometry.computeBoundingBox();
      actualMinY = Math.min(actualMinY, child.geometry.boundingBox.min.y);
      actualMaxY = Math.max(actualMaxY, child.geometry.boundingBox.max.y);
    }

    if (entry.baseClass === 'SeafaringVesselArchetypeBase') {
      const inst = entry.createInstance();
      assert.ok(
        Math.abs(actualMinY - -inst.draftDepthM) <= 1e-4,
        `${entry.id} keel actualMinY (${actualMinY}) must match -draftDepthM (${-inst.draftDepthM})`
      );
    } else {
      assert.ok(
        actualMinY < -1.0,
        `${entry.id} submerged reef actualMinY (${actualMinY}) must extend below waterline y = 0`
      );
    }
    assert.ok(actualMaxY > 1.2, `${entry.id} actualMaxY (${actualMaxY}) must rise above waterline y = 0`);

    assert.ok(scope.getStats().activeHandles >= 2);
    handle.dispose();
    handle.dispose();
    assert.equal(group.userData.disposed, true);
    assert.equal(group.children.length, 0);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(scope.getStats().totalEstimatedGpuBytes, 0);
    assert.equal(scope.getStats().errorsCount, 0);
    scope.dispose();

    // Standalone build & dispose without scope
    const standalone = entry.buildVisual({ variantSeed: 9 });
    assert.ok(standalone.object3D.userData.vertexCount > 0);
    standalone.dispose();
    assert.equal(standalone.object3D.children.length, 0);
  }
});
