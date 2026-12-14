/**
 * @file src/domain/encounters/RareEncounterEngine.js
 * Event-Driven Causal Rare Encounter Runtime Engine with Hidden Luck Integration,
 * Per-World Partial Loot Availability, Zero-Checklist Personal Travel Journal,
 * Non-Linear Multi-Clue Entry, Mid-Event Twists (Serendipity & Grim Detours),
 * Key-NPC Fallback Policies, and Differentiated World Mutations / Reward Requests
 * (Wave 8 Track B W8-B6-08 / W8-B7-04).
 *
 * Strict privacy & architectural invariants:
 * - ZERO Three.js / DOM / rendering objects; pure domain state & RegionDelta operations.
 * - ZERO raw numeric hidden luck values ever appear in public views, encounter snapshots,
 *   clue inspections, twist cards, or RegionOperations.
 * - ZERO raw `worldSeed` strings ever appear in reward requests, provenance contexts, or
 *   journal entries (only 4-char uppercase `originWorldDigest`).
 * - ZERO checklist encyclopedia leaks (`totalInCatalog`, `remainingCount`, `completionPercent`,
 *   `locked: true`, `lit: false`, `已点亮`, `未点亮`, `未解锁`, `收集进度`, etc.).
 * - High hidden luck gently elevates rare clue encounter rates via `computeEncounterGenerationBias()`
 *   and `rollWeightedEncounterTier()`, strictly bounded by `worldRemainingByTier` so world
 *   `maxPerWorld` caps are NEVER exceeded.
 */

import {
  assertNoChecklistLeak,
  buildPersonalTravelJournalView,
  isExperiencedJournalEntry,
  normalizeJournalCategory,
  stripChecklistFieldsDeep,
} from '../../core/DiscoveryJournalRules.js';
import {
  createHiddenLuckService,
  createInitialHiddenFortune,
} from '../../core/HiddenLuckService.js';
import {
  assertValidIdentityId,
  computeDeterministicHash128,
  computeRewardClaimKey,
  computeShortDigest,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  computeEffectiveTierDistribution,
  rollItemQualityForTier,
  rollWeightedEncounterTier,
} from '../../core/RarityTuningConfig.js';
import { createDefaultRewardCatalog } from '../../core/RewardCatalog.js';
import {
  classifyRewardTradeEligibility,
  generateWorldLootAvailability,
  isRewardAvailableInWorld,
} from '../../core/WorldLootAvailability.js';
import {
  WorldRarityBudgetManager,
  createForkedDeterministicRng,
} from './WorldRarityBudgetManager.js';

const FORBIDDEN_PUBLIC_LUCK_KEYS = Object.freeze([
  'baseLuck',
  'effectiveLuck',
  'karmaStreak',
  'blessingShift',
  'fateTurbulence',
  'misfortuneDebt',
  'explorationAttunement',
  'craftSerendipity',
  'ecologicalHarmony',
  'socialResonance',
]);

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function deepClone(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(deepClone);
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = deepClone(v);
  }
  return out;
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function isSlowLifeDef(def) {
  if (!def || typeof def !== 'object') return false;
  return def.line === 'life' || def.category === 'life_masterwork';
}

function matchesAxisLine(def, targetAxis) {
  if (!def || typeof def !== 'object') return false;
  if (targetAxis === 'life') {
    return isSlowLifeDef(def) || def.line === 'hybrid';
  }
  return def.line === 'adventure' || def.line === 'hybrid';
}

/**
 * Private internal adapter supporting both `HiddenLuckService` fortune vectors
 * (`baseLuck`, `karmaStreak`, `blessingShift`, `fateTurbulence`, `misfortuneDebt`)
 * and `Rewards.d.ts` `HiddenFortuneVector` (`explorationAttunement`, `craftSerendipity`,
 * `ecologicalHarmony`, `socialResonance` in [0, 100]).
 * NEVER exported to UI layers.
 */
function toInternalServiceFortune(rawFortune, fallbackSeed = 'default_fortune') {
  if (!isPlainObject(rawFortune)) {
    return createInitialHiddenFortune(fallbackSeed);
  }
  if (
    typeof rawFortune.baseLuck === 'number' ||
    typeof rawFortune.karmaStreak === 'number' ||
    typeof rawFortune.fateTurbulence === 'number'
  ) {
    return {
      version: 1,
      baseLuck: clamp(Number(rawFortune.baseLuck) || 0, -1, 1),
      karmaStreak: clamp(Number(rawFortune.karmaStreak) || 0, -1, 1),
      blessingShift: clamp(Number(rawFortune.blessingShift) || 0, -0.5, 0.5),
      fateTurbulence: clamp(Number(rawFortune.fateTurbulence ?? 0.35), 0, 1),
      misfortuneDebt: clamp(Number(rawFortune.misfortuneDebt) || 0, 0, 1),
      echoCount: Math.max(0, Math.floor(Number(rawFortune.echoCount) || 0)),
      lastOutcomeTag: typeof rawFortune.lastOutcomeTag === 'string' ? rawFortune.lastOutcomeTag : 'none',
    };
  }
  if (typeof rawFortune.explorationAttunement === 'number') {
    const avgAxis =
      ((Number(rawFortune.explorationAttunement) || 50) +
        (Number(rawFortune.craftSerendipity) || 50) +
        (Number(rawFortune.ecologicalHarmony) || 50) +
        (Number(rawFortune.socialResonance) || 50)) /
      4;
    const mappedBaseLuck = clamp((avgAxis - 50) / 50, -1, 1);
    const spread =
      Math.abs((Number(rawFortune.explorationAttunement) || 50) - (Number(rawFortune.craftSerendipity) || 50)) / 100;
    return {
      version: 1,
      baseLuck: mappedBaseLuck,
      karmaStreak: 0,
      blessingShift: 0,
      fateTurbulence: clamp(0.25 + spread * 0.65, 0, 1),
      misfortuneDebt: mappedBaseLuck < -0.25 ? 0.2 : 0,
      echoCount: 0,
      lastOutcomeTag: 'none',
    };
  }
  return createInitialHiddenFortune(fallbackSeed);
}

/**
 * Private internal composite luck scalar used ONLY inside tier roll weighting.
 * Mirrors `HiddenLuckService` composite weighting scaled by `globalLuckMultiplier`,
 * and is NEVER returned or serialized into public payloads.
 */
function derivePrivateCompositeLuck(serviceFortune, globalLuckMultiplier = 1.0) {
  const f = toInternalServiceFortune(serviceFortune);
  const raw =
    f.baseLuck * 0.55 +
    f.karmaStreak * 0.25 +
    f.blessingShift * 0.45 +
    f.misfortuneDebt * 0.35;
  return {
    effectiveLuck: clamp(raw * clamp(Number(globalLuckMultiplier) || 1.0, 0, 2), -1, 1),
    fateTurbulence: clamp(f.fateTurbulence, 0, 1),
  };
}

/**
 * Maps `RarityTuningConfig` craftsmanship quality to `Rewards.d.ts` `ItemQuality`.
 */
function mapCraftQualityToContractQuality(rolledQuality) {
  switch (rolledQuality) {
    case 'common':
      return 'common';
    case 'fine':
      return 'fine';
    case 'masterwork':
      return 'masterwork';
    case 'exquisite':
      return 'superior';
    case 'legendary':
      return 'heirloom';
    default:
      return 'fine';
  }
}

/**
 * Builds a dynamic grim/dark detour resolution branch whenever a grim fate twist
 * (`cursed_relic_detour`, `rival_faction_escalation`, `unstable_anomaly_surge`)
 * strikes an active encounter, ensuring misfortune yields memorable high-tension
 * gameplay and rare rewards rather than dead-end punishment.
 */
