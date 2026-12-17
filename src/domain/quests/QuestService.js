/**
 * @file src/domain/quests/QuestService.js
 * Authoritative multi-stage quest state machine and atomic idempotent reward claim service
 * (contractVersion = 1, remediating Astra P0-4 in W8-B6-09).
 *
 * Lifecycle closed loop:
 *   acceptQuest -> applyEvent (kill / pickup / reach / talk / interact) -> stage advance
 *   -> READY_TO_TURN_IN -> turnInAndClaimReward -> serialize / restore.
 *
 * Astra P0-4 Remediation Guarantees:
 * 1. Never flattens rare / unique rewards (`rareRewards`, `uniqueItems`) into stackable `{ id, quantity }`.
 * 2. World-unique 4-player anti-farming via `computeRewardClaimKey({ scope: 'world' })` pinned to
 *    `__WORLD_SCOPE__:${worldId}` (swapping passports or 4 players clicking simultaneously mints 1 entity).
 * 3. Atomic Commit-After-Delivery: permanent claim locks and `COMPLETED` status commit ONLY after
 *    `RewardGrantService` / `InventoryService` / `ClaimBox` / `onDispatchRewardSettlement` succeed.
 *    If external settlement fails without ClaimBox fallback, rolls back cleanly with zero item loss.
 */

import { QuestJournal } from './QuestJournal.js';
import { CONTRACT_VERSION, validateTextHygiene } from '../../contracts/validators.js';
import {
  computeRewardClaimKey,
  createInstanceId,
  isValidIdentityId
} from '../../core/IdentityIds.js';
import {
  ensureCanonicalEncounterId,
  resolveGrantAndClaimKeyScope
} from '../rewards/RewardGrantService.js';

const KILL_EVENT_TYPES = new Set([
  'kill',
  'defeat',
  'enemy_killed',
  'monster_slain',
  'unit_defeated',
  'combat/unit_defeated'
]);

const PICKUP_EVENT_TYPES = new Set([
  'pickup',
  'collect',
  'loot',
  'item_acquired',
  'item_picked_up',
  'inventory/item_added',
  'inventory/transferred'
]);

const REACH_EVENT_TYPES = new Set([
  'reach',
  'arrive',
  'enter_area',
  'location_reached',
  'zone_entered',
  'spatial/entered_zone',
  'spatial/arrived'
]);

const TALK_EVENT_TYPES = new Set([
  'talk',
  'dialogue',
  'speak',
  'npc_talked',
  'dialogue/choice_selected',
  'dialogue/topic_selected',
  'dialogue/completed'
]);

const INTERACT_EVENT_TYPES = new Set([
  'interact',
  'inspect',
  'examine',
  'use_prop',
  'interaction/completed'
]);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeText(raw, fallback = '') {
  if (typeof raw !== 'string') return fallback;
  return raw.replace(/\s\u00b7|\u00b7\s/g, ' - ').trim() || fallback;
}

function deepCloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
    return Object.freeze(value);
  }
  const proto = Object.getPrototypeOf(value);
  if (proto === Object.prototype || proto === null) {
    for (const key of Object.keys(value)) {
      deepFreeze(value[key], seen);
    }
    return Object.freeze(value);
  }
  return Object.freeze(value);
}

export function normalizeObjectiveKind(rawType) {
  const t = String(rawType || '').trim().toLowerCase();
  if (KILL_EVENT_TYPES.has(t)) return 'kill';
  if (PICKUP_EVENT_TYPES.has(t)) return 'pickup';
  if (REACH_EVENT_TYPES.has(t)) return 'reach';
  if (TALK_EVENT_TYPES.has(t)) return 'talk';
  if (INTERACT_EVENT_TYPES.has(t)) return 'interact';
  return t || 'custom';
}

function isUniqueItemEntrySpec(it) {
  if (!isPlainObject(it)) return false;
  return Boolean(
    it.unique === true ||
      isNonEmptyString(it.instanceId) ||
      it.provenanceEligible === true ||
      isPlainObject(it.provenance) ||
      (Array.isArray(it.mechanicAffixIds) && it.mechanicAffixIds.length > 0) ||
      (Array.isArray(it.affixIds) && it.affixIds.length > 0) ||
      isNonEmptyString(it.binding) ||
      typeof it.durability === 'number' ||
      isPlainObject(it.dyeChannels) ||
      isPlainObject(it.metadata)
  );
}

function normalizeRareRewardEntry(rawEntry, idx) {
  if (typeof rawEntry === 'string' && rawEntry.trim()) {
    const id = rawEntry.trim();
    return {
      rewardDefinitionId: id,
      rewardSlotId: `slot_${idx + 1}_${id}`,
      grantScope: null,
      witnessCommemorativeRewardId: null,
      mechanicAffixIds: [],
      sourceLocationKey: null,
      sourceQuestNameKey: null
    };
  }
  if (!isPlainObject(rawEntry)) return null;
  const defId = String(rawEntry.rewardDefinitionId || rawEntry.rewardId || '').trim();
  if (!defId) return null;
  return {
    rewardDefinitionId: defId,
    rewardSlotId: isNonEmptyString(rawEntry.rewardSlotId)
      ? rawEntry.rewardSlotId.trim()
      : `slot_${idx + 1}_${defId}`,
    grantScope: isNonEmptyString(rawEntry.grantScope || rawEntry.uniqueScope)
      ? String(rawEntry.grantScope || rawEntry.uniqueScope).trim()
      : null,
    witnessCommemorativeRewardId: isNonEmptyString(rawEntry.witnessCommemorativeRewardId)
      ? rawEntry.witnessCommemorativeRewardId.trim()
      : null,
    mechanicAffixIds: Array.isArray(rawEntry.mechanicAffixIds)
      ? rawEntry.mechanicAffixIds.filter(isNonEmptyString).map((s) => s.trim())
      : [],
    sourceLocationKey: isNonEmptyString(rawEntry.sourceLocationKey)
      ? rawEntry.sourceLocationKey.trim()
      : null,
    sourceQuestNameKey: isNonEmptyString(rawEntry.sourceQuestNameKey)
      ? rawEntry.sourceQuestNameKey.trim()
      : null
  };
}

export function normalizeRewardSpec(rawReward = {}) {
  if (!isPlainObject(rawReward)) {
    return {
      goldGp: 0,
      xp: 0,
      items: [],
      uniqueItems: [],
      rareRewards: [],
      worldFlags: [],
      factionDeltas: {}
    };
  }
  const goldGp = Math.max(0, Number(rawReward.goldGp ?? rawReward.goldReward ?? 0) || 0);
  const xp = Math.max(0, Math.round(Number(rawReward.xp ?? rawReward.xpReward ?? 0) || 0));
  const rawItems = Array.isArray(rawReward.items)
    ? rawReward.items
    : isNonEmptyString(rawReward.itemRewardId)
      ? [{ id: rawReward.itemRewardId, quantity: 1 }]
      : [];

  const items = [];
  const uniqueItems = [];
  const rareRewards = [];

  for (let idx = 0; idx < rawItems.length; idx += 1) {
    const it = rawItems[idx];
    if (typeof it === 'string' && it.trim()) {
      items.push({ id: it.trim(), quantity: 1 });
      continue;
    }
    if (!isPlainObject(it)) continue;

    // Promote catalog-backed rare rewards directly to rareRewards (never flatten into stackable scroll!)
    if (isNonEmptyString(it.rewardDefinitionId || it.rewardId)) {
      const rareSpec = normalizeRareRewardEntry(it, rareRewards.length);
      if (rareSpec) rareRewards.push(rareSpec);
      continue;
    }

    const baseId = String(it.id || it.itemId || it.definitionId || '').trim();
    if (!baseId) continue;

    if (isUniqueItemEntrySpec(it)) {
      const clonedUnique = deepCloneJson(it);
      clonedUnique.id = baseId;
      clonedUnique.definitionId = baseId;
      clonedUnique.quantity = 1;
      uniqueItems.push(clonedUnique);
    } else {
      items.push({
        id: baseId,
        quantity: Math.max(1, Math.round(Number(it.quantity ?? it.qty ?? 1) || 1))
      });
    }
  }

  if (Array.isArray(rawReward.uniqueItems)) {
    for (const uit of rawReward.uniqueItems) {
      if (!isPlainObject(uit)) continue;
      const baseId = String(uit.id || uit.itemId || uit.definitionId || '').trim();
      if (!baseId) continue;
      const cloned = deepCloneJson(uit);
      cloned.id = baseId;
      cloned.definitionId = baseId;
      cloned.quantity = 1;
      uniqueItems.push(cloned);
    }
  }

  const rawRareList = Array.isArray(rawReward.rareRewards)
    ? rawReward.rareRewards
    : isNonEmptyString(rawReward.rewardDefinitionId || rawReward.rewardId)
      ? [rawReward]
      : [];
  for (let i = 0; i < rawRareList.length; i += 1) {
    const norm = normalizeRareRewardEntry(rawRareList[i], rareRewards.length);
    if (norm) rareRewards.push(norm);
  }

  const worldFlags = Array.isArray(rawReward.worldFlags || rawReward.setWorldFlags)
    ? (rawReward.worldFlags || rawReward.setWorldFlags).filter(isNonEmptyString).map((s) => s.trim())
    : [];
  const factionDeltas = {};
  if (isPlainObject(rawReward.factionDeltas)) {
    for (const [fId, delta] of Object.entries(rawReward.factionDeltas)) {
      if (isNonEmptyString(fId) && Number.isFinite(Number(delta))) {
        factionDeltas[fId.trim()] = Number(delta);
      }
    }
  }

  return {
    goldGp,
    xp,
    items,
    uniqueItems,
    rareRewards,
    worldFlags,
    factionDeltas
  };
}

