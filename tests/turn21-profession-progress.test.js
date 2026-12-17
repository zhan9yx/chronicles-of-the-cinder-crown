/**
 * @file tests/turn21-profession-progress.test.js
 * Turn 21 WP-21P verification suite covering:
 * - Single-export budget for ProfessionProgress and zero new named exports on
 *   ProductionService and RewardGrantService.
 * - Reference exemplar 1: staged production rollback leaves zero XP, zero
 *   events, and zero receipts (including nested savepoints and RegionActions).
 * - Reference exemplar 2: duplicate skill reward preserves old recipes,
 *   unknown entries, and masteryFlags, adds zero XP, and never auto-activates.
 * - Canonical catalog routing (fishing on shared farming domain, cooking,
 *   farming/husbandry, unwired profession rejections, station conflicts).
 * - Failed-but-charged receipts, cross-actor/cross-station/cross-world/stale/
 *   expired/preview/empty-output/forged-caller-field rejections, replay and
 *   command-ID conflict detection, duplicate source rejection, capacity bounds.
 * - Non-station monotonic source revisions without fabricated station IDs.
 * - One-time legacy XP baseline migration with explicit ownership and exact
 *   legacy rank formulas, plus incremental readLegacyXp projection.
 * - High-water-mark Passport.d.ts merging, resident isolation, sync acks,
 *   snapshot validation, two-phase prepareRestore/rollback, and disposal.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { EventBus } from '../src/core/EventBus.js';
import {
  createActorId,
  createPassportId,
  createProfileId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { createDefaultRewardCatalog } from '../src/core/RewardCatalog.js';
import { validateCharacterPassport } from '../src/contracts/validators.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import * as productionModule from '../src/domain/economy/ProductionService.js';
import { PRODUCTION_ERROR_CODES, ProductionService } from '../src/domain/economy/ProductionService.js';
import { EquipmentService } from '../src/domain/inventory/EquipmentService.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { professionCatalog } from '../src/domain/professions/ProfessionCatalog.js';
import * as progressModule from '../src/domain/professions/ProfessionProgress.js';
import { createProfessionProgress } from '../src/domain/professions/ProfessionProgress.js';
import * as rewardModule from '../src/domain/rewards/RewardGrantService.js';
import { RewardGrantService } from '../src/domain/rewards/RewardGrantService.js';
import { CraftingStationTransactionService } from '../src/extensions/crafting/CraftingStationTransactionService.js';
import { RegionSubscriptionManager } from '../src/network/RegionSubscriptionManager.js';
import { runRegionAction } from '../src/network/routes/RegionActions.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';

const WORLD_A = createWorldId({ seed: 'turn21-wp21p-world-a', createdAtMs: 1765910000000 });
const WORLD_B = createWorldId({ seed: 'turn21-wp21p-world-b', createdAtMs: 1765910001000 });
const PROFILE_A = createProfileId({ deterministicSeed: 'turn21-wp21p-profile-a' });
const ACTOR_A = createActorId({ deterministicSeed: 'turn21-wp21p-actor-a' });
const ACTOR_B = createActorId({ deterministicSeed: 'turn21-wp21p-actor-b' });
const RESIDENT_A = createActorId({ deterministicSeed: 'turn21-wp21p-resident-a' });
const PASS_A = createPassportId({ deterministicSeed: 'turn21-wp21p-pass-a' });
const PASS_B = createPassportId({ deterministicSeed: 'turn21-wp21p-pass-b' });

function makeValidPassport(passportId = PASS_A, overrides = {}) {
  const base = {
    version: 1,
    passportId,
    profileId: PROFILE_A,
    revision: 1,
    createdAtUtc: '2026-12-17T08:00:00.000Z',
    updatedAtUtc: '2026-12-17T08:00:00.000Z',
    identity: {
      name: 'Linwood',
      raceId: 'human',
      cultureId: 'riverfolk',
      originId: 'origin_village_hunter',
      bodyProfile: {
        raceId: 'human',
        stature: 1.72,
        shoulderWidth: 0.4,
        chestDepth: 0.22,
        waistWidth: 0.28,
        hipWidth: 0.34,
        armLength: 0.63,
        legLength: 0.87,
        headScale: 0.98,
        footPlaneY: 0,
      },
      appearance: {
        faceShapeId: 'face_01_neutral',
        hairstyleId: 'hair_01_short',
        hairColorId: 'hair_color_chestnut',
        eyeStyleId: 'eye_01_hazel',
        facialMarkId: 'mark_none',
        skinToneId: 'skin_02_fair_warm',
        bodyBuildId: 'balanced',
        heightScale: 1.0,
        morphHash: 'c7e8a901b2d3f456',
      },
    },
    progression: {
      level: 3,
      experience: 900,
      classLevels: { fighter: 3 },
      learnedSkillIds: ['skl_legacy_knot'],
      crystalSlots: [],
      professionProgress: [],
      recipeIds: ['recipe_hearth_barley_soup'],
      blueprintIds: [],
    },
    possessions: {
      inventory: [],
      equippedBySlot: {},
      wardrobe: {
        unlockedGarmentIds: [],
        unlockedDyeIds: [],
        unlockedAppearanceIds: [],
      },
      companions: [],
      mounts: [],
      titleIds: [],
      activeTitleId: null,
      packedBlueprints: [],
    },
    claimBox: [],
    ownedPlotRefs: [],
    provenanceRefs: [],
    hiddenFortune: {
      neverDisplayNumericValues: true,
      explorationAttunement: 50,
      craftSerendipity: 50,
      ecologicalHarmony: 50,
      socialResonance: 50,
      omenBand: 'still_waters',
      lastEvaluatedDay: 1,
    },
    trustDomain: 'personal',
    travelState: 'at_home',
    lastCommittedReceiptSeq: 0,
  };
  return {
    ...base,
    ...overrides,
    progression: {
      ...base.progression,
      ...(overrides.progression || {}),
    },
    possessions: {
      ...base.possessions,
      ...(overrides.possessions || {}),
    },
  };
}

function makeHarness(progressOpts = {}) {
  const events = [];
  const bus = new EventBus({ sessionId: 'sess_wp21p' });
  bus.subscribeAll((ev) => events.push(ev), 'wp21p_obs');
  const inventory = new InventoryService({ sessionId: 'sess_wp21p', eventBus: bus });
  const equipment = new EquipmentService({ inventoryService: inventory, sessionId: 'sess_wp21p' });
  const production = new ProductionService({
    inventoryService: inventory,
    equipmentService: equipment,
    eventBus: bus,
    sessionId: 'sess_wp21p',
  });
  const rewardService = new RewardGrantService({
    defaultWorldId: WORLD_A,
    eventBus: bus,
    nowUtcFn: () => '2026-12-17T08:30:00.000Z',
  });
  inventory.ensureActor(ACTOR_A, [
    { id: 'flour', quantity: 20 },
    { id: 'water', quantity: 20 },
    { id: 'cook_spoon', quantity: 1, instanceId: 'inst_cook_spoon_01', durability: 10 },
  ]);
  inventory.ensureActor(ACTOR_B, [{ id: 'flour', quantity: 10 }]);
  production.registerStation('station_campfire_hearth', { domain: 'cooking', remainingCharges: 10 });
  production.registerStation('station_fishing_waterside', { domain: 'farming', remainingCharges: 10 });
  production.registerStation('station_homestead_farm', { domain: 'farming', remainingCharges: 10 });
  production.registerStation('station_tailor_loom', { domain: 'crafting', remainingCharges: 10 });
  production.registerStation('station_iron_vein', { domain: 'mining', remainingCharges: 10 });

  const progress = createProfessionProgress({
    catalog: professionCatalog,
    worldId: WORLD_A,
    productionService: production,
    rewardGrantService: rewardService,
    ...progressOpts,
  });

  return { events, bus, inventory, equipment, production, rewardService, progress };
}

function makeRejectingStore(reason = 'region_denied') {
  return {
    synchronous: true,
    atomic: true,
    prepareOperation() {
      return {
        ok: true,
        commit: () => ({ ok: false, reason }),
        cancel: () => ({ ok: true, cancelled: true }),
      };
    },
  };
}

test('export budget: single export on ProfessionProgress and zero new exports on touched services', () => {
  assert.deepEqual(Object.keys(progressModule).sort(), ['createProfessionProgress']);
  assert.deepEqual(Object.keys(productionModule).sort(), [
    'PRODUCTION_DOMAINS',
    'PRODUCTION_ERROR_CODES',
    'ProductionService',
    'createProductionService',
  ]);
  assert.deepEqual(Object.keys(rewardModule).sort(), [
    'RewardGrantService',
    'buildRewardClassification',
    'createRewardGrantService',
    'default',
    'ensureCanonicalEncounterId',
    'ensurePassportRewardSlices',
    'normalizeContractProvenanceStamp',
    'resolveGrantAndClaimKeyScope',
    'resolveRewardJournalCategory',
    'resolveSafeOriginWorldDigest',
  ]);
});

test('config validation rejects invalid, dangerous, async, and out-of-range options with code/path', () => {
  assert.throws(() => createProfessionProgress({ unknownFlag: true }), (err) => {
    return err instanceof TypeError && err.code === 'unknown_field' && err.path === 'options.unknownFlag';
  });
  assert.throws(() => createProfessionProgress(Promise.resolve({})), TypeError);
  assert.throws(() => createProfessionProgress({ maxReceipts: 0 }), RangeError);
  assert.throws(() => createProfessionProgress({ maxReceipts: 100000 }), RangeError);
  assert.throws(() => createProfessionProgress({ maxYieldPerReceipt: -1 }), RangeError);
  assert.throws(() => createProfessionProgress({ maxXpPerReceipt: 0 }), RangeError);
  assert.throws(() => createProfessionProgress({ readSourceReceipt: async () => null }), TypeError);
  assert.throws(() => createProfessionProgress({ readLegacyXp: async () => null }), TypeError);
  assert.throws(() => createProfessionProgress({ onProjected: async () => {} }), TypeError);
  assert.throws(() => createProfessionProgress({ catalog: {} }), TypeError);
  assert.throws(() => createProfessionProgress({ productionService: {} }), TypeError);
  assert.throws(() => createProfessionProgress({ rewardGrantService: {} }), TypeError);
  assert.throws(() => createProfessionProgress({ worldId: PASS_A }), TypeError);

  let getterCalled = false;
  const withGetter = {};
  Object.defineProperty(withGetter, 'worldId', {
    enumerable: true,
    get() {
      getterCalled = true;
      return WORLD_A;
    },
  });
  assert.throws(() => createProfessionProgress(withGetter), TypeError);
  assert.equal(getterCalled, false);
});

test('reference exemplar 1: rolling back staged production yields zero XP, zero events, and zero receipts', () => {
  const { events, inventory, production, progress } = makeHarness();
  const committedCallbacks = [];
  const beforeInv = inventory.serialize();
  const beforeProd = production.serialize();

  const sp = production.createSavepoint({ deferPublish: true });
  const staged = production.commit(
    {
      commandId: 'cmd_staged_stew_1',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      consumed: [{ itemId: 'flour', quantity: 2 }],
      produced: [{ itemId: 'dish_barley_stew', quantity: 1 }],
      tool: { instanceId: 'inst_cook_spoon_01' },
      toolDurabilityCost: 2,
    },
    {
      onCommitted: (receipt) => committedCallbacks.push(receipt),
    }
  );
  assert.equal(staged.ok, true);
  assert.equal(staged.stationRevision, 1);

  // While staged inside uncommitted deferred savepoint: no event, no callback, fail-closed lookup
  assert.equal(events.length, 0);
  assert.equal(committedCallbacks.length, 0);
  assert.equal(production.getAuthoritativeReceipt('cmd_staged_stew_1'), null);
  const stagedView = production.getAuthoritativeReceipt({
    commandId: 'cmd_staged_stew_1',
    includeStaged: true,
  });
  assert.equal(stagedView.staged, true);
  assert.equal(stagedView.committed, false);

  const earlyProj = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_staged_stew_1',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
    stationRevision: 1,
    sourceId: staged.events[0].eventId,
  });
  assert.equal(earlyProj.ok, false);
  assert.equal(earlyProj.reason, 'receipt_not_committed');
  assert.equal(progress.read(ACTOR_A).exists, false);

  // Roll back the staged production
  production.rollbackToSavepoint(sp);
  assert.deepEqual(inventory.serialize(), beforeInv);
  assert.deepEqual(production.serialize(), beforeProd);
  assert.equal(production.getReceipt('cmd_staged_stew_1'), null);
  assert.equal(production.getAuthoritativeReceipt({ commandId: 'cmd_staged_stew_1', includeStaged: true }), null);
  assert.equal(production.getAuthoritativeReceipt(staged.events[0].eventId), null);
  assert.equal(events.length, 0);
  assert.equal(committedCallbacks.length, 0);

  // Trying to redeem the rolled-back receipt yields zero XP
  const afterRollback = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_staged_stew_1',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
    stationRevision: 1,
    sourceId: staged.events[0].eventId,
  });
  assert.equal(afterRollback.ok, false);
  assert.equal(afterRollback.reason, 'receipt_not_found');
  assert.equal(progress.read(ACTOR_A).exists, false);
  assert.equal(progress.hasDelta(), false);

  // Committing inside a new deferred savepoint publishes once and projects XP
  const sp2 = production.createSavepoint({ deferPublish: true });
  const fresh = production.commit(
    {
      commandId: 'cmd_staged_stew_1',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      consumed: [{ itemId: 'flour', quantity: 2 }],
      produced: [{ itemId: 'dish_barley_stew', quantity: 1 }],
    },
    {
      onCommitted: (receipt) => committedCallbacks.push(receipt),
    }
  );
  assert.equal(fresh.ok, true);
  assert.equal(committedCallbacks.length, 0);
  production.commitSavepoint(sp2);
  assert.equal(events.length, 1);
  assert.equal(committedCallbacks.length, 1);
  assert.equal(committedCallbacks[0].committed, true);
  assert.equal(committedCallbacks[0].staged, false);
  assert.equal(Object.isFrozen(committedCallbacks[0]), true);

  // Second commitSavepoint / rollbackToSavepoint after commit are no-ops
  production.commitSavepoint(sp2);
  production.rollbackToSavepoint(sp2);
  assert.equal(committedCallbacks.length, 1);
  assert.equal(production.getStationRevision('station_campfire_hearth'), 1);

  // Idempotent replay on ProductionService does not re-fire onCommitted
  const replay = production.commit(
    {
      commandId: 'cmd_staged_stew_1',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      consumed: [{ itemId: 'flour', quantity: 2 }],
      produced: [{ itemId: 'dish_barley_stew', quantity: 1 }],
    },
    {
      onCommitted: (receipt) => committedCallbacks.push(receipt),
    }
  );
  assert.equal(replay.idempotentReplay, true);
  assert.equal(committedCallbacks.length, 1);

  const proj = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_staged_stew_1',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
    stationRevision: 1,
    sourceId: committedCallbacks[0].sourceId,
  });
  assert.equal(proj.ok, true);
  assert.equal(proj.idempotentReplay, false);
  assert.equal(proj.professionId, 'cooking');
  assert.equal(proj.xpDelta, 15);
  assert.equal(proj.autoActivated, false);
  const view = progress.read(ACTOR_A);
  assert.equal(view.entriesById.cooking.experience, 15);
  assert.equal(view.entriesById.cooking.rank, 1);
  assert.equal(view.activeProfessionId, null);
});

test('nested ProductionService savepoints and RegionActions rollback/commit integration', () => {
  const { events, inventory, production, progress } = makeHarness();
  const seenCallbacks = [];

  const spOuter = production.createSavepoint({ deferPublish: true });
  const r1 = production.commit(
    {
      commandId: 'cmd_nested_1',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      produced: [{ itemId: 'loaf', quantity: 1 }],
    },
    { onCommitted: (rec) => seenCallbacks.push(rec.commandId) }
  );
  const spInner = production.createSavepoint({ deferPublish: true });
  const r2 = production.commit(
    {
      commandId: 'cmd_nested_2',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      produced: [{ itemId: 'cake', quantity: 1 }],
    },
    { onCommitted: (rec) => seenCallbacks.push(rec.commandId) }
  );
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  production.rollbackToSavepoint(spInner);
  assert.equal(seenCallbacks.length, 0);
  assert.equal(production.getReceipt('cmd_nested_2'), null);
  assert.equal(production.getStationRevision('station_campfire_hearth'), 1);

  // Committing inner savepoint while outer is open stays staged until outer commits
  const spInner2 = production.createSavepoint({ deferPublish: true });
  const r3 = production.commit(
    {
      commandId: 'cmd_nested_3',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      produced: [{ itemId: 'bun', quantity: 1 }],
    },
    { onCommitted: (rec) => seenCallbacks.push(rec.commandId) }
  );
  assert.equal(r3.ok, true);
  production.commitSavepoint(spInner2);
  assert.equal(seenCallbacks.length, 0);
  assert.equal(production.getAuthoritativeReceipt('cmd_nested_3'), null);

  production.commitSavepoint(spOuter);
  assert.deepEqual(seenCallbacks, ['cmd_nested_1', 'cmd_nested_3']);
  assert.equal(events.length, 2);

  // RegionActions rollback on rejected commit
  const regionKey = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'hearth_square' };
  const manager = new RegionSubscriptionManager({
    worldId: WORLD_A,
    externalRegionDeltaStore: makeRejectingStore('store_offline'),
  });
  events.length = 0;
  let publishedCount = 0;
  const beforeRev = production.getStationRevision('station_campfire_hearth');
  const beforeFlour = inventory.getItemCount(ACTOR_A, 'flour');

  const runCook = () =>
    runRegionAction({
      prepare: (rk, spec) => manager.prepareOperation(rk, spec),
      services: [production, progress],
      stage: () => {
        const res = production.commit({
          commandId: 'cmd_region_cook_1',
          actorId: ACTOR_A,
          stationId: 'station_campfire_hearth',
          consumed: [{ itemId: 'flour', quantity: 1 }],
          produced: [{ itemId: 'flatbread', quantity: 1 }],
        });
        if (!res.ok) return { ok: false, reason: res.code };
        return {
          result: res,
          regionKey,
          spec: {
            kind: 'merchant.stock.changed',
            entityId: 'station_campfire_hearth',
            actorId: ACTOR_A,
            gameSeconds: 100,
            payload: { commandId: 'cmd_region_cook_1' },
          },
          publish: () => {
            publishedCount += 1;
            const out = progress.recordCompletion({
              worldId: WORLD_A,
              actorId: ACTOR_A,
              commandId: 'cmd_region_cook_1',
              operation: 'cook_dish',
              stationId: 'station_campfire_hearth',
              stationRevision: res.stationRevision,
              sourceId: res.events[0].eventId,
            });
            assert.equal(out.ok, true);
          },
        };
      },
    });

  const denied = runCook();
  assert.equal(denied.ok, false);
  assert.equal(denied.phase, 'commit');
  assert.equal(publishedCount, 0);
  assert.equal(events.length, 0);
  assert.equal(production.getStationRevision('station_campfire_hearth'), beforeRev);
  assert.equal(inventory.getItemCount(ACTOR_A, 'flour'), beforeFlour);
  assert.equal(progress.read(ACTOR_A).exists, false);

  manager.externalRegionDeltaStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 5000 });
  const okRes = runCook();
  assert.equal(okRes.ok, true);
  assert.equal(publishedCount, 1);
  assert.equal(events.length, 1);
  assert.equal(progress.read(ACTOR_A).entriesById.cooking.experience, 15);
});

test('ProductionService isolates throwing onCommitted and rejects async callbacks', () => {
  const { production } = makeHarness();
  const captured = [];
  const bad = production.commit(
    {
      commandId: 'cmd_async_cb',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      produced: [{ itemId: 'loaf', quantity: 1 }],
    },
    { onCommitted: async () => {} }
  );
  assert.equal(bad.ok, false);
  assert.equal(production.getStationRevision('station_campfire_hearth'), 0);

  const sp = production.createSavepoint({
    deferPublish: true,
    onError: (err) => captured.push(err.message),
  });
  const res = production.commit(
    {
      commandId: 'cmd_throw_cb',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      produced: [{ itemId: 'loaf', quantity: 1 }],
    },
    {
      onCommitted: () => {
        throw new Error('listener_boom');
      },
    }
  );
  assert.equal(res.ok, true);
  production.commitSavepoint(sp);
  assert.deepEqual(captured, ['listener_boom']);
  assert.equal(production.getStationRevision('station_campfire_hearth'), 1);
});

test('reference exemplar 2: duplicate skill reward preserves old recipes, unknown entries, and masteryFlags without activating', () => {
  const { rewardService, progress } = makeHarness();
  const passport = makeValidPassport(PASS_A, {
    progression: {
      recipeIds: ['recipe_hearth_barley_soup'],
      professionProgress: [
        { professionId: 'cooking', rank: 4, experience: 500, masteryFlags: ['old_cook_flag'] },
        { professionId: 'custom_glassblowing', rank: 2, experience: 40, masteryFlags: ['glass_flag'] },
      ],
    },
  });
  rewardService.registerPassport(passport);

  const grant1 = rewardService.grantFromProfession({
    worldId: WORLD_A,
    opportunityId: 'opp_caravan_cook_1',
    recipientPassportId: PASS_A,
    rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions',
    transactionId: 'tx_cook_1',
    allowCrossWorldGrant: true,
  });
  assert.equal(grant1.ok, true);
  assert.equal(grant1.unlockRecord.autoActivated, false);
  assert.equal(grant1.unlockRecord.masteryOnly, true);
  assert.equal(grant1.unlockRecord.canonicalProfessionId, 'cooking');
  assert.equal(grant1.unlockRecord.professionKey, 'cooking');
  assert.equal(grant1.unlockRecord.professionResolutionKind, 'exact');

  // Same claimKey / transactionId replay
  const replay = rewardService.grantFromProfession({
    worldId: WORLD_A,
    opportunityId: 'opp_caravan_cook_1',
    recipientPassportId: PASS_A,
    rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions',
    transactionId: 'tx_cook_1',
    allowCrossWorldGrant: true,
  });
  assert.equal(replay.idempotentReplay, true);

  // Duplicate skill reward from a DIFFERENT opportunityId
  const grant2 = rewardService.grantFromProfession({
    worldId: WORLD_A,
    opportunityId: 'opp_caravan_cook_2',
    recipientPassportId: PASS_A,
    rewardDefinitionId: 'rew_skl_t2_dry_cure_caravan_provisions',
    transactionId: 'tx_cook_2',
    allowCrossWorldGrant: true,
  });
  assert.equal(grant2.ok, true);

  assert.deepEqual(passport.progression.recipeIds, [
    'recipe_hearth_barley_soup',
    'skl_dry_cure_caravan_provisions',
  ]);
  assert.deepEqual(passport.progression.professionProgress, [
    {
      professionId: 'cooking',
      rank: 4,
      experience: 500,
      masteryFlags: ['old_cook_flag', 'skl_dry_cure_caravan_provisions'],
    },
    {
      professionId: 'custom_glassblowing',
      rank: 2,
      experience: 40,
      masteryFlags: ['glass_flag'],
    },
  ]);
  assert.equal(passport.progression.activeProfessionId, undefined);
  assert.equal(passport.activeProfessionId, undefined);
  assert.deepEqual(passport.progression.classLevels, { fighter: 3 });

  // Project into ProfessionProgress
  const p1 = progress.recordReward({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    passportId: PASS_A,
    receiptId: grant1.receipt.receiptId,
  });
  assert.equal(p1.ok, true);
  assert.equal(p1.idempotentReplay, false);
  assert.equal(p1.applied, true);
  assert.equal(p1.autoActivated, false);
  assert.equal(p1.entry.experience, 0);
  assert.equal(p1.entry.qualified, true);
  assert.deepEqual(p1.entry.masteryFlags, ['skl_dry_cure_caravan_provisions']);
  assert.equal(progress.read(ACTOR_A).activeProfessionId, null);

  // Replay via claimKey and transactionId
  const p1ReplayClaim = progress.recordReward({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    passportId: PASS_A,
    claimKey: grant1.receipt.claimKey,
  });
  assert.equal(p1ReplayClaim.ok, true);
  assert.equal(p1ReplayClaim.idempotentReplay, true);

  const p1ReplayTx = progress.recordReward({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    passportId: PASS_A,
    transactionId: 'tx_cook_1',
  });
  assert.equal(p1ReplayTx.ok, true);
  assert.equal(p1ReplayTx.idempotentReplay, true);

  // Duplicate reward with different receiptId keeps single flag & zero XP & no activation
  const p2 = progress.recordReward({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    passportId: PASS_A,
    receiptId: grant2.receipt.receiptId,
  });
  assert.equal(p2.ok, true);
  assert.equal(p2.idempotentReplay, false);
  assert.equal(p2.applied, false);
  assert.deepEqual(p2.entry.masteryFlags, ['skl_dry_cure_caravan_provisions']);
  assert.equal(p2.entry.experience, 0);
  assert.equal(progress.read(ACTOR_A).activeProfessionId, null);

  // Conflicting actor or passport on reward receipt
  const conflictActor = progress.recordReward({
    worldId: WORLD_A,
    actorId: ACTOR_B,
    passportId: PASS_A,
    receiptId: grant1.receipt.receiptId,
  });
  assert.equal(conflictActor.ok, false);
  assert.equal(conflictActor.reason, 'command_conflict');
});

test('reward unlocks: compound/non-life keys preserved without splitting; tailoring unlocks without auto-activating; staged rollback', () => {
  const { rewardService, progress } = makeHarness();
  const passport = makeValidPassport(PASS_A);
  rewardService.registerPassport(passport);

  const masonry = rewardService.grantFromProfession({
    worldId: WORLD_A,
    opportunityId: 'opp_masonry_1',
    recipientPassportId: PASS_A,
    rewardDefinitionId: 'rew_skl_t1_river_channel_masonry',
    allowCrossWorldGrant: true,
  });
  const martial = rewardService.grantFromProfession({
    worldId: WORLD_A,
    opportunityId: 'opp_martial_1',
    recipientPassportId: PASS_A,
    rewardDefinitionId: 'rew_skl_t4_frostgate_breaker_stance',
    allowCrossWorldGrant: true,
  });
  assert.equal(masonry.ok, true);
  assert.equal(masonry.unlockRecord.professionKey, 'masonry_farming');
  assert.equal(masonry.unlockRecord.canonicalProfessionId, null);
  assert.equal(masonry.unlockRecord.professionResolutionKind, 'legacy_only');
  assert.equal(masonry.unlockRecord.unlocksQualification, false);
  assert.equal(martial.unlockRecord.professionKey, 'martial');
  assert.equal(martial.unlockRecord.professionResolutionKind, 'legacy_only');

  const pm = progress.recordReward({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    passportId: PASS_A,
    receiptId: masonry.receipt.receiptId,
  });
  assert.equal(pm.ok, true);
  assert.equal(pm.professionKey, 'masonry_farming');
  assert.equal(pm.unlocksQualification, false);
  assert.equal(progress.read(ACTOR_A).entriesById.farming, undefined);
  assert.equal(progress.read(ACTOR_A).entriesById.masonry, undefined);
  assert.equal(
    progress.setActiveProfession({ worldId: WORLD_A, actorId: ACTOR_A, professionId: 'farming' }).reason,
    'profession_not_qualified'
  );
  assert.equal(
    progress.setActiveProfession({ worldId: WORLD_A, actorId: ACTOR_A, professionId: 'masonry_farming' })
      .reason,
    'profession_not_activatable'
  );

  // Staged tailoring reward rollback
  const sp = rewardService.createSavepoint({ deferPublish: true });
  const stagedTailor = rewardService.grantFromProfession({
    worldId: WORLD_A,
    opportunityId: 'opp_tailor_1',
    recipientPassportId: PASS_A,
    rewardDefinitionId: 'rew_skl_t4_layered_cloak_tailoring',
    allowCrossWorldGrant: true,
  });
  assert.equal(stagedTailor.ok, true);
  assert.equal(rewardService.getAuthoritativeReceipt(stagedTailor.receipt.receiptId), null);
  const earlyTailor = progress.recordReward({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    passportId: PASS_A,
    receiptId: stagedTailor.receipt.receiptId,
  });
  assert.equal(earlyTailor.ok, false);
  assert.equal(earlyTailor.reason, 'receipt_not_committed');
  rewardService.rollbackToSavepoint(sp);
  assert.equal(passport.progression.learnedSkillIds.includes('skl_layered_cloak_tailoring'), false);
  assert.equal(
    progress.recordReward({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      passportId: PASS_A,
      receiptId: stagedTailor.receipt.receiptId,
    }).reason,
    'receipt_not_found'
  );

  // Commit tailoring reward and activate explicitly
  const tailor = rewardService.grantFromProfession({
    worldId: WORLD_A,
    opportunityId: 'opp_tailor_1',
    recipientPassportId: PASS_A,
    rewardDefinitionId: 'rew_skl_t4_layered_cloak_tailoring',
    allowCrossWorldGrant: true,
  });
  const pt = progress.recordReward({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    passportId: PASS_A,
    receiptId: tailor.receipt.receiptId,
  });
  assert.equal(pt.ok, true);
  assert.equal(pt.unlocksQualification, true);
  assert.equal(pt.autoActivated, false);
  assert.equal(progress.read(ACTOR_A).activeProfessionId, null);

  const act = progress.setActiveProfession({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    professionId: 'tailoring',
    expectedRevision: progress.read(ACTOR_A).revision,
  });
  assert.equal(act.ok, true);
  assert.equal(act.activeProfessionId, 'tailoring');

  // Non-skill_art reward rejected by recordReward
  const titleGrant = rewardService.grantFromWorldEvent({
    worldId: WORLD_A,
    opportunityId: 'opp_title_1',
    recipientPassportId: PASS_A,
    rewardDefinitionId: 'rew_ttl_t1_harbor_seasoned_captain',
    allowCrossWorldGrant: true,
  });
  assert.equal(
    progress.recordReward({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      passportId: PASS_A,
      receiptId: titleGrant.receipt.receiptId,
    }).reason,
    'unsupported_reward_category'
  );
});

test('RewardGrantService merges duplicate/alias entries by canonical catalog key while keeping unknown entries', () => {
  const customCatalog = {
    resolve(query) {
      if (query.source === 'reward_catalog' && query.id === 'culinary_old') {
        return {
          ok: true,
          kind: 'exact',
          professionId: 'cooking',
          roleRef: null,
          ambiguous: false,
          qualification: { unlocksQualification: true },
        };
      }
      return professionCatalog.resolve(query);
    },
    getProfession: (id) => professionCatalog.getProfession(id),
  };
  const rewardCatalog = createDefaultRewardCatalog([
    {
      rewardId: 'rew_skl_t1_alias_broth',
      definitionVersion: 1,
      category: 'skill_art',
      subtype: 'culinary_art',
      line: 'life',
      rarityTier: 1,
      defaultItemQuality: 'common',
      provenanceClass: 'standard',
      familyId: 'fam_test_broth',
      gameplayEffectId: 'eff_test_broth',
      uniqueScope: 'passport',
      binding: 'bind_on_learn',
      provenanceEligible: false,
      assetRefs: [],
      balanceProfileId: 'bal_t1',
      nameKey: 'reward.test.broth.name',
      nameZh: '古法清汤',
      nameEn: 'Clear Broth',
      descriptionKey: 'reward.test.broth.desc',
      descriptionZh: '沿用旧名登记的清汤做法。',
      descriptionEn: 'Legacy-keyed broth skill.',
      skillSpec: {
        skillId: 'skl_alias_broth',
        professionId: 'culinary_old',
        actionCost: 'profession',
        masteryFlags: ['flag_broth_extra'],
        recipeIds: ['recipe_clear_broth'],
      },
      powerBudget: { sustainedDpsUpliftPct: 0 },
    },
  ]);
  const rewardService = new RewardGrantService({
    defaultWorldId: WORLD_A,
    rewardCatalog,
    professionCatalog: customCatalog,
  });
  const passport = makeValidPassport(PASS_A, {
    progression: {
      recipeIds: ['recipe_existing'],
      professionProgress: [
        { professionId: 'culinary_old', rank: 3, experience: 220, masteryFlags: ['f_old'] },
        { professionId: 'unknown_rune_carving', rank: 1, experience: 10, masteryFlags: ['r1'] },
        { professionId: 'cooking', rank: 2, experience: 90, masteryFlags: ['f_cur', 'f_old'] },
      ],
    },
  });
  const res = rewardService.grant({
    worldId: WORLD_A,
    recipientPassportId: PASS_A,
    targetPassport: passport,
    rewardDefinitionId: 'rew_skl_t1_alias_broth',
  });
  assert.equal(res.ok, true);
  assert.deepEqual(passport.progression.professionProgress, [
    {
      professionId: 'cooking',
      rank: 3,
      experience: 220,
      masteryFlags: ['f_old', 'f_cur', 'skl_alias_broth', 'flag_broth_extra'],
    },
    {
      professionId: 'unknown_rune_carving',
      rank: 1,
      experience: 10,
      masteryFlags: ['r1'],
    },
  ]);
  assert.deepEqual(passport.progression.recipeIds, [
    'recipe_existing',
    'skl_alias_broth',
    'recipe_clear_broth',
  ]);
});

test('canonical routing: fishing on shared farming domain, farming/husbandry, cooking, and unwired rejections', () => {
  const { production, progress } = makeHarness({ maxYieldPerReceipt: 3, maxXpPerReceipt: 40 });

  // Fishing station uses farming domain -> credits fishing, capped to maxYieldPerReceipt=3 & maxXpPerReceipt=40
  const fish = production.commit({
    commandId: 'cmd_fish_1',
    actorId: ACTOR_A,
    stationId: 'station_fishing_waterside',
    produced: [{ itemId: 'ing_river_trout', quantity: 5 }],
  });
  assert.equal(fish.ok, true);

  // Wrong operation on fishing station rejected
  const wrongOp = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_fish_1',
    operation: 'crop_harvest',
    stationId: 'station_fishing_waterside',
    stationRevision: fish.stationRevision,
    sourceId: fish.events[0].eventId,
  });
  assert.equal(wrongOp.ok, false);
  assert.equal(wrongOp.reason, 'operation_station_conflict');

  const fishProj = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_fish_1',
    operation: 'fish_catch',
    stationId: 'station_fishing_waterside',
    stationRevision: fish.stationRevision,
    sourceId: fish.events[0].eventId,
  });
  assert.equal(fishProj.ok, true);
  assert.equal(fishProj.professionId, 'fishing');
  assert.equal(fishProj.producedQuantity, 5);
  assert.equal(fishProj.effectiveQuantity, 3);
  assert.equal(fishProj.xpDelta, 40); // min(3 * 18, 40)
  assert.equal(progress.read(ACTOR_A).entriesById.farming, undefined);

  // Cannot submit a second receipt for another item of the same production event
  const dupSource = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_fish_1_second_item',
    operation: 'fish_catch',
    stationId: 'station_fishing_waterside',
    stationRevision: fish.stationRevision,
    sourceId: fish.events[0].eventId,
  });
  assert.equal(dupSource.ok, false);
  assert.equal(dupSource.reason, 'source_already_recorded');

  // Farming crop + livestock both route to farming
  const crop = production.commit({
    commandId: 'cmd_crop_1',
    actorId: ACTOR_A,
    stationId: 'station_homestead_farm',
    produced: [{ itemId: 'ing_wheat', quantity: 2 }],
  });
  const milk = production.commit({
    commandId: 'cmd_milk_1',
    actorId: ACTOR_A,
    stationId: 'station_homestead_farm',
    produced: [{ itemId: 'ing_milk', quantity: 1 }],
  });
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      commandId: 'cmd_crop_1',
      operation: 'crop_harvest',
      stationId: 'station_homestead_farm',
      stationRevision: crop.stationRevision,
      sourceId: crop.events[0].eventId,
    }).xpDelta,
    24
  );
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      commandId: 'cmd_milk_1',
      operation: 'livestock_harvest',
      stationId: 'station_homestead_farm',
      stationRevision: milk.stationRevision,
      sourceId: milk.events[0].eventId,
    }).xpDelta,
    12
  );
  assert.equal(progress.read(ACTOR_A).entriesById.farming.experience, 36);

  // Unwired professions rejected
  const sew = production.commit({
    commandId: 'cmd_sew_1',
    actorId: ACTOR_A,
    stationId: 'station_tailor_loom',
    produced: [{ itemId: 'cloak', quantity: 1 }],
  });
  const sewProj = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_sew_1',
    operation: 'sew_garment',
    stationId: 'station_tailor_loom',
    stationRevision: sew.stationRevision,
    sourceId: sew.events[0].eventId,
  });
  assert.equal(sewProj.ok, false);
  assert.equal(sewProj.reason, 'profession_not_wired_for_production_xp');

  const mine = production.commit({
    commandId: 'cmd_mine_1',
    actorId: ACTOR_A,
    stationId: 'station_iron_vein',
    produced: [{ itemId: 'iron_ore', quantity: 1 }],
  });
  const mineProj = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_mine_1',
    operation: 'mine_ore',
    stationId: 'station_iron_vein',
    stationRevision: mine.stationRevision,
    sourceId: mine.events[0].eventId,
  });
  assert.equal(mineProj.ok, false);
  assert.equal(mineProj.reason, 'profession_not_wired_for_production_xp');
});

test('rejects failed-but-charged, empty output, preview, forged caller fields, cross-actor/station/world, conflicts, stale, and capacity overflow', () => {
  const { events, inventory, production, progress } = makeHarness({
    maxReceipts: 2,
    maxReceiptAgeRevisions: 1,
  });

  // Failed-but-charged: consumes inputs, zero output, zero EventBus event, rejected by progress
  const failBeforeFlour = inventory.getItemCount(ACTOR_A, 'flour');
  let onCommitCalled = 0;
  const burned = production.commit(
    {
      commandId: 'cmd_burned_1',
      actorId: ACTOR_A,
      stationId: 'station_campfire_hearth',
      consumed: [{ itemId: 'flour', quantity: 2 }],
      produced: [{ itemId: 'dish_stew', quantity: 1 }],
      craftSucceeded: false,
      consumeOnFailure: true,
    },
    { onCommitted: () => { onCommitCalled += 1; } }
  );
  assert.equal(burned.ok, false);
  assert.equal(burned.code, PRODUCTION_ERROR_CODES.CRAFT_FAILED);
  assert.equal(inventory.getItemCount(ACTOR_A, 'flour'), failBeforeFlour - 2);
  assert.equal(events.length, 0);
  assert.equal(onCommitCalled, 0);

  // Cross-actor replay of failed-but-charged command rejected as command_conflict
  const crossFailReplay = production.commit({
    commandId: 'cmd_burned_1',
    actorId: ACTOR_B,
    stationId: 'station_campfire_hearth',
    craftSucceeded: false,
  });
  assert.equal(crossFailReplay.ok, false);
  assert.match(crossFailReplay.reason, /command_conflict/);

  const burnedProj = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_burned_1',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
    stationRevision: burned.stationRevision,
    sourceId: 'cmd_burned_1',
  });
  assert.equal(burnedProj.ok, false);
  assert.equal(burnedProj.reason, 'production_failed_consumed');

  // Empty output
  const dry = production.commit({
    commandId: 'cmd_dry_1',
    actorId: ACTOR_A,
    stationId: 'station_campfire_hearth',
    produced: [],
  });
  assert.equal(dry.ok, true);
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      commandId: 'cmd_dry_1',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: dry.stationRevision,
      sourceId: dry.events[0].eventId,
    }).reason,
    'empty_production_output'
  );

  // Valid commit #1
  const c1 = production.commit({
    commandId: 'cmd_ok_1',
    actorId: ACTOR_A,
    stationId: 'station_campfire_hearth',
    produced: [{ itemId: 'loaf', quantity: 1 }],
  });
  const baseRef = {
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_ok_1',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
    stationRevision: c1.stationRevision,
    sourceId: c1.events[0].eventId,
  };

  // Forged caller fields
  for (const field of ['xp', 'xpDelta', 'experience', 'points', 'rank', 'level', 'quantity', 'produced', 'activate', 'professionId']) {
    const forged = progress.recordCompletion({ ...baseRef, [field]: 999 });
    assert.equal(forged.ok, false);
    assert.equal(forged.reason, 'caller_value_forbidden');
    assert.equal(forged.field, field);
  }
  assert.equal(progress.recordCompletion({ ...baseRef, preview: true }).reason, 'preview_not_allowed');
  assert.equal(progress.recordCompletion({ ...baseRef, dryRun: true }).reason, 'preview_not_allowed');
  assert.equal(progress.recordCompletion({ ...baseRef, worldId: WORLD_B }).reason, 'world_mismatch');
  assert.equal(progress.recordCompletion({ ...baseRef, actorId: ACTOR_B }).reason, 'actor_mismatch');
  assert.equal(
    progress.recordCompletion({ ...baseRef, stationId: 'station_homestead_farm' }).reason,
    'station_mismatch'
  );
  assert.equal(
    progress.recordCompletion({ ...baseRef, stationRevision: c1.stationRevision - 1 }).reason,
    'station_revision_mismatch'
  );
  assert.equal(
    progress.recordCompletion({ ...baseRef, sourceId: 'evt_forged_999' }).reason,
    'receipt_not_found'
  );

  // Record c1
  assert.equal(progress.recordCompletion(baseRef).ok, true);
  // Exact replay
  const c1Replay = progress.recordCompletion(baseRef);
  assert.equal(c1Replay.ok, true);
  assert.equal(c1Replay.idempotentReplay, true);
  assert.equal(c1Replay.xpDelta, 0);
  // Conflicts on same commandId
  assert.equal(progress.recordCompletion({ ...baseRef, actorId: ACTOR_B }).mismatch, 'actorId');
  assert.equal(
    progress.recordCompletion({ ...baseRef, stationId: 'station_homestead_farm' }).mismatch,
    'stationId'
  );
  assert.equal(progress.recordCompletion({ ...baseRef, operation: 'prepare_meal' }).mismatch, 'operation');
  assert.equal(progress.recordCompletion({ ...baseRef, sourceId: 'evt_other' }).mismatch, 'sourceId');
  assert.equal(
    progress.recordCompletion({ ...baseRef, stationRevision: c1.stationRevision + 1 }).mismatch,
    'revision'
  );

  // Commit c2, c3, c4 to test maxReceiptAgeRevisions and maxReceipts
  const c2 = production.commit({
    commandId: 'cmd_ok_2',
    actorId: ACTOR_A,
    stationId: 'station_campfire_hearth',
    produced: [{ itemId: 'loaf', quantity: 1 }],
  });
  const c3 = production.commit({
    commandId: 'cmd_ok_3',
    actorId: ACTOR_A,
    stationId: 'station_campfire_hearth',
    produced: [{ itemId: 'loaf', quantity: 1 }],
  });
  const c4 = production.commit({
    commandId: 'cmd_ok_4',
    actorId: ACTOR_A,
    stationId: 'station_campfire_hearth',
    produced: [{ itemId: 'loaf', quantity: 1 }],
  });

  // c2 is now 2 revisions old (> maxReceiptAgeRevisions=1) -> expired
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      commandId: 'cmd_ok_2',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: c2.stationRevision,
      sourceId: c2.events[0].eventId,
    }).reason,
    'receipt_expired'
  );

  // c3 fills maxReceipts=2
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      commandId: 'cmd_ok_3',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: c3.stationRevision,
      sourceId: c3.events[0].eventId,
    }).ok,
    true
  );

  // c4 rejected by capacity bound without evicting c1
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      commandId: 'cmd_ok_4',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: c4.stationRevision,
      sourceId: c4.events[0].eventId,
    }).reason,
    'receipt_capacity_exceeded'
  );
  // c1 still replays idempotently
  assert.equal(progress.recordCompletion(baseRef).idempotentReplay, true);
});

test('non-station monotonic revisions, producer errors, retryability, async/getter/re-entrancy rejection, and progress savepoint rollback', () => {
  let mode = 'throw';
  const projected = [];
  let progress;
  progress = createProfessionProgress({
    catalog: professionCatalog,
    worldId: WORLD_A,
    onProjected: (ev) => projected.push(ev),
    readSourceReceipt(ref) {
      if (mode === 'throw') throw new Error('disk_busy');
      if (mode === 'async') return Promise.resolve(null);
      if (mode === 'reenter') {
        const inner = progress.recordCompletion({
          worldId: WORLD_A,
          actorId: ACTOR_A,
          commandId: 'cmd_reenter',
          operation: 'fish_catch',
          stationId: null,
          sourceRevision: 99,
          sourceId: 'wild_pond_1',
        });
        assert.equal(inner.ok, false);
        assert.equal(inner.reason, 'reentrant_call_rejected');
      }
      if (mode === 'with_station') {
        return {
          ok: true,
          committed: true,
          actorId: ACTOR_A,
          domain: 'farming',
          stationId: 'fake_station',
          sourceId: ref.sourceId,
          sourceRevision: ref.sourceRevision,
          produced: [{ itemId: 'trout', quantity: 1 }],
        };
      }
      return {
        ok: true,
        committed: true,
        actorId: ACTOR_A,
        domain: 'farming',
        stationId: null,
        sourceId: ref.sourceId,
        sourceRevision: ref.sourceRevision,
        produced: [{ itemId: 'trout', quantity: 1 }],
      };
    },
  });

  const req1 = {
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_ns_1',
    operation: 'fish_catch',
    stationId: null,
    sourceRevision: 1,
    sourceId: 'wild_pond_1',
  };

  const errRes = progress.recordCompletion(req1);
  assert.equal(errRes.ok, false);
  assert.equal(errRes.reason, 'producer_read_failed');
  assert.equal(errRes.retryable, true);
  assert.equal(errRes.retryReceipt.commandId, 'cmd_ns_1');

  mode = 'async';
  assert.equal(progress.recordCompletion(req1).reason, 'async_producer_not_supported');

  mode = 'with_station';
  assert.equal(progress.recordCompletion(req1).reason, 'unexpected_station_id');

  // Getter on receipt is never invoked
  let getterHit = false;
  const badReceipt = { ...req1 };
  Object.defineProperty(badReceipt, 'operation', {
    enumerable: true,
    get() {
      getterHit = true;
      return 'fish_catch';
    },
  });
  assert.equal(progress.recordCompletion(badReceipt).reason, 'accessor_property');
  assert.equal(getterHit, false);

  // Retry using retryReceipt with re-entrancy attempt inside reader
  mode = 'reenter';
  const sp = progress.createSavepoint({ deferPublish: true });
  const ok1 = progress.recordCompletion(errRes.retryReceipt);
  assert.equal(ok1.ok, true);
  assert.equal(ok1.professionId, 'fishing');
  assert.equal(projected.length, 0);

  // Roll back progress savepoint discards deferred observer and state
  progress.rollbackToSavepoint(sp);
  assert.equal(projected.length, 0);
  assert.equal(progress.read(ACTOR_A).exists, false);

  // Re-record and commit
  mode = 'ok';
  const sp2 = progress.createSavepoint({ deferPublish: true });
  assert.equal(progress.recordCompletion(req1).ok, true);
  progress.commitSavepoint(sp2);
  assert.equal(projected.length, 1);

  // Reusing same sourceRevision with new commandId hits duplicate source rejection
  assert.equal(
    progress.recordCompletion({ ...req1, commandId: 'cmd_ns_1_other', sourceRevision: 1 }).reason,
    'source_already_recorded'
  );
  // Same commandId replays idempotently
  assert.equal(progress.recordCompletion(req1).idempotentReplay, true);
  // Higher revision succeeds; then lower unrecorded revision hits stale_source_revision
  assert.equal(
    progress.recordCompletion({ ...req1, commandId: 'cmd_ns_3', sourceRevision: 3 }).ok,
    true
  );
  assert.equal(
    progress.recordCompletion({ ...req1, commandId: 'cmd_ns_2_stale', sourceRevision: 2 }).reason,
    'stale_source_revision'
  );
});

test('legacy XP baseline migration, exact rank formulas, and incremental readLegacyXp projection', () => {
  let legacyAnglerXp = 180; // rank = min(10, 1 + floor(sqrt(180/45))) = 3
  const { production, progress } = makeHarness({
    readLegacyXp: ({ professionId }) => {
      if (professionId === 'fishing') {
        return { ownerId: ACTOR_A, xp: legacyAnglerXp };
      }
      if (professionId === 'cooking') {
        return { ownerId: ACTOR_A, xpDelta: 0 };
      }
      return null;
    },
  });

  // Missing ownership rejected
  assert.equal(
    progress.registerLegacyBaseline({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      professionId: 'fishing',
      xp: 180,
    }).reason,
    'missing_legacy_ownership'
  );
  assert.equal(
    progress.registerLegacyBaseline({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      ownerId: 'unknown',
      professionId: 'fishing',
      xp: 180,
    }).reason,
    'invalid_legacy_owner'
  );
  assert.equal(
    progress.registerLegacyBaseline({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      ownerId: ACTOR_B,
      professionId: 'fishing',
      xp: 180,
    }).reason,
    'legacy_owner_mismatch'
  );
  assert.equal(
    progress.registerLegacyBaseline({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      ownerId: ACTOR_A,
      professionId: 'tailoring',
      xp: 50,
    }).reason,
    'profession_not_wired_for_legacy_migration'
  );
  assert.equal(
    progress.registerLegacyBaseline({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      ownerId: ACTOR_A,
      professionId: 'fishing',
      xp: 0,
      level: 10,
    }).reason,
    'legacy_level_mismatch'
  );

  // Cumulative legacy XP completion without baseline is rejected
  const f0 = production.commit({
    commandId: 'cmd_fish_nobase',
    actorId: ACTOR_A,
    stationId: 'station_fishing_waterside',
    produced: [{ itemId: 'trout', quantity: 1 }],
  });
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      commandId: 'cmd_fish_nobase',
      operation: 'fish_catch',
      stationId: 'station_fishing_waterside',
      stationRevision: f0.stationRevision,
      sourceId: f0.events[0].eventId,
    }).reason,
    'legacy_baseline_required'
  );

  // Register baseline once
  const b1 = progress.registerLegacyBaseline({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    ownerId: ACTOR_A,
    passportId: PASS_A,
    professionId: 'fishing',
    xp: 180,
    level: 3,
  });
  assert.equal(b1.ok, true);
  assert.equal(b1.idempotentReplay, false);
  assert.equal(b1.entry.experience, 180);
  assert.equal(b1.entry.rank, 3);

  // Identical baseline replay is idempotent (no double-add)
  const b1Replay = progress.registerLegacyBaseline({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    ownerId: ACTOR_A,
    passportId: PASS_A,
    professionId: 'fishing',
    xp: 180,
    level: 3,
  });
  assert.equal(b1Replay.ok, true);
  assert.equal(b1Replay.idempotentReplay, true);
  assert.equal(progress.read(ACTOR_A).entriesById.fishing.experience, 180);

  // Different baseline rejected
  assert.equal(
    progress.registerLegacyBaseline({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      ownerId: ACTOR_A,
      professionId: 'fishing',
      xp: 250,
    }).reason,
    'legacy_baseline_already_registered'
  );

  // Subsequent completion adds ONLY incremental delta (198 - 180 = 18)
  legacyAnglerXp = 198;
  const fp = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_fish_nobase',
    operation: 'fish_catch',
    stationId: 'station_fishing_waterside',
    stationRevision: f0.stationRevision,
    sourceId: f0.events[0].eventId,
  });
  assert.equal(fp.ok, true);
  assert.equal(fp.xpDelta, 18);
  assert.equal(progress.read(ACTOR_A).entriesById.fishing.experience, 198);

  // Legacy rank caps: cooking/fishing cap at 10; farming is uncapped (> 10)
  const cookMax = progress.registerLegacyBaseline({
    worldId: WORLD_A,
    actorId: ACTOR_B,
    ownerId: ACTOR_B,
    professionId: 'cooking',
    xp: 100000,
  });
  assert.equal(cookMax.entry.rank, 10);
  const fishMax = progress.registerLegacyBaseline({
    worldId: WORLD_A,
    actorId: ACTOR_B,
    ownerId: ACTOR_B,
    professionId: 'fishing',
    xp: 100000,
  });
  assert.equal(fishMax.entry.rank, 10);
  const farmHigh = progress.registerLegacyBaseline({
    worldId: WORLD_A,
    actorId: ACTOR_B,
    ownerId: ACTOR_B,
    professionId: 'farming',
    xp: 4500, // 1 + floor(sqrt(100)) = 11
  });
  assert.equal(farmHigh.entry.rank, 11);

  // Zero xpDelta completion does not qualify profession
  const ck = production.commit({
    commandId: 'cmd_cook_zero',
    actorId: ACTOR_A,
    stationId: 'station_campfire_hearth',
    produced: [{ itemId: 'toast', quantity: 1 }],
  });
  const ckRes = progress.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_cook_zero',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
    stationRevision: ck.stationRevision,
    sourceId: ck.events[0].eventId,
  });
  assert.equal(ckRes.ok, true);
  assert.equal(ckRes.xpDelta, 0);
  assert.equal(progress.read(ACTOR_A).entriesById.cooking.qualified, false);
  assert.equal(
    progress.setActiveProfession({ worldId: WORLD_A, actorId: ACTOR_A, professionId: 'cooking' }).reason,
    'profession_not_qualified'
  );
});

test('mergeForPassport high-water-mark contract, active switching, resident isolation, and acknowledgeSync', () => {
  const { production, progress } = makeHarness();
  const c1 = production.commit({
    commandId: 'cmd_m_cook',
    actorId: ACTOR_A,
    stationId: 'station_campfire_hearth',
    produced: [{ itemId: 'stew', quantity: 4 }], // 60 xp -> rank 2
  });
  const c2 = production.commit({
    commandId: 'cmd_m_fish',
    actorId: ACTOR_A,
    stationId: 'station_fishing_waterside',
    produced: [{ itemId: 'trout', quantity: 1 }], // 18 xp -> rank 1
  });
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      passportId: PASS_A,
      commandId: 'cmd_m_cook',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: c1.stationRevision,
      sourceId: c1.events[0].eventId,
    }).ok,
    true
  );
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      passportId: PASS_A,
      commandId: 'cmd_m_fish',
      operation: 'fish_catch',
      stationId: 'station_fishing_waterside',
      stationRevision: c2.stationRevision,
      sourceId: c2.events[0].eventId,
    }).ok,
    true
  );

  // Switch active profession and verify previous XP retained & revision check
  const revBefore = progress.read(ACTOR_A).revision;
  assert.equal(
    progress.setActiveProfession({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      professionId: 'cooking',
      expectedRevision: revBefore + 1,
    }).reason,
    'revision_conflict'
  );
  assert.equal(
    progress.setActiveProfession({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      professionId: 'cooking',
      expectedRevision: revBefore,
    }).ok,
    true
  );
  assert.equal(
    progress.setActiveProfession({ worldId: WORLD_A, actorId: ACTOR_A, professionId: 'fishing' }).ok,
    true
  );
  assert.equal(progress.read(ACTOR_A).entriesById.cooking.experience, 60);
  assert.equal(
    progress.setActiveProfession({ worldId: WORLD_A, actorId: ACTOR_A, professionId: null }).ok,
    true
  );
  assert.equal(progress.read(ACTOR_A).activeProfessionId, null);

  // mergeForPassport takes max (never sums!), preserves unknown & compound entries, strictly matches Passport.d.ts
  const existing = [
    { professionId: 'cooking', rank: 5, experience: 900, masteryFlags: ['keep_me'] },
    { professionId: 'masonry_farming', rank: 1, experience: 0, masteryFlags: ['mf_1'] },
    { professionId: 'custom_unknown', rank: 2, experience: 30 },
  ];
  const merged = progress.mergeForPassport(existing, { worldId: WORLD_A, actorId: ACTOR_A, passportId: PASS_A });
  assert.equal(merged.ok, true);
  assert.equal(merged.changed, true);
  assert.deepEqual(merged.entries, [
    { professionId: 'cooking', rank: 5, experience: 900, masteryFlags: ['keep_me'] },
    { professionId: 'masonry_farming', rank: 1, experience: 0, masteryFlags: ['mf_1'] },
    { professionId: 'custom_unknown', rank: 2, experience: 30 },
    { professionId: 'fishing', rank: 1, experience: 18 },
  ]);
  for (const row of merged.entries) {
    assert.ok(Object.keys(row).every((k) => ['professionId', 'rank', 'experience', 'masteryFlags'].includes(k)));
  }
  const passport = makeValidPassport(PASS_A, {
    progression: { professionProgress: merged.entries.map((e) => ({ ...e })) },
  });
  const check = validateCharacterPassport(passport);
  assert.equal(check.ok, true, JSON.stringify(check.errors));

  // Merging again against merged entries reports changed: false
  assert.equal(
    progress.mergeForPassport(merged.entries, { worldId: WORLD_A, actorId: ACTOR_A }).changed,
    false
  );

  // Passport mismatch rejected
  assert.equal(
    progress.mergeForPassport(existing, { worldId: WORLD_A, actorId: ACTOR_A, passportId: PASS_B }).reason,
    'passport_mismatch'
  );

  // acknowledgeSync tracking
  const curRev = progress.read(ACTOR_A).revision;
  assert.equal(progress.read(ACTOR_A).pendingSync.hasPending, true);
  assert.equal(
    progress.acknowledgeSync({ worldId: WORLD_A, actorId: ACTOR_A, passportId: PASS_B, revision: curRev }).reason,
    'passport_mismatch'
  );
  assert.equal(
    progress.acknowledgeSync({ worldId: WORLD_A, actorId: ACTOR_A, revision: curRev + 1 }).reason,
    'future_revision'
  );
  const ack = progress.acknowledgeSync({ worldId: WORLD_A, actorId: ACTOR_A, revision: curRev });
  assert.equal(ack.ok, true);
  assert.equal(ack.applied, true);
  assert.equal(ack.pendingSync.hasPending, false);
  const staleAck = progress.acknowledgeSync({ worldId: WORLD_A, actorId: ACTOR_A, revision: 1 });
  assert.equal(staleAck.ok, true);
  assert.equal(staleAck.applied, false);

  // Resident isolation
  const resCook = production.commit({
    commandId: 'cmd_res_cook',
    actorId: RESIDENT_A,
    stationId: 'station_campfire_hearth',
    produced: [{ itemId: 'loaf', quantity: 1 }],
  });
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: RESIDENT_A,
      subjectKind: 'resident',
      passportId: PASS_A,
      commandId: 'cmd_res_cook',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: resCook.stationRevision,
      sourceId: resCook.events[0].eventId,
    }).reason,
    'resident_cannot_have_passport'
  );
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: RESIDENT_A,
      subjectKind: 'resident',
      commandId: 'cmd_res_cook',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: resCook.stationRevision,
      sourceId: resCook.events[0].eventId,
    }).ok,
    true
  );
  assert.equal(
    progress.mergeForPassport([], { worldId: WORLD_A, actorId: RESIDENT_A }).reason,
    'resident_cannot_write_passport'
  );
  assert.equal(
    progress.acknowledgeSync({ worldId: WORLD_A, actorId: RESIDENT_A, revision: 1 }).reason,
    'resident_cannot_write_passport'
  );
});

test('serialization round-trip, strict validateSnapshot rejections, two-phase prepareRestore, ProductionService restore, and dispose', () => {
  const { inventory, production, progress } = makeHarness();
  const c1 = production.commit({
    commandId: 'cmd_save_1',
    actorId: ACTOR_A,
    stationId: 'station_campfire_hearth',
    produced: [{ itemId: 'soup', quantity: 4 }],
  });
  assert.equal(
    progress.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      passportId: PASS_A,
      commandId: 'cmd_save_1',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: c1.stationRevision,
      sourceId: c1.events[0].eventId,
    }).ok,
    true
  );

  // ProductionService serialize/restore preserves authoritative receipt lookup
  const prodSnap = JSON.parse(JSON.stringify(production.serialize()));
  const restoredProd = new ProductionService({ inventoryService: inventory });
  restoredProd.restore(prodSnap);
  const auth = restoredProd.getAuthoritativeReceipt('cmd_save_1');
  assert.equal(auth.ok, true);
  assert.equal(auth.committed, true);
  assert.equal(auth.actorId, ACTOR_A);
  assert.equal(auth.domain, 'cooking');
  assert.equal(auth.totalProducedQuantity, 4);

  // ProfessionProgress round-trip WITHOUT productionService still replays idempotently
  const snap = JSON.parse(JSON.stringify(progress.serialize()));
  const restored = createProfessionProgress({ worldId: WORLD_A, maxReceipts: 16 });
  assert.equal(restored.validateSnapshot(snap, { requireSorted: true }).ok, true);
  assert.equal(restored.restore(snap).ok, true);
  assert.equal(restored.read(ACTOR_A).entriesById.cooking.experience, 60);
  const replay = restored.recordCompletion({
    worldId: WORLD_A,
    actorId: ACTOR_A,
    commandId: 'cmd_save_1',
    operation: 'cook_dish',
    stationId: 'station_campfire_hearth',
    stationRevision: c1.stationRevision,
    sourceId: c1.events[0].eventId,
  });
  assert.equal(replay.ok, true);
  assert.equal(replay.idempotentReplay, true);
  assert.equal(restored.read(ACTOR_A).entriesById.cooking.experience, 60);

  // Two-phase prepareRestore apply + rollback preserves exact prior state
  const emptySnap = {
    version: 1,
    worldId: WORLD_A,
    professions: { subjects: [], legacyBaselines: [] },
    receipts: { entries: [], compactedFloors: [] },
  };
  const prep = restored.prepareRestore(emptySnap);
  assert.equal(prep.ok, true);
  assert.equal(prep.apply().ok, true);
  assert.equal(restored.hasDelta(), false);
  assert.equal(prep.apply().reason, 'restore_already_applied');
  assert.equal(prep.rollback().ok, true);
  assert.equal(prep.rollback().ok, true);
  assert.equal(restored.read(ACTOR_A).entriesById.cooking.experience, 60);

  // Compacted floor blocks older unrecorded revisions
  const withFloor = structuredClone(emptySnap);
  withFloor.receipts.compactedFloors.push({
    worldId: WORLD_A,
    scope: 'station',
    key: 'station_campfire_hearth',
    floorRevision: 5,
  });
  const floorInst = createProfessionProgress({ worldId: WORLD_A, productionService: restoredProd });
  assert.equal(floorInst.restore(withFloor).ok, true);
  assert.equal(
    floorInst.recordCompletion({
      worldId: WORLD_A,
      actorId: ACTOR_A,
      commandId: 'cmd_old_before_floor',
      operation: 'cook_dish',
      stationId: 'station_campfire_hearth',
      stationRevision: 5,
      sourceId: 'evt_old',
    }).reason,
    'receipt_expired'
  );

  // Strict snapshot validation rejections (live state stays untouched)
  const mutateAndCheck = (mutator, expectedReason) => {
    const bad = structuredClone(snap);
    mutator(bad);
    const res = restored.restore(bad);
    assert.equal(res.ok, false);
    assert.equal(res.reason, expectedReason);
    assert.equal(restored.read(ACTOR_A).entriesById.cooking.experience, 60);
  };
  mutateAndCheck((b) => { b.version = 2; }, 'unsupported_version');
  mutateAndCheck((b) => { b.worldId = WORLD_B; }, 'world_mismatch');
  mutateAndCheck((b) => { b.worldId = null; }, 'world_mismatch');
  mutateAndCheck((b) => { b.extra = 1; }, 'unknown_field');
  mutateAndCheck((b) => { b.professions.subjects[0].entries[0].rank = 10; }, 'forged_rank');
  mutateAndCheck((b) => { b.professions.subjects[0].activeProfessionId = 'mining'; }, 'forged_active_profession');
  mutateAndCheck((b) => { b.professions.subjects[0].activeProfessionId = 'fishing'; }, 'forged_active_profession');
  mutateAndCheck((b) => { b.professions.subjects[0].syncedRevision = 99; }, 'invalid_synced_revision');
  mutateAndCheck((b) => {
    b.professions.subjects[0].subjectKind = 'resident';
  }, 'resident_cannot_have_passport');
  mutateAndCheck((b) => {
    b.professions.subjects[0].entries.push({
      professionId: 'tailoring',
      rank: 1,
      experience: 10,
      masteryFlags: [],
      qualified: true,
      canonical: true,
      sourceKind: 'production',
    });
  }, 'forged_experience');
  mutateAndCheck((b) => {
    // eslint-disable-next-line no-sparse-arrays
    b.receipts.entries = [,];
  }, 'invalid_receipt_entries');

  const protoPoison = JSON.parse(
    JSON.stringify(snap).replace('{"version":1', '{"__proto__":{"polluted":true},"version":1')
  );
  assert.equal(restored.validateSnapshot(protoPoison).reason, 'dangerous_property');

  let getterRan = false;
  const getterSnap = structuredClone(snap);
  Object.defineProperty(getterSnap, 'professions', {
    enumerable: true,
    get() {
      getterRan = true;
      return snap.professions;
    },
  });
  assert.equal(restored.validateSnapshot(getterSnap).reason, 'accessor_property');
  assert.equal(getterRan, false);

  // Dispose is idempotent and blocks subsequent writes
  restored.dispose();
  restored.dispose();
  assert.equal(restored.disposed, true);
  assert.equal(
    restored.setActiveProfession({ worldId: WORLD_A, actorId: ACTOR_A, professionId: null }).reason,
    'disposed'
  );
  assert.equal(restored.restore(snap).reason, 'disposed');
});

test('interoperates cleanly with CraftingStationTransactionService without breaking ProductionResult', () => {
  const ledger = new EconomyLedger({ initialBalancesGp: { [ACTOR_A]: 50 } });
  const inventory = new InventoryService();
  inventory.ensureActor(ACTOR_A, [
    { id: 'ingot_folded_fine_steel', quantity: 2 },
    { id: 'ingot_naval_brass', quantity: 1 },
    { id: 'blacksmith_hammer', quantity: 1, instanceId: 'inst_hammer_01', durability: 20 },
  ]);
  const production = new ProductionService({ inventoryService: inventory, strictStations: false });
  const coordinator = new CraftingStationTransactionService({
    economyLedger: ledger,
    inventoryService: inventory,
    productionService: production,
  });
  coordinator.registerAnvilStation('anvil_main', { position: { x: 0, y: 0, z: 0 } });
  const forgeRes = coordinator.forgeAtAnvil({
    commandId: 'cmd_forge_sword_1',
    actorId: ACTOR_A,
    stationId: 'anvil_main',
    recipeId: 'anvil_cold_iron_longsword',
    actorPosition: { x: 0, y: 0, z: 0 },
    tool: { instanceId: 'inst_hammer_01' },
  });
  assert.equal(forgeRes.ok, true);
  const auth = production.getAuthoritativeReceipt('cmd_forge_sword_1:prod');
  assert.ok(auth);
  assert.equal(auth.ok, true);
  assert.equal(auth.committed, true);
  assert.equal(auth.domain, 'crafting');
  assert.equal(auth.totalProducedQuantity, 1);
});