function synthesizeGrimDetourSolution(template, twistRecord) {
  const firstReward =
    template.solutions?.[0]?.rewardBindings?.[0] || {
      rewardSlotId: 'slot_primary',
      rewardDefinitionId: 'rew_rel_t3_ember_surface_signet',
      category: 'armor_relic',
      grantScope: 'per_player',
      provenanceClass: 'regional_notable',
    };

  const labelByTwist = {
    cursed_relic_detour: '涉险勘破暗印裂隙',
    rival_faction_escalation: '周旋反制横插劲敌',
    unstable_anomaly_surge: '逆风镇抚天时异变',
  };

  return deepFreeze({
    solutionId: `sol_grim_${twistRecord.twistKind}`,
    approach: 'grim_high_stakes_counterplay',
    labelZh: labelByTwist[twistRecord.twistKind] || '逆境险中求胜',
    summaryZh: twistRecord.hintZh,
    isCombatRoute: twistRecord.twistKind === 'rival_faction_escalation',
    isGrimDetour: true,
    requiresTwistPolarity: 'grim',
    requiresTwistTags: twistRecord.unlockedBranchTag ? [twistRecord.unlockedBranchTag] : [],
    minCluesRequired: 1,
    worldMutations: [
      {
        mutationId: `mut_grim_${template.templateId}_${twistRecord.twistKind}`,
        operationKind: 'encounter.resolved',
        targetEntityId: `anomaly_${template.templateId}`,
        summaryZh: `化险为夷平息异变：${twistRecord.titleZh}`,
        payload: {
          grimTwistKind: twistRecord.twistKind,
          unlockedBranchTag: twistRecord.unlockedBranchTag,
          highStakesOvercome: true,
        },
      },
      {
        mutationId: `mut_grim_flag_${template.templateId}`,
        operationKind: 'world.flag.set',
        targetEntityId: `flag_grim_${template.templateId}`,
        summaryZh: '险境奇遇事迹留存地方传闻。',
        payload: {
          flagKey: `${template.templateId}_${twistRecord.twistKind}_overcome`,
          value: true,
        },
      },
      ...(template.rarityTier >= 4
        ? [
            {
              mutationId: `mut_grim_prosperity_${template.templateId}`,
              operationKind: 'settlement.prosperity.changed',
              targetEntityId: `settlement_${template.templateId}`,
              summaryZh: '排除暗患后聚落重获安宁生机。',
              payload: { prosperityState: 'flourishing', grimCrisisAverted: true },
            },
          ]
        : []),
    ],
    rewardBindings: [
      {
        ...firstReward,
        rewardSlotId: 'slot_grim_primary',
        provenanceClass: template.rarityTier >= 3 ? 'world_unique' : 'regional_notable',
      },
    ],
  });
}

function assertZeroHiddenLuckLeak(payload) {
  if (!payload || typeof payload !== 'object') return;
  const stack = [payload];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (!cur || typeof cur !== 'object') continue;
    for (const k of Object.keys(cur)) {
      if (FORBIDDEN_PUBLIC_LUCK_KEYS.includes(k)) {
        throw new Error(`Security/Privacy violation: raw hidden fortune field "${k}" leaked into public output`);
      }
      const val = cur[k];
      if (val && typeof val === 'object') {
        stack.push(val);
      }
    }
  }
}

/**
 * Runtime orchestrator for causal multi-clue rare encounters, hidden luck biasing,
 * per-world partial loot subset resolution, zero-checklist personal travel journal recording,
 * mid-event twists, NPC fallback routing, and permanent world mutations.
 */
export class RareEncounterEngine {
  /**
   * @param {object} options
   * @param {WorldRarityBudgetManager} options.budgetManager
   * @param {object} [options.hiddenLuckService]
   * @param {object} [options.rewardCatalog]
   * @param {object} [options.worldLootAvailability]
   * @param {boolean} [options.enforceWorldLootSubset]
   * @param {boolean} [options.enforceWorldLootSubsetOnForcedFamilies=false]
   * @param {string} [options.worldName='灰湾大陆']
   */
  constructor(options = {}) {
    if (!options || !(options.budgetManager instanceof WorldRarityBudgetManager)) {
      throw new TypeError('RareEncounterEngine requires a WorldRarityBudgetManager instance as options.budgetManager');
    }
    this._budgetManager = options.budgetManager;
    this._rewardCatalog =
      options.rewardCatalog || this._budgetManager.rewardCatalog || createDefaultRewardCatalog();
    this._explicitWorldLootOverride = isPlainObject(options.worldLootAvailability);
    this._worldLootAvailability = this._explicitWorldLootOverride
      ? options.worldLootAvailability
      : options.rewardCatalog
        ? generateWorldLootAvailability({
            worldSeed: this._budgetManager.worldSeed,
            worldId: this._budgetManager.worldId,
            worldMode: this._budgetManager.worldMode || 'free_random',
            masterCatalog: this._rewardCatalog,
          })
        : this._budgetManager.worldLootAvailability;
    this._enforceWorldLootSubset =
      options.enforceWorldLootSubset !== undefined
        ? Boolean(options.enforceWorldLootSubset)
        : this._budgetManager.enforceWorldLootSubset;
    this._enforceSubsetOnForcedFamilies = Boolean(options.enforceWorldLootSubsetOnForcedFamilies);

    this._hiddenLuckService =
      options.hiddenLuckService ||
      createHiddenLuckService({ rarityTuning: this._budgetManager.tuningProfile });
    this._worldName =
      typeof options.worldName === 'string' && options.worldName.trim() ? options.worldName.trim() : '灰湾大陆';

    /** @type {Map<string, object>} Private passportId -> service hiddenFortune vector */
    this._privateFortunes = new Map();

    /** @type {Map<string, object>} opportunityId -> runtime investigation/twist/resolution state */
    this._sessions = new Map();

    /** @type {Map<string, Array<object>>} passportId -> experienced personal travel journal entries */
    this._journalEntriesByPassport = new Map();

    /** @type {Map<string, number>} regionId -> monotonic RegionDelta revision */
    this._regionRevisions = new Map();
    /** @type {Map<string, string>} regionId -> latest stateHash */
    this._regionHashes = new Map();
    this._opSequence = 0;
  }

  get budgetManager() {
    return this._budgetManager;
  }

  get catalog() {
    return this._budgetManager.catalog;
  }

  get rewardCatalog() {
    return this._rewardCatalog;
  }

  get worldLootAvailability() {
    return this._worldLootAvailability;
  }

  get originWorldDigest() {
    return (
      this._worldLootAvailability?.originWorldDigest ||
      computeShortDigest(this._budgetManager.worldSeed, 4)
    );
  }

  get tuningProfile() {
    return this._budgetManager.tuningProfile;
  }

  /**
   * Updates the active rarity tuning profile across both `WorldRarityBudgetManager`
   * and `HiddenLuckService` in one atomic call.
   */
  updateTuningProfile(presetOrOverrides, extraOverrides = null) {
    const updated = this._budgetManager.updateTuningProfile(presetOrOverrides, extraOverrides);
    this._hiddenLuckService.setRarityTuning(updated);
    return updated;
  }

