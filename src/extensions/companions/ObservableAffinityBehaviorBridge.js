/**
 * @file src/extensions/companions/ObservableAffinityBehaviorBridge.js
 * Deterministic causal bridge connecting implicit NPC affinity deeds in
 * HiddenAffinityEngine to observable multi-domain gameplay behaviors (WP-05-07).
 *
 * Product & Architecture Redlines:
 * 1. ZERO internal-only dead state: every recorded player deed (cherished gift,
 *    personal commission completion, campfire ensemble performance, or faction
 *    creed violation) deterministically evaluates and updates at least 3 concrete
 *    observable gameplay behavior domains:
 *      a) Companion support, proactive greeting tier & crisis bodyguard cover reaction;
 *      b) Dialogue tree deep-backstory / oath side-quest branch unlocks & form-of-address;
 *      c) Merchant trusted consignment / shortfall credit & daily schedule homestead visits.
 * 2. ZERO numeric / percentage affinity leakage: no returned view state, dialogue text,
 *    event payload, serialized envelope, or log ever contains numeric affinity scores,
 *    raw points, deltas, or percentage strings.
 * 3. Strict hygiene: zero Unicode Emoji, zero spaced middle-dots, named exports.
 */

import { HiddenAffinityEngine } from '../../systems/HiddenAffinityAndNpcLifeAI.js';

export const AFFINITY_BEHAVIOR_SHIFT_EVENT = 'companions.affinity.behavior_shifted';

const FORBIDDEN_NUMERIC_AFFINITY_KEY_RE =
  /(affinity|rapport|bond|warmth|trust|respect|indebtedness|grudge|relationship|favor|loyalty)(Score|Points|Value|Percent|Pct|Number|Level|Meter|Delta|Ratio)?$/i;

const FORBIDDEN_NUMERIC_TEXT_PATTERNS = Object.freeze([
  /\d+\s*%/,
  /好感(?:度|值)?\s*[:：=+-]?\s*\d+/,
  /亲密(?:度|值)?\s*[:：=+-]?\s*\d+/,
  /(?:affinity|rapport|trust)\s*[:=+-]?\s*\d+/i,
]);

/**
 * Recursively audits an outgoing view state, event payload, dialogue bundle, or
 * serialized snapshot to guarantee zero numeric or percentage affinity leakage.
 */
export function assertZeroNumericAffinityLeak(payload, path = 'root') {
  if (payload === null || payload === undefined) return true;

  if (typeof payload === 'string') {
    for (let i = 0; i < FORBIDDEN_NUMERIC_TEXT_PATTERNS.length; i += 1) {
      if (FORBIDDEN_NUMERIC_TEXT_PATTERNS[i].test(payload)) {
        throw new Error(
          `AFFINITY_NUMERIC_TEXT_LEAK: forbidden numeric/percentage affinity text at "${path}"`
        );
      }
    }
    return true;
  }

  if (typeof payload !== 'object') {
    return true;
  }

  if (Array.isArray(payload)) {
    for (let i = 0; i < payload.length; i += 1) {
      assertZeroNumericAffinityLeak(payload[i], `${path}[${i}]`);
    }
    return true;
  }

  const keys = Object.keys(payload);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    const val = payload[key];
    const subPath = `${path}.${key}`;
    if (typeof val === 'number' && FORBIDDEN_NUMERIC_AFFINITY_KEY_RE.test(key)) {
      throw new Error(
        `AFFINITY_NUMERIC_FIELD_LEAK: forbidden numeric relationship field "${subPath}"`
      );
    }
    assertZeroNumericAffinityLeak(val, subPath);
  }
  return true;
}

export class ObservableAffinityBehaviorBridge {
  constructor(options = {}) {
    this.affinityEngine =
      options.affinityEngine instanceof HiddenAffinityEngine
        ? options.affinityEngine
        : options.affinityEngine || new HiddenAffinityEngine(options.engineOptions || {});
    this.events = options.events || null;
    this.onBehaviorShift =
      typeof options.onBehaviorShift === 'function' ? options.onBehaviorShift : null;
    this._registeredNpcContexts = new Map();
    this._lastObservableProfiles = new Map();
  }

  bindEventBus(eventBus) {
    this.events = eventBus || null;
    return this;
  }

  registerNpcPersona(persona, options = {}) {
    if (!persona || !persona.npcId) return false;
    const npcId = String(persona.npcId).trim();
    this._registeredNpcContexts.set(npcId, {
      npcId,
      nameZh: persona.nameZh || persona.name || '街坊熟人',
      occupationId: persona.occupationId || 'baker',
      factionCreedId: options.factionCreedId || persona.factionCreedId || 'hearth_mutual_aid',
      favoriteGiftCategory:
        options.favoriteGiftCategory || persona.favoriteGiftCategory || 'artisan_keepsake',
      settlementId: persona.settlementId || 'starter_town',
    });
    if (typeof this.affinityEngine.registerNpcPersonaReference === 'function') {
      this.affinityEngine.registerNpcPersonaReference(persona);
    }
    this._lastObservableProfiles.set(npcId, this.evaluateObservableBehaviorProfile(npcId));
    return true;
  }

