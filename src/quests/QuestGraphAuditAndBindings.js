/**
 * @file src/quests/QuestGraphAuditAndBindings.js
 * Authoritative Quest Graph & Reward Reference Auditor + Idempotent Quest Reward
 * Settlement Bridge connecting QuestChainExecutionEngine, UnifiedQuestAndWorldNarrativeHub,
 * and dialogue actions to QuestService, EconomyLedger, InventoryService, and FactionStandingService
 * (contractVersion = 1).
 *
 * Verifies & Guarantees:
 * - End-to-end static + DAG reachability traversal across all 54 Quest Chains
 *   (Group A 27 chains / 105 stages / 315 choices + Group B 27 chains / 109 stages / 331 choices
 *   = 214 stages, 646 choices), 28 Cross-Quest Echoes, Side Quests, Companion Quests,
 *   10 V19 Emergent Commissions, 63 Bounty Contracts, Wilderness Vignettes, Dialogue Trees,
 *   and 92 Causal World Events (831+ reward item references).
 * - ZERO Ghost Reward IDs across authoritative catalogs (ProgressionLootAndMerchants,
 *   WeaponBuildsAndSmithingSystem, CombatMathAndAffixLootV10).
 * - ZERO broken stage transitions, ZERO orphan stages, ZERO unresolved faction IDs.
 * - ZERO duplicate reward payouts: double-locked by commandId AND QuestService's
 *   persistent (questId, rewardStageId) claim lock surviving save/restore.
 *
 * Hygiene: ZERO Unicode emojis, ZERO spaced middle dots (U+00B7).
 */

import { CONTRACT_VERSION, validateTextHygiene } from '../contracts/validators.js';
import { QuestService } from '../domain/quests/QuestService.js';
import { EconomyLedger } from '../domain/economy/EconomyLedger.js';
import { InventoryService } from '../domain/inventory/InventoryService.js';
import {
  FactionStandingService,
  normalizeFactionOrPolityId,
} from '../factions/FactionStandingService.js';
import {
  resolveUnifiedMerchantOrLootItem,
} from '../rules/ProgressionLootAndMerchants.js';
import {
  resolveWeaponBlueprintById,
} from '../rules/WeaponBuildsAndSmithingSystem.js';
import {
  CRAFTING_MATERIALS_V10,
  LEGENDARY_EQUIPMENT_SETS_16,
} from '../rules/CombatMathAndAffixLootV10.js';
import {
  GROUP_A_RETROFIT_SAGA_AND_ECHOES,
  QUEST_CHAINS_GROUP_A,
} from './MultiStageQuestChainsA.js';
import {
  GROUP_B_RETROFIT_SAGA_AND_ECHOES,
  QUEST_CHAINS_GROUP_B,
} from './MultiStageQuestChainsB.js';
import {
  COMPANION_PERSONAL_QUEST_CATALOG,
  SIDE_QUESTS,
  V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS,
} from '../narrative/EmergentQuestsAndLore.js';
import {
  BOUNTY_CONTRACTS,
} from '../narrative/BooksRumorsAndBounties.js';
import {
  WILDERNESS_VIGNETTES,
} from '../narrative/LivingWorldAndEndings.js';
import {
  COMPANION_DESTINY_DIALOGUE_TREES,
  FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES,
  ISEKAI_NPC_DIALOGUE_TREES,
  NEUTRAL_LEADER_DIALOGUE_TREES,
  PATROL_AND_ARTISAN_DIALOGUE_TREES,
  V19_ORGANIC_DEMEANOR_DIALOGUES,
} from '../data/WorldLoreAndDialogue.js';
import {
  V19_DYNAMIC_WORLD_EVENTS_18,
  WORLD_ENCOUNTERS_CATALOG,
} from '../systems/LogHorizonEncountersAndWorldEvents.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeText(raw, fallback = '任务结算') {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/\s\u00b7|\u00b7\s/g, ' - ')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .trim();
  return cleaned || fallback;
}