function normalizeQuestDefinition(rawDef) {
  if (!isPlainObject(rawDef) && !(rawDef && typeof rawDef === 'object')) {
    throw new TypeError('Quest definition must be an object');
  }
  const questId = String(rawDef.id || rawDef.questId || '').trim();
  if (!questId) {
    throw new Error('Quest definition requires a non-empty id or questId');
  }

  const rawStages =
    Array.isArray(rawDef.stages) && rawDef.stages.length > 0
      ? rawDef.stages
      : [
          {
            id: 'stage_final',
            title: rawDef.title || rawDef.name || questId,
            objectives: Array.isArray(rawDef.objectives) ? rawDef.objectives : [],
            rewards: rawDef.stageRewards || null
          }
        ];

  const stages = rawStages.map((st, stageIdx) => {
    const stageId = isNonEmptyString(st.id) ? st.id.trim() : `stage_${stageIdx + 1}`;
    const nextDefault = stageIdx < rawStages.length - 1
      ? (isNonEmptyString(rawStages[stageIdx + 1].id)
          ? rawStages[stageIdx + 1].id.trim()
          : `stage_${stageIdx + 2}`)
      : null;
    const nextStageId =
      st.nextStageId !== undefined
        ? (isNonEmptyString(st.nextStageId) ? st.nextStageId.trim() : null)
        : nextDefault;

    let rawObjectives = Array.isArray(st.objectives) ? st.objectives : [];
    // Adapt QuestChainGraphBase stages (choices-based stages) if no explicit objectives array
    if (rawObjectives.length === 0 && Array.isArray(st.choices) && st.choices.length > 0) {
      rawObjectives = [
        {
          id: `${stageId}_dialogue_choice`,
          type: 'talk',
          targetId: st.npcSpeaker || stageId,
          acceptedChoiceIds: st.choices.map((c) => c.id).filter(isNonEmptyString),
          requiredCount: 1,
          description: sanitizeText(st.hudTrackerSummaryZh || st.title || stageId)
        }
      ];
    }

    const objectives = rawObjectives.map((obj, objIdx) => {
      const objId = isNonEmptyString(obj.id) ? obj.id.trim() : `${stageId}_obj_${objIdx + 1}`;
      const rawTarget =
        obj.targetId ??
        obj.enemyId ??
        obj.archetypeId ??
        obj.itemId ??
        obj.locationId ??
        obj.zoneId ??
        obj.npcId ??
        '*';
      return {
        id: objId,
        type: normalizeObjectiveKind(obj.type || obj.kind || 'custom'),
        rawEventType: isNonEmptyString(obj.eventType) ? obj.eventType.trim() : null,
        targetId: String(rawTarget).trim(),
        acceptedChoiceIds: Array.isArray(obj.acceptedChoiceIds) ? [...obj.acceptedChoiceIds] : null,
        requiredCount: Math.max(1, Math.round(Number(obj.requiredCount ?? obj.count ?? 1) || 1)),
        optional: Boolean(obj.optional),
        description: sanitizeText(obj.description || obj.label || objId, objId)
      };
    });

    return {
      id: stageId,
      title: sanitizeText(st.title || stageId, stageId),
      nextStageId,
      turnInNpcId: isNonEmptyString(st.turnInNpcId) ? st.turnInNpcId.trim() : null,
      objectives,
      rewards: st.rewards ? normalizeRewardSpec(st.rewards) : null
    };
  });

  const startStageId = isNonEmptyString(rawDef.startStageId)
    ? rawDef.startStageId.trim()
    : stages[0].id;

  const normalized = {
    id: questId,
    title: sanitizeText(rawDef.title || rawDef.name || questId, questId),
    ...publicQuestFields(rawDef),
    turnInNpcId: isNonEmptyString(rawDef.turnInNpcId) ? rawDef.turnInNpcId.trim() : null,
    prerequisiteFlags: Array.isArray(rawDef.prerequisiteFlags)
      ? rawDef.prerequisiteFlags.filter(isNonEmptyString).map((f) => f.trim())
      : [],
    startStageId,
    stages,
    rewards: normalizeRewardSpec(rawDef.rewards || rawDef.questRewardSummary || {})
  };

  const hygiene = validateTextHygiene(normalized, `quest.${questId}`);
  if (!hygiene.ok) {
    throw new Error(`Quest definition "${questId}" failed text hygiene: ${hygiene.errors[0].message}`);
  }
  return normalized;
}

function publicQuestFields(source) {
  const keys = ['topology', 'seriesId', 'seriesTitleZh', 'chapterIndex', 'totalChapters', 'urgencyLabelZh', 'deadlineHour'];
  return Object.fromEntries(keys.filter(k => typeof source[k] === 'string' || Number.isFinite(source[k])).map(k => [k, source[k]]));
}

export class QuestService {
  /**
   * @param {object} [options]
   * @param {Array<object>} [options.quests=[]]
   * @param {import('../../core/CommandBus.js').CommandBus | null} [options.commandBus=null]
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {string} [options.sessionId='default']
   * @param {number} [options.initialRevision=0]
   * @param {Record<string, boolean>} [options.worldFlags={}]
   * @param {boolean} [options.autoSubscribeEvents=true]
   * @param {(settlement: object) => unknown} [options.onDispatchRewardSettlement=null]
   * @param {import('../rewards/RewardGrantService.js').RewardGrantService | null} [options.rewardGrantService=null]
   * @param {import('../inventory/InventoryService.js').InventoryService | null} [options.inventoryService=null]
   * @param {import('../rewards/ClaimBoxService.js').ClaimBoxService | null} [options.claimBoxService=null]
   * @param {string | null} [options.worldId=null]
   * @param {string} [options.worldName='晨星四国大陆']
   * @param {string} [options.worldSeed='CINDER-7042-CROWN']
   * @param {string} [options.ownerTag='QuestService']
   */
  constructor(options = {}) {
    this._sessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId
      : (options.commandBus?.sessionId || options.eventBus?.sessionId || 'default');
    this._commandBus = options.commandBus ?? null;
    this._eventBus = options.eventBus ?? null;
    this._ownerTag = isNonEmptyString(options.ownerTag) ? options.ownerTag : 'QuestService';
    this._onDispatchRewardSettlement =
      typeof options.onDispatchRewardSettlement === 'function' ? options.onDispatchRewardSettlement : null;

    this._rewardGrantService = options.rewardGrantService ?? null;
    this._inventoryService = options.inventoryService ?? null;
    this._claimBoxService =
      options.claimBoxService ?? (this._rewardGrantService?.claimBoxService || null);
    this._worldId = isValidIdentityId(options.worldId, 'world') ? options.worldId : null;
    this._worldName = sanitizeText(options.worldName, '晨星四国大陆');
    this._worldSeed = isNonEmptyString(options.worldSeed)
      ? options.worldSeed.trim()
      : 'CINDER-7042-CROWN';

    this._revision =
      typeof options.initialRevision === 'number' && Number.isInteger(options.initialRevision) && options.initialRevision >= 0
        ? options.initialRevision
        : (typeof this._commandBus?.getRevision === 'function' ? this._commandBus.getRevision() : 0);
    this._eventSequence = 0;

    /** @type {Map<string, object>} */
    this._definitions = new Map();
    /** @type {Map<string, object>} */
    this._questStates = new Map();
    this.journal = new QuestJournal();
    /** @type {Map<string, object>} */
    this._claimedRewardLocks = new Map();
    /** @type {Map<string, object>} claimKey -> lockRecord */
    this._scopedClaimKeyLocks = new Map();
    /** @type {Map<string, Readonly<object>>} */
    this._commandReceipts = new Map();
    /** @type {Set<string>} */
    this._processedEventIds = new Set();

    this._worldFlags = isPlainObject(options.worldFlags) ? { ...options.worldFlags } : {};
    this._rewardGrantLedger = [];
    this._deferredPublishStack = [];
    this._disposed = false;

    if (Array.isArray(options.quests)) {
      this.registerQuests(options.quests);
    }

    if (this._commandBus) {
      this._registerCommandHandlers(this._commandBus);
    }

    if (this._eventBus && options.autoSubscribeEvents !== false) {
      this._subscribeWorldEvents(this._eventBus);
    }
  }

  get sessionId() {
    return this._sessionId;
  }

  get disposed() {
    return this._disposed;
  }

  getRevision() {
    if (this._commandBus && typeof this._commandBus.getRevision === 'function') {
      this._revision = Math.max(this._revision, this._commandBus.getRevision());
    }
    return this._revision;
  }

  getRewardGrantCount(questId = null, rewardStageId = null) {
    return this._rewardGrantLedger.filter((entry) => {
      if (questId && entry.questId !== questId) return false;
      if (rewardStageId && entry.rewardStageId !== rewardStageId) return false;
      return true;
    }).length;
  }

  getRewardGrantLedger() {
    return deepFreeze(this._rewardGrantLedger.map((e) => deepCloneJson(e)));
  }

  hasClaimedReward(questId, rewardStageId = 'final', options = {}) {
    if (isNonEmptyString(options?.claimKey)) {
      return this._scopedClaimKeyLocks.has(options.claimKey.trim());
    }
    const key = this._makeClaimLockKey(questId, rewardStageId);
    return this._claimedRewardLocks.has(key);
  }

  registerQuest(questDef) {
    const normalized = normalizeQuestDefinition(questDef);
    this._definitions.set(normalized.id, normalized);
    return normalized;
  }

  registerQuests(questDefs = []) {
    for (const q of questDefs) {
      this.registerQuest(q);
    }
    return this._definitions.size;
  }

  getQuestDefinition(questId) {
    return this._definitions.get(questId) || null;
  }

  getQuestState(questId) {
    const st = this._questStates.get(questId);
    if (!st) return null;
    return deepFreeze(deepCloneJson(st));
  }

  listQuests(statusFilter = null) {
    const out = [];
    for (const st of this._questStates.values()) {
      if (!statusFilter || st.status === statusFilter) {
        out.push(deepCloneJson(st));
      }
    }
    return deepFreeze(out);
  }

  listJournalByCategory() {
    return this.journal.listJournalByCategory();
  }

  /** Close an accepted quest without completing objectives or creating reward locks. */
  expireQuest(questId, actorId, expiredAtHour) {
    const state = this._questStates.get(questId);
    if (state?.status !== 'ACTIVE' || state.acceptedByActorId !== actorId || !Number.isFinite(expiredAtHour)) return false;
    state.status = 'EXPIRED';
    state.expiredAtHour = expiredAtHour;
    this.journal.close(questId, 'expired', {closedHour:expiredAtHour});
    state.expiredAtRevision = this._advanceRevision();
    return true;
  }

  isPersonalQuest(id) {
    if (this._questStates.get(id)?.personal) return true;
    for (const row of this.journal.rows.values()) if (row.instance===id) return true;
    return this.journal.archive.some(row=>row.instance===id);
  }

  setWorldFlag(flagKey, value = true, personalQuestId) {
    if (isNonEmptyString(flagKey)) {
      this._worldFlags[flagKey.trim()] = Boolean(value);
      const owner=this._questStates.get(personalQuestId);
      if (owner?.personal) {
        owner.personalFlags??=[];
        if (!owner.personalFlags.includes(flagKey.trim())) owner.personalFlags.push(flagKey.trim());
      }
    }
  }

  getWorldFlags() {
    return Object.freeze({ ...this._worldFlags });
  }