  /**
   * Evaluates the full 3-domain observable behavior profile for an NPC.
   * Guaranteed 100% free of numeric affinity values or percentage strings.
   */
  evaluateObservableBehaviorProfile(npcId, context = {}) {
    const cleanId = String(npcId || '').trim();
    const meta = this._registeredNpcContexts.get(cleanId) || {};
    const mergedCtx = {
      npcNameZh: context.npcNameZh || meta.nameZh || '街坊熟人',
      occupationId: context.occupationId || meta.occupationId || 'baker',
      settlementId: context.settlementId || meta.settlementId || 'starter_town',
      weatherId: context.weatherId || 'clear',
      hourOfDay: context.hourOfDay ?? 10,
      factionCreedId: context.factionCreedId || meta.factionCreedId || 'hearth_mutual_aid',
    };

    const supportAndCrisis = this.affinityEngine.evaluateCompanionSupportAndCrisisBehavior(
      cleanId,
      mergedCtx
    );
    const dialogueTree = this.affinityEngine.evaluateUnlockedDialogueBranches(cleanId, mergedCtx);
    const tradeAndRoutine = this.affinityEngine.evaluateTrustedTradeAndRoutineShift(
      cleanId,
      mergedCtx
    );

    const profile = Object.freeze({
      npcId: cleanId,
      stanceId: supportAndCrisis.stanceId,
      supportAndCrisis,
      dialogueTree,
      tradeAndRoutine,
    });

    assertZeroNumericAffinityLeak(profile);
    return profile;
  }

  _applyDeedAndCaptureShift(npcId, deedTag, context = {}) {
    const cleanId = String(npcId || '').trim();
    if (!cleanId) {
      return { ok: false, errorCode: 'INVALID_NPC_ID' };
    }
    const before =
      this._lastObservableProfiles.get(cleanId) ||
      this.evaluateObservableBehaviorProfile(cleanId, context);

    this.affinityEngine.recordPlayerInteractionDeed(cleanId, deedTag, {
      ...context,
      propagateToNeighbors: context.propagateToNeighbors !== false,
    });

    const after = this.evaluateObservableBehaviorProfile(cleanId, context);
    this._lastObservableProfiles.set(cleanId, after);

    const changedDomains = [];
    if (
      before.supportAndCrisis.greetingBehaviorTier !== after.supportAndCrisis.greetingBehaviorTier ||
      before.supportAndCrisis.escortSupportWillingness !== after.supportAndCrisis.escortSupportWillingness ||
      before.supportAndCrisis.crisisCoverReaction !== after.supportAndCrisis.crisisCoverReaction
    ) {
      changedDomains.push('support_and_crisis');
    }
    if (
      before.dialogueTree.addressTitleZh !== after.dialogueTree.addressTitleZh ||
      before.dialogueTree.facialExpressionId !== after.dialogueTree.facialExpressionId ||
      before.dialogueTree.unlockedBranchIds.join('|') !== after.dialogueTree.unlockedBranchIds.join('|')
    ) {
      changedDomains.push('dialogue_tree');
    }
    if (
      before.tradeAndRoutine.consignmentPrivilege !== after.tradeAndRoutine.consignmentPrivilege ||
      before.tradeAndRoutine.dailyScheduleShiftId !== after.tradeAndRoutine.dailyScheduleShiftId ||
      before.tradeAndRoutine.revealsUnderCounterStock !== after.tradeAndRoutine.revealsUnderCounterStock
    ) {
      changedDomains.push('trade_and_routine');
    }

    const shiftSummary = Object.freeze({
      ok: true,
      npcId: cleanId,
      deedTag,
      previousStanceId: before.stanceId,
      currentStanceId: after.stanceId,
      behaviorShifted: changedDomains.length > 0 || before.stanceId !== after.stanceId,
      changedDomains: Object.freeze(changedDomains),
      profile: after,
    });

    assertZeroNumericAffinityLeak(shiftSummary);

    if (shiftSummary.behaviorShifted) {
      const eventPayload = Object.freeze({
        type: AFFINITY_BEHAVIOR_SHIFT_EVENT,
        npcId: cleanId,
        deedTag,
        previousStanceId: before.stanceId,
        currentStanceId: after.stanceId,
        changedDomains: shiftSummary.changedDomains,
        greetingBehaviorTier: after.supportAndCrisis.greetingBehaviorTier,
        crisisCoverReaction: after.supportAndCrisis.crisisCoverReaction,
        addressTitleZh: after.dialogueTree.addressTitleZh,
        unlockedBranchIds: after.dialogueTree.unlockedBranchIds,
        consignmentPrivilege: after.tradeAndRoutine.consignmentPrivilege,
        dailyScheduleShiftId: after.tradeAndRoutine.dailyScheduleShiftId,
      });
      assertZeroNumericAffinityLeak(eventPayload);

      if (this.events) {
        if (typeof this.events.publish === 'function') {
          this.events.publish(eventPayload);
        } else if (typeof this.events.emit === 'function') {
          this.events.emit(AFFINITY_BEHAVIOR_SHIFT_EVENT, eventPayload);
        }
      }
      if (this.onBehaviorShift) {
        this.onBehaviorShift(eventPayload);
      }
    }

    return shiftSummary;
  }