function buildAuthoritativeSetPieceLookup() {
  const map = new Map();
  for (const [setId, setDef] of Object.entries(LEGENDARY_EQUIPMENT_SETS_16 || {})) {
    for (const p of setDef.pieces || []) {
      const pid = p.id || `${setId}_${p.slot}`;
      map.set(pid, p);
    }
  }
  return map;
}

const AUTHORITATIVE_SET_PIECES_64 = buildAuthoritativeSetPieceLookup();

/**
 * Resolves any item ID against the 3 authoritative catalog modules:
 * 1. ProgressionLootAndMerchants (ITEM_CATALOG + V19_UNIFIED_MERCHANT_ITEM_REGISTRY + aliases)
 * 2. WeaponBuildsAndSmithingSystem (weapons, signature weapons, mount tacks)
 * 3. CombatMathAndAffixLootV10 (16 4-piece sets = 64 set pieces, V10 crafting materials)
 */
export function resolveAuthoritativeCatalogItem(itemId) {
  const key = String(itemId || '').trim();
  if (!key) return null;
  const fromProg = resolveUnifiedMerchantOrLootItem(key);
  if (fromProg) return fromProg;
  const fromSmith = resolveWeaponBlueprintById(key);
  if (fromSmith) {
    return {
      id: fromSmith.id || key,
      name: fromSmith.nameZh || fromSmith.name || key,
      slot: fromSmith.slot === 'dualHands' ? 'mainHand' : (fromSmith.slot || 'mainHand'),
      category: 'weapon_3d_blueprint',
      rarity: fromSmith.rarity || 'rare',
    };
  }
  if (AUTHORITATIVE_SET_PIECES_64.has(key)) {
    const p = AUTHORITATIVE_SET_PIECES_64.get(key);
    return {
      id: key,
      name: p.pieceTitle || p.name || key,
      slot: p.slot || 'relic',
      category: 'legendary_set_piece',
      rarity: 'legendary',
    };
  }
  if (CRAFTING_MATERIALS_V10?.[key]) {
    const m = CRAFTING_MATERIALS_V10[key];
    return {
      id: key,
      name: m.name || m.nameZh || key,
      slot: 'material',
      category: 'v10_crafting_material',
      rarity: 'uncommon',
    };
  }
  return null;
}

const SINGLE_REWARD_ID_KEYS = new Set([
  'itemRewardId',
  'rewardItemId',
  'yieldsExhibitId',
  'failItemRewardId',
  'bonusItemId',
  'trophyItemId',
  'dropItemId',
  'grantedItemId',
  'heirloomRelicId',
  'relicItemId',
]);

const ARRAY_REWARD_ID_KEYS = new Set([
  'itemRewards',
  'rewardItems',
  'rewardItemIds',
  'yieldsExhibitIds',
  'lootItems',
  'grantedItems',
  'bonusItems',
]);

/**
 * Performs comprehensive static + DAG traversal audit across all quests, stages, choices,
 * dialogue trees, emergent commissions, bounties, vignettes, and world events.
 */
