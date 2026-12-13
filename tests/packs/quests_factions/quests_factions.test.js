/**
 * @file tests/packs/quests_factions/quests_factions.test.js
 * Verification suite for Track C Subagent C2-10 (`pack_c2_quests_factions_contracts`).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  SAGA_ARC_ID_CINDER_GOLDEN_ECHOES,
} from '../../../src/content/packs/quests_factions/index.js';
import {
  ASSET_BUDGETS,
  validateAssetPackDescriptor,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  FactionTerritoryBase,
  HIRED_NPC_STAFF_ROLES,
  HIRED_STAFF_MAX_DAILY_WAGE_GP,
  HIRED_STAFF_MIN_DAILY_WAGE_GP,
  HiredNpcStaffContractBase,
  InterconnectedSagaThreadNodeBase,
  QuestChainGraphBase,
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
const PACK_DIR = path.join(REPO_ROOT, 'src/content/packs/quests_factions');

const EXPECTED_TWENTY_IDS = Object.freeze([
  // A. 5 Multi-Stage Branching Quest Chains
  'c2_qf_quest_golden_belfry_unmailed_letter',
  'c2_qf_quest_copperanvil_stolen_blast_blueprint',
  'c2_qf_quest_greyharbor_pearl_mutiny_ledger',
  'c2_qf_quest_mistfen_plague_antidote_feast',
  'c2_qf_quest_astral_clockwork_eclipse_orrery',
  // B. 5 Cross-Stratum Ensemble Saga Thread Nodes
  'c2_qf_saga_node_1_tavern_miller_rumor',
  'c2_qf_saga_node_2_labyrinth_mill_journal',
  'c2_qf_saga_node_3_appraised_hero_chronometer',
  'c2_qf_saga_node_4_campfire_mandrake_stew_memory',
  'c2_qf_saga_node_5_overworld_belfry_resonance',
  // C. 4 Cross-Region Faction Territories
  'c2_qf_faction_wayfarer_cartographer_guild',
  'c2_qf_faction_southern_free_maritime_syndicate',
  'c2_qf_faction_deepforge_artificer_consortium',
  'c2_qf_faction_emerald_mist_wardens',
  // D. 6 Hired NPC Premises Staff Contracts
  'c2_qf_staff_abacus_shopkeeper_wendell',
  'c2_qf_staff_hearth_monster_cook_bram',
  'c2_qf_staff_anvil_master_artisan_helga',
  'c2_qf_staff_nimble_floor_clerk_pip',
  'c2_qf_staff_caravan_herb_buyer_lin',
  'c2_qf_staff_nightwatch_shield_guard_tor',
]);

test('Contract Gate: validateAssetPackDescriptor passes 100% across all 20 quests, saga nodes, factions & staff contracts', () => {
  assert.strictEqual(defaultPack, pack);
  assert.equal(pack.contractVersion, 1);
  assert.equal(pack.packId, 'pack_c2_quests_factions_contracts');
  assert.equal(pack.packVersion, '1.0.0');
  assert.equal(pack.domain, 'quests_factions');
  assert.equal(pack.lazyLoadable, true);
  assert.equal(pack.polityIds.length, 9);
  assert.deepEqual(pack.baseClassesUsed, [
    'QuestChainGraphBase',
    'InterconnectedSagaThreadNodeBase',
    'FactionTerritoryBase',
    'HiredNpcStaffContractBase',
  ]);

  const validation = validateAssetPackDescriptor(pack);
  assert.equal(
    validation.ok,
    true,
    `Expected 0 contract validation errors, got: ${JSON.stringify(validation.errors)}`
  );
  assert.equal(validation.errors.length, 0);

  assert.equal(pack.entries.length, 20);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_TWENTY_IDS
  );

  const seenRecipeIds = new Set();
  const seenGeometryIds = new Set();

  for (const entry of pack.entries) {
    assert.equal(entry.id.startsWith('c2_qf_'), true);
    assert.equal(entry.category, 'prop');
    assert.equal(entry.domain, 'quests_factions');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y >= 1.1);

    // Collider check
    assert.equal(entry.colliders.length, 1);
    const col = entry.colliders[0];
    assert.equal(col.kind, 'aabb');
    assert.equal(col.isTrigger, false);
    assert.equal(col.ownerId, entry.id);
    assert.equal(col.floorId, 0);
    assert.equal(col.bounds.min.y, 0);

    // Budget check against ASSET_BUDGETS.prop (64 prims, 3200 verts, 2 draw calls)
    const b = entry.budget;
    assert.equal(b.category, 'prop');
    assert.equal(b.geometryMode, 'greedy_micro_voxel');
    assert.equal(b.maxPrimitives, ASSET_BUDGETS.prop.maxPrimitives);
    assert.ok(b.declaredPrimitives >= 8 && b.declaredPrimitives <= 64);
    assert.equal(b.maxVertices, ASSET_BUDGETS.prop.maxVertices);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 3200);
    assert.equal(b.maxDrawCalls, ASSET_BUDGETS.prop.maxDrawCalls);
    assert.ok(b.declaredDrawCalls >= 1 && b.declaredDrawCalls <= 2);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);

    // IconRecipe check
    const ir = entry.iconRecipe;
    assert.equal(ir.recipeId, `icon_${entry.id}`);
    assert.equal(ir.recipeId.startsWith('icon_c2_qf_'), true);
    assert.equal(ir.assetId, entry.id);
    assert.equal(ir.track, 'atlas');
    assert.equal(ir.projection, 'orthographic');
    assert.equal(ir.geometryId, `geo_${entry.id}`);
    assert.equal(seenRecipeIds.has(ir.recipeId), false);
    assert.equal(seenGeometryIds.has(ir.geometryId), false);
    seenRecipeIds.add(ir.recipeId);
    seenGeometryIds.add(ir.geometryId);
  }
});

test('Source Hygiene & Hard Import Isolation Gate: auditPackJsSource reports 0 violations across all pack JS files', () => {
  const files = fs
    .readdirSync(PACK_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  assert.ok(files.length >= 3);

  const allowedExternalImports = new Set([
    'src/registry/PolymorphicBaseClasses.js',
    'src/contracts/validators.js',
  ]);

  for (const fileName of files) {
    const absPath = path.join(PACK_DIR, fileName);
    const source = fs.readFileSync(absPath, 'utf8');
    const relFromPacks = `quests_factions/${fileName}`;
    const repoRelPath = `src/content/packs/quests_factions/${fileName}`;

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
      const isSameDomain =
        typeof imp.resolved === 'string' &&
        imp.resolved.startsWith('src/content/packs/quests_factions/');
      assert.equal(
        isSameDomain || allowedExternalImports.has(imp.resolved),
        true,
        `Disallowed import "${imp.specifier}" (resolved "${imp.resolved}") in ${repoRelPath}`
      );
    }
  }

  const selfSource = fs.readFileSync(__filename, 'utf8');
  assert.equal(validateTextHygiene(selfSource, 'quests_factions.test.js').ok, true);
});

test('WorldContentRegistry & PackLoader Gate: registers 5 quests + 5 saga nodes + 4 factions + 6 staff contracts = 20 entries', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c2_quests_factions_contracts');
  assert.equal(summary.domain, 'quests_factions');
  assert.equal(summary.registeredCount, 20);
  assert.deepEqual(summary.byBaseClass, {
    QuestChainGraphBase: 5,
    InterconnectedSagaThreadNodeBase: 5,
    FactionTerritoryBase: 4,
    HiredNpcStaffContractBase: 6,
  });

  assert.equal(worldRegistry.questChains.size, 5);
  assert.equal(worldRegistry.interconnectedSagaNodes.size, 5);
  assert.equal(worldRegistry.factions.size, 4);
  assert.equal(worldRegistry.hiredNpcStaffContracts.size, 6);

  // PackLoader lazy-load & clean unload verification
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
  const loader = new PackLoader({ registry: packRegistry, sessionId: 'test-quests-factions' });
  const loadedRecord = await loader.loadPack(pack.packId);
  assert.equal(loadedRecord.loaded.instances.length, 20);

  const worldRegistry2 = new WorldContentRegistry();
  const summary2 = loadedRecord.registerInto(worldRegistry2);
  assert.equal(summary2.registeredCount, 20);
  assert.equal(worldRegistry2.questChains.size, 5);
  assert.equal(worldRegistry2.hiredNpcStaffContracts.size, 6);

  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});

test('Quest Chains & Saga Acts 1-5 Causal Ripple Gate: D&D 5e DC <= 19 <= 21 and sequential 5-act world echo mutations', () => {
  const worldRegistry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, worldRegistry);

  // A. Validate all 5 branching quest chains & D&D 5e DC caps (DC <= 19 <= 21)
  for (const quest of worldRegistry.questChains.values()) {
    assert.ok(quest instanceof QuestChainGraphBase);
    assert.ok(quest.stages.length >= 3, `Quest ${quest.id} must have >= 3 branching stages`);
    assert.ok(quest.yieldsExhibitIds.length >= 2);
    const startStage = quest.getStage(quest.startStageId);
    assert.ok(startStage !== null, `Missing startStageId "${quest.startStageId}" on ${quest.id}`);

    let terminalChoices = 0;
    for (const stage of quest.stages) {
      assert.ok(Array.isArray(stage.choices) && stage.choices.length >= 2);
      for (const choice of stage.choices) {
        if (choice.dc !== null && choice.dc !== undefined) {
          assert.ok(
            Number.isInteger(choice.dc) && choice.dc >= 10 && choice.dc <= 19 && choice.dc <= 21,
            `Quest ${quest.id} choice ${choice.id} DC (${choice.dc}) violates <= 19 <= 21 cap`
          );
        }
        if (choice.nextStageId !== null) {
          assert.ok(
            quest.getStage(choice.nextStageId) !== null,
            `Broken nextStageId "${choice.nextStageId}" in ${quest.id}`
          );
        } else {
          terminalChoices += 1;
        }
      }
    }
    assert.ok(terminalChoices >= 2, `Quest ${quest.id} must provide >= 2 branching endings`);
  }

  // B. Validate 5-Act Cross-Stratum Ensemble Saga (`saga_cinder_golden_echoes`)
  const sagaNodes = [
    'c2_qf_saga_node_1_tavern_miller_rumor',
    'c2_qf_saga_node_2_labyrinth_mill_journal',
    'c2_qf_saga_node_3_appraised_hero_chronometer',
    'c2_qf_saga_node_4_campfire_mandrake_stew_memory',
    'c2_qf_saga_node_5_overworld_belfry_resonance',
  ].map((id) => worldRegistry.interconnectedSagaNodes.get(id));

  for (let idx = 0; idx < sagaNodes.length; idx += 1) {
    assert.ok(sagaNodes[idx] instanceof InterconnectedSagaThreadNodeBase);
    assert.equal(sagaNodes[idx].sagaArcId, SAGA_ARC_ID_CINDER_GOLDEN_ECHOES);
    assert.equal(sagaNodes[idx].chapterOrder, idx + 1);
  }

  const worldState = {
    mutateInPlace: true,
    worldFlags: { belfry_silence_omen: true },
    completedSagaNodeIds: [],
    discoveredExhibits: [],
    appraisedRelics: [],
    tastedDishes: [],
    echoResonanceScore: 0,
  };

  // Before Act 1: only Act 1 is eligible; Acts 2-5 are locked
  assert.equal(sagaNodes[0].canTriggerSagaEcho(worldState).eligible, true);
  for (let i = 1; i < 5; i += 1) {
    assert.equal(sagaNodes[i].canTriggerSagaEcho(worldState).eligible, false);
  }

  // Forbidden flag blocks Act 1
  assert.equal(
    sagaNodes[0].canTriggerSagaEcho({
      ...worldState,
      worldFlags: { golden_belfry_bell_shattered: true },
    }).eligible,
    false
  );

  // Act 1 triggers -> unlocks Act 2
  const r1 = sagaNodes[0].applyWorldEchoRipples(worldState);
  assert.equal(r1.echoResonanceScore, 1);
  assert.equal(sagaNodes[1].canTriggerSagaEcho(worldState).eligible, true);
  assert.equal(sagaNodes[2].canTriggerSagaEcho(worldState).eligible, false);

  // Act 2 triggers -> unlocks shortcut & requires appraised hero chronometer for Act 3
  const r2 = sagaNodes[1].applyWorldEchoRipples(worldState);
  assert.deepEqual(r2.unlockedLabyrinthShortcuts, ['shortcut_gorge_to_stratum3_sluice']);
  assert.equal(sagaNodes[2].canTriggerSagaEcho(worldState).eligible, false);
  worldState.appraisedRelics.push('relic_golden_belfry_pocket_chronometer');
  assert.equal(sagaNodes[2].canTriggerSagaEcho(worldState).eligible, true);

  // Act 3 triggers -> requires campfire mandrake stew tasted for Act 4
  sagaNodes[2].applyWorldEchoRipples(worldState);
  assert.equal(sagaNodes[3].canTriggerSagaEcho(worldState).eligible, false);
  worldState.tastedDishes.push('dish_campfire_mandrake_root_stew');
  assert.equal(sagaNodes[3].canTriggerSagaEcho(worldState).eligible, true);

  // Act 4 triggers -> unlocks spiral lift & enables Act 5 Overworld Belfry Finale
  const r4 = sagaNodes[3].applyWorldEchoRipples(worldState);
  assert.deepEqual(r4.unlockedLabyrinthShortcuts, ['shortcut_stratum2_belfry_spiral_lift']);
  assert.equal(sagaNodes[4].canTriggerSagaEcho(worldState).eligible, true);

  // Act 5 Finale triggers -> clears omen flag, boosts settlement prosperity & faction standing
  const r5 = sagaNodes[4].applyWorldEchoRipples(worldState);
  assert.equal(r5.echoResonanceScore, 10);
  assert.equal(worldState.worldFlags.saga_cinder_golden_echoes_completed, true);
  assert.equal(worldState.worldFlags.golden_belfry_resonance_restored, true);
  assert.equal('belfry_silence_omen' in worldState.worldFlags, false);
  assert.equal(r5.settlementProsperityDeltas.anchor_mill_gorge, 1);
  assert.ok(r5.factionStandingDeltas.c2_qf_faction_wayfarer_cartographer_guild >= 10);
  assert.equal(worldState.discoveredExhibits.length, 5);
});

test('Faction Territories & Six-Role Staff Contracts Gate: spatial containment and hidden-affinity wage cuts with 0 raw number leaks', () => {
  const worldRegistry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, worldRegistry);

  // C. Faction territory spatial coordinates & patrol caravan networks
  const wayfarer = worldRegistry.factions.get('c2_qf_faction_wayfarer_cartographer_guild');
  const maritime = worldRegistry.factions.get('c2_qf_faction_southern_free_maritime_syndicate');
  const deepforge = worldRegistry.factions.get('c2_qf_faction_deepforge_artificer_consortium');
  const wardens = worldRegistry.factions.get('c2_qf_faction_emerald_mist_wardens');

  for (const fac of [wayfarer, maritime, deepforge, wardens]) {
    assert.ok(fac instanceof FactionTerritoryBase);
    assert.ok(fac.patrolRoutes.length >= 2);
    assert.equal(fac.rankRewards.length, 3);
  }

  // Gorge (0, 0) & Crowncrag (160, -94) belong to Wayfarer Guild, not Maritime Syndicate
  assert.equal(wayfarer.containsWorldPoint(12, -8), true);
  assert.equal(wayfarer.containsWorldPoint(155, -90), true);
  assert.equal(wayfarer.containsWorldPoint(-210, 45), false);

  // Greyhaven (-210, 45) & Blackwake (-285, 95) belong to Maritime Syndicate
  assert.equal(maritime.containsWorldPoint(-205, 48), true);
  assert.equal(maritime.containsWorldPoint(-280, 92), true);
  assert.equal(maritime.containsWorldPoint(-195, -215), false);

  // Copperanvil (-195, -215) belongs to Deepforge Consortium
  assert.equal(deepforge.containsWorldPoint(-190, -210), true);
  assert.equal(deepforge.containsWorldPoint(-74, 168), false);

  // Emerald Grove (-74, 168) & Mistfen (-18, 218) belong to Natural Wardens
  assert.equal(wardens.containsWorldPoint(-70, 172), true);
  assert.equal(wardens.containsWorldPoint(-20, 215), true);
  assert.equal(wardens.containsWorldPoint(500, 500), false);

  // D. 6 Staff Roles, 5-15 GP/day wages, Nightwatch timetable, and ZERO raw affinity number leaks
  const coveredRoles = new Set();
  for (const staff of worldRegistry.hiredNpcStaffContracts.values()) {
    assert.ok(staff instanceof HiredNpcStaffContractBase);
    coveredRoles.add(staff.staffRole);
    assert.ok(
      staff.baseDailyWageGp >= 5 &&
        staff.baseDailyWageGp <= 15 &&
        staff.baseDailyWageGp >= HIRED_STAFF_MIN_DAILY_WAGE_GP &&
        staff.baseDailyWageGp <= HIRED_STAFF_MAX_DAILY_WAGE_GP,
      `Wage ${staff.baseDailyWageGp} out of 5-15 GP/day bounds on ${staff.id}`
    );

    const coldOffer = staff.evaluateHiddenAffinityContractOffer({ hiddenAffinityScore: -17 });
    const stdOffer = staff.evaluateHiddenAffinityContractOffer({ hiddenAffinityScore: 23 });
    const warmOffer = staff.evaluateHiddenAffinityContractOffer({
      hiddenAffinityScore: 53,
      sharedNeighborhoodDeeds: 2,
    });
    const swornOffer = staff.evaluateHiddenAffinityContractOffer({
      hiddenAffinityScore: 79,
      sharedNeighborhoodDeeds: 2,
    });

    assert.equal(coldOffer.willingToHire, false);
    assert.equal(stdOffer.willingToHire, true);
    assert.equal(stdOffer.depositWaived, false);
    assert.equal(stdOffer.effectiveDailyWageGp, staff.baseDailyWageGp);

    assert.equal(warmOffer.willingToHire, true);
    assert.equal(warmOffer.depositWaived, true);
    assert.equal(warmOffer.effectiveDepositGp, 0);
    assert.ok(warmOffer.effectiveDailyWageGp < staff.baseDailyWageGp);
    assert.ok(warmOffer.proactiveWageReductionPct > 0);

    assert.equal(swornOffer.willingToHire, true);
    assert.equal(swornOffer.depositWaived, true);
    assert.equal(swornOffer.effectiveDepositGp, 0);
    assert.equal(swornOffer.voluntaryAidShiftAvailable, true);
    assert.ok(swornOffer.effectiveDailyWageGp < warmOffer.effectiveDailyWageGp);

    // Zero raw affinity number leakage across all tiers
    for (const [scoreTried, offer] of [
      [-17, coldOffer],
      [23, stdOffer],
      [53, warmOffer],
      [79, swornOffer],
    ]) {
      assert.equal(offer.exposesRawAffinityNumber, false);
      assert.equal('hiddenAffinityScore' in offer, false);
      assert.equal('effectiveBond' in offer, false);
      assert.equal(offer.utteranceZh.includes(String(scoreTried)), false);
      assert.equal(/\d/.test(offer.utteranceZh), false);
    }
  }

  assert.deepEqual(
    Array.from(coveredRoles).sort(),
    Object.values(HIRED_NPC_STAFF_ROLES).sort(),
    'Must cover 100% of all 6 canonical staff roles'
  );

  // Nightwatch guard Tor wraps midnight (20:00 -> 06:00) vs daytime shopkeeper Wendell (08:00 -> 20:00)
  const nightGuardTor = worldRegistry.hiredNpcStaffContracts.get(
    'c2_qf_staff_nightwatch_shield_guard_tor'
  );
  assert.equal(nightGuardTor.shiftScheduleSpec.shiftStartHour, 20);
  assert.equal(nightGuardTor.shiftScheduleSpec.shiftEndHour, 6);
  assert.equal(nightGuardTor.getStaffDutyStateAtHour(23, 0).onDuty, true);
  assert.equal(nightGuardTor.getStaffDutyStateAtHour(3, 0).onDuty, true);
  assert.equal(nightGuardTor.getStaffDutyStateAtHour(1, 0).dutyPhase, 'hearth_meal_break');
  assert.equal(nightGuardTor.getStaffDutyStateAtHour(11, 0).onDuty, false);
  assert.equal(nightGuardTor.getStaffDutyStateAtHour(23, 5).dutyPhase, 'weekly_rest_day');

  const shopkeeperWendell = worldRegistry.hiredNpcStaffContracts.get(
    'c2_qf_staff_abacus_shopkeeper_wendell'
  );
  assert.equal(shopkeeperWendell.getStaffDutyStateAtHour(10, 0).onDuty, true);
  assert.equal(shopkeeperWendell.getStaffDutyStateAtHour(23, 0).onDuty, false);
});

test('3D Micro-Voxel Prop Visuals & Lifecycle Gate: buildVisual(ctx) matches exact prop budgets, grounded y=0 bounds, outward normals & zero-leak dispose()', () => {
  const scope = new ResourceScope('quests_factions_prop_visual_test');
  let sharedDisposedCount = 0;
  const sharedMaterials = {
    voxel_prop_matte_oak_stone: {
      isMaterial: true,
      dispose() {
        sharedDisposedCount += 1;
      },
    },
    voxel_prop_brass_wax_accent: {
      isMaterial: true,
      dispose() {
        sharedDisposedCount += 1;
      },
    },
    voxel_prop_echo_rune_emissive: {
      isMaterial: true,
      dispose() {
        sharedDisposedCount += 1;
      },
    },
  };

  for (const entry of pack.entries) {
    const handle = entry.buildVisual({
      scope,
      variantSeed: 7,
      polityId: 'kingdom_morningstar',
      prosperityState: 'flourishing',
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
    assert.ok(stats.primitiveCount <= 64);
    assert.ok(stats.vertexCount <= 3200);
    assert.ok(stats.drawCallCount <= 2);

    let minMeshY = Infinity;
    const geometries = [];
    const materials = [];

    for (const child of root.children) {
      assert.equal(child.isMesh, true);
      const geo = child.geometry;
      geometries.push(geo);
      materials.push(child.material);

      minMeshY = Math.min(minMeshY, geo.boundingBox.min.y);
      assert.ok(geo.boundingBox.min.x >= entry.bounds.min.x - 1e-5);
      assert.ok(geo.boundingBox.max.x <= entry.bounds.max.x + 1e-5);
      assert.ok(geo.boundingBox.max.y <= entry.bounds.max.y + 1e-5);
      assert.ok(geo.boundingBox.min.z >= entry.bounds.min.z - 1e-5);
      assert.ok(geo.boundingBox.max.z <= entry.bounds.max.z + 1e-5);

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

    assert.equal(minMeshY, 0, `Prop ${entry.id} must sit grounded at y = 0`);
    assert.ok(scope.getStats().activeHandles > 0);

    handle.dispose();
    handle.dispose(); // Idempotent double-dispose check
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(root.children.length, 0);
    for (const g of geometries) assert.equal(g.disposed, true);
    for (const m of materials) assert.equal(m.disposed, true);

    // Caller-supplied sharedMaterials must never be disposed by handle.dispose()
    const sharedHandle = entry.buildVisual({ scope, sharedMaterials });
    sharedHandle.dispose();
    assert.equal(sharedDisposedCount, 0);
    assert.equal(scope.getStats().activeHandles, 0);
  }

  scope.dispose();
  assert.equal(scope.disposed, true);
});