  recordInteractionDeed(npcId, deedTag, context = {}) {
    return this._applyDeedAndCaptureShift(npcId, deedTag, context);
  }

  recordFavoriteGift(npcId, giftSpec = {}) {
    const cleanId = String(npcId || '').trim();
    const meta = this._registeredNpcContexts.get(cleanId);
    const giftCategory = String(giftSpec.category || 'artisan_keepsake');
    const isMatchedFavorite =
      giftSpec.isFavorite !== false &&
      (!meta?.favoriteGiftCategory ||
        !giftSpec.category ||
        meta.favoriteGiftCategory === giftCategory);
    const deedTag = isMatchedFavorite
      ? 'gifted_cherished_keepsake'
      : 'gifted_homegrown_produce';
    return this._applyDeedAndCaptureShift(cleanId, deedTag, {
      ...giftSpec,
      targetLabelZh: giftSpec.giftLabelZh || giftSpec.itemId || '心仪信物',
    });
  }

  recordPersonalCommissionCompleted(npcId, commissionSpec = {}) {
    return this._applyDeedAndCaptureShift(npcId, 'completed_personal_commission', {
      ...commissionSpec,
      targetLabelZh: commissionSpec.commissionTitleZh || commissionSpec.questId || '私人托付',
    });
  }

  recordCampfireEnsembleHarmony(npcId, performanceSpec = {}) {
    return this._applyDeedAndCaptureShift(npcId, 'campfire_duet_harmony', {
      ...performanceSpec,
      targetLabelZh: performanceSpec.songTitleZh || performanceSpec.songId || '篝火合奏曲',
    });
  }

  recordFactionCreedViolation(npcId, violationSpec = {}) {
    return this._applyDeedAndCaptureShift(npcId, 'violated_faction_creed', {
      ...violationSpec,
      creedId: violationSpec.creedId || 'hearth_mutual_aid',
      targetLabelZh: violationSpec.reasonZh || '违背立身信条',
    });
  }

  serialize() {
    const cipherToken = this.affinityEngine.serializeOpaqueBondSnapshot();
    const personas = [];
    for (const meta of this._registeredNpcContexts.values()) {
      personas.push({
        npcId: meta.npcId,
        nameZh: meta.nameZh,
        occupationId: meta.occupationId,
        factionCreedId: meta.factionCreedId,
        favoriteGiftCategory: meta.favoriteGiftCategory,
        settlementId: meta.settlementId,
      });
    }
    const snapshot = Object.freeze({
      contractVersion: 1,
      hiddenNpcAffinityCipherBlob: cipherToken,
      registeredNpcContexts: Object.freeze(personas),
    });
    assertZeroNumericAffinityLeak(snapshot);
    return snapshot;
  }

  hydrate(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      return { ok: false, errorCode: 'INVALID_AFFINITY_SNAPSHOT' };
    }
    const token =
      typeof snapshot.hiddenNpcAffinityCipherBlob === 'string'
        ? snapshot.hiddenNpcAffinityCipherBlob
        : typeof snapshot.cipherBlob === 'string'
          ? snapshot.cipherBlob
          : null;
    if (!token) {
      return { ok: false, errorCode: 'MISSING_CIPHER_BLOB' };
    }

    this._registeredNpcContexts.clear();
    this._lastObservableProfiles.clear();

    if (Array.isArray(snapshot.registeredNpcContexts)) {
      for (let i = 0; i < snapshot.registeredNpcContexts.length; i += 1) {
        const entry = snapshot.registeredNpcContexts[i];
        if (entry && entry.npcId) {
          this.registerNpcPersona(entry, entry);
        }
      }
    }

    const restored = this.affinityEngine.restoreOpaqueBondSnapshot(token);
    if (!restored) {
      return { ok: false, errorCode: 'CORRUPTED_CIPHER_BLOB' };
    }

    for (const npcId of this._registeredNpcContexts.keys()) {
      this._lastObservableProfiles.set(npcId, this.evaluateObservableBehaviorProfile(npcId));
    }

    return {
      ok: true,
      restoredNpcCount: this._registeredNpcContexts.size,
    };
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }

  dispose() {
    this._registeredNpcContexts.clear();
    this._lastObservableProfiles.clear();
    this.events = null;
    this.onBehaviorShift = null;
  }
}

export function createObservableAffinityBehaviorBridge(options = {}) {
  return new ObservableAffinityBehaviorBridge(options);
}

export default ObservableAffinityBehaviorBridge;