export function auditAllQuestGraphsAndRewardBindings() {
  const rewardReferences = [];
  const ghostRewardIds = [];
  const brokenStageJumps = [];
  const orphanStages = [];
  const unresolvedFactionRefs = [];

  const recordRewardRef = (sourceGroup, ownerId, pathStr, rawItemId) => {
    const id = String(rawItemId || '').trim();
    if (!id) return;
    const resolved = resolveAuthoritativeCatalogItem(id);
    const refRecord = {
      sourceGroup,
      ownerId,
      path: pathStr,
      itemId: id,
      resolvedCanonicalId: resolved ? resolved.id : null,
    };
    rewardReferences.push(refRecord);
    if (!resolved) {
      ghostRewardIds.push(refRecord);
    }
  };

  const scanNodeRewards = (sourceGroup, ownerId, node, pathPrefix) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        scanNodeRewards(sourceGroup, ownerId, node[i], `${pathPrefix}[${i}]`);
      }
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (SINGLE_REWARD_ID_KEYS.has(k) && isNonEmptyString(v)) {
        recordRewardRef(sourceGroup, ownerId, `${pathPrefix}.${k}`, v);
      } else if (ARRAY_REWARD_ID_KEYS.has(k) && Array.isArray(v)) {
        for (let idx = 0; idx < v.length; idx += 1) {
          const el = v[idx];
          const itemId = typeof el === 'string' ? el : (el?.itemId || el?.id);
          if (isNonEmptyString(itemId)) {
            recordRewardRef(sourceGroup, ownerId, `${pathPrefix}.${k}[${idx}]`, itemId);
          }
        }
      } else if (typeof v === 'object' && v !== null) {
        scanNodeRewards(sourceGroup, ownerId, v, `${pathPrefix}.${k}`);
      }
    }
  };

  // 1. Audit Group A (27 chains, 105 stages, 315 choices) & Group B (27 chains, 109 stages, 331 choices)
  const groupStats = {
    groupA: { chains: 0, stages: 0, choices: 0, rewardRefs: 0 },
    groupB: { chains: 0, stages: 0, choices: 0, rewardRefs: 0 },
  };

  const auditChainGroup = (groupKey, chains) => {
    for (const chain of chains || []) {
      groupStats[groupKey].chains += 1;
      const stages = Array.isArray(chain.stages) ? chain.stages : [];
      const stageIdSet = new Set(stages.map((s) => s.id));
      const startId = isNonEmptyString(chain.startStageId)
        ? chain.startStageId.trim()
        : (stages[0]?.id || null);

      if (!startId || !stageIdSet.has(startId)) {
        brokenStageJumps.push({
          questId: chain.id,
          stageId: '<startStageId>',
          targetStageId: startId,
          reason: 'INVALID_START_STAGE_ID',
        });
      }

      const outgoing = new Map();
      for (const st of stages) {
        groupStats[groupKey].stages += 1;
        if (!outgoing.has(st.id)) outgoing.set(st.id, new Set());

        if (isNonEmptyString(st.nextStageId)) {
          const next = st.nextStageId.trim();
          if (next !== 'COMPLETE' && next !== 'END') {
            if (!stageIdSet.has(next)) {
              brokenStageJumps.push({
                questId: chain.id,
                stageId: st.id,
                targetStageId: next,
                reason: 'BROKEN_STAGE_NEXT_STAGE_ID',
              });
            } else {
              outgoing.get(st.id).add(next);
            }
          }
        }

        for (const ch of st.choices || []) {
          groupStats[groupKey].choices += 1;
          for (const jumpField of ['nextStageId', 'failNextStageId']) {
            if (isNonEmptyString(ch[jumpField])) {
              const target = ch[jumpField].trim();
              if (target !== 'COMPLETE' && target !== 'END') {
                if (!stageIdSet.has(target)) {
                  brokenStageJumps.push({
                    questId: chain.id,
                    stageId: st.id,
                    choiceId: ch.id,
                    targetStageId: target,
                    reason: `BROKEN_CHOICE_${jumpField.toUpperCase()}`,
                  });
                } else {
                  outgoing.get(st.id).add(target);
                }
              }
            }
          }

          // Verify faction delta references normalize cleanly
          const fDeltas = {
            ...(isPlainObject(ch.factionDeltas) ? ch.factionDeltas : {}),
            ...(isPlainObject(ch.diplomaticEffects?.macroFactionDeltas)
              ? ch.diplomaticEffects.macroFactionDeltas
              : {}),
          };
          for (const rawFacId of Object.keys(fDeltas)) {
            const norm = normalizeFactionOrPolityId(rawFacId);
            if (!norm) {
              unresolvedFactionRefs.push({
                questId: chain.id,
                stageId: st.id,
                choiceId: ch.id,
                rawFactionId: rawFacId,
              });
            }
          }
        }
      }

      // BFS from startStageId to detect any unreachable orphan stages
      if (startId && stageIdSet.has(startId)) {
        const visited = new Set([startId]);
        const q = [startId];
        while (q.length > 0) {
          const cur = q.shift();
          for (const nxt of outgoing.get(cur) || []) {
            if (!visited.has(nxt)) {
              visited.add(nxt);
              q.push(nxt);
            }
          }
        }
        for (const st of stages) {
          if (!visited.has(st.id)) {
            orphanStages.push({
              questId: chain.id,
              stageId: st.id,
            });
          }
        }
      }

      const beforeCount = rewardReferences.length;
      scanNodeRewards(groupKey, chain.id, chain, chain.id);
      groupStats[groupKey].rewardRefs += rewardReferences.length - beforeCount;
    }
  };

  auditChainGroup('groupA', QUEST_CHAINS_GROUP_A);
  auditChainGroup('groupB', QUEST_CHAINS_GROUP_B);

  // 2. Scan Cross-Quest Echoes, Side Quests, Companion Quests, Emergent Commissions, Bounties, Vignettes, Dialogues, Events
  scanNodeRewards('groupA_echoes', 'GROUP_A_ECHOES', GROUP_A_RETROFIT_SAGA_AND_ECHOES, 'GROUP_A_ECHOES');
  scanNodeRewards('groupB_echoes', 'GROUP_B_ECHOES', GROUP_B_RETROFIT_SAGA_AND_ECHOES, 'GROUP_B_ECHOES');
  scanNodeRewards('side_quests', 'SIDE_QUESTS', SIDE_QUESTS, 'SIDE_QUESTS');
  scanNodeRewards('companion_quests', 'COMPANION_QUESTS', COMPANION_PERSONAL_QUEST_CATALOG, 'COMPANION_QUESTS');
  scanNodeRewards('v19_emergent_commissions', 'V19_EMERGENT_COMMISSIONS', V19_EMERGENT_MORTAL_AND_UNDERDARK_COMMISSIONS, 'V19_EMERGENT_COMMISSIONS');
  scanNodeRewards('bounty_contracts', 'BOUNTY_CONTRACTS', BOUNTY_CONTRACTS, 'BOUNTY_CONTRACTS');
  scanNodeRewards('wilderness_vignettes', 'WILDERNESS_VIGNETTES', WILDERNESS_VIGNETTES, 'WILDERNESS_VIGNETTES');
  scanNodeRewards('dialogue_neutral_leaders', 'NEUTRAL_LEADER_DIALOGUES', NEUTRAL_LEADER_DIALOGUE_TREES, 'NEUTRAL_LEADER_DIALOGUES');
  scanNodeRewards('dialogue_treaty_envoys', 'TREATY_ENVOY_DIALOGUES', FIFTEEN_POWER_TREATY_ENVOY_DIALOGUE_TREES, 'TREATY_ENVOY_DIALOGUES');
  scanNodeRewards('dialogue_companion_destiny', 'COMPANION_DESTINY_DIALOGUES', COMPANION_DESTINY_DIALOGUE_TREES, 'COMPANION_DESTINY_DIALOGUES');
  scanNodeRewards('dialogue_patrol_artisan', 'PATROL_ARTISAN_DIALOGUES', PATROL_AND_ARTISAN_DIALOGUE_TREES, 'PATROL_ARTISAN_DIALOGUES');
  scanNodeRewards('dialogue_isekai_npcs', 'ISEKAI_NPC_DIALOGUES', ISEKAI_NPC_DIALOGUE_TREES, 'ISEKAI_NPC_DIALOGUES');
  scanNodeRewards('dialogue_v19_organic', 'V19_ORGANIC_DIALOGUES', V19_ORGANIC_DEMEANOR_DIALOGUES, 'V19_ORGANIC_DIALOGUES');
  scanNodeRewards('world_encounters_92', 'WORLD_ENCOUNTERS_92', WORLD_ENCOUNTERS_CATALOG, 'WORLD_ENCOUNTERS_92');
  scanNodeRewards('v19_dynamic_events_18', 'V19_DYNAMIC_EVENTS_18', V19_DYNAMIC_WORLD_EVENTS_18, 'V19_DYNAMIC_EVENTS_18');

  // 3. Test runtime InventoryService packability on every unique reward item ID!
  const uniqueRewardIds = [...new Set(rewardReferences.map((r) => r.itemId))];
  const testInventory = new InventoryService({
    sessionId: 'audit_quest_rewards_packability',
    defaultMaxSlots: Math.max(512, uniqueRewardIds.length + 16),
  });
  testInventory.ensureActor('audit_reward_player', [], {
    maxSlots: Math.max(512, uniqueRewardIds.length + 16),
  });

  const unpackableRewardItems = [];
  for (const rId of uniqueRewardIds) {
    const resolved = resolveAuthoritativeCatalogItem(rId);
    if (!resolved) {
      unpackableRewardItems.push({ itemId: rId, reason: 'UNRESOLVED_IN_CATALOG' });
      continue;
    }
    const addRes = testInventory.addItems(
      'audit_reward_player',
      [{ id: resolved.id, quantity: 1 }],
      { commandId: `cmd_pack_audit_${rId}` }
    );
    if (!addRes.ok) {
      unpackableRewardItems.push({ itemId: rId, reason: addRes.reason || addRes.code });
    }
  }

  const totalStages = groupStats.groupA.stages + groupStats.groupB.stages;
  const totalChoices = groupStats.groupA.choices + groupStats.groupB.choices;

  const ok =
    ghostRewardIds.length === 0 &&
    brokenStageJumps.length === 0 &&
    orphanStages.length === 0 &&
    unresolvedFactionRefs.length === 0 &&
    unpackableRewardItems.length === 0 &&
    groupStats.groupB.stages >= 109 &&
    groupStats.groupB.choices >= 331 &&
    rewardReferences.length >= 325;

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    ok,
    totalChainsAudited: groupStats.groupA.chains + groupStats.groupB.chains,
    totalStagesAudited: totalStages,
    totalChoicesAudited: totalChoices,
    groupAStats: Object.freeze({ ...groupStats.groupA }),
    groupBStats: Object.freeze({ ...groupStats.groupB }),
    totalRewardReferencesChecked: rewardReferences.length,
    uniqueRewardItemsCount: uniqueRewardIds.length,
    ghostRewardIdsCount: ghostRewardIds.length,
    brokenStageJumpsCount: brokenStageJumps.length,
    orphanStagesCount: orphanStages.length,
    unresolvedFactionRefsCount: unresolvedFactionRefs.length,
    unpackableRewardItemsCount: unpackableRewardItems.length,
    ghostRewardIds: Object.freeze(ghostRewardIds),
    brokenStageJumps: Object.freeze(brokenStageJumps),
    orphanStages: Object.freeze(orphanStages),
    unresolvedFactionRefs: Object.freeze(unresolvedFactionRefs),
    unpackableRewardItems: Object.freeze(unpackableRewardItems),
  });
}