  _makeClaimLockKey(questId, rewardStageId) {
    return `${String(questId || '').trim()}::${String(rewardStageId || 'final').trim()}`;
  }

  _advanceRevision() {
    this._revision = this.getRevision() + 1;
    return this._revision;
  }

  _nextEventSequence() {
    const busSeq =
      this._eventBus && typeof this._eventBus.getLastSequence === 'function'
        ? this._eventBus.getLastSequence()
        : 0;
    this._eventSequence = Math.max(this._eventSequence, busSeq) + 1;
    return this._eventSequence;
  }

  _createDomainEvent(type, payload, meta = {}) {
    const sequence = this._nextEventSequence();
    const revision = Number.isInteger(meta.revision) ? meta.revision : this.getRevision();
    const cmdTag = isNonEmptyString(meta.causedByCommandId) ? meta.causedByCommandId : 'direct';
    return {
      eventId: `evt_quest_${this._sessionId}_${cmdTag}_${sequence}`,
      type,
      category: 'quest',
      sessionId: this._sessionId,
      sequence,
      revision,
      timestampMs: Date.now(),
      causedByCommandId: isNonEmptyString(meta.causedByCommandId) ? meta.causedByCommandId : null,
      actorId: isNonEmptyString(meta.actorId) ? meta.actorId : 'player',
      payload: payload !== undefined ? payload : {}
    };
  }

  _publishDirectEventsNow(events) {
    if (!this._eventBus || this._eventBus.disposed || !Array.isArray(events) || events.length === 0) {
      return;
    }
    if (typeof this._eventBus.publishBatch === 'function') {
      this._eventBus.publishBatch(events);
    } else if (typeof this._eventBus.publish === 'function') {
      for (const ev of events) {
        this._eventBus.publish(ev);
      }
    }
  }

  _publishDirectEvents(events) {
    if (!Array.isArray(events) || events.length === 0) {
      return;
    }
    const run = () => this._publishDirectEventsNow(events);
    if (this._deferredPublishStack.length > 0) {
      const frame = this._deferredPublishStack[this._deferredPublishStack.length - 1];
      frame.entries.push({
        order: frame.nextOrder ? frame.nextOrder() : frame.entries.length,
        run
      });
      return;
    }
    run();
  }

  _discardDeferredFrame(frame) {
    if (!frame || frame.released) return;
    const idx = this._deferredPublishStack.indexOf(frame);
    if (idx >= 0) {
      const removed = this._deferredPublishStack.splice(idx);
      for (let i = 0; i < removed.length; i += 1) {
        removed[i].released = true;
      }
    } else {
      frame.released = true;
    }
  }

  _commitDeferredFrame(frame) {
    if (!frame || frame.released) return;
    frame.released = true;
    const idx = this._deferredPublishStack.indexOf(frame);
    if (idx < 0) return;
    this._deferredPublishStack.splice(idx, 1);
    if (this._deferredPublishStack.length > 0) {
      const target = idx > 0 ? this._deferredPublishStack[idx - 1] : this._deferredPublishStack[0];
      if (idx > 0) {
        for (let i = 0; i < frame.entries.length; i += 1) {
          target.entries.push(frame.entries[i]);
        }
      } else if (frame.entries.length > 0) {
        target.entries.unshift(...frame.entries);
      }
      return;
    }
    if (Array.isArray(frame.sink)) {
      for (let i = 0; i < frame.entries.length; i += 1) {
        frame.sink.push(frame.entries[i]);
      }
      return;
    }
    for (let i = 0; i < frame.entries.length; i += 1) {
      try {
        frame.entries[i].run();
      } catch (err) {
        if (typeof frame.onError === 'function') {
          try {
            frame.onError(err);
          } catch {
            // Isolate listener error handler failures after commit
          }
        }
      }
    }
  }

  _makeSuccessResult(commandId, committedRevision, events, data, isReplay = false) {
    return deepFreeze({
      contractVersion: CONTRACT_VERSION,
      commandId: isNonEmptyString(commandId) ? commandId : `cmd_quest_${committedRevision}`,
      ok: true,
      committedRevision,
      events,
      ...(isReplay ? { idempotentReplay: true } : {}),
      data
    });
  }

  _makeFailureResult(commandId, code, message, extraData = undefined) {
    const res = {
      contractVersion: CONTRACT_VERSION,
      commandId: isNonEmptyString(commandId) ? commandId : 'cmd_quest_rejected',
      ok: false,
      code: isNonEmptyString(code) ? code : 'INVALID_COMMAND',
      message: sanitizeText(message, '任务命令执行失败。'),
      recoverable: true,
      committedRevision: this.getRevision(),
      events: []
    };
    if (extraData !== undefined) {
      res.data = extraData;
    }
    return deepFreeze(res);
  }

  _registerCommandHandlers(bus) {
    const registerSafe = (type, fn) => {
      if (typeof bus.hasHandler === 'function' && bus.hasHandler(type)) return;
      bus.registerHandler(type, fn, this._ownerTag);
    };

    registerSafe('quest/accept', (cmd) => this._acceptQuestInternal(cmd, { viaCommandBus: true }));
    registerSafe('quest.accept', (cmd) => this._acceptQuestInternal(cmd, { viaCommandBus: true }));
    registerSafe('quest/apply-event', (cmd) => this._applyEventInternal(cmd, { viaCommandBus: true }));
    registerSafe('quest.applyEvent', (cmd) => this._applyEventInternal(cmd, { viaCommandBus: true }));
    registerSafe('quest/turn-in', (cmd) => this._turnInInternal(cmd, { viaCommandBus: true }));
    registerSafe('quest/claim-reward', (cmd) => this._turnInInternal(cmd, { viaCommandBus: true }));
    registerSafe('quest.turnInAndClaimReward', (cmd) => this._turnInInternal(cmd, { viaCommandBus: true }));
  }

  _subscribeWorldEvents(eventBus) {
    const watchedTypes = [
      'combat/unit_defeated',
      'inventory/item_added',
      'inventory/transferred',
      'spatial/entered_zone',
      'spatial/arrived',
      'dialogue/choice_selected',
      'dialogue/topic_selected',
      'interaction/completed'
    ];
    for (const evType of watchedTypes) {
      eventBus.subscribe(
        evType,
        (event) => {
          if (this._disposed) return;
          if (!event || event.category === 'quest') return;
          this.applyEvent(event);
        },
        this._ownerTag
      );
    }
  }

  _unpackCommand(commandOrReq, fallbackPrefix) {
    if (!isPlainObject(commandOrReq)) {
      return {
        commandId: null,
        generatedCommandId: `${fallbackPrefix}_${this.getRevision() + 1}`,
        actorId: 'player',
        payload: {}
      };
    }
    const isEnvelope =
      isPlainObject(commandOrReq.payload) &&
      (typeof commandOrReq.type === 'string' || commandOrReq.contractVersion !== undefined) &&
      !('questId' in commandOrReq) &&
      !('eventId' in commandOrReq);
    const payload = isEnvelope ? commandOrReq.payload : commandOrReq;
    const explicitCmdId = isNonEmptyString(commandOrReq.commandId)
      ? commandOrReq.commandId.trim()
      : isNonEmptyString(payload.commandId)
        ? payload.commandId.trim()
        : null;
    const actorId = isNonEmptyString(commandOrReq.actorId)
      ? commandOrReq.actorId.trim()
      : isNonEmptyString(payload.actorId)
        ? payload.actorId.trim()
        : 'player';
    return {
      commandId: explicitCmdId,
      generatedCommandId: explicitCmdId || `${fallbackPrefix}_${this.getRevision() + 1}`,
      actorId,
      payload
    };
  }

  _buildStageRuntimeObjectives(stageDef) {
    const map = {};
    for (const obj of stageDef.objectives) {
      map[obj.id] = {
        id: obj.id,
        type: obj.type,
        targetId: obj.targetId,
        requiredCount: obj.requiredCount,
        currentCount: 0,
        optional: obj.optional,
        completed: false,
        description: obj.description
      };
    }
    return map;
  }

  _areStageRequiredObjectivesComplete(stageDef, objectiveProgressMap) {
    for (const obj of stageDef.objectives) {
      if (obj.optional) continue;
      const prog = objectiveProgressMap[obj.id];
      if (!prog || prog.currentCount < obj.requiredCount) {
        return false;
      }
    }
    return true;
  }

  /**
   * Accept a quest and initialize its stage and objective tracking state.
   */
  acceptQuest(commandOrReq) {
    const { commandId } = this._unpackCommand(commandOrReq, 'cmd_accept');
    if (commandId && this._commandReceipts.has(commandId)) {
      const prev = this._commandReceipts.get(commandId);
      return prev.ok
        ? this._makeSuccessResult(commandId, prev.committedRevision, prev.events, prev.data, true)
        : prev;
    }
    return this._acceptQuestInternal(commandOrReq, { viaCommandBus: false });
  }

