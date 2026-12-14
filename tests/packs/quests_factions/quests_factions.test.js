/**
 * @file tests/packs/quests_factions/quests_factions.test.js
 * Verification suite for Track C C2-10 & Round C5 C5-06 (`pack_c2_quests_factions_contracts`):
 * 25 grounded 3D micro-voxel prop assets (20 preserved `c2_qf_*` IDs + 5 new `c5_qf_*` props):
 *   - 7 Multi-Stage Branching Quest Chains (`QuestChainGraphBase`, DC <= 19 <= 21)
 *   - 6 Cross-Stratum & Crossroads Saga Thread Nodes (`InterconnectedSagaThreadNodeBase`)
 *   - 5 Cross-Region Faction Territories & Patrol Networks (`FactionTerritoryBase`)
 *   - 7 Hired NPC Premises Staff Contracts (`HiredNpcStaffContractBase`, 0 raw affinity leaks)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import defaultPack, {
  pack,
  SAGA_ARC_ID_CINDER_GOLDEN_ECHOES,
  SAGA_ARC_ID_POST_ROAD_WARDENS_COMPACT,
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

const EXPECTED_TWENTY_FIVE_IDS = Object.freeze([
  // A. 7 Multi-Stage Branching Quest Chains (5 preserved C2 + 2 new C5)
  'c2_qf_quest_golden_belfry_unmailed_letter',
  'c2_qf_quest_copperanvil_stolen_blast_blueprint',
  'c2_qf_quest_greyharbor_pearl_mutiny_ledger',
  'c2_qf_quest_mistfen_plague_antidote_feast',
  'c2_qf_quest_astral_clockwork_eclipse_orrery',
  'c5_qf_quest_missing_grain_convoy_audit',
  'c5_qf_quest_guild_roofed_bounty_noticeboard',
  // B. 6 Cross-Stratum & Crossroads Saga Thread Nodes (5 preserved C2 + 1 new C5)
  'c2_qf_saga_node_1_tavern_miller_rumor',
  'c2_qf_saga_node_2_labyrinth_mill_journal',
  'c2_qf_saga_node_3_appraised_hero_chronometer',
  'c2_qf_saga_node_4_campfire_mandrake_stew_memory',
  'c2_qf_saga_node_5_overworld_belfry_resonance',
  'c5_qf_saga_weathered_crossroads_oath_stele',
  // C. 5 Cross-Region Faction Territories (4 preserved C2 + 1 new C5)
  'c2_qf_faction_wayfarer_cartographer_guild',
  'c2_qf_faction_southern_free_maritime_syndicate',
  'c2_qf_faction_deepforge_artificer_consortium',
  'c2_qf_faction_emerald_mist_wardens',
  'c5_qf_faction_free_road_wardens_banner',
  // D. 7 Hired NPC Premises Staff Contracts (6 preserved C2 + 1 new C5)
  'c2_qf_staff_abacus_shopkeeper_wendell',
  'c2_qf_staff_hearth_monster_cook_bram',
  'c2_qf_staff_anvil_master_artisan_helga',
  'c2_qf_staff_nimble_floor_clerk_pip',
  'c2_qf_staff_caravan_herb_buyer_lin',
  'c2_qf_staff_nightwatch_shield_guard_tor',
  'c5_qf_staff_town_lantern_night_watchman',
]);

const NEW_C5_IDS = new Set([
  'c5_qf_quest_missing_grain_convoy_audit',
  'c5_qf_quest_guild_roofed_bounty_noticeboard',
  'c5_qf_saga_weathered_crossroads_oath_stele',
  'c5_qf_faction_free_road_wardens_banner',
  'c5_qf_staff_town_lantern_night_watchman',
]);

test('Contract Gate: validateAssetPackDescriptor passes 100% across all 25 quests, saga nodes, factions & staff contracts', () => {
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

  assert.equal(pack.entries.length, 25);
  assert.deepEqual(
    pack.entries.map((e) => e.id),
    EXPECTED_TWENTY_FIVE_IDS
  );

  const seenRecipeIds = new Set();
  const seenGeometryIds = new Set();

  for (const entry of pack.entries) {
    const expectedPrefix = NEW_C5_IDS.has(entry.id) ? 'c5_qf_' : 'c2_qf_';
    assert.equal(entry.id.startsWith(expectedPrefix), true);
    assert.equal(entry.category, 'prop');
    assert.equal(entry.domain, 'quests_factions');
    assert.equal(entry.units, 'meter');
    assert.equal(entry.upAxis, '+Y');
    assert.equal(entry.forwardAxis, '+Z');
    assert.equal(entry.pivotOrigin, 'feet_bottom_center');
    assert.deepEqual(entry.pivot, { x: 0, y: 0, z: 0 });
    assert.equal(entry.bounds.min.y, 0);
    assert.ok(entry.bounds.max.y >= 0.95);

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
    assert.ok(b.declaredPrimitives >= 16 && b.declaredPrimitives <= 64);
    assert.equal(b.maxVertices, ASSET_BUDGETS.prop.maxVertices);
    assert.ok(b.declaredVertices > 0 && b.declaredVertices <= 3200);
    assert.equal(b.maxDrawCalls, ASSET_BUDGETS.prop.maxDrawCalls);
    assert.ok(b.declaredDrawCalls >= 1 && b.declaredDrawCalls <= 2);
    assert.equal(b.usesSmoothPrimitives, false);
    assert.deepEqual(b.geometryPrimitives, ['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);

    // IconRecipe check
    const ir = entry.iconRecipe;
    assert.equal(ir.recipeId, `icon_${entry.id}`);
    assert.equal(ir.recipeId.startsWith(`icon_${expectedPrefix}`), true);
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
    'src/core/VoxelCraftKernel.js',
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
    assert.equal(source.includes('\u00b7'), false, `${repoRelPath} must contain zero middle-dot characters`);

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

test('WorldContentRegistry & PackLoader Gate: registers 7 quests + 6 saga nodes + 5 factions + 7 staff contracts = 25 entries', async () => {
  const worldRegistry = new WorldContentRegistry();
  const summary = registerIntoWorldContentRegistry(pack, worldRegistry);

  assert.equal(summary.packId, 'pack_c2_quests_factions_contracts');
  assert.equal(summary.domain, 'quests_factions');
  assert.equal(summary.registeredCount, 25);
  assert.deepEqual(summary.byBaseClass, {
    QuestChainGraphBase: 7,
    InterconnectedSagaThreadNodeBase: 6,
    FactionTerritoryBase: 5,
    HiredNpcStaffContractBase: 7,
  });

  assert.equal(worldRegistry.questChains.size, 7);
  assert.equal(worldRegistry.interconnectedSagaNodes.size, 6);
  assert.equal(worldRegistry.factions.size, 5);
  assert.equal(worldRegistry.hiredNpcStaffContracts.size, 7);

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
  assert.equal(loadedRecord.loaded.instances.length, 25);

  const worldRegistry2 = new WorldContentRegistry();
  const summary2 = loadedRecord.registerInto(worldRegistry2);
  assert.equal(summary2.registeredCount, 25);
  assert.equal(worldRegistry2.questChains.size, 7);
  assert.equal(worldRegistry2.hiredNpcStaffContracts.size, 7);

  loader.dispose();
  assert.equal(loader.isLoaded(pack.packId), false);
});

test('Quest Chains & Saga Causal Ripple Gate: 7 branching quests (DC <= 19 <= 21), 5-act Golden Echoes & Crossroads Oath Waystone', () => {
  const worldRegistry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, worldRegistry);

  // A. Validate all 7 branching quest chains & D&D 5e DC caps (DC <= 19 <= 21)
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

  // B1. Validate 5-Act Cross-Stratum Ensemble Saga (`saga_cinder_golden_echoes`)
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
    worldFlags: { belfry_silence_omen: true, post_road_night_fog_hazard: true },
    completedSagaNodeIds: [],
    discoveredExhibits: [],
    appraisedRelics: [],
    tastedDishes: [],
    echoResonanceScore: 0,
  };

  assert.equal(sagaNodes[0].canTriggerSagaEcho(worldState).eligible, true);
  for (let i = 1; i < 5; i += 1) {
    assert.equal(sagaNodes[i].canTriggerSagaEcho(worldState).eligible, false);
  }

  const r1 = sagaNodes[0].applyWorldEchoRipples(worldState);
  assert.equal(r1.echoResonanceScore, 1);
  assert.equal(sagaNodes[1].canTriggerSagaEcho(worldState).eligible, true);

  const r2 = sagaNodes[1].applyWorldEchoRipples(worldState);
  assert.deepEqual(r2.unlockedLabyrinthShortcuts, ['shortcut_gorge_to_stratum3_sluice']);
  worldState.appraisedRelics.push('relic_golden_belfry_pocket_chronometer');
  assert.equal(sagaNodes[2].canTriggerSagaEcho(worldState).eligible, true);

  sagaNodes[2].applyWorldEchoRipples(worldState);
  worldState.tastedDishes.push('dish_campfire_mandrake_root_stew');
  assert.equal(sagaNodes[3].canTriggerSagaEcho(worldState).eligible, true);

  sagaNodes[3].applyWorldEchoRipples(worldState);
  assert.equal(sagaNodes[4].canTriggerSagaEcho(worldState).eligible, true);

  const r5 = sagaNodes[4].applyWorldEchoRipples(worldState);
  assert.equal(r5.echoResonanceScore, 10);
  assert.equal(worldState.worldFlags.saga_cinder_golden_echoes_completed, true);
  assert.equal('belfry_silence_omen' in worldState.worldFlags, false);

  // B2. Validate new C5 Crossroads Weathered Oath Waystone Stele (`c5_qf_saga_weathered_crossroads_oath_stele`)
  const crossroadsStele = worldRegistry.interconnectedSagaNodes.get(
    'c5_qf_saga_weathered_crossroads_oath_stele'
  );
  assert.ok(crossroadsStele instanceof InterconnectedSagaThreadNodeBase);
  assert.equal(crossroadsStele.sagaArcId, SAGA_ARC_ID_POST_ROAD_WARDENS_COMPACT);
  assert.equal(crossroadsStele.canTriggerSagaEcho(worldState).eligible, true);
  const rc5 = crossroadsStele.applyWorldEchoRipples(worldState);
  assert.equal(worldState.worldFlags.saga_crossroads_oath_stele_lit, true);
  assert.equal('post_road_night_fog_hazard' in worldState.worldFlags, false);
  assert.equal(rc5.factionStandingDeltas.c5_qf_faction_free_road_wardens_banner, 8);
});

test('Faction Territories & Seven Staff Contracts Gate: Free-Road Wardens patrol network and 9 GP/day Night-Watchman with 0 raw number leaks', () => {
  const worldRegistry = new WorldContentRegistry();
  registerIntoWorldContentRegistry(pack, worldRegistry);

  const wayfarer = worldRegistry.factions.get('c2_qf_faction_wayfarer_cartographer_guild');
  const maritime = worldRegistry.factions.get('c2_qf_faction_southern_free_maritime_syndicate');
  const deepforge = worldRegistry.factions.get('c2_qf_faction_deepforge_artificer_consortium');
  const wardens = worldRegistry.factions.get('c2_qf_faction_emerald_mist_wardens');
  const freeRoadWardens = worldRegistry.factions.get('c5_qf_faction_free_road_wardens_banner');

  for (const fac of [wayfarer, maritime, deepforge, wardens, freeRoadWardens]) {
    assert.ok(fac instanceof FactionTerritoryBase);
    assert.ok(fac.patrolRoutes.length >= 2);
    assert.equal(fac.rankRewards.length, 3);
  }

  assert.equal(wayfarer.containsWorldPoint(12, -8), true);
  assert.equal(maritime.containsWorldPoint(-205, 48), true);
  assert.equal(deepforge.containsWorldPoint(-190, -210), true);
  assert.equal(wardens.containsWorldPoint(-70, 172), true);
  assert.equal(freeRoadWardens.containsWorldPoint(85, -25), true);
  assert.equal(freeRoadWardens.containsWorldPoint(40, 34), true);
  assert.equal(freeRoadWardens.containsWorldPoint(-210, 45), false);

  // D. 7 Staff Contracts covering all 6 canonical roles, 5-15 GP/day wages, and ZERO raw affinity number leaks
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

    assert.equal(swornOffer.willingToHire, true);
    assert.equal(swornOffer.depositWaived, true);
    assert.equal(swornOffer.voluntaryAidShiftAvailable, true);
    assert.ok(swornOffer.effectiveDailyWageGp < warmOffer.effectiveDailyWageGp);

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

  // Verify new C5 Brass-Gong Night-Watchman (`9 GP/day`, nightWatch 21:00 -> 05:00)
  const gongWatchman = worldRegistry.hiredNpcStaffContracts.get(
    'c5_qf_staff_town_lantern_night_watchman'
  );
  assert.equal(gongWatchman.baseDailyWageGp, 9);
  assert.equal(gongWatchman.staffRole, HIRED_NPC_STAFF_ROLES.GUARD);
  assert.equal(gongWatchman.shiftScheduleSpec.shiftStartHour, 21);
  assert.equal(gongWatchman.shiftScheduleSpec.shiftEndHour, 5);
  assert.equal(gongWatchman.getStaffDutyStateAtHour(22, 0).onDuty, true);
  assert.equal(gongWatchman.getStaffDutyStateAtHour(3, 0).onDuty, true);
  assert.equal(gongWatchman.getStaffDutyStateAtHour(14, 0).onDuty, false);
});

test('3D Micro-Voxel Prop Visuals & Lifecycle Gate: multi-color stratification, base/frame relief, 6-BFS 0 floating, outward normals & zero-leak dispose()', () => {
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

    assert.equal(handle.craftTier, 'v2_sculpted');
    assert.equal(handle.stats.hasBakedAO, true);
    assert.ok(entry.budget.voxelSizeMeters >= 0.015 && entry.budget.voxelSizeMeters <= 0.028);
    const stats = root.userData.stats;
    assert.equal(stats.primitiveCount, entry.budget.declaredPrimitives);
    assert.equal(stats.vertexCount, entry.budget.declaredVertices);
    assert.equal(stats.drawCallCount, entry.budget.declaredDrawCalls);
    assert.ok(stats.primitiveCount <= 64);
    assert.ok(stats.vertexCount >= 750 && stats.vertexCount <= 2600);
    assert.ok(stats.drawCallCount <= 2);

    // Verify 6-BFS 0 floating voxels, >= 5 stratified micro-voxel colors & 3D stepped base/frame relief
    const audit = root.userData.voxelAudit;
    assert.equal(audit.floatingVoxelCount, 0, `${entry.id} has floating voxels`);
    assert.equal(audit.zeroFloatingVoxelsVerified, true);
    assert.ok(
      audit.distinctColorCount >= 5,
      `${entry.id} must have >= 5 stratified micro-voxel colors, got ${audit.distinctColorCount}`
    );
    assert.equal(
      audit.hasBaseOrFrameRelief,
      true,
      `${entry.id} must have true 3D stepped plinth/frame relief`
    );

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
    handle.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(scope.getStats().activeHandles, 0);
    assert.equal(root.children.length, 0);
    for (const g of geometries) assert.equal(g.disposed, true);
    for (const m of materials) assert.equal(m.disposed, true);

    const sharedHandle = entry.buildVisual({ scope, sharedMaterials });
    sharedHandle.dispose();
    assert.equal(sharedDisposedCount, 0);
    assert.equal(scope.getStats().activeHandles, 0);
  }

  scope.dispose();
  assert.equal(scope.disposed, true);
});
