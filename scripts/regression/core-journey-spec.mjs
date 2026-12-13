/**
 * @file scripts/regression/core-journey-spec.mjs
 * 14-Step Tier 0 Core Journey executable specification, pluggable adapter contract,
 * runner, and deterministic mock adapter (WP-00-07).
 *
 * Blueprint reference:
 * docs/V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md (lines 5016-5039)
 *
 * Execution invariant:
 * - Runs with all Tier 1 and Tier 2 extension features disabled by default.
 * - Real browser/headless/runtime adapters in Waves 2-5 implement the 14 adapter
 *   methods below and pass them into `runCoreJourney(adapter, options)`.
 * - Known regressions (e.g., title world ticks > 0, origin overwritten to
 *   `monastery_scribe`, double economy debit, invalid save envelope, leaked
 *   session handles, empty inventory drop, lost state after reload) MUST fail
 *   loudly with explicit machine-readable error codes.
 */

import { pathToFileURL } from 'node:url';
import {
  ABILITY_KEYS,
  validateCharacterRecord,
  validateSaveEnvelope,
  validateWorldClockState,
} from '../../src/contracts/validators.js';
import { createCoreJourneyConfig } from '../../tests/fixtures/world-fixtures.js';
import {
  SAMPLE_ORIGIN_SYNTHETIC,
  createCanonicalSaveEnvelope,
} from '../../tests/fixtures/save-fixtures.js';

export const CORE_JOURNEY_CONTRACT_VERSION = 1;