  /**
   * Registers or updates a character's private `hiddenFortune` inside the engine.
   * Accepts a `HiddenLuckService` fortune vector, a `Rewards.d.ts` `HiddenFortuneVector`,
   * or a deterministic seed string.
   */
  registerPassportFortune(passportId, fortuneOrSeed) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const fortune =
      typeof fortuneOrSeed === 'string' || typeof fortuneOrSeed === 'number' || fortuneOrSeed === undefined
        ? this._hiddenLuckService.createInitialFortune(
            fortuneOrSeed ?? `${this._budgetManager.worldSeed}:${passportId}`
          )
        : toInternalServiceFortune(fortuneOrSeed, passportId);
    this._privateFortunes.set(passportId, Object.freeze({ ...fortune }));
    return this.getPublicFortuneOmen(passportId);
  }

  _getOrCreatePrivateFortune(passportId, inlineFortune = null) {
    if (inlineFortune) {
      const normalized = Object.freeze(toInternalServiceFortune(inlineFortune, passportId || 'inline'));
      if (passportId && isValidIdentityId(passportId, 'passport')) {
        this._privateFortunes.set(passportId, normalized);
      }
      return normalized;
    }
    if (passportId && this._privateFortunes.has(passportId)) {
      return this._privateFortunes.get(passportId);
    }
    const created = this._hiddenLuckService.createInitialFortune(
      `${this._budgetManager.worldSeed}:${passportId || 'guest'}`
    );
    if (passportId && isValidIdentityId(passportId, 'passport')) {
      this._privateFortunes.set(passportId, created);
    }
    return created;
  }

  /**
   * @internal Persistence-only export for `SaveSlotManager` / `CharacterPassport` storage.
   * Must NEVER be passed directly to UI views; UI layers must call `getPublicFortuneOmen()`.
   */
  exportPrivateFortuneForPersistence(passportId) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    return this._getOrCreatePrivateFortune(passportId);
  }

  /**
   * Returns the ONLY UI-safe qualitative fortune omen reading (`quiet_stars`, `warm_breeze`,
   * `keen_wind`, `gilded_omen`, `storm_shadow`) — guaranteed 0 numeric luck fields.
   */
  getPublicFortuneOmen(passportId, options = {}) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const privateFortune = this._getOrCreatePrivateFortune(passportId);
    const view = this._hiddenLuckService.getPublicFortuneView(privateFortune, options);
    assertZeroHiddenLuckLeak(view);
    return view;
  }

  /**
   * Records a strictly experienced personal travel journal entry (`DiscoveryJournalRules`).
   * Never records unlit, locked, undiscovered, or total-catalog checklist state.
   */
  _recordExperiencedJournalEntry({
    passportId,
    opp,
    template,
    noteZh,
    currentGameDay = 0,
    gameSeconds = 0,
    witnessRole = 'lead_explorer',
    solutionId = null,
  }) {
    if (!isValidIdentityId(passportId, 'passport')) return null;

    const baseMs = Date.UTC(2026, 0, 1) + Math.max(0, Math.floor(Number(currentGameDay) || 0)) * 86400000 + Math.max(0, Math.floor(Number(gameSeconds) || 0)) * 1000;
    const isoTs = new Date(baseMs).toISOString();

    const rawEntry = stripChecklistFieldsDeep({
      entryId: `jrn_enc_${opp.opportunityId}`,
      discoveryId: `jrn_enc_${opp.opportunityId}`,
      category: normalizeJournalCategory('encounter'),
      titleZh: template.nameZh,
      noteZh: typeof noteZh === 'string' && noteZh.trim() ? noteZh.trim() : template.summaryZh,
      originLabelZh: `亲历于${this._worldName}第${Math.max(1, Math.floor(Number(currentGameDay) || 0) + 1)}日`,
      worldLabelZh: this._worldName,
      worldId: this._budgetManager.worldId,
      originWorldDigest: this.originWorldDigest,
      firstWitnessedAt: isoTs,
      witnessPassportId: passportId,
      witnessRole,
      rarityTier: opp.tier,
      ...(solutionId ? { solutionId } : {}),
    });

    if (!isExperiencedJournalEntry(rawEntry)) {
      return null;
    }
    const check = assertNoChecklistLeak(rawEntry);
    if (!check.ok) {
      throw new Error(`Encounter journal entry checklist leak: ${check.violations.join('; ')}`);
    }

    const list = this._journalEntriesByPassport.get(passportId) || [];
    const existingIdx = list.findIndex((e) => e.entryId === rawEntry.entryId);
    if (existingIdx >= 0) {
      const prev = list[existingIdx];
      list[existingIdx] = Object.freeze({
        ...prev,
        noteZh: solutionId ? rawEntry.noteZh : prev.noteZh,
        witnessRole: prev.witnessRole === 'lead_resolver' ? prev.witnessRole : rawEntry.witnessRole,
        ...(solutionId ? { solutionId } : {}),
      });
    } else {
      list.push(Object.freeze(rawEntry));
    }
    this._journalEntriesByPassport.set(passportId, list);
    return list[existingIdx >= 0 ? existingIdx : list.length - 1];
  }

  /**
   * Returns a zero-checklist Personal Travel Journal view (`mode: 'personal_experienced_journal'`)
   * containing ONLY encounters actually discovered/experienced by `passportId`.
   */
  getPersonalTravelJournal(passportId, options = {}) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const rawList = stripChecklistFieldsDeep(this._journalEntriesByPassport.get(passportId) || []);
    const view = buildPersonalTravelJournalView(rawList, {
      ...options,
      passportId,
    });
    const leakCheck = assertNoChecklistLeak(view);
    if (!leakCheck.ok) {
      throw new Error(`Personal travel journal checklist leak: ${leakCheck.violations.join('; ')}`);
    }
    assertZeroHiddenLuckLeak(view);
    return deepFreeze(view);
  }

  /**
   * Lists raw sanitized experienced journal records for `passportId`.
   */
  listExperiencedJournalEntries(passportId) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const entries = stripChecklistFieldsDeep(
      (this._journalEntriesByPassport.get(passportId) || []).filter(isExperiencedJournalEntry)
    );
    const leakCheck = assertNoChecklistLeak(entries);
    if (!leakCheck.ok) {
      throw new Error(`Experienced journal entries checklist leak: ${leakCheck.violations.join('; ')}`);
    }
    return deepFreeze(entries);
  }

  _resolveEffectiveRewardForBinding(binding, opp, fullSolution, isForcedShowcase = false) {
    const preferredId = binding.rewardDefinitionId;
    const preferredDef = this._rewardCatalog.get(preferredId);

    if (!this._enforceWorldLootSubset || isForcedShowcase || !this._worldLootAvailability) {
      return preferredDef;
    }
    if (preferredDef && preferredDef.rarityTier <= 1) {
      return preferredDef;
    }
    if (isRewardAvailableInWorld(this._worldLootAvailability, preferredId)) {
      return preferredDef;
    }

    const targetTier = preferredDef ? preferredDef.rarityTier : Math.max(2, Math.min(4, opp.tier));
    const targetAxis =
      opp.branchAxis === 'life' || (preferredDef && isSlowLifeDef(preferredDef)) ? 'life' : 'adventure';
    const targetCategory = preferredDef?.category || binding.category || null;
    const wantsWorldUnique = binding.grantScope === 'world_unique' || preferredDef?.uniqueScope === 'world';

    const availDefs = (this._worldLootAvailability.availableRewardIds || [])
      .map((id) => this._rewardCatalog.get(id))
      .filter(Boolean);
    if (availDefs.length === 0) {
      return preferredDef;
    }

    const rarePool = availDefs.filter((d) => d.rarityTier >= 2);
    const basePool = rarePool.length > 0 ? rarePool : availDefs;

    const exactTierLineCat = basePool.filter(
      (d) =>
        d.rarityTier === targetTier &&
        matchesAxisLine(d, targetAxis) &&
        (!targetCategory || d.category === targetCategory)
    );
    const exactTierLine = basePool.filter(
      (d) => d.rarityTier === targetTier && matchesAxisLine(d, targetAxis)
    );
    const exactTier = basePool.filter((d) => d.rarityTier === targetTier);
    const nearestTierSameLine = basePool
      .filter((d) => matchesAxisLine(d, targetAxis))
      .sort((a, b) => Math.abs(a.rarityTier - targetTier) - Math.abs(b.rarityTier - targetTier));

    let bucket =
      exactTierLineCat.length > 0
        ? exactTierLineCat
        : exactTierLine.length > 0
          ? exactTierLine
          : exactTier.length > 0
            ? exactTier
            : nearestTierSameLine.length > 0
              ? nearestTierSameLine
              : basePool;

    const scopeFiltered = bucket.filter((d) =>
      wantsWorldUnique ? d.uniqueScope === 'world' : d.uniqueScope !== 'world'
    );
    if (scopeFiltered.length > 0) {
      bucket = scopeFiltered;
    }

    const ranked = bucket
      .map((def) => ({
        def,
        hash: computeDeterministicHash128(
          `${this._budgetManager.worldSeed}|engine_reward_remap|${preferredId}|${fullSolution.solutionId}|${binding.rewardSlotId}|${def.rewardId}`
        ),
      }))
      .sort((a, b) => (a.hash < b.hash ? -1 : a.hash > b.hash ? 1 : a.def.rewardId.localeCompare(b.def.rewardId)));

    return ranked[0].def;
  }

  _getOrCreateSession(opportunityId) {
    if (this._sessions.has(opportunityId)) {
      return this._sessions.get(opportunityId);
    }
    const opp = this._budgetManager.getOpportunity(opportunityId);
    if (!opp) {
      throw new RangeError(`Opportunity "${opportunityId}" does not exist in WorldRarityState`);
    }
    const session = {
      opportunityId,
      templateId: opp.templateId,
      discoveredClueIds: [],
      entryClueId: null,
      stage: 'undiscovered',
      unavailableActorSlots: new Set(),
      activeFallbackId: opp.fallbackBindingId || null,
      twists: [],
      unlockedBranchTags: new Set(),
      grimSolutions: [],
      participants: new Set(),
      resolvedSolutionId: null,
      resolutionSummary: null,
      rewardRequests: [],
    };
    this._sessions.set(opportunityId, session);
    return session;
  }

  _appendRegionOperations(regionId, rawOps, { actorId = null, passportId = null, gameSeconds = 0 } = {}) {
    const prevRev = this._regionRevisions.get(regionId) || 0;
    const baseHash =
      this._regionHashes.get(regionId) ||
      computeDeterministicHash128(`cinder:region_base:v1:${this._budgetManager.worldId}:${regionId}`);

    let curRev = prevRev;
    const operations = [];
    for (const item of rawOps) {
      curRev += 1;
      this._opSequence += 1;
      const op = Object.freeze({
        opId: `rop_${regionId}_${curRev}_${this._opSequence}`,
        kind: item.kind,
        entityId: item.entityId,
        actorId: actorId || null,
        passportId: passportId || null,
        revision: curRev,
        gameSeconds: Math.max(0, Number(gameSeconds) || 0),
        payload: deepFreeze(deepClone(item.payload || {})),
        redactedForNonParticipants: Boolean(item.redactedForNonParticipants),
      });
      assertZeroHiddenLuckLeak(op);
      operations.push(op);
    }

    const resultHash = computeDeterministicHash128(
      `${baseHash}|rev=${curRev}|ops=${operations.map((o) => `${o.opId}:${o.kind}:${o.entityId}`).join(',')}`
    );
    this._regionRevisions.set(regionId, curRev);
    this._regionHashes.set(regionId, resultHash);

    const patch = deepFreeze({
      worldId: this._budgetManager.worldId,
      domainId: 0,
      floorId: 0,
      regionId,
      epoch: 1,
      baseHash,
      fromRevision: prevRev,
      toRevision: curRev,
      operations,
      resultHash,
    });
    return { operations: Object.freeze(operations), regionDeltaPatch: patch };
  }

  /**
   * Computes the effective tier discovery probability table (T0..T4) for a player
   * in a given region/polity, combining `RarityTuningProfile`, `HiddenLuckService`,
   * and live `worldRemainingByTier` (so exhausted tiers collapse strictly to 0).
   * Returns a UI-safe summary (zero raw internal fortune vector axes).
   */
  previewTierDiscoveryProbabilities({
    passportId,
    hiddenFortune = null,
    regionId = null,
    polityId = null,
    crossSaveSeenTierCounts = null,
    allowedTiers = null,
  } = {}) {
    const fortune = this._getOrCreatePrivateFortune(passportId, hiddenFortune);
    const remainingByTier = this._budgetManager.getRemainingDiscoverableByTier({ regionId, polityId });
    const privateComposite = derivePrivateCompositeLuck(fortune, this._budgetManager.globalLuckMultiplier);

    const dist = computeEffectiveTierDistribution(this.tuningProfile, {
      effectiveLuck: privateComposite.effectiveLuck,
      fateTurbulence: privateComposite.fateTurbulence,
      worldRemainingByTier: remainingByTier,
      crossSaveSeenTierCounts,
      allowedTiers,
    });

    const publicSummary = deepFreeze({
      profileId: dist.profileId,
      probabilities: dist.probabilities,
      weights: dist.weights,
      exhaustedTiers: dist.exhaustedTiers,
      remainingByTier,
      omen: this._hiddenLuckService.getPublicFortuneView(fortune),
    });
    assertZeroHiddenLuckLeak(publicSummary);
    return publicSummary;
  }

  /**
   * Rolls an ambient exploration clue encounter in `regionId` / `polityId` weighted by
   * the player's hidden fortune AND strictly bounded by the world's remaining tier budgets.
   *
   * If all discoverable opportunities in the scope are exhausted, returns `{ found: false }`
   * and records a `'dry_streak'` karmic echo (building `misfortuneDebt` protection) without
   * ever exceeding `maxPerWorld`!
   */
  rollAmbientClueEncounter({
    passportId,
    actorId = null,
    hiddenFortune = null,
    regionId = null,
    polityId = null,
    rng = null,
    currentGameDay = 0,
    gameSeconds = 0,
    autoDiscover = true,
  } = {}) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const fortune = this._getOrCreatePrivateFortune(passportId, hiddenFortune);
    const remainingByTier = this._budgetManager.getRemainingDiscoverableByTier({ regionId, polityId });
    const privateComposite = derivePrivateCompositeLuck(fortune, this._budgetManager.globalLuckMultiplier);

    const activeRng =
      rng ||
      createForkedDeterministicRng(
        `${this._budgetManager.worldSeed}|ambient|${passportId}|${regionId || 'all'}|day=${currentGameDay}|op=${this._opSequence}`
      );

    const tierRoll = rollWeightedEncounterTier(activeRng, this.tuningProfile, {
      effectiveLuck: privateComposite.effectiveLuck,
      fateTurbulence: privateComposite.fateTurbulence,
      worldRemainingByTier: remainingByTier,
    });

    if (tierRoll.exhausted || tierRoll.tier === null) {
      const updatedFortune = this._hiddenLuckService.recordOutcomeEcho(fortune, 'dry_streak');
      this._privateFortunes.set(passportId, updatedFortune);
      const emptyResult = deepFreeze({
        found: false,
        exhausted: true,
        rolledTier: null,
        omen: this._hiddenLuckService.getPublicFortuneView(updatedFortune),
      });
      assertZeroHiddenLuckLeak(emptyResult);
      return emptyResult;
    }

    const candidates = this._budgetManager.listOpportunities({
      tier: tierRoll.tier,
      regionId,
      polityId,
      states: ['reserved', 'available'],
    });

    if (candidates.length === 0) {
      const emptyResult = deepFreeze({
        found: false,
        exhausted: true,
        rolledTier: tierRoll.tier,
        omen: this._hiddenLuckService.getPublicFortuneView(fortune),
      });
      assertZeroHiddenLuckLeak(emptyResult);
      return emptyResult;
    }

    // Weight individual candidate opportunities via HiddenLuckService.computeEncounterGenerationBias()
    let weightedTotal = 0;
    const weightedPool = candidates.map((opp) => {
      const bias = this._hiddenLuckService.computeEncounterGenerationBias(
        fortune,
        {
          tier: opp.tier,
          isRareVariant: opp.tier >= 3,
          colorMorphCandidate: opp.branchAxis === 'life' || opp.tier >= 3,
          remainingBudget: remainingByTier[opp.tier],
        },
        this.tuningProfile
      );
      const w = Math.max(0, bias.weightMultiplier * (1 + Math.max(0, bias.clueVisibilityBonus)));
      weightedTotal += w;
      return { opp, weight: w, bias };
    });

    const pickDraw =
      (typeof activeRng === 'function' ? activeRng() : activeRng.nextFloat()) * (weightedTotal || 1);
    let acc = 0;
    let chosenEntry = weightedPool[0];
    for (const item of weightedPool) {
      acc += item.weight;
      if (pickDraw <= acc) {
        chosenEntry = item;
        break;
      }
    }

    const template = this.catalog.getTemplate(chosenEntry.opp.templateId);
    const clueDraw = typeof activeRng === 'function' ? activeRng() : activeRng.nextFloat();
    const chosenClue = template.clues[Math.floor(clueDraw * template.clues.length) % template.clues.length];

    if (!autoDiscover) {
      const previewRes = deepFreeze({
        found: true,
        exhausted: false,
        rolledTier: chosenEntry.opp.tier,
        opportunityId: chosenEntry.opp.opportunityId,
        templateId: template.templateId,
        familyId: template.familyId,
        regionId: chosenEntry.opp.regionId,
        surfacedClue: {
          clueId: chosenClue.clueId,
          sourceKind: chosenClue.sourceKind,
          labelZh: chosenClue.labelZh,
          observationZh: chosenClue.observationZh,
        },
        omen: this._hiddenLuckService.getPublicFortuneView(fortune),
      });
      assertZeroHiddenLuckLeak(previewRes);
      return previewRes;
    }

    const inspected = this.inspectClue({
      opportunityId: chosenEntry.opp.opportunityId,
      clueId: chosenClue.clueId,
      passportId,
      actorId,
      pursueImmediately: false,
      currentGameDay,
      gameSeconds,
    });

    const result = deepFreeze({
      found: true,
      exhausted: false,
      rolledTier: chosenEntry.opp.tier,
      opportunityId: chosenEntry.opp.opportunityId,
      templateId: template.templateId,
      familyId: template.familyId,
      regionId: chosenEntry.opp.regionId,
      surfacedClue: inspected.clue,
      lifecycleState: inspected.lifecycleState,
      regionOperations: inspected.regionOperations,
      omen: this._hiddenLuckService.getPublicFortuneView(fortune),
    });
    assertZeroHiddenLuckLeak(result);
    return result;
  }

  /**
   * Non-linear clue entry & investigation:
   * Players may inspect ANY of an encounter's 2-5 independent field, market, rumor,
   * correspondence, or ecological clues in ANY order (zero sequential exclamation-mark lock!).
   */
  inspectClue({
    opportunityId,
    clueId,
    passportId,
    actorId = null,
    pursueImmediately = false,
    currentGameDay = 0,
    gameSeconds = 0,
  } = {}) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    assertValidIdentityId(passportId, 'passport', 'passportId');

    let opp = this._budgetManager.getOpportunity(opportunityId);
    if (!opp) {
      throw new RangeError(`Unknown opportunityId "${opportunityId}"`);
    }
    if (opp.state === 'resolved' || opp.state === 'claimed' || opp.state === 'retired') {
      throw new RangeError(`Cannot inspect clues on completed/retired opportunity "${opportunityId}" (state=${opp.state})`);
    }

    const template = this.catalog.getTemplate(opp.templateId);
    const clue = template.clues.find((c) => c.clueId === clueId);
    if (!clue) {
      throw new RangeError(
        `Clue "${String(clueId)}" does not belong to template "${template.templateId}" (available clues: ${template.clues.map((c) => c.clueId).join(', ')})`
      );
    }

    const session = this._getOrCreateSession(opportunityId);
    session.participants.add(passportId);

    const pendingOps = [];
    if (opp.state === 'reserved') {
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'available', { currentGameDay });
    }
    if (opp.state === 'available') {
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'discovered', { currentGameDay });
      session.stage = 'investigation';
      session.entryClueId = clue.clueId;
      pendingOps.push({
        kind: 'encounter.revealed',
        entityId: opportunityId,
        payload: {
          opportunityId,
          templateId: template.templateId,
          tier: opp.tier,
          entryClueId: clue.clueId,
          entrySourceKind: clue.sourceKind,
        },
      });
    }

    if (!session.discoveredClueIds.includes(clue.clueId)) {
      session.discoveredClueIds.push(clue.clueId);
    }

    if (pursueImmediately && opp.state === 'discovered') {
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'active', { currentGameDay });
      session.stage = clue.leadsToStage || 'investigation';
    }

    this._recordExperiencedJournalEntry({
      passportId,
      opp,
      template,
      noteZh: clue.observationZh,
      currentGameDay,
      gameSeconds,
      witnessRole: 'lead_explorer',
    });

    const delta =
      pendingOps.length > 0
        ? this._appendRegionOperations(opp.regionId, pendingOps, { actorId, passportId, gameSeconds })
        : { operations: Object.freeze([]), regionDeltaPatch: null };

    const out = deepFreeze({
      opportunityId,
      templateId: template.templateId,
      nameZh: template.nameZh,
      tier: opp.tier,
      branchAxis: opp.branchAxis,
      lifecycleState: opp.state,
      entryClueId: session.entryClueId,
      clue: {
        clueId: clue.clueId,
        sourceKind: clue.sourceKind,
        labelZh: clue.labelZh,
        observationZh: clue.observationZh,
      },
      discoveredClueIds: [...session.discoveredClueIds],
      availableSolutions: this.listAvailableSolutions(opportunityId),
      regionOperations: delta.operations,
      regionDeltaPatch: delta.regionDeltaPatch,
    });
    assertZeroHiddenLuckLeak(out);
    return out;
  }

  /**
   * Explicitly activates a `discovered` (or `reserved`/`available` if an entry clue was already logged)
   * opportunity into `active` investigation/resolution stage.
   */
  activateEncounter({ opportunityId, passportId, currentGameDay = 0 } = {}) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    assertValidIdentityId(passportId, 'passport', 'passportId');

    const session = this._getOrCreateSession(opportunityId);
    session.participants.add(passportId);
    let opp = this._budgetManager.getOpportunity(opportunityId);
    const template = this.catalog.getTemplate(opp.templateId);
    if (opp.state === 'reserved') {
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'available', { currentGameDay });
    }
    if (opp.state === 'available') {
      const firstClue = template.clues[0];
      session.entryClueId = session.entryClueId || firstClue.clueId;
      if (!session.discoveredClueIds.includes(firstClue.clueId)) {
        session.discoveredClueIds.push(firstClue.clueId);
      }
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'discovered', { currentGameDay });
    }
    if (opp.state === 'discovered') {
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'active', { currentGameDay });
      session.stage = 'investigation';
    }
    this._recordExperiencedJournalEntry({
      passportId,
      opp,
      template,
      noteZh: template.summaryZh,
      currentGameDay,
      witnessRole: 'lead_explorer',
    });
    return this.getPublicEncounterSnapshot(opportunityId);
  }

  /**
   * Evaluates a mid-encounter development twist at key progression nodes
   * (`'investigation' | 'craft' | 'climax' | 'resolution'`) via `HiddenLuckService.evaluateEventDevelopmentTwist()`.
   */
  advanceEncounterStage({
    opportunityId,
    passportId,
    hiddenFortune = null,
    stage = 'climax',
    allowGrimTwist = true,
    rng = null,
    currentGameDay = 0,
  } = {}) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    assertValidIdentityId(passportId, 'passport', 'passportId');

    let opp = this._budgetManager.getOpportunity(opportunityId);
    if (!opp) {
      throw new RangeError(`Unknown opportunityId "${opportunityId}"`);
    }
    if (opp.state === 'discovered') {
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'active', { currentGameDay });
    }
    if (opp.state !== 'active') {
      throw new RangeError(
        `Encounter "${opportunityId}" must be in "discovered" or "active" state before advancing stage (current="${opp.state}")`
      );
    }

    const template = this.catalog.getTemplate(opp.templateId);
    const session = this._getOrCreateSession(opportunityId);
    session.participants.add(passportId);
    session.stage = stage;

    const fortune = this._getOrCreatePrivateFortune(passportId, hiddenFortune);
    const domain = opp.branchAxis === 'life' ? 'life' : 'adventure';

    const twist = this._hiddenLuckService.evaluateEventDevelopmentTwist(
      fortune,
      {
        encounterId: opportunityId,
        tier: opp.tier,
        stage,
        domain,
        allowGrimTwist,
      },
      rng,
      this.tuningProfile
    );

    if (twist.triggered) {
      session.twists.push(twist);
      if (twist.unlockedBranchTag) {
        session.unlockedBranchTags.add(twist.unlockedBranchTag);
      }
      if (twist.polarity === 'grim') {
        const grimSol = synthesizeGrimDetourSolution(template, twist);
        if (!session.grimSolutions.some((s) => s.solutionId === grimSol.solutionId)) {
          session.grimSolutions.push(grimSol);
        }
      }
    }

    const res = deepFreeze({
      opportunityId,
      stage,
      lifecycleState: opp.state,
      twist: {
        triggered: twist.triggered,
        twistKind: twist.twistKind,
        polarity: twist.polarity,
        titleKey: twist.titleKey,
        titleZh: twist.titleZh,
        hintKey: twist.hintKey,
        hintZh: twist.hintZh,
        unlockedBranchTag: twist.unlockedBranchTag,
      },
      availableSolutions: this.listAvailableSolutions(opportunityId),
      omen: this._hiddenLuckService.getPublicFortuneView(fortune),
    });
    assertZeroHiddenLuckLeak(res);
    return res;
  }

  /**
   * Handles key NPC invalidation (death, migration, imprisonment, or schedule absence)
   * by binding the template's `fallbackPolicies` onto `WorldRarityOpportunity.fallbackBindingId`
   * so T3/T4 encounters never soft-lock.
   */
  notifyActorUnavailable({
    opportunityId,
    actorSlotOrNpcId,
    currentGameDay = 0,
    gameSeconds = 0,
  } = {}) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    const opp = this._budgetManager.getOpportunity(opportunityId);
    if (!opp) {
      throw new RangeError(`Unknown opportunityId "${opportunityId}"`);
    }
    const template = this.catalog.getTemplate(opp.templateId);
    const session = this._getOrCreateSession(opportunityId);

    const matchedActor = template.actors.find(
      (a) => a.actorSlotId === actorSlotOrNpcId || a.npcId === actorSlotOrNpcId
    );
    const slotKey = matchedActor ? matchedActor.actorSlotId : String(actorSlotOrNpcId);
    session.unavailableActorSlots.add(slotKey);

    const fallback =
      (template.fallbackPolicies || []).find((fb) => fb.whenActorSlotUnavailable === slotKey) ||
      template.fallbackPolicies?.[0] ||
      null;

    let delta = { operations: Object.freeze([]), regionDeltaPatch: null };
    if (fallback) {
      session.activeFallbackId = fallback.fallbackId;
      // Persist fallbackBindingId onto WorldRarityState
      const rawStateOpp = this._budgetManager._state.opportunities.find((o) => o.opportunityId === opportunityId);
      if (rawStateOpp) {
        rawStateOpp.fallbackBindingId = fallback.fallbackId;
        rawStateOpp.updatedAtDay = Math.max(rawStateOpp.updatedAtDay || 0, Math.floor(Number(currentGameDay) || 0));
      }
      delta = this._appendRegionOperations(
        opp.regionId,
        [
          {
            kind: 'npc.schedule.changed',
            entityId: matchedActor?.npcId || slotKey,
            payload: {
              opportunityId,
              unavailableSlot: slotKey,
              fallbackBindingId: fallback.fallbackId,
              replacementLeadZh: fallback.replacementLeadZh,
            },
          },
        ],
        { gameSeconds }
      );
    }

    const out = deepFreeze({
      opportunityId,
      unavailableSlot: slotKey,
      fallbackActivated: Boolean(fallback),
      fallbackBindingId: fallback ? fallback.fallbackId : null,
      replacementLeadZh: fallback ? fallback.replacementLeadZh : null,
      availableSolutions: this.listAvailableSolutions(opportunityId),
      regionOperations: delta.operations,
    });
    assertZeroHiddenLuckLeak(out);
    return out;
  }

  /**
   * Lists currently unlocked resolution routes for an opportunity.
   */
  listAvailableSolutions(opportunityId) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    const opp = this._budgetManager.getOpportunity(opportunityId);
    if (!opp) return Object.freeze([]);
    const template = this.catalog.getTemplate(opp.templateId);
    const session = this._getOrCreateSession(opportunityId);

    let allowedByFallback = null;
    if (session.unavailableActorSlots.size > 0 && session.activeFallbackId) {
      const fb = (template.fallbackPolicies || []).find((f) => f.fallbackId === session.activeFallbackId);
      if (fb && Array.isArray(fb.preservesSolutionIds)) {
        allowedByFallback = new Set(fb.preservesSolutionIds);
      }
    }

    const hasSerendipitousTwist = session.twists.some((t) => t.polarity === 'serendipitous');
    const allCluesFound = session.discoveredClueIds.length >= template.clues.length;

    const coreVisible = template.solutions.filter((sol) => {
      if (allowedByFallback && !allowedByFallback.has(sol.solutionId) && !sol.requiresTwistPolarity) {
        return false;
      }
      if (sol.requiresTwistPolarity === 'serendipitous') {
        const tagMatched =
          Array.isArray(sol.requiresTwistTags) &&
          sol.requiresTwistTags.some((tag) => session.unlockedBranchTags.has(tag));
        return hasSerendipitousTwist || tagMatched || allCluesFound;
      }
      return true;
    });

    const combined = [...coreVisible, ...session.grimSolutions].map((sol) => ({
      solutionId: sol.solutionId,
      approach: sol.approach,
      labelZh: sol.labelZh,
      summaryZh: sol.summaryZh,
      isCombatRoute: Boolean(sol.isCombatRoute),
      isHiddenSerendipityBranch: sol.requiresTwistPolarity === 'serendipitous',
      isGrimDetour: Boolean(sol.isGrimDetour),
      worldMutationCount: Array.isArray(sol.worldMutations) ? sol.worldMutations.length : 0,
      rewardCategories: (sol.rewardBindings || []).map((r) => r.category),
    }));

    return deepFreeze(combined);
  }

  /**
   * Resolves an active encounter along the player's chosen `solutionId`:
   * 1. Transitions `active -> resolved`.
   * 2. Emits permanent, route-specific `worldMutations` and `RegionOperation[]` (`RegionDeltaPatch`).
   * 3. Produces decoupled, idempotent `rewardRequests` filtered/remapped to `worldLootAvailability`
   *    (preserving 100% of T0/T1 and enforcing per-world partial T2-T4 loot subsets), carrying
   *    `tradeEligibility` and 4-char uppercase `originWorldDigest` (0 raw `worldSeed`).
   * 4. Writes zero-checklist experienced Personal Travel Journal entries for all participants.
   * 5. Evolves each participant's private `hiddenFortune` via mean-reverting `recordOutcomeEcho()`.
   */
  resolveEncounter({
    opportunityId,
    solutionId,
    passportId,
    participantPassportIds = null,
    actorId = null,
    rng = null,
    currentGameDay = 0,
    gameSeconds = 0,
  } = {}) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    assertValidIdentityId(passportId, 'passport', 'passportId');

    let opp = this._budgetManager.getOpportunity(opportunityId);
    if (!opp) {
      throw new RangeError(`Unknown opportunityId "${opportunityId}"`);
    }
    if (opp.state === 'discovered') {
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'active', { currentGameDay });
    }
    if (opp.state !== 'active') {
      throw new RangeError(
        `Encounter "${opportunityId}" must be in "active" state to resolve (current="${opp.state}")`
      );
    }

    const template = this.catalog.getTemplate(opp.templateId);
    const session = this._getOrCreateSession(opportunityId);
    session.participants.add(passportId);
    if (Array.isArray(participantPassportIds)) {
      for (const pid of participantPassportIds) {
        assertValidIdentityId(pid, 'passport', 'participantPassportId');
        session.participants.add(pid);
      }
    }

    const unlockedList = this.listAvailableSolutions(opportunityId);
    if (!unlockedList.some((s) => s.solutionId === solutionId)) {
      throw new RangeError(
        `Solution "${String(solutionId)}" is not available/unlocked on encounter "${opportunityId}"`
      );
    }

    const fullSolution =
      template.solutions.find((s) => s.solutionId === solutionId) ||
      session.grimSolutions.find((s) => s.solutionId === solutionId);

    opp = this._budgetManager.transitionOpportunityState(opportunityId, 'resolved', { currentGameDay });
    session.stage = 'resolution';
    session.resolvedSolutionId = fullSolution.solutionId;

    // 1. Emit permanent route-specific RegionOperations
    const rawOps = fullSolution.worldMutations.map((mut) => ({
      kind: mut.operationKind,
      entityId: mut.targetEntityId,
      payload: {
        ...mut.payload,
        opportunityId,
        templateId: template.templateId,
        solutionId: fullSolution.solutionId,
        mutationId: mut.mutationId,
        summaryZh: mut.summaryZh,
      },
    }));
    rawOps.push({
      kind: 'encounter.resolved',
      entityId: opportunityId,
      payload: {
        opportunityId,
        templateId: template.templateId,
        tier: opp.tier,
        solutionId: fullSolution.solutionId,
        approach: fullSolution.approach,
        fallbackBindingId: session.activeFallbackId,
      },
    });

    const delta = this._appendRegionOperations(opp.regionId, rawOps, {
      actorId,
      passportId,
      gameSeconds,
    });

    // 2. Build decoupled, orthogonal Reward Grant Requests honoring WorldLootAvailability
    const fortune = this._getOrCreatePrivateFortune(passportId);
    const privateComposite = derivePrivateCompositeLuck(fortune, this._budgetManager.globalLuckMultiplier);
    const twistBonus = session.twists.reduce((acc, t) => acc + (Number(t.rewardOpportunityBonus) || 0), 0);
    const qualityRng =
      rng ||
      createForkedDeterministicRng(
        `${this._budgetManager.worldSeed}|reward_quality|${opportunityId}|${fullSolution.solutionId}`
      );
    const seedDigest = this.originWorldDigest;
    const frozenParticipants = Array.from(session.participants);

    const rawOppInternal = this._budgetManager._state?.opportunities?.find(
      (o) => o.opportunityId === opportunityId
    );
    const isForcedShowcase =
      Boolean(rawOppInternal?.isForcedFamily) &&
      !this._enforceSubsetOnForcedFamilies &&
      !this._explicitWorldLootOverride;

    const rewardRequests = [];
    for (const binding of fullSolution.rewardBindings || []) {
      const catalogDef = this._resolveEffectiveRewardForBinding(
        binding,
        opp,
        fullSolution,
        isForcedShowcase
      );
      const effectiveRewardId = catalogDef ? catalogDef.rewardId : binding.rewardDefinitionId;
      const effectiveCategory = catalogDef ? catalogDef.category : binding.category;
      const effectiveGrantScope =
        binding.grantScope === 'world_unique' ||
        (!isForcedShowcase && catalogDef?.uniqueScope === 'world')
          ? 'world_unique'
          : binding.grantScope || 'per_player';
      const tradeEligibility = classifyRewardTradeEligibility(
        catalogDef || {
          category: effectiveCategory,
          binding: effectiveGrantScope === 'world_unique' ? 'bind_on_equip' : 'bind_on_learn',
        }
      );

      const rolledCraft = rollItemQualityForTier(qualityRng, this.tuningProfile, opp.tier, {
        effectiveLuck: clamp(privateComposite.effectiveLuck + twistBonus, -1, 1),
      });
      const contractItemQuality = mapCraftQualityToContractQuality(rolledCraft.quality);

      if (effectiveGrantScope === 'world_unique') {
        // World-scoped claimKey guarantees swapping characters or 4 peers re-entering NEVER duplicates a world unique!
        const claimKey = computeRewardClaimKey({
          worldId: this._budgetManager.worldId,
          opportunityId,
          stageId: fullSolution.solutionId,
          rewardSlotId: binding.rewardSlotId,
          scope: 'world',
        });

        rewardRequests.push(
          deepFreeze({
            claimKey,
            worldId: this._budgetManager.worldId,
            opportunityId,
            stageId: fullSolution.solutionId,
            rewardSlotId: binding.rewardSlotId,
            recipientPassportId: passportId,
            eligibleParticipantPassportIds: frozenParticipants,
            rewardDefinitionId: effectiveRewardId,
            rewardKnownInCatalog: Boolean(catalogDef),
            category: effectiveCategory,
            grantScope: 'world_unique',
            bindingPolicy: catalogDef ? catalogDef.binding : 'bind_on_acquire',
            tradeEligibility,
            originWorldDigest: seedDigest,
            classification: {
              encounterTier: opp.tier,
              itemQuality: contractItemQuality,
              craftQualityRaw: rolledCraft.quality,
              provenanceClass: 'world_unique',
            },
            provenanceContext: {
              originWorldId: this._budgetManager.worldId,
              originWorldName: this._worldName,
              originSeedDigest: seedDigest,
              sourceEncounterId: opportunityId,
              sourceQuestNameKey: template.nameKey,
              sourceLocationKey: `region.${opp.regionId}`,
              acquiredGameDay: Math.max(0, Math.floor(Number(currentGameDay) || 0)),
              acquiredWorldTime: Math.max(0, Number(gameSeconds) || 0),
            },
          })
        );
      } else {
        // Per-player (`passport`) scope: each eligible participant receives their own idempotent claimKey
        for (const recipientId of frozenParticipants) {
          const claimKey = computeRewardClaimKey({
            worldId: this._budgetManager.worldId,
            opportunityId,
            stageId: fullSolution.solutionId,
            rewardSlotId: binding.rewardSlotId,
            scope: 'passport',
            beneficiaryId: recipientId,
          });

          rewardRequests.push(
            deepFreeze({
              claimKey,
              worldId: this._budgetManager.worldId,
              opportunityId,
              stageId: fullSolution.solutionId,
              rewardSlotId: binding.rewardSlotId,
              recipientPassportId: recipientId,
              eligibleParticipantPassportIds: frozenParticipants,
              rewardDefinitionId: effectiveRewardId,
              rewardKnownInCatalog: Boolean(catalogDef),
              category: effectiveCategory,
              grantScope: effectiveGrantScope,
              bindingPolicy: catalogDef ? catalogDef.binding : 'bind_on_learn',
              tradeEligibility,
              originWorldDigest: seedDigest,
              classification: {
                encounterTier: opp.tier,
                itemQuality: contractItemQuality,
                craftQualityRaw: rolledCraft.quality,
                provenanceClass: binding.provenanceClass || 'regional_notable',
              },
              provenanceContext: {
                originWorldId: this._budgetManager.worldId,
                originWorldName: this._worldName,
                originSeedDigest: seedDigest,
                sourceEncounterId: opportunityId,
                sourceQuestNameKey: template.nameKey,
                sourceLocationKey: `region.${opp.regionId}`,
                acquiredGameDay: Math.max(0, Math.floor(Number(currentGameDay) || 0)),
                acquiredWorldTime: Math.max(0, Number(gameSeconds) || 0),
              },
            })
          );
        }
      }
    }

    session.rewardRequests = rewardRequests;

    // 3. Record experienced Personal Travel Journal entries for all participants (zero checklist leaks)
    const journalEntries = [];
    for (const pid of frozenParticipants) {
      const entry = this._recordExperiencedJournalEntry({
        passportId: pid,
        opp,
        template,
        noteZh: fullSolution.summaryZh,
        currentGameDay,
        gameSeconds,
        witnessRole: pid === passportId ? 'lead_resolver' : 'companion_witness',
        solutionId: fullSolution.solutionId,
      });
      if (entry) {
        journalEntries.push(entry);
      }
    }

    // 4. Apply mean-reverting karmic drift (`recordOutcomeEcho`) privately per participant
    const echoType =
      opp.tier === 4
        ? 'heirloom_claim'
        : opp.tier === 3
          ? 'mythic_jackpot'
          : opp.tier === 2
            ? 'rare_find'
            : 'minor_find';

    for (const pid of frozenParticipants) {
      const prevF = this._getOrCreatePrivateFortune(pid);
      const nextF = this._hiddenLuckService.recordOutcomeEcho(prevF, echoType);
      this._privateFortunes.set(pid, nextF);
    }

    const summary = deepFreeze({
      opportunityId,
      templateId: template.templateId,
      familyId: template.familyId,
      tier: opp.tier,
      branchAxis: opp.branchAxis,
      lifecycleState: opp.state,
      solutionId: fullSolution.solutionId,
      approach: fullSolution.approach,
      isCombatRoute: Boolean(fullSolution.isCombatRoute),
      labelZh: fullSolution.labelZh,
      summaryZh: fullSolution.summaryZh,
      originWorldDigest: seedDigest,
      worldMutations: deepClone(fullSolution.worldMutations),
      regionOperations: delta.operations,
      regionDeltaPatch: delta.regionDeltaPatch,
      rewardRequests: Object.freeze(rewardRequests),
      journalEntries: Object.freeze(journalEntries),
      postResolutionOmen: this.getPublicFortuneOmen(passportId),
    });

    session.resolutionSummary = summary;
    assertZeroHiddenLuckLeak(summary);
    const journalLeak = assertNoChecklistLeak(summary.journalEntries);
    if (!journalLeak.ok) {
      throw new Error(`Encounter resolution journal checklist leak: ${journalLeak.violations.join('; ')}`);
    }
    return summary;
  }

  /**
   * Finalizes reward claiming after `RewardGrantService` commits receipts.
   */
  confirmRewardClaimed({
    opportunityId,
    passportId = null,
    actorId = null,
    retireAfterClaim = false,
    currentGameDay = 0,
    gameSeconds = 0,
  } = {}) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    let opp = this._budgetManager.getOpportunity(opportunityId);
    if (!opp) {
      throw new RangeError(`Unknown opportunityId "${opportunityId}"`);
    }
    if (opp.state === 'claimed' || opp.state === 'retired') {
      return deepFreeze({
        opportunityId,
        lifecycleState: opp.state,
        idempotentReplay: true,
        newlyRegisteredWorldUniques: Object.freeze([]),
      });
    }
    if (opp.state !== 'resolved') {
      throw new RangeError(
        `Opportunity "${opportunityId}" must be "resolved" before confirming reward claim (current="${opp.state}")`
      );
    }

    const session = this._getOrCreateSession(opportunityId);
    const newlyLocked = [];
    for (const req of session.rewardRequests) {
      if (req.grantScope === 'world_unique') {
        const lockRes = this._budgetManager.registerWorldUniqueClaim(req.claimKey);
        if (lockRes.claimed) {
          newlyLocked.push(req.claimKey);
        }
      }
    }

    opp = this._budgetManager.transitionOpportunityState(opportunityId, 'claimed', { currentGameDay });
    if (retireAfterClaim) {
      opp = this._budgetManager.transitionOpportunityState(opportunityId, 'retired', { currentGameDay });
    }

    const ops = newlyLocked.map((claimKey) => ({
      kind: 'unique.reward.claimed',
      entityId: opportunityId,
      payload: {
        opportunityId,
        claimKey,
      },
    }));
    const delta =
      ops.length > 0
        ? this._appendRegionOperations(opp.regionId, ops, { actorId, passportId, gameSeconds })
        : { operations: Object.freeze([]), regionDeltaPatch: null };

    const out = deepFreeze({
      opportunityId,
      lifecycleState: opp.state,
      idempotentReplay: false,
      newlyRegisteredWorldUniques: Object.freeze(newlyLocked),
      regionOperations: delta.operations,
      regionDeltaPatch: delta.regionDeltaPatch,
    });
    assertZeroHiddenLuckLeak(out);
    return out;
  }

  /**
   * Explicitly retires an opportunity (`reserved | available | discovered | active | resolved | claimed -> retired`).
   */
  retireOpportunity(opportunityId, { currentGameDay = 0 } = {}) {
    return this._budgetManager.transitionOpportunityState(opportunityId, 'retired', { currentGameDay });
  }

  /**
   * Returns a UI-safe snapshot of an opportunity and its active investigation/resolution state.
   */
  getPublicEncounterSnapshot(opportunityId) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    const opp = this._budgetManager.getOpportunity(opportunityId);
    if (!opp) return null;
    const template = this.catalog.getTemplate(opp.templateId);
    const session = this._getOrCreateSession(opportunityId);

    const revealed = opp.state !== 'reserved' && opp.state !== 'available';
    const snap = deepFreeze({
      opportunityId: opp.opportunityId,
      regionId: opp.regionId,
      polityId: opp.polityId,
      tier: opp.tier,
      branchAxis: opp.branchAxis,
      lifecycleState: opp.state,
      revealed,
      templateId: revealed ? template.templateId : null,
      familyId: revealed ? template.familyId : null,
      nameZh: revealed ? template.nameZh : null,
      summaryZh: revealed ? template.summaryZh : null,
      entryClueId: session.entryClueId,
      discoveredClueIds: [...session.discoveredClueIds],
      activeFallbackId: session.activeFallbackId,
      twists: session.twists.map((t) => ({
        twistKind: t.twistKind,
        polarity: t.polarity,
        titleZh: t.titleZh,
        hintZh: t.hintZh,
        unlockedBranchTag: t.unlockedBranchTag,
      })),
      availableSolutions: revealed ? this.listAvailableSolutions(opportunityId) : Object.freeze([]),
      resolvedSolutionId: session.resolvedSolutionId,
    });
    assertZeroHiddenLuckLeak(snap);
    return snap;
  }
}

export function createRareEncounterEngine(options) {
  return new RareEncounterEngine(options);
}