  _acceptQuestInternal(commandOrReq, { viaCommandBus = false } = {}) {
    const { commandId, generatedCommandId, actorId, payload } = this._unpackCommand(
      commandOrReq,
      'cmd_accept'
    );
    if (commandId && this._commandReceipts.has(commandId)) {
      return this._commandReceipts.get(commandId);
    }

    if (isPlainObject(payload.questDef)) {
      this.registerQuest(payload.questDef);
    } else if (Array.isArray(payload.stages) && isNonEmptyString(payload.questId || payload.id)) {
      this.registerQuest(payload);
    }

    const questId = String(payload.questId || payload.id || payload.questDef?.id || '').trim();
    if (!questId) {
      const fail = this._makeFailureResult(generatedCommandId, 'INVALID_COMMAND', '缺少任务标识 questId。');
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    const def = this._definitions.get(questId);
    if (!def) {
      const fail = this._makeFailureResult(generatedCommandId, 'NOT_FOUND', `未注册的任务定义：${questId}。`);
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    const existing = this._questStates.get(questId);
    if (existing) {
      const code = existing.status === 'COMPLETED' ? 'QUEST_ALREADY_COMPLETED' : 'QUEST_ALREADY_ACCEPTED';
      const fail = this._makeFailureResult(
        generatedCommandId,
        code,
        `任务 ${def.title} 当前已处于 ${existing.status} 状态。`
      );
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    if (!payload.ignorePrerequisites && def.prerequisiteFlags.length > 0) {
      const missing = def.prerequisiteFlags.filter((f) => !this._worldFlags[f]);
      if (missing.length > 0) {
        const fail = this._makeFailureResult(
          generatedCommandId,
          'PREREQUISITES_NOT_MET',
          `尚未满足任务前置条件：${missing.join('、')}。`
        );
        if (commandId) this._commandReceipts.set(commandId, fail);
        return fail;
      }
    }

    const firstStage = def.stages.find((s) => s.id === def.startStageId) || def.stages[0];
    const stageObjectives = this._buildStageRuntimeObjectives(firstStage);
    const immediatelyReady =
      !firstStage.nextStageId && this._areStageRequiredObjectivesComplete(firstStage, stageObjectives);

    const nextRev = this._advanceRevision();
    const state = {
      questId: def.id,
      title: def.title,
      ...publicQuestFields(def),
      ...(def.stages.some(s=>s.objectives.some(o=>o.rawEventType?.startsWith('seed/'))) ? {personal:true} : {}),
      status: immediatelyReady ? 'READY_TO_TURN_IN' : 'ACTIVE',
      currentStageId: firstStage.id,
      visitedStageIds: [firstStage.id],
      completedStageIds: immediatelyReady ? [firstStage.id] : [],
      claimedRewardStageIds: [],
      objectivesByStage: {
        [firstStage.id]: stageObjectives
      },
      acceptedByActorId: actorId,
      acceptedAtRevision: nextRev,
      completedAtRevision: null
    };
    this._questStates.set(def.id, state);

    const events = [
      this._createDomainEvent(
        'quest/accepted',
        {
          questId: def.id,
          title: def.title,
          currentStageId: state.currentStageId,
          status: state.status
        },
        {
          revision: nextRev,
          causedByCommandId: generatedCommandId,
          actorId
        }
      )
    ];

    if (immediatelyReady) {
      events.push(
        this._createDomainEvent(
          'quest/ready_to_turn_in',
          {
            questId: def.id,
            stageId: firstStage.id
          },
          {
            revision: nextRev,
            causedByCommandId: generatedCommandId,
            actorId
          }
        )
      );
    }

    const result = this._makeSuccessResult(generatedCommandId, nextRev, events, {
      questId: def.id,
      status: state.status,
      currentStageId: state.currentStageId,
      questState: deepCloneJson(state)
    });

    if (commandId) {
      this._commandReceipts.set(commandId, result);
    }
    if (!viaCommandBus) {
      this._publishDirectEvents(result.events);
    }
    return result;
  }

  _doesEventMatchObjective(objDef, eventKind, rawEventType, eventPayload) {
    if (objDef.rawEventType && objDef.rawEventType !== rawEventType) {
      return false;
    }
    if (!objDef.rawEventType && objDef.type !== 'custom' && objDef.type !== eventKind) {
      return false;
    }
    if (objDef.type === 'custom' && !objDef.rawEventType) {
      const normRaw = String(rawEventType || '').trim().toLowerCase();
      const normCustom = String(objDef.id || '').trim().toLowerCase();
      if (normRaw !== normCustom && normRaw !== objDef.targetId.toLowerCase()) {
        return false;
      }
    }

    if (Array.isArray(objDef.acceptedChoiceIds) && objDef.acceptedChoiceIds.length > 0) {
      const chosen = String(eventPayload?.choiceId || eventPayload?.topicChipId || '').trim();
      if (chosen && objDef.acceptedChoiceIds.includes(chosen)) {
        return true;
      }
    }

    if (!objDef.targetId || objDef.targetId === '*') {
      return true;
    }

    const candidateValues = [
      eventPayload?.targetId,
      eventPayload?.enemyId,
      eventPayload?.unitId,
      eventPayload?.archetypeId,
      eventPayload?.speciesId,
      eventPayload?.itemId,
      eventPayload?.id,
      eventPayload?.locationId,
      eventPayload?.zoneId,
      eventPayload?.settlementId,
      eventPayload?.npcId,
      eventPayload?.entityId,
      eventPayload?.choiceId
    ]
      .filter(isNonEmptyString)
      .map((v) => v.trim());

    if (Array.isArray(eventPayload?.tags)) {
      for (const tag of eventPayload.tags) {
        if (isNonEmptyString(tag)) candidateValues.push(tag.trim());
      }
    }

    return candidateValues.includes(objDef.targetId);
  }

  /**
   * Apply a world gameplay event (kill, pickup, reach, talk, interact) to advance
   * active quest objectives and transition stages.
   */
  applyEvent(eventOrCommand) {
    const isCommandEnvelope =
      isPlainObject(eventOrCommand) &&
      (eventOrCommand.type === 'quest/apply-event' || eventOrCommand.type === 'quest.applyEvent') &&
      isPlainObject(eventOrCommand.payload);
    const cmdId = isCommandEnvelope && isNonEmptyString(eventOrCommand.commandId)
      ? eventOrCommand.commandId.trim()
      : isPlainObject(eventOrCommand) && isNonEmptyString(eventOrCommand.commandId)
        ? eventOrCommand.commandId.trim()
        : null;

    if (cmdId && this._commandReceipts.has(cmdId)) {
      const prev = this._commandReceipts.get(cmdId);
      return prev.ok
        ? this._makeSuccessResult(cmdId, prev.committedRevision, prev.events, prev.data, true)
        : prev;
    }
    return this._applyEventInternal(eventOrCommand, { viaCommandBus: false });
  }

  _applyEventInternal(eventOrCommand, { viaCommandBus = false } = {}) {
    if (!isPlainObject(eventOrCommand)) {
      return this._makeFailureResult('cmd_apply_invalid', 'INVALID_COMMAND', '事件对象无效。');
    }

    const isCommandEnvelope =
      (eventOrCommand.type === 'quest/apply-event' || eventOrCommand.type === 'quest.applyEvent') &&
      isPlainObject(eventOrCommand.payload);
    const commandId = isNonEmptyString(eventOrCommand.commandId)
      ? eventOrCommand.commandId.trim()
      : null;
    const rawEvent = isCommandEnvelope
      ? (isPlainObject(eventOrCommand.payload.event) ? eventOrCommand.payload.event : eventOrCommand.payload)
      : eventOrCommand;

    if (commandId && this._commandReceipts.has(commandId)) {
      return this._commandReceipts.get(commandId);
    }

    const eventId = isNonEmptyString(rawEvent.eventId) ? rawEvent.eventId.trim() : null;
    const rawType = String(rawEvent.type || rawEvent.kind || '').trim();
    if (!rawType) {
      const fail = this._makeFailureResult(
        commandId || 'cmd_apply_missing_type',
        'INVALID_COMMAND',
        '事件缺少 type 类型字段。'
      );
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    const actorId = isNonEmptyString(rawEvent.actorId)
      ? rawEvent.actorId.trim()
      : isNonEmptyString(eventOrCommand.actorId)
        ? eventOrCommand.actorId.trim()
        : 'player';

    // Event-level idempotency: duplicate delivery of an already-processed eventId is a clean no-op
    if (eventId && this._processedEventIds.has(eventId)) {
      const noopRes = this._makeSuccessResult(
        commandId || `cmd_evt_dup_${eventId}`,
        this.getRevision(),
        [],
        {
          duplicateEventIgnored: true,
          matchedQuestIds: [],
          objectiveUpdates: [],
          stageTransitions: [],
          readyQuestIds: []
        },
        true
      );
      if (commandId) this._commandReceipts.set(commandId, noopRes);
      return noopRes;
    }

    const eventKind = normalizeObjectiveKind(rawType);
    const eventPayload = isPlainObject(rawEvent.payload) ? rawEvent.payload : rawEvent;
    const countDelta = Math.max(
      1,
      Math.round(Number(eventPayload.count ?? eventPayload.quantity ?? eventPayload.amount ?? 1) || 1)
    );
    const targetQuestFilter = isNonEmptyString(eventPayload.questId) ? eventPayload.questId.trim() : null;

    if (Array.isArray(eventPayload.setWorldFlags)) {
      for (const fl of eventPayload.setWorldFlags) {
        if (isNonEmptyString(fl)) this._worldFlags[fl.trim()] = true;
      }
    }

    const matchedQuestIds = [];
    const objectiveUpdates = [];
    const stageTransitions = [];
    const readyQuestIds = [];
    const pendingEvents = [];

    for (const [questId, state] of this._questStates.entries()) {
      if (state.status !== 'ACTIVE') continue;
      if (targetQuestFilter && questId !== targetQuestFilter) continue;

      const def = this._definitions.get(questId);
      if (!def) continue;
      const stageDef = def.stages.find((s) => s.id === state.currentStageId);
      if (!stageDef) continue;

      let stageObjProgress = state.objectivesByStage[stageDef.id];
      if (!stageObjProgress) {
        stageObjProgress = this._buildStageRuntimeObjectives(stageDef);
        state.objectivesByStage[stageDef.id] = stageObjProgress;
      }

      let questTouched = false;
      for (const objDef of stageDef.objectives) {
        const prog = stageObjProgress[objDef.id];
        if (!prog || prog.completed) continue;
        if (!this._doesEventMatchObjective(objDef, eventKind, rawType, eventPayload)) continue;

        const prevCount = prog.currentCount;
        prog.currentCount = Math.min(objDef.requiredCount, prevCount + countDelta);
        if (prog.currentCount === prevCount) continue;

        questTouched = true;
        const justCompleted = prog.currentCount >= objDef.requiredCount;
        if (justCompleted) {
          prog.completed = true;
        }

        const updateRec = {
          questId,
          stageId: stageDef.id,
          objectiveId: objDef.id,
          previousCount: prevCount,
          currentCount: prog.currentCount,
          requiredCount: objDef.requiredCount,
          completed: prog.completed
        };
        objectiveUpdates.push(updateRec);

        pendingEvents.push({
          type: 'quest/objective_progressed',
          payload: updateRec
        });
        if (justCompleted) {
          pendingEvents.push({
            type: 'quest/objective_completed',
            payload: {
              questId,
              stageId: stageDef.id,
              objectiveId: objDef.id,
              requiredCount: objDef.requiredCount
            }
          });
        }
      }

      if (!questTouched) continue;
      matchedQuestIds.push(questId);

      // Check stage completion & transition
      if (this._areStageRequiredObjectivesComplete(stageDef, stageObjProgress)) {
        if (!state.completedStageIds.includes(stageDef.id)) {
          state.completedStageIds.push(stageDef.id);
        }

        if (stageDef.nextStageId) {
          const nextStage = def.stages.find((s) => s.id === stageDef.nextStageId);
          if (nextStage) {
            const fromStageId = state.currentStageId;
            state.currentStageId = nextStage.id;
            if (!state.visitedStageIds.includes(nextStage.id)) {
              state.visitedStageIds.push(nextStage.id);
            }
            if (!state.objectivesByStage[nextStage.id]) {
              state.objectivesByStage[nextStage.id] = this._buildStageRuntimeObjectives(nextStage);
            }
            stageTransitions.push({
              questId,
              fromStageId,
              toStageId: nextStage.id
            });
            pendingEvents.push({
              type: 'quest/stage_advanced',
              payload: {
                questId,
                fromStageId,
                toStageId: nextStage.id,
                stageTitle: nextStage.title
              }
            });

            // Handle zero-objective terminal stage if one follows
            if (
              !nextStage.nextStageId &&
              this._areStageRequiredObjectivesComplete(nextStage, state.objectivesByStage[nextStage.id])
            ) {
              state.status = 'READY_TO_TURN_IN';
              readyQuestIds.push(questId);
              pendingEvents.push({
                type: 'quest/ready_to_turn_in',
                payload: { questId, stageId: nextStage.id }
              });
            }
          } else {
            state.status = 'READY_TO_TURN_IN';
            readyQuestIds.push(questId);
            pendingEvents.push({
              type: 'quest/ready_to_turn_in',
              payload: { questId, stageId: stageDef.id }
            });
          }
        } else {
          state.status = 'READY_TO_TURN_IN';
          readyQuestIds.push(questId);
          pendingEvents.push({
            type: 'quest/ready_to_turn_in',
            payload: { questId, stageId: stageDef.id }
          });
        }
      }
    }

    if (eventId) {
      this._processedEventIds.add(eventId);
    }

    const effCmdId = commandId || (eventId ? `cmd_evt_${eventId}` : `cmd_apply_${this.getRevision() + 1}`);
    if (pendingEvents.length === 0) {
      const unchangedRes = this._makeSuccessResult(effCmdId, this.getRevision(), [], {
        matchedQuestIds: [],
        objectiveUpdates: [],
        stageTransitions: [],
        readyQuestIds: []
      });
      if (commandId) this._commandReceipts.set(commandId, unchangedRes);
      return unchangedRes;
    }

    const nextRev = this._advanceRevision();
    const materializedEvents = pendingEvents.map((pe) =>
      this._createDomainEvent(pe.type, pe.payload, {
        revision: nextRev,
        causedByCommandId: effCmdId,
        actorId
      })
    );

    const res = this._makeSuccessResult(effCmdId, nextRev, materializedEvents, {
      matchedQuestIds,
      objectiveUpdates,
      stageTransitions,
      readyQuestIds
    });

    if (commandId) {
      this._commandReceipts.set(commandId, res);
    }
    if (!viaCommandBus) {
      this._publishDirectEvents(res.events);
    }
    return res;
  }

  /**
   * Turn in a completed quest (or completed stage) and claim its reward strictly ONCE.
   *
   * Enforces:
   * - commandId deduplication (replays original receipt without side effects)
   * - world-scoped claimKey lock (`computeRewardClaimKey`) for `world_unique` rewards across
   *   4-player co-op & alt passports, and passport-scoped claimKey for `per_player` rewards
   * - Atomic Commit-After-Delivery: locks are persisted ONLY after domain settlement or ClaimBox
   *   overflow persistence succeeds.
   */
  turnInAndClaimReward(commandOrReq) {
    const { commandId } = this._unpackCommand(commandOrReq, 'cmd_turnin');
    if (commandId && this._commandReceipts.has(commandId)) {
      const prev = this._commandReceipts.get(commandId);
      return prev.ok
        ? this._makeSuccessResult(commandId, prev.committedRevision, prev.events, prev.data, true)
        : prev;
    }
    return this._turnInInternal(commandOrReq, { viaCommandBus: false });
  }

  _turnInInternal(commandOrReq, { viaCommandBus = false } = {}) {
    const { commandId, generatedCommandId, actorId, payload } = this._unpackCommand(
      commandOrReq,
      'cmd_turnin'
    );
    if (commandId && this._commandReceipts.has(commandId)) {
      return this._commandReceipts.get(commandId);
    }

    const questId = String(payload.questId || payload.id || '').trim();
    if (!questId) {
      const fail = this._makeFailureResult(generatedCommandId, 'INVALID_COMMAND', '缺少交付任务标识 questId。');
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    const def = this._definitions.get(questId);
    if (!def) {
      const fail = this._makeFailureResult(generatedCommandId, 'NOT_FOUND', `任务不存在：${questId}。`);
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    const state = this._questStates.get(questId);
    const requestedStageId = isNonEmptyString(payload.rewardStageId)
      ? payload.rewardStageId.trim()
      : isNonEmptyString(payload.stageId)
        ? payload.stageId.trim()
        : (state?.currentStageId || def.stages[def.stages.length - 1].id);
    const stageDef = def.stages.find((s) => s.id === requestedStageId);
    const isFinalStage = stageDef ? !stageDef.nextStageId : true;

    const emptyRewardSpec = {
      goldGp: 0,
      xp: 0,
      items: [],
      uniqueItems: [],
      rareRewards: [],
      worldFlags: [],
      factionDeltas: {}
    };
    const stageRewards = stageDef?.rewards || emptyRewardSpec;
    const finalRewards = isFinalStage ? def.rewards : emptyRewardSpec;
    const combinedRareRewards = [...(stageRewards.rareRewards || []), ...(finalRewards.rareRewards || [])];
    const combinedUniqueItems = [...(stageRewards.uniqueItems || []), ...(finalRewards.uniqueItems || [])];

    const effectiveWorldId = isValidIdentityId(payload.worldId, 'world')
      ? payload.worldId
      : this._worldId;
    const recipientPassportId = isValidIdentityId(payload.recipientPassportId, 'passport')
      ? payload.recipientPassportId
      : null;

    // Determine whether this turn-in is a multi-player per_player passport claim or a world/stage-wide lock
    let hasWorldUniqueReward = false;
    let allRareRewardsPerPlayer = combinedRareRewards.length > 0 && combinedUniqueItems.length === 0;
    const computedClaimKeys = [];

    if (effectiveWorldId && (recipientPassportId || Array.isArray(payload.partyParticipantPassportIds))) {
      const canonicalOppId = ensureCanonicalEncounterId(payload.opportunityId || questId);
      for (const rr of combinedRareRewards) {
        const catDef = this._rewardGrantService?.catalog?.get(rr.rewardDefinitionId) || null;
        const { grantScope, claimKeyScope } = resolveGrantAndClaimKeyScope(catDef, rr.grantScope);
        if (grantScope === 'world_unique') {
          hasWorldUniqueReward = true;
          allRareRewardsPerPlayer = false;
        }
        const benId = recipientPassportId || payload.partyParticipantPassportIds?.[0] || actorId;
        const ck = computeRewardClaimKey({
          worldId: effectiveWorldId,
          opportunityId: canonicalOppId,
          stageId: requestedStageId,
          rewardSlotId: rr.rewardSlotId || rr.rewardDefinitionId,
          scope: claimKeyScope,
          beneficiaryId: benId
        });
        computedClaimKeys.push({ claimKey: ck, grantScope, rewardDefinitionId: rr.rewardDefinitionId });
      }
      for (let uIdx = 0; uIdx < combinedUniqueItems.length; uIdx += 1) {
        const uIt = combinedUniqueItems[uIdx];
        const isWorldUniqueItem =
          uIt.uniqueScope === 'world' || uIt.grantScope === 'world_unique' || uIt.worldUnique === true;
        if (isWorldUniqueItem) {
          hasWorldUniqueReward = true;
          allRareRewardsPerPlayer = false;
        }
        const benId = recipientPassportId || payload.partyParticipantPassportIds?.[0] || actorId;
        const ck = computeRewardClaimKey({
          worldId: effectiveWorldId,
          opportunityId: canonicalOppId,
          stageId: requestedStageId,
          rewardSlotId: `unique_item_${uIdx}_${uIt.id}`,
          scope: isWorldUniqueItem ? 'world' : 'passport',
          beneficiaryId: benId
        });
        computedClaimKeys.push({
          claimKey: ck,
          grantScope: isWorldUniqueItem ? 'world_unique' : 'per_player',
          rewardDefinitionId: uIt.id
        });
      }
    }

    const lockKey =
      allRareRewardsPerPlayer && recipientPassportId && !Array.isArray(payload.partyParticipantPassportIds)
        ? `${this._makeClaimLockKey(questId, requestedStageId)}::${recipientPassportId}`
        : this._makeClaimLockKey(questId, requestedStageId);

    // Check world-scoped / passport-scoped claimKey locks FIRST (unless witness fallback is explicitly requested)
    if (payload.allowWitnessFallback !== true) {
      for (const ckEntry of computedClaimKeys) {
        if (this._scopedClaimKeyLocks.has(ckEntry.claimKey)) {
          const prior = this._scopedClaimKeyLocks.get(ckEntry.claimKey);
          const fail = this._makeFailureResult(
            generatedCommandId,
            ckEntry.grantScope === 'world_unique'
              ? 'WORLD_UNIQUE_ALREADY_CLAIMED'
              : 'REWARD_ALREADY_CLAIMED',
            `任务 ${def.title} 奖励（${ckEntry.rewardDefinitionId}）已结算领取，拒绝重复发放。`,
            {
              questId,
              rewardStageId: requestedStageId,
              claimKey: ckEntry.claimKey,
              alreadyClaimed: true,
              originalClaimCommandId: prior?.claimedByCommandId || null,
              originalClaimRevision: prior?.claimedAtRevision ?? null
            }
          );
          if (commandId) this._commandReceipts.set(commandId, fail);
          return fail;
        }
      }
    }

    // Classic (questId, rewardStageId) lock check
    const stageAlreadyLockedInState =
      !allRareRewardsPerPlayer &&
      state &&
      Array.isArray(state.claimedRewardStageIds) &&
      state.claimedRewardStageIds.includes(requestedStageId);

    if (
      payload.allowWitnessFallback !== true &&
      (this._claimedRewardLocks.has(lockKey) || stageAlreadyLockedInState)
    ) {
      const priorLock = this._claimedRewardLocks.get(lockKey) || null;
      const fail = this._makeFailureResult(
        generatedCommandId,
        hasWorldUniqueReward ? 'WORLD_UNIQUE_ALREADY_CLAIMED' : 'REWARD_ALREADY_CLAIMED',
        `任务 ${def.title} 阶段 ${requestedStageId} 的奖励已结算领取，拒绝重复发放。`,
        {
          questId,
          rewardStageId: requestedStageId,
          alreadyClaimed: true,
          originalClaimCommandId: priorLock?.claimedByCommandId || null,
          originalClaimRevision: priorLock?.claimedAtRevision ?? null
        }
      );
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    if (!state) {
      const fail = this._makeFailureResult(generatedCommandId, 'QUEST_NOT_ACTIVE', `尚未接取任务：${def.title}。`);
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    if (state.status === 'EXPIRED') {
      return this._makeFailureResult(generatedCommandId, 'QUEST_EXPIRED', '任务已经过期。');
    }
    if (!stageDef) {
      const fail = this._makeFailureResult(
        generatedCommandId,
        'NOT_FOUND',
        `任务 ${def.title} 中不存在阶段 ${requestedStageId}。`
      );
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    const expectedNpc = stageDef.turnInNpcId || (isFinalStage ? def.turnInNpcId : null);
    if (expectedNpc && isNonEmptyString(payload.npcId) && payload.npcId.trim() !== expectedNpc) {
      const fail = this._makeFailureResult(
        generatedCommandId,
        'WRONG_TURN_IN_NPC',
        `交付对象不匹配，需向 ${expectedNpc} 交付任务。`
      );
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    const stageProgress = state.objectivesByStage[stageDef.id] || {};
    const stageComplete =
      state.completedStageIds.includes(stageDef.id) ||
      this._areStageRequiredObjectivesComplete(stageDef, stageProgress);
    if (!stageComplete || (isFinalStage && state.status !== 'READY_TO_TURN_IN' && !stageComplete)) {
      const fail = this._makeFailureResult(
        generatedCommandId,
        'OBJECTIVES_INCOMPLETE',
        `任务 ${def.title} 尚有未完成的目标，无法交付领奖。`
      );
      if (commandId) this._commandReceipts.set(commandId, fail);
      return fail;
    }

    // Merge stackable items by id ONLY; preserve uniqueItems & rareRewards completely unmerged!
    const mergedItemsMap = new Map();
    for (const item of [...stageRewards.items, ...finalRewards.items]) {
      mergedItemsMap.set(item.id, (mergedItemsMap.get(item.id) || 0) + item.quantity);
    }
    const mergedFlags = [...new Set([...stageRewards.worldFlags, ...finalRewards.worldFlags])];
    const mergedFactions = { ...stageRewards.factionDeltas };
    for (const [fKey, fVal] of Object.entries(finalRewards.factionDeltas)) {
      mergedFactions[fKey] = (mergedFactions[fKey] || 0) + fVal;
    }

    const materializedUniqueItems = combinedUniqueItems.map((uIt, idx) => {
      const copy = deepCloneJson(uIt);
      if (!isValidIdentityId(copy.instanceId, 'instance')) {
        copy.instanceId = createInstanceId(
          payload.deterministicInstanceSeed
            ? { deterministicSeed: `${payload.deterministicInstanceSeed}_${questId}_${idx}` }
            : undefined
        );
      }
      copy.definitionId = copy.definitionId || copy.id;
      copy.quantity = 1;
      copy.binding = copy.binding || 'tradable';
      copy.lifecycleState =
        copy.lifecycleState ||
        (copy.binding === 'bind_on_acquire' || copy.binding === 'world_bound' ? 'BOUND' : 'OWNED');
      copy.originTrustDomain = copy.originTrustDomain || 'personal';
      return copy;
    });

    const grantedRewards = {
      goldGp: Number((stageRewards.goldGp + finalRewards.goldGp).toFixed(2)),
      xp: stageRewards.xp + finalRewards.xp,
      items: [...mergedItemsMap.entries()].map(([id, quantity]) => ({ id, quantity })),
      ...(materializedUniqueItems.length > 0 ? { uniqueItems: materializedUniqueItems } : {}),
      ...(combinedRareRewards.length > 0 ? { rareRewards: deepCloneJson(combinedRareRewards) } : {}),
      worldFlags: mergedFlags,
      factionDeltas: mergedFactions
    };

    const candidateRev = this.getRevision() + 1;
    const turnInSavepoint = this.createSavepoint({ deferPublish: true });
    let turnInCommitted = false;
    const abortTurnIn = (failResult) => {
      this.rollbackToSavepoint(turnInSavepoint);
      if (commandId) this._commandReceipts.set(commandId, failResult);
      return failResult;
    };

    try {
    // -------------------------------------------------------------------------
    // STEP 1 (P0-4 Atomic Settlement BEFORE Lock): Settle RareCatalog rewards
    // -------------------------------------------------------------------------
    const rewardReceipts = [];
    const partyOutcomeSummaries = [];

    if (combinedRareRewards.length > 0 && this._rewardGrantService) {
      if (!effectiveWorldId) {
        return abortTurnIn(
          this._makeFailureResult(
            generatedCommandId,
            'MISSING_WORLD_ID',
            '结算稀有任务奖励需要有效的 worldId。'
          )
        );
      }

      const partyParticipants = Array.isArray(payload.partyParticipantPassportIds)
        ? payload.partyParticipantPassportIds
        : null;

      for (const rr of combinedRareRewards) {
        if (partyParticipants && partyParticipants.length > 0) {
          const partyOut = this._rewardGrantService.grantMultiplayerOpportunity({
            worldId: effectiveWorldId,
            worldName: payload.worldName || this._worldName,
            worldSeed: payload.worldSeed || this._worldSeed,
            opportunityId: payload.opportunityId || questId,
            stageId: requestedStageId,
            rewardSlotId: rr.rewardSlotId,
            rewardDefinitionId: rr.rewardDefinitionId,
            grantScope: rr.grantScope,
            witnessCommemorativeRewardId:
              rr.witnessCommemorativeRewardId || payload.witnessCommemorativeRewardId || null,
            participantPassportIds: partyParticipants,
            designatedWinnerPassportId:
              payload.designatedWinnerPassportId || recipientPassportId || partyParticipants[0],
            passportsById: payload.passportsById,
            displayNamesById: payload.displayNamesById,
            recipientActorId: actorId,
            recipientOnline: payload.recipientOnline,
            sourceQuestNameKey: rr.sourceQuestNameKey || `quest.${questId}.name`,
            sourceQuestName: def.title,
            sourceLocationKey: rr.sourceLocationKey || payload.sourceLocationKey || 'provenance.location.frontier',
            acquiredGameDay: payload.acquiredGameDay,
            acquiredWorldTime: payload.acquiredWorldTime,
            mechanicAffixIds: rr.mechanicAffixIds,
            transactionId: `${generatedCommandId}_${rr.rewardSlotId}`
          });
          if (!partyOut.ok) {
            return abortTurnIn(
              this._makeFailureResult(
                generatedCommandId,
                partyOut.code || 'RARE_REWARD_GRANT_FAILED',
                partyOut.message || '稀有奖励多人结算未通过，已回滚领奖锁。'
              )
            );
          }
          partyOutcomeSummaries.push(partyOut);
          if (partyOut.primaryOutcome?.receipt) {
            rewardReceipts.push(partyOut.primaryOutcome.receipt);
          }
          if (Array.isArray(partyOut.participantOutcomes)) {
            for (const po of partyOut.participantOutcomes) {
              if (po.receipt) rewardReceipts.push(po.receipt);
            }
          }
        } else {
          if (!recipientPassportId) {
            return abortTurnIn(
              this._makeFailureResult(
                generatedCommandId,
                'MISSING_PASSPORT_ID',
                '结算稀有任务奖励需要有效的 recipientPassportId。'
              )
            );
          }
          const grantOut = this._rewardGrantService.grant({
            worldId: effectiveWorldId,
            worldName: payload.worldName || this._worldName,
            worldSeed: payload.worldSeed || this._worldSeed,
            opportunityId: payload.opportunityId || questId,
            stageId: requestedStageId,
            rewardSlotId: rr.rewardSlotId,
            recipientPassportId,
            targetPassport: payload.targetPassport,
            recipientDisplayName: payload.recipientDisplayName,
            recipientActorId: actorId,
            recipientOnline: payload.recipientOnline,
            rewardDefinitionId: rr.rewardDefinitionId,
            grantScope: rr.grantScope,
            allowWitnessFallback: Boolean(payload.allowWitnessFallback),
            witnessCommemorativeRewardId:
              rr.witnessCommemorativeRewardId || payload.witnessCommemorativeRewardId || null,
            mechanicAffixIds: rr.mechanicAffixIds,
            targetItemInstanceId: payload.targetItemInstanceId,
            sourceQuestNameKey: rr.sourceQuestNameKey || `quest.${questId}.name`,
            sourceQuestName: def.title,
            sourceLocationKey: rr.sourceLocationKey || payload.sourceLocationKey || 'provenance.location.frontier',
            acquiredGameDay: payload.acquiredGameDay,
            acquiredWorldTime: payload.acquiredWorldTime,
            transactionId: `${generatedCommandId}_${rr.rewardSlotId}`
          });
          if (!grantOut.ok) {
            return abortTurnIn(
              this._makeFailureResult(
                generatedCommandId,
                grantOut.code || 'RARE_REWARD_GRANT_FAILED',
                grantOut.message || '稀有奖励结算未通过，已回滚领奖锁。',
                grantOut.details
              )
            );
          }
          if (grantOut.receipt) {
            rewardReceipts.push(grantOut.receipt);
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // STEP 2: Settle direct uniqueItems & stackable items when InventoryService is wired
    // -------------------------------------------------------------------------
    const claimBoxDeliveries = [];
    if (this._inventoryService && (grantedRewards.items.length > 0 || materializedUniqueItems.length > 0)) {
      // 2a. Unique items keep distinct instanceId & metadata, falling back to ClaimBox on INVENTORY_FULL
      for (let uIdx = 0; uIdx < materializedUniqueItems.length; uIdx += 1) {
        const uItem = materializedUniqueItems[uIdx];
        const invEntry = {
          id: uItem.definitionId,
          quantity: 1,
          instanceId: uItem.instanceId,
          ...(typeof uItem.durability === 'number' ? { durability: uItem.durability } : {}),
          metadata: {
            ...(isPlainObject(uItem.metadata) ? uItem.metadata : {}),
            binding: uItem.binding,
            lifecycleState: uItem.lifecycleState,
            originTrustDomain: uItem.originTrustDomain,
            ...(uItem.provenance ? { provenance: uItem.provenance } : {}),
            ...(Array.isArray(uItem.mechanicAffixIds) ? { mechanicAffixIds: uItem.mechanicAffixIds } : {}),
            ...(Array.isArray(uItem.affixIds) ? { affixIds: uItem.affixIds } : {})
          }
        };
        const addRes = this._inventoryService.addItems(actorId, [invEntry], {
          commandId: `${generatedCommandId}_uitem_${uIdx}`
        });
        if (!addRes.ok) {
          if (
            addRes.code === 'INVENTORY_FULL' &&
            this._claimBoxService &&
            recipientPassportId &&
            effectiveWorldId
          ) {
            const ck = computeRewardClaimKey({
              worldId: effectiveWorldId,
              opportunityId: ensureCanonicalEncounterId(payload.opportunityId || questId),
              stageId: requestedStageId,
              rewardSlotId: `unique_item_${uIdx}_${uItem.definitionId}`,
              scope: 'passport',
              beneficiaryId: recipientPassportId
            });
            const cbOut = this._claimBoxService.enqueue({
              claimKey: ck,
              recipientPassportId,
              targetPassport: payload.targetPassport,
              originWorldId: effectiveWorldId,
              rewardDefinitionId: uItem.definitionId,
              category: uItem.category || 'armor_relic',
              itemInstance: {
                instanceId: uItem.instanceId,
                definitionId: uItem.definitionId,
                quantity: 1,
                binding: uItem.binding,
                lifecycleState: uItem.lifecycleState,
                originTrustDomain: uItem.originTrustDomain,
                ...(uItem.provenance ? { provenance: uItem.provenance } : {})
              },
              ...(uItem.provenance ? { provenance: uItem.provenance } : {}),
              reason: 'inventory_full'
            });
            claimBoxDeliveries.push(cbOut.entry);
          } else {
            return abortTurnIn(
              this._makeFailureResult(
                generatedCommandId,
                addRes.code || 'INVENTORY_SETTLEMENT_FAILED',
                addRes.reason || '背包已满且未配置持久领取箱，已拦截领奖锁以防丢物。'
              )
            );
          }
        }
      }

      // 2b. Stackable items
      if (grantedRewards.items.length > 0) {
        const stackAddRes = this._inventoryService.addItems(actorId, grantedRewards.items, {
          commandId: `${generatedCommandId}_stack_items`
        });
        if (!stackAddRes.ok) {
          return abortTurnIn(
            this._makeFailureResult(
              generatedCommandId,
              stackAddRes.code || 'INVENTORY_SETTLEMENT_FAILED',
              stackAddRes.reason || '任务普通物品入包失败，未锁定任务领奖状态。'
            )
          );
        }
      }
    }

    // Build authoritative downstream domain settlement commands (for EconomyLedger / InventoryService)
    const settlementCommands = [];
    if (grantedRewards.goldGp > 0) {
      settlementCommands.push({
        contractVersion: CONTRACT_VERSION,
        commandId: `settle_gold_${questId}_${requestedStageId}`,
        actorId,
        sessionId: this._sessionId,
        expectedRevision: candidateRev,
        type: 'economy/grant-quest-reward',
        payload: {
          recipientActorId: actorId,
          questId,
          rewardStageId: requestedStageId,
          goldGp: grantedRewards.goldGp
        }
      });
    }
    if (grantedRewards.items.length > 0) {
      settlementCommands.push({
        contractVersion: CONTRACT_VERSION,
        commandId: `settle_items_${questId}_${requestedStageId}`,
        actorId,
        sessionId: this._sessionId,
        expectedRevision: candidateRev,
        type: 'inventory/grant-quest-items',
        payload: {
          recipientActorId: actorId,
          questId,
          rewardStageId: requestedStageId,
          items: deepCloneJson(grantedRewards.items)
        }
      });
    }
    if (materializedUniqueItems.length > 0) {
      settlementCommands.push({
        contractVersion: CONTRACT_VERSION,
        commandId: `settle_unique_items_${questId}_${requestedStageId}`,
        actorId,
        sessionId: this._sessionId,
        expectedRevision: candidateRev,
        type: 'inventory/grant-quest-unique-items',
        payload: {
          recipientActorId: actorId,
          questId,
          rewardStageId: requestedStageId,
          uniqueItems: deepCloneJson(materializedUniqueItems)
        }
      });
    }

    // -------------------------------------------------------------------------
    // STEP 3: Dispatch external settlement callback BEFORE committing locks!
    // -------------------------------------------------------------------------
    if (this._onDispatchRewardSettlement) {
      let dispatchOutcome;
      try {
        dispatchOutcome = this._onDispatchRewardSettlement(
          deepFreeze({
            questId,
            rewardStageId: requestedStageId,
            actorId,
            recipientPassportId,
            revision: candidateRev,
            rewards: deepCloneJson(grantedRewards),
            rewardReceipts: deepCloneJson(rewardReceipts),
            claimBoxDeliveries: deepCloneJson(claimBoxDeliveries),
            settlementCommands: deepCloneJson(settlementCommands)
          })
        );
      } catch (err) {
        return abortTurnIn(
          this._makeFailureResult(
            generatedCommandId,
            'REWARD_SETTLEMENT_FAILED',
            err instanceof Error ? err.message : '任务奖励外部结算异常，未锁定任务领奖状态。'
          )
        );
      }

      if (isPlainObject(dispatchOutcome) && dispatchOutcome.ok === false) {
        return abortTurnIn(
          this._makeFailureResult(
            generatedCommandId,
            dispatchOutcome.code || 'REWARD_SETTLEMENT_FAILED',
            dispatchOutcome.message || '任务奖励外部结算被拒绝，未锁定任务领奖状态。'
          )
        );
      }
    }

    // -------------------------------------------------------------------------
    // STEP 4: Delivery confirmed! Atomically commit revision, locks & quest state
    // -------------------------------------------------------------------------
    const nextRev = this._advanceRevision();

    const lockRecord = {
      lockKey,
      questId,
      rewardStageId: requestedStageId,
      actorId,
      ...(recipientPassportId ? { recipientPassportId } : {}),
      claimedByCommandId: generatedCommandId,
      claimedAtRevision: nextRev,
      rewards: deepCloneJson(grantedRewards),
      ...(rewardReceipts.length > 0 ? { rewardReceiptIds: rewardReceipts.map((r) => r.receiptId) } : {})
    };

    if (payload.allowWitnessFallback !== true) {
      this._claimedRewardLocks.set(lockKey, lockRecord);
      for (const ckEntry of computedClaimKeys) {
        this._scopedClaimKeyLocks.set(ckEntry.claimKey, {
          ...lockRecord,
          claimKey: ckEntry.claimKey,
          grantScope: ckEntry.grantScope
        });
      }
    }

    if (!state.claimedRewardStageIds.includes(requestedStageId)) {
      state.claimedRewardStageIds.push(requestedStageId);
    }
    if (!state.completedStageIds.includes(requestedStageId)) {
      state.completedStageIds.push(requestedStageId);
    }

    for (const fl of grantedRewards.worldFlags) {
      this._worldFlags[fl] = true;
    }

    if (isFinalStage) {
      state.status = 'COMPLETED';
      this.journal.close(questId, 'completed');
      state.completedAtRevision = nextRev;
    }

    this._rewardGrantLedger.push(lockRecord);

    const events = [
      this._createDomainEvent(
        'quest/turned_in',
        {
          questId,
          title: def.title,
          rewardStageId: requestedStageId,
          status: state.status
        },
        {
          revision: nextRev,
          causedByCommandId: generatedCommandId,
          actorId
        }
      ),
      this._createDomainEvent(
        'quest/reward_claimed',
        {
          questId,
          rewardStageId: requestedStageId,
          recipientActorId: actorId,
          ...(recipientPassportId ? { recipientPassportId } : {}),
          rewards: deepCloneJson(grantedRewards),
          ...(rewardReceipts.length > 0 ? { rewardReceipts: deepCloneJson(rewardReceipts) } : {}),
          ...(claimBoxDeliveries.length > 0
            ? { claimBoxDeliveries: deepCloneJson(claimBoxDeliveries) }
            : {}),
          settlementCommands: deepCloneJson(settlementCommands)
        },
        {
          revision: nextRev,
          causedByCommandId: generatedCommandId,
          actorId
        }
      )
    ];

    const result = this._makeSuccessResult(generatedCommandId, nextRev, events, {
      questId,
      rewardStageId: requestedStageId,
      status: state.status,
      rewards: grantedRewards,
      ...(rewardReceipts.length > 0 ? { rewardReceipts } : {}),
      ...(partyOutcomeSummaries.length > 0 ? { partyOutcomeSummaries } : {}),
      ...(claimBoxDeliveries.length > 0 ? { claimBoxDeliveries } : {}),
      settlementCommands,
      questState: deepCloneJson(state)
    });

    if (commandId) {
      this._commandReceipts.set(commandId, result);
    }
    if (!viaCommandBus) {
      this._publishDirectEvents(result.events);
    }
    turnInCommitted = true;
    this.commitSavepoint(turnInSavepoint);
    return result;
    } finally {
      if (!turnInCommitted) {
        this.rollbackToSavepoint(turnInSavepoint);
      }
    }
  }

  /**
   * Captures a lossless in-memory savepoint preserving prior command receipts,
   * processed event IDs, claim locks, reward ledger, journal, world flags, sequences,
   * and (by default) wired reward/claimBox/inventory dependencies.
   *
   * @param {{ deferPublish?: boolean, includeDependencies?: boolean, sink?: Array<object>, nextOrder?: () => number, onError?: (err: unknown) => void }} [options]
   */
  createSavepoint(options = {}) {
    const opts = isPlainObject(options) ? options : {};
    const includeDependencies = opts.includeDependencies !== false;
    const deferPublish = opts.deferPublish === true;
    const outer = this._deferredPublishStack.length > 0 ? this._deferredPublishStack[0] : null;
    const onError = outer && outer.onError
      ? outer.onError
      : (typeof opts.onError === 'function' ? opts.onError : null);

    let ownedSink = null;
    let sink = outer ? outer.sink : (Array.isArray(opts.sink) ? opts.sink : null);
    let nextOrder = outer && outer.nextOrder
      ? outer.nextOrder
      : (typeof opts.nextOrder === 'function' ? opts.nextOrder : null);
    if (deferPublish && includeDependencies && !outer && !sink) {
      ownedSink = [];
      sink = ownedSink;
      if (!nextOrder) {
        let seq = 0;
        nextOrder = () => {
          seq += 1;
          return seq;
        };
      }
    }

    let deferFrame = null;
    if (deferPublish) {
      deferFrame = {
        entries: [],
        sink,
        nextOrder,
        onError,
        released: false
      };
      this._deferredPublishStack.push(deferFrame);
    }

    const childOpts = deferPublish
      ? {
          deferPublish: true,
          includeDependencies,
          ...(sink ? { sink } : {}),
          ...(nextOrder ? { nextOrder } : {}),
          ...(onError ? { onError } : {})
        }
      : { includeDependencies };

    const questStates = new Map();
    for (const [qId, st] of this._questStates.entries()) {
      questStates.set(qId, deepCloneJson(st));
    }
    const claimedRewardLocks = new Map();
    for (const [k, v] of this._claimedRewardLocks.entries()) {
      claimedRewardLocks.set(k, deepCloneJson(v));
    }
    const scopedClaimKeyLocks = new Map();
    for (const [k, v] of this._scopedClaimKeyLocks.entries()) {
      scopedClaimKeyLocks.set(k, deepCloneJson(v));
    }
    const journalRows = [];
    for (const [k, v] of this.journal.rows.entries()) {
      journalRows.push([k, structuredClone(v)]);
    }

    const rewardGrantSp = includeDependencies && this._rewardGrantService && typeof this._rewardGrantService.createSavepoint === 'function'
      ? this._rewardGrantService.createSavepoint(childOpts)
      : null;
    const shareClaimBox = Boolean(rewardGrantSp && this._claimBoxService === this._rewardGrantService.claimBoxService);
    const claimBoxSp = includeDependencies && !shareClaimBox && this._claimBoxService && typeof this._claimBoxService.createSavepoint === 'function'
      ? this._claimBoxService.createSavepoint(childOpts)
      : null;
    const shareInventory = Boolean(rewardGrantSp && this._inventoryService === this._rewardGrantService._inventoryService);
    const inventorySp = includeDependencies && !shareInventory && this._inventoryService && typeof this._inventoryService.createSavepoint === 'function'
      ? this._inventoryService.createSavepoint(childOpts)
      : null;

    return {
      revision: this._revision,
      eventSequence: this._eventSequence,
      definitions: new Map(this._definitions),
      questStates,
      journal: {
        rows: journalRows,
        archive: structuredClone(this.journal.archive),
        trackedQuestId: this.journal.trackedQuestId
      },
      claimedRewardLocks,
      scopedClaimKeyLocks,
      commandReceipts: new Map(this._commandReceipts),
      processedEventIds: new Set(this._processedEventIds),
      worldFlags: { ...this._worldFlags },
      rewardGrantLedgerLength: this._rewardGrantLedger.length,
      rewardGrant: rewardGrantSp,
      claimBox: claimBoxSp,
      inventory: inventorySp,
      released: false,
      ...(deferFrame ? { deferFrame } : {}),
      ...(ownedSink ? { ownedSink, onError, ownedSinkFlushed: false } : {})
    };
  }

  rollbackToSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object') return;
    if (savepoint.deferFrame) {
      this._discardDeferredFrame(savepoint.deferFrame);
    }
    if (savepoint.ownedSink) {
      savepoint.ownedSink.length = 0;
      savepoint.ownedSinkFlushed = true;
    }
    if (savepoint.inventory && this._inventoryService && typeof this._inventoryService.rollbackToSavepoint === 'function') {
      this._inventoryService.rollbackToSavepoint(savepoint.inventory);
    }
    if (savepoint.claimBox && this._claimBoxService && typeof this._claimBoxService.rollbackToSavepoint === 'function') {
      this._claimBoxService.rollbackToSavepoint(savepoint.claimBox);
    }
    if (savepoint.rewardGrant && this._rewardGrantService && typeof this._rewardGrantService.rollbackToSavepoint === 'function') {
      this._rewardGrantService.rollbackToSavepoint(savepoint.rewardGrant);
    }
    savepoint.released = true;
    this._revision = savepoint.revision;
    this._eventSequence = savepoint.eventSequence;
    this._definitions = new Map(savepoint.definitions);
    this._questStates = new Map();
    for (const [qId, st] of savepoint.questStates.entries()) {
      this._questStates.set(qId, deepCloneJson(st));
    }
    this.journal.rows = new Map();
    for (let i = 0; i < savepoint.journal.rows.length; i += 1) {
      const [k, v] = savepoint.journal.rows[i];
      this.journal.rows.set(k, structuredClone(v));
    }
    this.journal.archive = structuredClone(savepoint.journal.archive);
    this.journal.trackedQuestId = savepoint.journal.trackedQuestId;
    this._claimedRewardLocks = new Map();
    for (const [k, v] of savepoint.claimedRewardLocks.entries()) {
      this._claimedRewardLocks.set(k, deepCloneJson(v));
    }
    this._scopedClaimKeyLocks = new Map();
    for (const [k, v] of savepoint.scopedClaimKeyLocks.entries()) {
      this._scopedClaimKeyLocks.set(k, deepCloneJson(v));
    }
    this._commandReceipts = new Map(savepoint.commandReceipts);
    this._processedEventIds = new Set(savepoint.processedEventIds);
    this._worldFlags = { ...savepoint.worldFlags };
    this._rewardGrantLedger.length = savepoint.rewardGrantLedgerLength;
  }

  commitSavepoint(savepoint) {
    if (!savepoint || typeof savepoint !== 'object' || savepoint.released) return;
    savepoint.released = true;
    if (savepoint.rewardGrant && this._rewardGrantService && typeof this._rewardGrantService.commitSavepoint === 'function') {
      this._rewardGrantService.commitSavepoint(savepoint.rewardGrant);
    }
    if (savepoint.claimBox && this._claimBoxService && typeof this._claimBoxService.commitSavepoint === 'function') {
      this._claimBoxService.commitSavepoint(savepoint.claimBox);
    }
    if (savepoint.inventory && this._inventoryService && typeof this._inventoryService.commitSavepoint === 'function') {
      this._inventoryService.commitSavepoint(savepoint.inventory);
    }
    if (savepoint.deferFrame) {
      this._commitDeferredFrame(savepoint.deferFrame);
    }
    if (savepoint.ownedSink && !savepoint.ownedSinkFlushed) {
      savepoint.ownedSinkFlushed = true;
      const queued = savepoint.ownedSink.slice().sort((a, b) => a.order - b.order);
      savepoint.ownedSink.length = 0;
      for (let i = 0; i < queued.length; i += 1) {
        try {
          queued[i].run();
        } catch (err) {
          if (typeof savepoint.onError === 'function') {
            try {
              savepoint.onError(err);
            } catch {
              // Isolate listener error handler failures after commit
            }
          }
        }
      }
    }
  }

  /**
   * Produce a pure JSON-serializable snapshot suitable for SaveEnvelope.systems.quests.
   */
  serialize() {
    const questsObj = {};
    for (const [qId, st] of this._questStates.entries()) {
      questsObj[qId] = deepCloneJson(st);
    }
    const locksObj = {};
    for (const [lKey, lock] of this._claimedRewardLocks.entries()) {
      locksObj[lKey] = deepCloneJson(lock);
    }
    const scopedLocksObj = {};
    for (const [cKey, lock] of this._scopedClaimKeyLocks.entries()) {
      scopedLocksObj[cKey] = deepCloneJson(lock);
    }
    return {
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      revision: this.getRevision(),
      quests: questsObj,
      journal: this.journal.serialize(),
      claimedRewardLocks: locksObj,
      scopedClaimKeyLocks: scopedLocksObj,
      rewardGrantLedger: deepCloneJson(this._rewardGrantLedger),
      processedEventIds: [...this._processedEventIds],
      worldFlags: { ...this._worldFlags }
    };
  }

  /**
   * Restore quest progress and permanent (questId, rewardStageId) + world-scoped claimKey locks from a save snapshot.
   */
  restore(snapshot) {
    if (!isPlainObject(snapshot)) {
      throw new TypeError('QuestService.restore requires a plain snapshot object');
    }
    if (
      snapshot.contractVersion !== undefined &&
      snapshot.contractVersion !== CONTRACT_VERSION
    ) {
      throw new Error(`Unsupported QuestService snapshot contractVersion: ${snapshot.contractVersion}`);
    }

    this.journal.restore(snapshot.journal);
    this._questStates.clear();
    this._claimedRewardLocks.clear();
    this._scopedClaimKeyLocks.clear();
    this._commandReceipts.clear();
    this._processedEventIds.clear();
    this._rewardGrantLedger = [];

    if (Number.isInteger(snapshot.revision) && snapshot.revision >= 0) {
      this._revision = snapshot.revision;
    }

    if (isPlainObject(snapshot.quests)) {
      for (const [qId, rawState] of Object.entries(snapshot.quests)) {
        if (!isPlainObject(rawState)) continue;
        const cloned = deepCloneJson(rawState);
        this._questStates.set(qId, cloned);
        if (Array.isArray(cloned.claimedRewardStageIds)) {
          for (const stId of cloned.claimedRewardStageIds) {
            const lKey = this._makeClaimLockKey(qId, stId);
            if (!this._claimedRewardLocks.has(lKey)) {
              this._claimedRewardLocks.set(lKey, {
                lockKey: lKey,
                questId: qId,
                rewardStageId: stId,
                actorId: cloned.acceptedByActorId || 'player',
                claimedByCommandId: 'restored_from_save',
                claimedAtRevision: cloned.completedAtRevision ?? this._revision,
                rewards: null
              });
            }
          }
        }
      }
    }

    if (isPlainObject(snapshot.claimedRewardLocks)) {
      for (const [lKey, lock] of Object.entries(snapshot.claimedRewardLocks)) {
        if (isPlainObject(lock)) {
          this._claimedRewardLocks.set(lKey, deepCloneJson(lock));
        }
      }
    }

    if (isPlainObject(snapshot.scopedClaimKeyLocks)) {
      for (const [cKey, lock] of Object.entries(snapshot.scopedClaimKeyLocks)) {
        if (isPlainObject(lock)) {
          this._scopedClaimKeyLocks.set(cKey, deepCloneJson(lock));
        }
      }
    }

    if (Array.isArray(snapshot.rewardGrantLedger)) {
      this._rewardGrantLedger = deepCloneJson(snapshot.rewardGrantLedger);
    }

    if (Array.isArray(snapshot.processedEventIds)) {
      for (const evId of snapshot.processedEventIds) {
        if (isNonEmptyString(evId)) this._processedEventIds.add(evId);
      }
    }

    this._worldFlags = isPlainObject(snapshot.worldFlags) ? { ...snapshot.worldFlags } : {};

    return this.serialize();
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this._commandBus && typeof this._commandBus.unregisterByOwner === 'function') {
      this._commandBus.unregisterByOwner(this._ownerTag);
    }
    if (this._eventBus && typeof this._eventBus.unsubscribeByOwner === 'function') {
      this._eventBus.unsubscribeByOwner(this._ownerTag);
    }
    this._commandReceipts.clear();
    this._deferredPublishStack.length = 0;
  }
}

export function createQuestService(options = {}) {
  return new QuestService(options);
}

export default QuestService;