function makeFailure(code, message, details = null) {
  return details ? { code, message, details } : { code, message };
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function vec3Distance(a, b) {
  if (!a || !b) return 0;
  const dx = Number(b.x) - Number(a.x);
  const dy = Number(b.y) - Number(a.y);
  const dz = Number(b.z) - Number(a.z);
  return Math.hypot(dx, dy, dz);
}

function inventoryFingerprint(list) {
  if (!Array.isArray(list)) return null;
  return list
    .map((item) => `${String(item?.id ?? '')}:${Number(item?.quantity ?? 0)}`)
    .sort()
    .join('|');
}

function equippedFingerprint(equipped) {
  if (!isPlainObject(equipped)) return '{}';
  return JSON.stringify(
    Object.keys(equipped)
      .sort()
      .reduce((acc, key) => {
        if (equipped[key] !== undefined) acc[key] = equipped[key];
        return acc;
      }, {})
  );
}

function abilitiesEqual(actual, expected) {
  if (!isPlainObject(actual) || !isPlainObject(expected)) return false;
  return ABILITY_KEYS.every((key) => actual[key] === expected[key]);
}

function arraysSameSet(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false;
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((val, idx) => val === sb[idx]);
}

/**
 * The 14 canonical Tier 0 Core Journey steps (strictly ordered).
 */
export const CORE_JOURNEY_STEPS = Object.freeze([
  Object.freeze({
    stepNumber: 1,
    id: 'cold_boot_to_title',
    titleZh: '冷启动进入标题',
    titleEn: 'Cold Boot to Title Screen',
    adapterMethod: 'coldBootToTitle',
    verify(result, ctx) {
      const failures = [];
      if (result.lifecycleState !== 'TITLE_SCREEN') {
        failures.push(
          makeFailure(
            'INVALID_TITLE_STATE',
            `Expected lifecycleState "TITLE_SCREEN", received ${JSON.stringify(result.lifecycleState)}`
          )
        );
      }
      if (result.worldTicks !== 0) {
        failures.push(
          makeFailure(
            'TITLE_WORLD_TICK_NONZERO',
            `Title screen MUST run 0 world ticks, received ${result.worldTicks}`
          )
        );
      }
      if (result.npcTicks !== 0) {
        failures.push(
          makeFailure(
            'TITLE_NPC_TICK_NONZERO',
            `Title screen MUST run 0 NPC ticks, received ${result.npcTicks}`
          )
        );
      }
      if (result.activeWorldSession !== null) {
        failures.push(
          makeFailure(
            'TITLE_OWNS_WORLD_SESSION',
            'Title screen MUST NOT hold an active WorldSession'
          )
        );
      }
      if (ctx.requireTier0Only) {
        const disabled = Array.isArray(result.disabledFeatureTiers)
          ? result.disabledFeatureTiers
          : [];
        if (!disabled.includes('tier1') || !disabled.includes('tier2')) {
          failures.push(
            makeFailure(
              'EXTENSIONS_NOT_DISABLED',
              'Tier 0 core journey requires tier1 and tier2 extensions disabled at boot'
            )
          );
        }
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 2,
    id: 'new_campaign_with_seed',
    titleZh: '新建指定种子战役',
    titleEn: 'Create New Campaign with Specified Seed',
    adapterMethod: 'startNewCampaignWithSeed',
    verify(result, ctx) {
      const failures = [];
      if (result.seed !== ctx.config.seed) {
        failures.push(
          makeFailure(
            'SEED_MISMATCH',
            `Expected seed "${ctx.config.seed}", received ${JSON.stringify(result.seed)}`
          )
        );
      }
      if (typeof result.campaignId !== 'string' || result.campaignId.trim().length === 0) {
        failures.push(makeFailure('MISSING_CAMPAIGN_ID', 'campaignId must be allocated'));
      }
      if (typeof result.draftId !== 'string' || result.draftId.trim().length === 0) {
        failures.push(makeFailure('MISSING_DRAFT_ID', 'draftId must be allocated'));
      }
      if (failures.length === 0) {
        ctx.state.campaignId = result.campaignId;
        ctx.state.draftId = result.draftId;
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 3,
    id: 'complete_four_step_creation',
    titleZh: '完成四步创角',
    titleEn: 'Complete Four-Step Character Creation',
    adapterMethod: 'completeFourStepCreation',
    verify(result, ctx) {
      const failures = [];
      if (result.stepsCompleted !== 4) {
        failures.push(
          makeFailure(
            'INCOMPLETE_CREATION_STEPS',
            `Expected 4 creation steps completed, received ${JSON.stringify(result.stepsCompleted)}`
          )
        );
      }
      const charValidation = validateCharacterRecord(result.characterRecord, 'characterRecord');
      if (!charValidation.ok) {
        failures.push(
          makeFailure(
            'INVALID_CREATED_CHARACTER',
            'Created characterRecord failed canonical validation',
            charValidation.errors
          )
        );
      }
      if (result.characterRecord?.level !== 1) {
        failures.push(
          makeFailure(
            'UNEXPECTED_STARTING_LEVEL',
            `Expected starting level 1 (no silent Lv.3 fallback), received ${result.characterRecord?.level}`
          )
        );
      }
      if (failures.length === 0) {
        ctx.state.createdCharacter = structuredClone(result.characterRecord);
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 4,
    id: 'verify_origin_appearance_abilities',
    titleZh: '验证身世、外观、能力值',
    titleEn: 'Verify Origin, Appearance, and Abilities',
    adapterMethod: 'inspectSpawnedHero',
    verify(result, ctx) {
      const failures = [];
      const expected = ctx.config.characterDraft;
      const hero = result.hero;
      const charValidation = validateCharacterRecord(hero, 'hero');
      if (!charValidation.ok) {
        failures.push(
          makeFailure(
            'INVALID_SPAWNED_HERO',
            'Spawned hero failed canonical CharacterRecord validation',
            charValidation.errors
          )
        );
        return failures;
      }
      if (hero.originId !== expected.originId) {
        failures.push(
          makeFailure(
            'ORIGIN_MISMATCH',
            `Spawned originId "${hero.originId}" does not match created "${expected.originId}"`
          )
        );
      }
      if (hero.raceId !== expected.raceId || hero.classId !== expected.classId) {
        failures.push(
          makeFailure(
            'RACE_OR_CLASS_MISMATCH',
            `Expected ${expected.raceId}/${expected.classId}, received ${hero.raceId}/${hero.classId}`
          )
        );
      }
      if (hero.appearanceMorph?.morphHash !== expected.appearanceMorph.morphHash) {
        failures.push(
          makeFailure(
            'APPEARANCE_MORPH_MISMATCH',
            `Appearance morphHash mismatch: expected "${expected.appearanceMorph.morphHash}", received "${hero.appearanceMorph?.morphHash}"`
          )
        );
      }
      if (hero.bodyProfile?.footPlaneY !== 0) {
        failures.push(
          makeFailure('NON_ZERO_FOOT_PLANE', 'Spawned hero bodyProfile.footPlaneY must be 0')
        );
      }
      if (!abilitiesEqual(hero.abilities, expected.abilities)) {
        failures.push(
          makeFailure(
            'ABILITIES_MISMATCH',
            'Spawned hero ability scores do not match created CharacterDraft',
            { expected: expected.abilities, actual: hero.abilities }
          )
        );
      }
      if (failures.length === 0) {
        ctx.state.spawnedHero = structuredClone(hero);
        ctx.state.currentGoldGp = hero.goldGp;
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 5,
    id: 'explore_wasd_and_click_path',
    titleZh: '使用 WASD 和点击寻路探索',
    titleEn: 'Explore with WASD and Click-to-Move Pathfinding',
    adapterMethod: 'exploreWasdAndClickPath',
    verify(result, ctx) {
      const failures = [];
      const wasdDist = vec3Distance(result.startPos, result.afterWasdPos);
      const clickDist = vec3Distance(result.afterWasdPos, result.afterClickPos);
      if (!(wasdDist > 0.1)) {
        failures.push(
          makeFailure(
            'WASD_NO_MOVEMENT',
            `Expected WASD movement displacement > 0.1m, received ${wasdDist}`
          )
        );
      }
      if (!(clickDist > 0.1)) {
        failures.push(
          makeFailure(
            'CLICK_PATH_NO_MOVEMENT',
            `Expected click-to-move displacement > 0.1m, received ${clickDist}`
          )
        );
      }
      if (result.grounded !== true) {
        failures.push(
          makeFailure('EXPLORATION_UNGROUNDED', 'Hero must remain grounded on valid support surface')
        );
      }
      if (result.clockAfter) {
        const clockCheck = validateWorldClockState(result.clockAfter, 'clockAfter');
        if (!clockCheck.ok) {
          failures.push(
            makeFailure('INVALID_CLOCK_STATE', 'Clock state after exploration is invalid', clockCheck.errors)
          );
        } else if (result.clockAfter.totalGameSeconds <= ctx.config.initialClock.totalGameSeconds) {
          failures.push(
            makeFailure('CLOCK_DID_NOT_ADVANCE', 'WorldClock must advance monotonically during exploration')
          );
        }
      } else {
        failures.push(makeFailure('MISSING_CLOCK_STATE', 'clockAfter is required after exploration'));
      }
      if (failures.length === 0) {
        ctx.state.clock = structuredClone(result.clockAfter);
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 6,
    id: 'talk_to_npc_and_accept_quest',
    titleZh: '与 NPC 对话并接取任务',
    titleEn: 'Talk to NPC and Accept Quest',
    adapterMethod: 'talkToNpcAndAcceptQuest',
    verify(result, ctx) {
      const failures = [];
      if (result.dialogueOpened !== true) {
        failures.push(makeFailure('DIALOGUE_NOT_OPENED', 'NPC dialogue did not open'));
      }
      if (result.pauseReleased !== true) {
        failures.push(
          makeFailure('PAUSE_TOKEN_LEAKED', 'Dialogue pause token must be released cleanly on exit')
        );
      }
      if (result.exposedNumericAffinity === true) {
        failures.push(
          makeFailure('FORBIDDEN_AFFINITY_NUMBER_EXPOSED', 'Dialogue UI must never expose numeric affinity')
        );
      }
      const expectedQuestId = ctx.config.quest.id;
      if (
        result.acceptedQuestId !== expectedQuestId ||
        !Array.isArray(result.activeQuestIds) ||
        !result.activeQuestIds.includes(expectedQuestId)
      ) {
        failures.push(
          makeFailure(
            'QUEST_NOT_ACCEPTED',
            `Expected quest "${expectedQuestId}" in activeQuestIds`
          )
        );
      }
      if (failures.length === 0) {
        ctx.state.activeQuestIds = [...result.activeQuestIds];
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 7,
    id: 'enter_real_turn_based_combat',
    titleZh: '进入一次真实回合制战斗',
    titleEn: 'Enter and Resolve Real Turn-Based Combat',
    adapterMethod: 'enterRealTurnBasedCombat',
    verify(result, ctx) {
      const failures = [];
      if (result.encounterId !== ctx.config.encounter.encounterId) {
        failures.push(
          makeFailure(
            'ENCOUNTER_ID_MISMATCH',
            `Expected encounter "${ctx.config.encounter.encounterId}", received ${JSON.stringify(result.encounterId)}`
          )
        );
      }
      if (result.isShowcaseStub === true) {
        failures.push(
          makeFailure('SHOWCASE_COMBAT_FORBIDDEN', 'Combat must be real turn-based execution, not showcase stub')
        );
      }
      if (!Number.isInteger(result.roundsPlayed) || result.roundsPlayed < 1) {
        failures.push(makeFailure('NO_COMBAT_ROUNDS', 'At least 1 turn-based combat round is required'));
      }
      if (!Array.isArray(result.turnOrder) || result.turnOrder.length < 2) {
        failures.push(makeFailure('INVALID_TURN_ORDER', 'Turn order must include hero and enemy'));
      }
      if (result.outcome !== 'victory') {
        failures.push(
          makeFailure('COMBAT_NOT_WON', `Expected combat outcome "victory", received ${JSON.stringify(result.outcome)}`)
        );
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 8,
    id: 'acquire_and_equip_loot',
    titleZh: '获得并装备战利品',
    titleEn: 'Acquire and Equip Combat Loot',
    adapterMethod: 'acquireAndEquipLoot',
    verify(result, ctx) {
      const failures = [];
      const lootEquipId = ctx.config.lootToEquip.id;
      const lootSlot = ctx.config.lootToEquip.slot;
      const lootSellId = ctx.config.lootToSell.id;

      if (!Array.isArray(result.inventory)) {
        failures.push(makeFailure('MISSING_INVENTORY', 'inventory array is required'));
      } else {
        const hasEquip = result.inventory.some((item) => item.id === lootEquipId && item.quantity >= 1);
        const hasSell = result.inventory.some((item) => item.id === lootSellId && item.quantity >= 1);
        if (!hasEquip || !hasSell) {
          failures.push(
            makeFailure(
              'LOOT_MISSING_IN_INVENTORY',
              `Expected loot items "${lootEquipId}" and "${lootSellId}" in inventory`
            )
          );
        }
      }
      if (result.equipped?.[lootSlot] !== lootEquipId) {
        failures.push(
          makeFailure(
            'LOOT_NOT_EQUIPPED',
            `Expected equipped.${lootSlot} === "${lootEquipId}", received ${JSON.stringify(result.equipped?.[lootSlot])}`
          )
        );
      }
      if (failures.length === 0) {
        ctx.state.inventory = structuredClone(result.inventory);
        ctx.state.equipped = structuredClone(result.equipped);
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 9,
    id: 'sell_item_and_verify_gold',
    titleZh: '出售物品并核验金币',
    titleEn: 'Sell Item to Merchant and Verify Gold',
    adapterMethod: 'sellItemAndVerifyGold',
    verify(result, ctx) {
      const failures = [];
      const expectedSalePrice = ctx.config.lootToSell.sellPriceGp;
      const expectedGoldAfter = Number((ctx.state.currentGoldGp + expectedSalePrice).toFixed(2));

      if (result.transactionOk !== true) {
        failures.push(makeFailure('SELL_TRANSACTION_FAILED', 'Merchant sale transaction failed'));
      }
      if (typeof result.ledgerEntryId !== 'string' || result.ledgerEntryId.trim().length === 0) {
        failures.push(makeFailure('MISSING_LEDGER_ENTRY', 'EconomyLedger entryId is required for sale'));
      }
      if (Math.abs(Number(result.goldAfterGp) - expectedGoldAfter) > 1e-6) {
        failures.push(
          makeFailure(
            'GOLD_DELTA_MISMATCH',
            `Expected goldAfterGp ${expectedGoldAfter} (${ctx.state.currentGoldGp} + ${expectedSalePrice}), received ${result.goldAfterGp}`
          )
        );
      }
      if (
        !Array.isArray(result.inventoryAfter) ||
        result.inventoryAfter.some((item) => item.id === ctx.config.lootToSell.id)
      ) {
        failures.push(
          makeFailure(
            'SOLD_ITEM_STILL_IN_INVENTORY',
            `Sold item "${ctx.config.lootToSell.id}" must be removed from inventory`
          )
        );
      }
      if (failures.length === 0) {
        ctx.state.currentGoldGp = result.goldAfterGp;
        ctx.state.inventory = structuredClone(result.inventoryAfter);
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 10,
    id: 'complete_quest_and_claim_reward',
    titleZh: '完成任务并领取奖励',
    titleEn: 'Complete Quest and Claim Reward',
    adapterMethod: 'completeQuestAndClaimReward',
    verify(result, ctx) {
      const failures = [];
      const quest = ctx.config.quest;
      const expectedGoldAfter = Number((ctx.state.currentGoldGp + quest.rewards.goldGp).toFixed(2));

      if (!Array.isArray(result.completedQuestIds) || !result.completedQuestIds.includes(quest.id)) {
        failures.push(
          makeFailure('QUEST_NOT_COMPLETED', `Quest "${quest.id}" missing from completedQuestIds`)
        );
      }
      if (Array.isArray(result.activeQuestIds) && result.activeQuestIds.includes(quest.id)) {
        failures.push(
          makeFailure('QUEST_STILL_ACTIVE', `Completed quest "${quest.id}" must not remain in activeQuestIds`)
        );
      }
      if (Math.abs(Number(result.goldAfterGp) - expectedGoldAfter) > 1e-6) {
        failures.push(
          makeFailure(
            'QUEST_REWARD_GOLD_MISMATCH',
            `Expected goldAfterGp ${expectedGoldAfter}, received ${result.goldAfterGp}`
          )
        );
      }
      for (const rewardItem of quest.rewards.items) {
        const present =
          Array.isArray(result.inventoryAfter) &&
          result.inventoryAfter.some(
            (item) => item.id === rewardItem.id && item.quantity >= rewardItem.quantity
          );
        if (!present) {
          failures.push(
            makeFailure(
              'QUEST_REWARD_ITEM_MISSING',
              `Reward item "${rewardItem.id}" missing from inventoryAfter`
            )
          );
        }
      }
      if (failures.length === 0) {
        ctx.state.currentGoldGp = result.goldAfterGp;
        ctx.state.inventory = structuredClone(result.inventoryAfter);
        ctx.state.activeQuestIds = [...(result.activeQuestIds || [])];
        ctx.state.completedQuestIds = [...result.completedQuestIds];
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 11,
    id: 'manual_save',
    titleZh: '手动保存',
    titleEn: 'Manual Save to Slot',
    adapterMethod: 'manualSave',
    verify(result, ctx) {
      const failures = [];
      if (result.saveResult?.ok !== true) {
        failures.push(makeFailure('MANUAL_SAVE_FAILED', 'SaveResult.ok must be true'));
      }
      if (result.readbackVerified !== true) {
        failures.push(
          makeFailure('SAVE_READBACK_UNVERIFIED', 'Manual save must verify atomic readback before returning ok')
        );
      }
      const envCheck = validateSaveEnvelope(result.envelope);
      if (!envCheck.ok) {
        failures.push(
          makeFailure('INVALID_SAVE_ENVELOPE', 'Persisted SaveEnvelope failed canonical validation', envCheck.errors)
        );
      }
      if (failures.length === 0) {
        ctx.state.savedSlotId = result.saveResult.slotId;
        ctx.state.savedEnvelope = structuredClone(result.envelope);
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 12,
    id: 'return_to_title',
    titleZh: '返回标题',
    titleEn: 'Return to Title Screen with Clean Session Teardown',
    adapterMethod: 'returnToTitle',
    verify(result) {
      const failures = [];
      if (result.lifecycleState !== 'TITLE_SCREEN') {
        failures.push(
          makeFailure(
            'RETURN_TITLE_STATE_INVALID',
            `Expected lifecycleState "TITLE_SCREEN", received ${JSON.stringify(result.lifecycleState)}`
          )
        );
      }
      if (result.sessionDisposed !== true || result.signalAborted !== true) {
        failures.push(
          makeFailure('SESSION_NOT_DISPOSED', 'Returning to title must dispose WorldSession and abort signal')
        );
      }
      if (result.leakedHandles !== 0) {
        failures.push(
          makeFailure(
            'SESSION_LEAK_DETECTED',
            `Expected 0 leaked handles after return to title, received ${result.leakedHandles}`
          )
        );
      }
      if (result.worldTicksAfterReturn !== 0) {
        failures.push(
          makeFailure(
            'POST_RETURN_WORLD_TICKS',
            `Expected 0 world ticks after returning to title, received ${result.worldTicksAfterReturn}`
          )
        );
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 13,
    id: 'continue_game',
    titleZh: '继续游戏',
    titleEn: 'Continue Game from Most Recent Valid Save',
    adapterMethod: 'continueGame',
    verify(result, ctx) {
      const failures = [];
      if (result.lifecycleState !== 'IN_GAME') {
        failures.push(
          makeFailure(
            'CONTINUE_NOT_IN_GAME',
            `Expected lifecycleState "IN_GAME", received ${JSON.stringify(result.lifecycleState)}`
          )
        );
      }
      if (result.fallbackToNewGame === true) {
        failures.push(
          makeFailure(
            'FORBIDDEN_NEW_GAME_FALLBACK',
            'Continue game MUST NEVER silently fall back to creating a new campaign'
          )
        );
      }
      if (result.loadedSlotId !== ctx.state.savedSlotId) {
        failures.push(
          makeFailure(
            'CONTINUE_SLOT_MISMATCH',
            `Expected loadedSlotId "${ctx.state.savedSlotId}", received ${JSON.stringify(result.loadedSlotId)}`
          )
        );
      }
      if (result.loadedCampaignId !== ctx.state.campaignId) {
        failures.push(
          makeFailure(
            'CONTINUE_CAMPAIGN_MISMATCH',
            `Expected loadedCampaignId "${ctx.state.campaignId}", received ${JSON.stringify(result.loadedCampaignId)}`
          )
        );
      }
      return failures;
    },
  }),
  Object.freeze({
    stepNumber: 14,
    id: 'verify_restored_state',
    titleZh: '核对角色、任务、金币、物品及时间',
    titleEn: 'Verify Restored Character, Quests, Gold, Inventory, and Clock',
    adapterMethod: 'inspectRestoredState',
    verify(result, ctx) {
      const failures = [];
      const saved = ctx.state.savedEnvelope;
      const hero = result.hero;

      const charCheck = validateCharacterRecord(hero, 'restoredHero');
      if (!charCheck.ok) {
        failures.push(
          makeFailure('INVALID_RESTORED_HERO', 'Restored hero failed CharacterRecord validation', charCheck.errors)
        );
      } else {
        if (
          hero.id !== saved.character.id ||
          hero.originId !== saved.character.originId ||
          hero.appearanceMorph.morphHash !== saved.character.appearanceMorph.morphHash ||
          !abilitiesEqual(hero.abilities, saved.character.abilities)
        ) {
          failures.push(
            makeFailure(
              'RESTORED_CHARACTER_MISMATCH',
              'Restored hero identity, origin, appearance, or abilities diverged from pre-save state'
            )
          );
        }
        if (Math.abs(hero.goldGp - saved.character.goldGp) > 1e-6) {
          failures.push(
            makeFailure(
              'RESTORED_GOLD_MISMATCH',
              `Expected restored goldGp ${saved.character.goldGp}, received ${hero.goldGp}`
            )
          );
        }
        if (inventoryFingerprint(hero.inventory) !== inventoryFingerprint(saved.character.inventory)) {
          failures.push(
            makeFailure(
              'RESTORED_INVENTORY_MISMATCH',
              'Restored inventory items diverged from pre-save snapshot',
              { expected: saved.character.inventory, actual: hero.inventory }
            )
          );
        }
        if (equippedFingerprint(hero.equipped) !== equippedFingerprint(saved.character.equipped)) {
          failures.push(
            makeFailure(
              'RESTORED_EQUIPMENT_MISMATCH',
              'Restored equipped slots diverged from pre-save snapshot',
              { expected: saved.character.equipped, actual: hero.equipped }
            )
          );
        }
      }

      if (
        !arraysSameSet(result.quests?.activeIds, saved.systems.quests?.activeIds) ||
        !arraysSameSet(result.quests?.completedIds, saved.systems.quests?.completedIds)
      ) {
        failures.push(
          makeFailure(
            'RESTORED_QUESTS_MISMATCH',
            'Restored quest lists diverged from pre-save snapshot',
            { expected: saved.systems.quests, actual: result.quests }
          )
        );
      }

      const clockCheck = validateWorldClockState(result.clock, 'restoredClock');
      if (!clockCheck.ok) {
        failures.push(
          makeFailure('INVALID_RESTORED_CLOCK', 'Restored WorldClockState is invalid', clockCheck.errors)
        );
      } else if (
        result.clock.totalGameSeconds !== saved.clock.totalGameSeconds ||
        result.clock.epochDay !== saved.clock.epochDay
      ) {
        failures.push(
          makeFailure(
            'RESTORED_CLOCK_MISMATCH',
            `Expected restored clock ${saved.clock.totalGameSeconds}s (day ${saved.clock.epochDay}), received ${result.clock.totalGameSeconds}s (day ${result.clock.epochDay})`
          )
        );
      }

      return failures;
    },
  }),
]);

export const REQUIRED_ADAPTER_METHODS = Object.freeze(
  CORE_JOURNEY_STEPS.map((step) => step.adapterMethod)
);

/**
 * Validates that an adapter implements all 14 required step methods.
 */
export function validateJourneyAdapter(adapter) {
  const errors = [];
  if (!adapter || typeof adapter !== 'object') {
    errors.push(makeFailure('INVALID_ADAPTER', 'Journey adapter must be a non-null object'));
    return { ok: false, errors };
  }
  for (const step of CORE_JOURNEY_STEPS) {
    if (typeof adapter[step.adapterMethod] !== 'function') {
      errors.push(
        makeFailure(
          'ADAPTER_MISSING_METHOD',
          `Adapter is missing required method "${step.adapterMethod}" for step ${step.stepNumber} (${step.id})`
        )
      );
    }
  }
  return {
    ok: errors.length === 0,
    errors,
  };
}

/**
 * Executes the 14-step Tier 0 Core Journey deterministically against any conforming adapter.
 */
export async function runCoreJourney(adapter, options = {}) {
  const config = options.config ?? createCoreJourneyConfig();
  const stopOnFailure = options.stopOnFailure ?? true;
  const requireTier0Only = options.requireTier0Only ?? true;
  const startedAt = Date.now();

  const adapterCheck = validateJourneyAdapter(adapter);
  if (!adapterCheck.ok) {
    return {
      ok: false,
      contractVersion: CORE_JOURNEY_CONTRACT_VERSION,
      adapterName: adapter?.name ?? 'unknown',
      seed: config.seed,
      profileId: config.profileId,
      classId: config.classId,
      totalSteps: CORE_JOURNEY_STEPS.length,
      passedCount: 0,
      failedCount: adapterCheck.errors.length,
      failedStep: null,
      adapterErrors: adapterCheck.errors,
      steps: [],
      durationMs: Date.now() - startedAt,
    };
  }

  const ctx = {
    config,
    requireTier0Only,
    state: {
      campaignId: null,
      draftId: null,
      createdCharacter: null,
      spawnedHero: null,
      currentGoldGp: null,
      inventory: [],
      equipped: {},
      activeQuestIds: [],
      completedQuestIds: [],
      clock: structuredClone(config.initialClock),
      savedSlotId: null,
      savedEnvelope: null,
    },
  };

  const stepReports = [];
  let failedStep = null;

  for (const step of CORE_JOURNEY_STEPS) {
    const stepStart = Date.now();
    let rawResult;
    let failures = [];

    try {
      rawResult = await adapter[step.adapterMethod](config, ctx.state);
      if (!isPlainObject(rawResult)) {
        failures.push(
          makeFailure(
            'INVALID_STEP_RESULT',
            `Adapter method "${step.adapterMethod}" must return a plain result object`
          )
        );
      } else if (rawResult.ok === false) {
        failures.push(
          makeFailure(
            rawResult.code || 'STEP_REPORTED_FAILURE',
            rawResult.message || `Step ${step.stepNumber} (${step.id}) returned ok: false`
          )
        );
      } else {
        failures = step.verify(rawResult, ctx);
      }
    } catch (err) {
      failures.push(
        makeFailure(
          'STEP_THREW_EXCEPTION',
          err instanceof Error ? err.message : String(err)
        )
      );
    }

    const ok = failures.length === 0;
    const report = {
      stepNumber: step.stepNumber,
      id: step.id,
      titleZh: step.titleZh,
      titleEn: step.titleEn,
      ok,
      failures,
      durationMs: Date.now() - stepStart,
    };
    stepReports.push(report);

    if (!ok) {
      if (!failedStep) failedStep = report;
      if (stopOnFailure) break;
    }
  }

  const passedCount = stepReports.filter((s) => s.ok).length;
  const failedCount = stepReports.filter((s) => !s.ok).length;

  return {
    ok: failedCount === 0 && passedCount === CORE_JOURNEY_STEPS.length,
    contractVersion: CORE_JOURNEY_CONTRACT_VERSION,
    adapterName: adapter.name ?? 'unnamed_adapter',
    seed: config.seed,
    profileId: config.profileId,
    classId: config.classId,
    totalSteps: CORE_JOURNEY_STEPS.length,
    passedCount,
    failedCount,
    failedStep,
    adapterErrors: [],
    steps: stepReports,
    durationMs: Date.now() - startedAt,
  };
}

/**
 * Deterministic reference mock adapter implementing all 14 steps purely in memory.
 * Supports optional `faults` injection (map of stepId -> faultMode) so tests can
 * prove that every audited regression fails loudly before fixes land.
 */
export function createMockCoreJourneyAdapter({
  name = 'deterministic_mock_adapter',
  faults = {},
  omitMethods = [],
} = {}) {
  const runtime = {
    lifecycleState: 'BOOT_PRELOAD',
    activeSession: null,
    campaignId: null,
    draftId: null,
    hero: null,
    clock: null,
    activeQuestIds: [],
    completedQuestIds: [],
    savedEnvelopesBySlot: new Map(),
    mostRecentValidSlotId: null,
    ledgerCounter: 0,
  };

  const adapter = {
    name,

    async coldBootToTitle(config) {
      runtime.lifecycleState = 'TITLE_SCREEN';
      runtime.activeSession = null;
      const worldTicks = faults.cold_boot_to_title === 'title_world_tick_nonzero' ? 12 : 0;
      return {
        ok: true,
        lifecycleState: runtime.lifecycleState,
        worldTicks,
        npcTicks: 0,
        activeWorldSession: runtime.activeSession,
        disabledFeatureTiers: [...config.disabledFeatureTiers],
      };
    },

    async startNewCampaignWithSeed(config) {
      runtime.lifecycleState = 'NEW_CAMPAIGN_SETUP';
      runtime.campaignId = config.campaignId;
      runtime.draftId = config.draftId;
      return {
        ok: true,
        seed: faults.new_campaign_with_seed === 'wrong_seed' ? 'WRONG-SEED-0000' : config.seed,
        campaignId: runtime.campaignId,
        draftId: runtime.draftId,
      };
    },

    async completeFourStepCreation(config) {
      runtime.lifecycleState = 'CHARACTER_CREATION';
      const characterRecord = structuredClone(config.expectedHero);
      if (faults.complete_four_step_creation === 'silent_level_3_fallback') {
        characterRecord.level = 3;
      }
      runtime.hero = structuredClone(characterRecord);
      runtime.clock = structuredClone(config.initialClock);
      runtime.activeSession = {
        id: `session_${config.campaignId}_1`,
        campaignId: config.campaignId,
        disposed: false,
      };
      runtime.lifecycleState = 'IN_GAME';
      return {
        ok: true,
        stepsCompleted: 4,
        characterRecord: structuredClone(characterRecord),
      };
    },

    async inspectSpawnedHero() {
      const hero = structuredClone(runtime.hero);
      if (faults.verify_origin_appearance_abilities === 'overwrite_origin_monastery_scribe') {
        hero.originId = 'monastery_scribe';
      }
      if (faults.verify_origin_appearance_abilities === 'mutate_abilities') {
        hero.abilities.STR = 10;
      }
      return {
        ok: true,
        hero,
      };
    },

    async exploreWasdAndClickPath(config) {
      const startPos = structuredClone(runtime.hero.spawnWorldPos);
      const afterWasdPos = {
        x: startPos.x + config.explorationWaypoints.wasdDelta.x,
        y: startPos.y + config.explorationWaypoints.wasdDelta.y,
        z: startPos.z + config.explorationWaypoints.wasdDelta.z,
      };
      const afterClickPos = structuredClone(config.explorationWaypoints.clickTarget);
      runtime.hero.spawnWorldPos = structuredClone(afterClickPos);
      runtime.clock.totalGameSeconds += 180;
      runtime.clock.lastEventSequence += 3;
      return {
        ok: true,
        startPos,
        afterWasdPos: faults.explore_wasd_and_click_path === 'no_wasd' ? startPos : afterWasdPos,
        afterClickPos,
        grounded: true,
        clockAfter: structuredClone(runtime.clock),
      };
    },

    async talkToNpcAndAcceptQuest(config) {
      const questId = config.quest.id;
      if (!runtime.activeQuestIds.includes(questId)) {
        runtime.activeQuestIds.push(questId);
      }
      return {
        ok: true,
        npcId: config.questGiverNpc.id,
        dialogueOpened: true,
        pauseReleased: faults.talk_to_npc_and_accept_quest !== 'leak_pause_token',
        exposedNumericAffinity: faults.talk_to_npc_and_accept_quest === 'expose_numeric_affinity',
        acceptedQuestId: questId,
        activeQuestIds: [...runtime.activeQuestIds],
      };
    },

    async enterRealTurnBasedCombat(config) {
      runtime.clock.totalGameSeconds += 18;
      runtime.clock.lastEventSequence += 1;
      return {
        ok: true,
        encounterId: config.encounter.encounterId,
        isShowcaseStub: faults.enter_real_turn_based_combat === 'showcase_stub',
        roundsPlayed: 2,
        turnOrder: [runtime.hero.id, config.encounter.enemies[0].id],
        combatActionsExecuted: 3,
        outcome: 'victory',
      };
    },

    async acquireAndEquipLoot(config) {
      runtime.hero.inventory.push(
        { id: config.lootToEquip.id, instanceId: config.lootToEquip.instanceId, quantity: 1 },
        { id: config.lootToSell.id, instanceId: config.lootToSell.instanceId, quantity: 1 }
      );
      runtime.hero.equipped[config.lootToEquip.slot] = config.lootToEquip.id;
      return {
        ok: true,
        inventory: structuredClone(runtime.hero.inventory),
        equipped: structuredClone(runtime.hero.equipped),
      };
    },

    async sellItemAndVerifyGold(config) {
      const idx = runtime.hero.inventory.findIndex((item) => item.id === config.lootToSell.id);
      if (idx >= 0) {
        runtime.hero.inventory.splice(idx, 1);
      }
      const deltaGp =
        faults.sell_item_and_verify_gold === 'double_credit'
          ? config.lootToSell.sellPriceGp * 2
          : config.lootToSell.sellPriceGp;
      runtime.hero.goldGp = Number((runtime.hero.goldGp + deltaGp).toFixed(2));
      runtime.ledgerCounter += 1;
      return {
        ok: true,
        transactionOk: true,
        ledgerEntryId: `ledger_mock_${runtime.ledgerCounter}`,
        goldAfterGp: runtime.hero.goldGp,
        inventoryAfter: structuredClone(runtime.hero.inventory),
      };
    },

    async completeQuestAndClaimReward(config) {
      const quest = config.quest;
      runtime.activeQuestIds = runtime.activeQuestIds.filter((id) => id !== quest.id);
      if (!runtime.completedQuestIds.includes(quest.id)) {
        runtime.completedQuestIds.push(quest.id);
      }
      runtime.hero.goldGp = Number((runtime.hero.goldGp + quest.rewards.goldGp).toFixed(2));
      for (const rewardItem of quest.rewards.items) {
        runtime.hero.inventory.push(structuredClone(rewardItem));
      }
      runtime.clock.totalGameSeconds += 120;
      runtime.clock.lastEventSequence += 2;
      return {
        ok: true,
        activeQuestIds: [...runtime.activeQuestIds],
        completedQuestIds: [...runtime.completedQuestIds],
        goldAfterGp: runtime.hero.goldGp,
        inventoryAfter: structuredClone(runtime.hero.inventory),
      };
    },

    async manualSave(config) {
      const envelope = createCanonicalSaveEnvelope({
        campaignId: runtime.campaignId,
        slotId: config.slotId,
        revision: 1,
        seed: config.seed,
        regionId: config.regionId,
        regionName: config.regionName,
        difficultyId: config.difficultyId,
        character: structuredClone(runtime.hero),
        party: [],
        clock: structuredClone(runtime.clock),
        systems: {
          quests: {
            activeIds: [...runtime.activeQuestIds],
            completedIds: [...runtime.completedQuestIds],
          },
          inventory: {
            revision: 3,
            weightKg: 9.2,
            slots: structuredClone(runtime.hero.inventory),
          },
          economy: {
            currencyUnit: 'gp',
            balanceGp: runtime.hero.goldGp,
            balanceCp: Math.round(runtime.hero.goldGp * 100),
            ledgerRevision: runtime.ledgerCounter + 1,
          },
        },
        extensions: {
          sampleOrigin: SAMPLE_ORIGIN_SYNTHETIC,
          journeyMock: true,
        },
      });
      if (faults.manual_save === 'corrupt_checksum') {
        envelope.checksum = 'BROKEN!';
      }
      runtime.savedEnvelopesBySlot.set(config.slotId, structuredClone(envelope));
      runtime.mostRecentValidSlotId = config.slotId;
      return {
        ok: true,
        readbackVerified: true,
        saveResult: {
          ok: true,
          slotId: config.slotId,
          campaignId: runtime.campaignId,
          revision: envelope.revision,
          checksum: envelope.checksum,
          storageBackend: 'memory',
        },
        envelope: structuredClone(envelope),
      };
    },

    async returnToTitle() {
      runtime.lifecycleState = 'TITLE_SCREEN';
      runtime.activeSession = null;
      runtime.hero = null;
      runtime.clock = null;
      runtime.activeQuestIds = [];
      runtime.completedQuestIds = [];
      return {
        ok: true,
        lifecycleState: runtime.lifecycleState,
        sessionDisposed: true,
        signalAborted: true,
        leakedHandles: faults.return_to_title === 'leak_handles' ? 3 : 0,
        worldTicksAfterReturn: 0,
      };
    },

    async continueGame() {
      if (faults.continue_game === 'fallback_new_game') {
        return {
          ok: true,
          lifecycleState: 'IN_GAME',
          fallbackToNewGame: true,
          loadedSlotId: null,
          loadedCampaignId: 'camp_unexpected_new_game',
        };
      }
      const slotId =
        faults.continue_game === 'hardcoded_autosave_wrong_slot'
          ? 'autosave'
          : runtime.mostRecentValidSlotId;
      const envelope = runtime.savedEnvelopesBySlot.get(slotId);
      if (!envelope) {
        return {
          ok: true,
          lifecycleState: 'IN_GAME',
          fallbackToNewGame: false,
          loadedSlotId: slotId,
          loadedCampaignId: null,
        };
      }
      runtime.campaignId = envelope.campaignId;
      runtime.hero = structuredClone(envelope.character);
      runtime.clock = structuredClone(envelope.clock);
      runtime.activeQuestIds = [...(envelope.systems.quests?.activeIds || [])];
      runtime.completedQuestIds = [...(envelope.systems.quests?.completedIds || [])];
      runtime.activeSession = {
        id: `session_${envelope.campaignId}_2`,
        campaignId: envelope.campaignId,
        disposed: false,
      };
      runtime.lifecycleState = 'IN_GAME';
      return {
        ok: true,
        lifecycleState: runtime.lifecycleState,
        fallbackToNewGame: false,
        loadedSlotId: slotId,
        loadedCampaignId: envelope.campaignId,
      };
    },

    async inspectRestoredState() {
      const hero = structuredClone(runtime.hero);
      const clock = structuredClone(runtime.clock);
      if (faults.verify_restored_state === 'lost_gold') {
        hero.goldGp = 180;
      }
      if (faults.verify_restored_state === 'lost_clock') {
        clock.totalGameSeconds = 0;
      }
      if (faults.verify_restored_state === 'lost_inventory_item') {
        hero.inventory.pop();
      }
      return {
        ok: true,
        hero,
        quests: {
          activeIds: [...runtime.activeQuestIds],
          completedIds: [...runtime.completedQuestIds],
        },
        clock,
      };
    },
  };

  for (const methodName of omitMethods) {
    delete adapter[methodName];
  }

  return adapter;
}

const isCliEntry =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCliEntry) {
  const args = new Set(process.argv.slice(2));
  if (args.has('--mock')) {
    const adapter = createMockCoreJourneyAdapter();
    const report = await runCoreJourney(adapter, { config: createCoreJourneyConfig() });
    console.log(JSON.stringify(report, null, 2));
    process.exitCode = report.ok ? 0 : 1;
  } else {
    console.log(
      JSON.stringify(
        {
          contractVersion: CORE_JOURNEY_CONTRACT_VERSION,
          totalSteps: CORE_JOURNEY_STEPS.length,
          steps: CORE_JOURNEY_STEPS.map((s) => ({
            stepNumber: s.stepNumber,
            id: s.id,
            titleZh: s.titleZh,
            adapterMethod: s.adapterMethod,
          })),
        },
        null,
        2
      )
    );
  }
}