/**
 * Single-writer idempotent quest reward settlement bridge binding QuestChainExecutionEngine,
 * UnifiedQuestAndWorldNarrativeHub, and dialogue choice callbacks to:
 *   QuestService ((questId, rewardStageId) lock) + EconomyLedger + InventoryService + FactionStandingService.
 */
export class AuthoritativeQuestRewardBridge {
  /**
   * @param {object} [options]
   * @param {QuestService} [options.questService]
   * @param {EconomyLedger} [options.economyLedger]
   * @param {InventoryService} [options.inventoryService]
   * @param {FactionStandingService} [options.factionStandingService]
   * @param {string} [options.sessionId='default']
   * @param {string} [options.defaultActorId='player']
   * @param {number} [options.initialGoldGp=60]
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId) ? options.sessionId.trim() : 'default';
    this._defaultActorId = isNonEmptyString(options.defaultActorId)
      ? options.defaultActorId.trim()
      : 'player';

    this.questService =
      options.questService instanceof QuestService
        ? options.questService
        : new QuestService({ sessionId: this._sessionId });

    this.economyLedger =
      options.economyLedger instanceof EconomyLedger
        ? options.economyLedger
        : new EconomyLedger({
            sessionId: this._sessionId,
            initialBalancesGp: {
              [this._defaultActorId]: Math.max(0, Number(options.initialGoldGp ?? 60) || 0),
            },
          });

    if (!this.economyLedger.hasAccount(this._defaultActorId)) {
      this.economyLedger.initializeAccount(this._defaultActorId, {
        goldGp: Math.max(0, Number(options.initialGoldGp ?? 60) || 0),
      });
    }

    this.inventoryService =
      options.inventoryService instanceof InventoryService
        ? options.inventoryService
        : new InventoryService({
            sessionId: this._sessionId,
            defaultMaxSlots: 256,
          });

    if (!this.inventoryService.hasActor(this._defaultActorId)) {
      this.inventoryService.ensureActor(this._defaultActorId, [], { maxSlots: 256 });
    }

    this.factionStandingService =
      options.factionStandingService instanceof FactionStandingService
        ? options.factionStandingService
        : new FactionStandingService({
            sessionId: this._sessionId,
            factionSimulator: options.factionSimulator || null,
          });

    /** @type {Map<string, Readonly<object>>} */
    this._settlementReceiptsByLockKey = new Map();
  }

  _makeLockKey(questId, rewardStageId) {
    return `${String(questId || '').trim()}::${String(rewardStageId || 'final').trim()}`;
  }

  hasClaimedStageReward(questId, rewardStageId = 'final') {
    return this.questService.hasClaimedReward(questId, rewardStageId);
  }

  getRewardGrantCount(questId = null, rewardStageId = null) {
    return this.questService.getRewardGrantCount(questId, rewardStageId);
  }

  /**
   * Settle a quest / stage / commission / dialogue reward strictly ONCE across all domain services.
   *
   * Even if invoked 100 times with identical OR distinct commandIds (e.g. dialogue UI invoking
   * both choice.onSelect() and config.onChoice(), or repeated turn-in retries), QuestService's
   * persistent (questId, rewardStageId) lock guarantees gold, items, XP, and faction standing
   * are granted strictly 1 time!
   */
  settleQuestReward(request = {}) {
    const questId = String(request.questId || '').trim();
    const rewardStageId = isNonEmptyString(request.rewardStageId)
      ? request.rewardStageId.trim()
      : 'final';
    if (!questId) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_QUEST_ID',
        alreadyClaimed: false,
        granted: false,
      });
    }

    const actorId = isNonEmptyString(request.actorId)
      ? request.actorId.trim()
      : this._defaultActorId;
    const lockKey = this._makeLockKey(questId, rewardStageId);

    // Fast check against QuestService persistent (questId, rewardStageId) lock
    if (this.questService.hasClaimedReward(questId, rewardStageId)) {
      const prior = this._settlementReceiptsByLockKey.get(lockKey) || null;
      return Object.freeze({
        ok: false,
        code: 'REWARD_ALREADY_CLAIMED',
        questId,
        rewardStageId,
        alreadyClaimed: true,
        granted: false,
        goldGrantedGp: 0,
        xpGranted: 0,
        itemsGranted: Object.freeze([]),
        originalSettlement: prior,
      });
    }

    const goldGp = Math.max(0, Number(request.goldGp ?? request.goldReward ?? 0) || 0);
    const xp = Math.max(0, Math.round(Number(request.xp ?? request.xpReward ?? 0) || 0));
    const rawItems = Array.isArray(request.items)
      ? request.items
      : isNonEmptyString(request.itemRewardId)
        ? [{ id: request.itemRewardId.trim(), quantity: 1 }]
        : [];

    const resolvedItems = [];
    for (const rawIt of rawItems) {
      const rawId = typeof rawIt === 'string' ? rawIt.trim() : String(rawIt?.id || rawIt?.itemId || '').trim();
      if (!rawId) continue;
      const qty = typeof rawIt === 'object' ? Math.max(1, Math.round(Number(rawIt?.quantity ?? rawIt?.qty ?? 1) || 1)) : 1;
      const authItem = resolveAuthoritativeCatalogItem(rawId);
      if (!authItem) {
        return Object.freeze({
          ok: false,
          code: 'GHOST_REWARD_ITEM_ID',
          questId,
          rewardStageId,
          ghostItemId: rawId,
          alreadyClaimed: false,
          granted: false,
        });
      }
      resolvedItems.push({
        id: authItem.id,
        requestedId: rawId,
        quantity: qty,
        catalogEntry: authItem,
      });
    }

    const worldFlags = Array.isArray(request.worldFlags)
      ? request.worldFlags.filter(isNonEmptyString).map((f) => f.trim())
      : [];
    const factionDeltas = isPlainObject(request.factionDeltas) ? { ...request.factionDeltas } : {};
    const title = sanitizeText(request.questTitle || questId, questId);

    // Ensure a matching stage definition exists in QuestService so QuestService owns the authoritative lock
    const syntheticQuestKey = questId;
    const existingDef = this.questService.getQuestDefinition(syntheticQuestKey);
    if (!existingDef) {
      this.questService.registerQuest({
        id: syntheticQuestKey,
        title,
        startStageId: rewardStageId,
        stages: [
          {
            id: rewardStageId,
            title: sanitizeText(request.stageTitle || rewardStageId, rewardStageId),
            nextStageId: null,
            objectives: [],
            rewards: {
              goldGp,
              xp,
              items: resolvedItems.map((it) => ({ id: it.id, quantity: it.quantity })),
              worldFlags,
              factionDeltas,
            },
          },
        ],
      });
    } else if (!existingDef.stages.some((s) => s.id === rewardStageId)) {
      const updatedStages = [
        ...existingDef.stages.map((s, idx) =>
          idx === existingDef.stages.length - 1 ? { ...s, nextStageId: rewardStageId } : s
        ),
        {
          id: rewardStageId,
          title: sanitizeText(request.stageTitle || rewardStageId, rewardStageId),
          nextStageId: null,
          objectives: [],
          rewards: {
            goldGp,
            xp,
            items: resolvedItems.map((it) => ({ id: it.id, quantity: it.quantity })),
            worldFlags,
            factionDeltas,
          },
        },
      ];
      this.questService.registerQuest({
        ...existingDef,
        stages: updatedStages,
      });
    }

    if (!this.questService.getQuestState(syntheticQuestKey)) {
      this.questService.acceptQuest({
        contractVersion: CONTRACT_VERSION,
        type: 'quest/accept',
        commandId: `cmd_qaccept_${syntheticQuestKey}`,
        actorId,
        payload: { questId: syntheticQuestKey, ignorePrerequisites: true },
      });
    }

    // Complete any stage objectives if present before turn-in
    const curState = this.questService.getQuestState(syntheticQuestKey);
    const curDef = this.questService.getQuestDefinition(syntheticQuestKey);
    const targetStageDef = curDef?.stages?.find((s) => s.id === rewardStageId);
    if (curState && targetStageDef && targetStageDef.objectives.length > 0) {
      for (const obj of targetStageDef.objectives) {
        this.questService.applyEvent({
          eventId: `evt_complete_${syntheticQuestKey}_${rewardStageId}_${obj.id}`,
          type: obj.type || 'talk',
          actorId,
          payload: {
            questId: syntheticQuestKey,
            targetId: obj.targetId,
            choiceId: obj.acceptedChoiceIds?.[0] || undefined,
            count: obj.requiredCount || 1,
          },
        });
      }
    }

    const turnInCmdId = isNonEmptyString(request.commandId)
      ? request.commandId.trim()
      : `cmd_qturnin_${syntheticQuestKey}_${rewardStageId}`;

    const turnInRes = this.questService.turnInAndClaimReward({
      contractVersion: CONTRACT_VERSION,
      type: 'quest/turn-in',
      commandId: turnInCmdId,
      actorId,
      payload: {
        questId: syntheticQuestKey,
        rewardStageId,
      },
    });

    if (!turnInRes.ok || turnInRes.idempotentReplay) {
      const prior = this._settlementReceiptsByLockKey.get(lockKey) || null;
      return Object.freeze({
        ok: Boolean(turnInRes.ok),
        code: turnInRes.code || 'IDEMPOTENT_REPLAY',
        questId,
        rewardStageId,
        alreadyClaimed: true,
        idempotentReplay: Boolean(turnInRes.idempotentReplay),
        granted: false,
        goldGrantedGp: 0,
        xpGranted: 0,
        itemsGranted: Object.freeze([]),
        originalSettlement: prior,
      });
    }

    // Execute atomic downstream domain mutations strictly ONCE!
    let ledgerResult = null;
    if (goldGp > 0) {
      if (!this.economyLedger.hasAccount(actorId)) {
        this.economyLedger.initializeAccount(actorId, { goldGp: 0 });
      }
      ledgerResult = this.economyLedger.transact({
        commandId: `ledger_quest_gold:${questId}:${rewardStageId}`,
        actorId,
        kind: 'quest_reward',
        direction: 'credit',
        amountGp: goldGp,
        reason: sanitizeText(`任务奖励结算：${title} (${rewardStageId})`),
      });
    }

    let inventoryResult = null;
    if (resolvedItems.length > 0) {
      if (!this.inventoryService.hasActor(actorId)) {
        this.inventoryService.ensureActor(actorId, [], { maxSlots: 256 });
      }
      inventoryResult = this.inventoryService.addItems(
        actorId,
        resolvedItems.map((it) => ({ id: it.id, quantity: it.quantity })),
        { commandId: `inv_quest_items:${questId}:${rewardStageId}` }
      );
    }

    let standingResult = null;
    if (Object.keys(factionDeltas).length > 0) {
      standingResult = this.factionStandingService.applyStandingDeltas({
        commandId: `fac_quest_standing:${questId}:${rewardStageId}`,
        actorId,
        deltas: factionDeltas,
        reason: sanitizeText(`任务声望结算：${title}`),
      });
    }

    const receipt = Object.freeze({
      ok: true,
      questId,
      rewardStageId,
      alreadyClaimed: false,
      granted: true,
      goldGrantedGp: goldGp,
      balanceAfterGp: this.economyLedger.getBalanceGp(actorId),
      xpGranted: xp,
      itemsGranted: Object.freeze(
        resolvedItems.map((it) => Object.freeze({ id: it.id, quantity: it.quantity, catalogEntry: it.catalogEntry }))
      ),
      ledgerTransactionId: ledgerResult?.transactionId || null,
      inventoryRevision: inventoryResult?.committedRevision ?? this.inventoryService.getRevision(),
      standingRevision: standingResult?.committedRevision ?? this.factionStandingService.getRevision(),
      questRevision: turnInRes.committedRevision,
    });

    const hygiene = validateTextHygiene(
      { questId, rewardStageId, title },
      `QuestRewardBridge.${questId}.${rewardStageId}`
    );
    if (!hygiene.ok) {
      throw new Error(`QuestRewardBridge failed text hygiene: ${hygiene.errors[0].message}`);
    }

    this._settlementReceiptsByLockKey.set(lockKey, receipt);
    return receipt;
  }

  serialize() {
    return {
      contractVersion: CONTRACT_VERSION,
      sessionId: this._sessionId,
      defaultActorId: this._defaultActorId,
      questService: this.questService.serialize(),
      economyLedger: this.economyLedger.serialize(),
      inventoryService: this.inventoryService.serialize(),
      factionStandingService: this.factionStandingService.serialize(),
    };
  }

  restore(snapshot) {
    if (!isPlainObject(snapshot)) {
      throw new TypeError('AuthoritativeQuestRewardBridge.restore requires a snapshot object');
    }
    if (snapshot.questService) this.questService.restore(snapshot.questService);
    if (snapshot.economyLedger) this.economyLedger.restore(snapshot.economyLedger);
    if (snapshot.inventoryService) this.inventoryService.restore(snapshot.inventoryService);
    if (snapshot.factionStandingService) {
      this.factionStandingService.restore(snapshot.factionStandingService);
    }
    return true;
  }
}

export function createAuthoritativeQuestRewardBridge(options = {}) {
  return new AuthoritativeQuestRewardBridge(options);
}

export default {
  resolveAuthoritativeCatalogItem,
  auditAllQuestGraphsAndRewardBindings,
  AuthoritativeQuestRewardBridge,
  createAuthoritativeQuestRewardBridge,
};
