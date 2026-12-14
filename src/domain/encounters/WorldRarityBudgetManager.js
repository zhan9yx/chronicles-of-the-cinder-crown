/**
 * @file src/domain/encounters/WorldRarityBudgetManager.js
 * Single-writer World Rarity State & Five-Tier World Opportunity Budget Manager
 * for Chronicles of the Cinder Crown (Wave 8 Track B W8-B6-08).
 *
 * Architectural guarantees (ASTRA Review Section 2.3 & src/contracts/Rewards.d.ts):
 * 1. Single-writer ownership over `WorldRarityState`:
 *    - `opportunities`: lifecycle strictly follows
 *      `reserved -> available -> discovered -> active -> resolved -> claimed -> retired`
 *    - `claimedWorldUniques`: idempotent world-scoped unique lock registry.
 * 2. Pure logical planning at campaign creation:
 *    - Emits 100% serializable plain data; NEVER instantiates Three.js meshes, NPC rigs,
 *      or particle systems upfront.
 * 3. Data-driven 5-tier world budget respecting `RarityTuningProfile` & 1-number overrides:
 *    - T0 Common (`>= 80`), T1 Uncommon (`32..56`, `>= 6` per polity),
 *      T2 Rare (`12..20`, `>= 2` per polity), T3 Epic (`4..8`, `>= 1` per polity),
 *      T4 Heirloom (`2..3`, guaranteed `>= 1` `life` + `>= 1` `adventure`).
 * 4. Hard anti-inflation & anti-repetition invariants:
 *    - T3 and T4 NEVER passively refresh or respawn over game time.
 *    - Within the same world, T3 and T4 `familyId`s NEVER duplicate.
 *    - Adjacent regions avoid identical profession (`primaryNpcRole`), dilemma
 *      (`dilemmaArchetype`), and resolution structure (`resolutionStructure`).
 */

import {
  assertValidIdentityId,
  computeDeterministicHash128,
  createEncounterId,
} from '../../core/IdentityIds.js';
import { getOfficialWorldPreset } from '../../core/GrandHubTopologySpec.js';
import {
  DEFAULT_RARITY_TUNING_PROFILE,
  ENCOUNTER_TIER_IDS,
  RARITY_PLAN_VERSION,
  RARITY_TUNING_PRESETS,
  createRarityTuningProfile,
} from '../../core/RarityTuningConfig.js';
import {
  CANONICAL_RARITY_POLITIES,
  DEFAULT_WORLD_RARITY_REGIONS,
  createDefaultRareEncounterCatalog,
  normalizePolityId,
} from './RareEncounterCatalog.js';

export const OPPORTUNITY_LIFECYCLE_STATES = Object.freeze([
  'reserved',
  'available',
  'discovered',
  'active',
  'resolved',
  'claimed',
  'retired',
]);

export const VALID_OPPORTUNITY_TRANSITIONS = Object.freeze({
  reserved: Object.freeze(['available', 'retired']),
  available: Object.freeze(['discovered', 'retired']),
  discovered: Object.freeze(['active', 'retired']),
  active: Object.freeze(['resolved', 'retired']),
  resolved: Object.freeze(['claimed', 'retired']),
  claimed: Object.freeze(['retired']),
  retired: Object.freeze([]),
});

const ACTIVE_BUDGET_STATES = new Set(['reserved', 'available', 'discovered', 'active']);
const DISCOVERABLE_STATES = new Set(['reserved', 'available']);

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

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/**
 * Deterministic 32-bit PRNG forked from a domain-separated 128-bit digest.
 */
export function createForkedDeterministicRng(seedText) {
  const hex = computeDeterministicHash128(`cinder:world_rarity_rng:v1:${seedText}`);
  let s0 = parseInt(hex.slice(0, 8), 16) >>> 0;
  let s1 = parseInt(hex.slice(8, 16), 16) >>> 0;
  if (s0 === 0 && s1 === 0) s0 = 0x9e3779b9;

  const nextFloat = () => {
    s0 = (s0 + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    s1 = (s1 ^ ((t >>> 14) + 0x85ebca6b)) >>> 0;
    return (((t ^ (t >>> 14)) ^ (s1 >>> 17)) >>> 0) / 4294967296;
  };

  const nextIntInclusive = (min, max) => {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    if (hi <= lo) return lo;
    return lo + Math.floor(nextFloat() * (hi - lo + 1));
  };

  const shuffle = (items) => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(nextFloat() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  return Object.freeze({ nextFloat, nextIntInclusive, shuffle });
}

/**
 * Normalizes any preset ID, `RarityTuningConfig` profile, partial 1-number override object,
 * or `Rewards.d.ts` contract `RarityTuningProfile` into a validated `RarityTuningConfig` profile
 * plus optional `disabledFamilyIds` / `forcedFamilyIds` / `globalLuckMultiplier` metadata.
 */
export function resolveNormalizedRarityTuning(tuningInput = 'STANDARD_BALANCED', extraOverrides = null) {
  let disabledFamilyIds = [];
  let forcedFamilyIds = [];
  let globalLuckMultiplier = 1.0;

  // Support Rewards.d.ts contract-shaped RarityTuningProfile (`tiers` + `override`)
  if (isPlainObject(tuningInput) && isPlainObject(tuningInput.tiers) && !tuningInput.encounterTiers) {
    const encounterTiers = {};
    const ov = isPlainObject(tuningInput.override) ? tuningInput.override : null;
    if (ov) {
      if (Array.isArray(ov.disabledFamilyIds)) disabledFamilyIds = [...ov.disabledFamilyIds];
      if (Array.isArray(ov.forcedFamilyIds)) forcedFamilyIds = [...ov.forcedFamilyIds];
      if (Number.isFinite(ov.globalLuckMultiplier)) globalLuckMultiplier = Number(ov.globalLuckMultiplier);
    }

    for (const tier of ENCOUNTER_TIER_IDS) {
      const rawSpec = tuningInput.tiers[tier] ?? tuningInput.tiers[String(tier)] ?? {};
      const patchSpec = ov?.tierOverrides?.[tier] ?? ov?.tierOverrides?.[String(tier)] ?? {};
      const mergedSpec = { ...rawSpec, ...patchSpec };
      const cooldown = mergedSpec.replenishCooldownDays;
      const isRefreshable = tier < 3 && cooldown !== null && Number(cooldown) > 0;

      encounterTiers[tier] = {
        minPerWorld: mergedSpec.minPerWorld ?? DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[tier].minPerWorld,
        maxPerWorld: mergedSpec.maxPerWorld ?? DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[tier].maxPerWorld,
        perPolityMin:
          mergedSpec.perPolityMinimum ??
          mergedSpec.perPolityMin ??
          DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[tier].perPolityMin,
        baseDiscoveryWeight:
          mergedSpec.selectionWeight ??
          mergedSpec.baseDiscoveryWeight ??
          DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[tier].baseDiscoveryWeight,
        luckSensitivity:
          mergedSpec.luckSensitivity ?? DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[tier].luckSensitivity,
        refreshAllowed: tier >= 3 ? false : isRefreshable,
        refreshCooldownDays: isRefreshable ? Math.round(Number(cooldown)) : 0,
        lifeLineMinGuarantee:
          mergedSpec.requireLifeBranchMinimum ??
          mergedSpec.lifeLineMinGuarantee ??
          DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[tier].lifeLineMinGuarantee,
        adventureLineMinGuarantee:
          mergedSpec.requireAdventureBranchMinimum ??
          mergedSpec.adventureLineMinGuarantee ??
          DEFAULT_RARITY_TUNING_PROFILE.encounterTiers[tier].adventureLineMinGuarantee,
      };
    }

    const profile = createRarityTuningProfile(
      {
        profileId: tuningInput.profileId || 'custom_contract_profile',
        labelZh: tuningInput.label || '自定义稀有度配置',
        encounterTiers,
      },
      extraOverrides
    );
    return Object.freeze({
      profile,
      disabledFamilyIds: Object.freeze(disabledFamilyIds),
      forcedFamilyIds: Object.freeze(forcedFamilyIds),
      globalLuckMultiplier,
    });
  }

  // Extract optional family filters if caller passed them on extraOverrides or tuningInput
  if (isPlainObject(tuningInput)) {
    if (Array.isArray(tuningInput.disabledFamilyIds)) disabledFamilyIds.push(...tuningInput.disabledFamilyIds);
    if (Array.isArray(tuningInput.forcedFamilyIds)) forcedFamilyIds.push(...tuningInput.forcedFamilyIds);
    if (Number.isFinite(tuningInput.globalLuckMultiplier)) {
      globalLuckMultiplier = Number(tuningInput.globalLuckMultiplier);
    }
  }
  if (isPlainObject(extraOverrides)) {
    if (Array.isArray(extraOverrides.disabledFamilyIds)) disabledFamilyIds.push(...extraOverrides.disabledFamilyIds);
    if (Array.isArray(extraOverrides.forcedFamilyIds)) forcedFamilyIds.push(...extraOverrides.forcedFamilyIds);
    if (Number.isFinite(extraOverrides.globalLuckMultiplier)) {
      globalLuckMultiplier = Number(extraOverrides.globalLuckMultiplier);
    }
  }

  // Already a frozen RarityTuningConfig profile with no extra overrides
  if (
    isPlainObject(tuningInput) &&
    isPlainObject(tuningInput.encounterTiers) &&
    isPlainObject(tuningInput.itemQualityWeights) &&
    !extraOverrides
  ) {
    const profile = createRarityTuningProfile(
      Object.prototype.hasOwnProperty.call(RARITY_TUNING_PRESETS, tuningInput.profileId)
        ? tuningInput.profileId
        : 'STANDARD_BALANCED',
      tuningInput
    );
    return Object.freeze({
      profile,
      disabledFamilyIds: Object.freeze(disabledFamilyIds),
      forcedFamilyIds: Object.freeze(forcedFamilyIds),
      globalLuckMultiplier,
    });
  }

  const profile = createRarityTuningProfile(tuningInput || 'STANDARD_BALANCED', extraOverrides);
  return Object.freeze({
    profile,
    disabledFamilyIds: Object.freeze(disabledFamilyIds),
    forcedFamilyIds: Object.freeze(forcedFamilyIds),
    globalLuckMultiplier,
  });
}

function normalizeRegionTopology(rawRegions) {
  const source =
    Array.isArray(rawRegions) && rawRegions.length > 0 ? rawRegions : DEFAULT_WORLD_RARITY_REGIONS;

  const regions = [];
  const byId = new Map();

  for (const r of source) {
    if (!r || typeof r.regionId !== 'string' || !r.regionId.trim()) continue;
    const regionId = r.regionId.trim();
    const polityId = normalizePolityId(r.polityId || r.kingdomId) || 'polity_morningstar';
    const entry = {
      regionId,
      polityId,
      nameZh: typeof r.nameZh === 'string' && r.nameZh.trim() ? r.nameZh.trim() : regionId,
      biomeTags: Array.isArray(r.biomeTags) ? [...r.biomeTags] : [],
      terrainTags: Array.isArray(r.terrainTags) ? [...r.terrainTags] : [],
      ecologyTags: Array.isArray(r.ecologyTags) ? [...r.ecologyTags] : [],
      adjacentRegionIds: Array.isArray(r.adjacentRegionIds) ? [...r.adjacentRegionIds] : [],
    };
    regions.push(entry);
    byId.set(regionId, entry);
  }

  // Ensure symmetric neighbor links
  for (const reg of regions) {
    for (const adjId of reg.adjacentRegionIds) {
      const neighbor = byId.get(adjId);
      if (neighbor && !neighbor.adjacentRegionIds.includes(reg.regionId)) {
        neighbor.adjacentRegionIds.push(reg.regionId);
      }
    }
  }

  return { regions, byId };
}

function assertPureLogicalOpportunity(opp) {
  if (!opp || typeof opp !== 'object') {
    throw new TypeError('Opportunity must be a plain logical object');
  }
  if (opp.isObject3D || opp.isMesh || opp.mesh || opp.particleSystem || opp.geometry || opp.material) {
    throw new Error(
      'Forbidden 3D scene object detected in WorldRarityState: hidden opportunities must remain pure logical records'
    );
  }
}

/**
 * Single-writer manager for a world's `WorldRarityState`.
 */
export class WorldRarityBudgetManager {
  /**
   * @param {object} options
   * @param {string} options.worldId Canonical `world_...` identity
   * @param {string} [options.worldSeed]
   * @param {string} [options.presetId] e.g. `'standard_01'` for official curated continent
   * @param {number} [options.generatorVersion=3]
   * @param {object} [options.catalog] `RareEncounterCatalog` instance
   * @param {string | object} [options.tuningProfile='STANDARD_BALANCED']
   * @param {object} [options.tuningOverrides=null]
   * @param {Array<object>} [options.regions] Logical region graph across the 4 polities
   * @param {'reserved' | 'available'} [options.initialLifecycleState='reserved']
   * @param {object} [options.existingState=null] Restore from saved `WorldRarityState`
   */
  constructor(options = {}) {
    if (!options || typeof options !== 'object') {
      throw new TypeError('WorldRarityBudgetManager requires an options object');
    }
    this._worldId = assertValidIdentityId(
      options.worldId || options.existingState?.worldId,
      'world',
      'worldId'
    );

    const officialPreset = options.presetId ? getOfficialWorldPreset(options.presetId) : null;
    this._presetId = officialPreset ? officialPreset.presetId : options.presetId || null;
    this._worldSeed = officialPreset
      ? officialPreset.worldSeed
      : typeof options.worldSeed === 'string' && options.worldSeed.trim()
        ? options.worldSeed.trim()
        : 'CINDER-DEFAULT-WORLD-SEED';
    this._generatorVersion = officialPreset
      ? officialPreset.generatorVersion
      : Math.max(1, Math.floor(Number(options.generatorVersion) || 3));

    this._catalog = options.catalog || createDefaultRareEncounterCatalog();
    const resolvedTuning = resolveNormalizedRarityTuning(
      options.tuningProfile ?? officialPreset?.defaultRarityPresetId ?? 'STANDARD_BALANCED',
      options.tuningOverrides || null
    );
    this._tuningProfile = resolvedTuning.profile;
    this._disabledFamilyIds = resolvedTuning.disabledFamilyIds;
    this._forcedFamilyIds = resolvedTuning.forcedFamilyIds;
    this._globalLuckMultiplier = resolvedTuning.globalLuckMultiplier;

    const { regions, byId } = normalizeRegionTopology(options.regions);
    this._regions = regions;
    this._regionById = byId;
    this._initialLifecycleState =
      options.initialLifecycleState === 'available' ? 'available' : 'reserved';

    this._replenishCounter = 0;

    if (options.existingState) {
      this._state = this._validateAndCloneExistingState(options.existingState);
    } else {
      this._state = this._generateInitialWorldRarityState({
        preferUnseenFamilies: !officialPreset && Boolean(options.preferUnseenFamilies),
        seenFamilyIds: Array.isArray(options.seenFamilyIds) ? options.seenFamilyIds : [],
      });
    }
  }

  get worldId() {
    return this._worldId;
  }

  get worldSeed() {
    return this._worldSeed;
  }

  get presetId() {
    return this._presetId;
  }

  get tuningProfile() {
    return this._tuningProfile;
  }

  get globalLuckMultiplier() {
    return this._globalLuckMultiplier;
  }

  get catalog() {
    return this._catalog;
  }

  /**
   * Hot-updates the rarity tuning profile (e.g., 1-number designer override).
   * Immediately updates discovery weights and replenishment cooldowns while strictly
   * preserving T3/T4 non-refresh rules and existing committed opportunities.
   */
  updateTuningProfile(presetOrOverrides, extraOverrides = null) {
    const resolved = resolveNormalizedRarityTuning(presetOrOverrides, extraOverrides);
    this._tuningProfile = resolved.profile;
    this._disabledFamilyIds = resolved.disabledFamilyIds;
    this._forcedFamilyIds = resolved.forcedFamilyIds;
    this._globalLuckMultiplier = resolved.globalLuckMultiplier;
    this._state.tuningProfileId = this._tuningProfile.profileId;
    return this._tuningProfile;
  }

  _validateAndCloneExistingState(raw) {
    if (!isPlainObject(raw)) {
      throw new TypeError('existingState must be a plain WorldRarityState object');
    }
    assertValidIdentityId(raw.worldId, 'world', 'existingState.worldId');
    if (raw.worldId !== this._worldId) {
      throw new RangeError(`WorldRarityState.worldId (${raw.worldId}) does not match manager worldId (${this._worldId})`);
    }
    const opps = Array.isArray(raw.opportunities) ? raw.opportunities.map(deepClone) : [];
    for (const opp of opps) {
      assertPureLogicalOpportunity(opp);
      assertValidIdentityId(opp.opportunityId, 'encounter', 'opportunityId');
      if (!OPPORTUNITY_LIFECYCLE_STATES.includes(opp.state)) {
        throw new RangeError(`Invalid opportunity lifecycle state "${String(opp.state)}"`);
      }
    }
    return {
      planVersion: Number(raw.planVersion) || RARITY_PLAN_VERSION,
      tuningProfileId: raw.tuningProfileId || this._tuningProfile.profileId,
      worldId: this._worldId,
      candidateCatalogHash: raw.candidateCatalogHash || this._catalog.catalogHash,
      opportunities: opps,
      claimedWorldUniques: Array.isArray(raw.claimedWorldUniques) ? [...new Set(raw.claimedWorldUniques)] : [],
    };
  }

  _generateInitialWorldRarityState({ preferUnseenFamilies = false, seenFamilyIds = [] } = {}) {
    const opportunities = [];
    const usedHighTierFamilies = new Set(); // Strictly 0 duplicate families across T3 and T4 in the same world
    const usedTier2Families = new Set();
    const placementsByRegion = new Map();
    const seenFamilySet = new Set(seenFamilyIds);
    const disabledSet = new Set(this._disabledFamilyIds);

    const regionsByPolity = new Map(CANONICAL_RARITY_POLITIES.map((p) => [p, []]));
    for (const reg of this._regions) {
      if (regionsByPolity.has(reg.polityId)) {
        regionsByPolity.get(reg.polityId).push(reg);
      }
    }

    // Generate from highest rarity (T4 -> T0) so T4/T3 claim pristine structural & regional slots first
    for (const tier of [4, 3, 2, 1, 0]) {
      const cfg = this._tuningProfile.encounterTiers[tier];
      const tierRng = createForkedDeterministicRng(
        `${this._worldSeed}|gv=${this._generatorVersion}|profile=${this._tuningProfile.profileId}|tier=${tier}`
      );

      const minRequiredFloor = Math.max(
        cfg.minPerWorld,
        cfg.perPolityMin * CANONICAL_RARITY_POLITIES.length,
        cfg.lifeLineMinGuarantee + cfg.adventureLineMinGuarantee
      );
      const effectiveMin = Math.min(cfg.maxPerWorld, minRequiredFloor);
      const targetCount = tierRng.nextIntInclusive(effectiveMin, cfg.maxPerWorld);
      if (targetCount <= 0) continue;

      const slotSpecs = this._buildTierSlotRequirements(tier, cfg, targetCount, tierRng);

      let slotIndex = 0;
      for (const slot of slotSpecs) {
        const chosen = this._pickTemplateAndRegionForSlot({
          tier,
          slot,
          slotIndex,
          tierRng,
          regionsByPolity,
          placementsByRegion,
          usedHighTierFamilies,
          usedTier2Families,
          disabledSet,
          preferUnseenFamilies,
          seenFamilySet,
        });

        if (!chosen) {
          throw new Error(
            `Unable to satisfy rarity budget slot for tier T${tier} (polity=${slot.polityId}, axis=${slot.branchAxis})`
          );
        }

        const { template, region } = chosen;
        if (tier >= 3) {
          usedHighTierFamilies.add(template.familyId);
        } else if (tier === 2) {
          usedTier2Families.add(template.familyId);
        }

        const opportunityId = createEncounterId({
          deterministicSeed: `${this._worldId}|${this._worldSeed}|T${tier}|${slotIndex}|${template.templateId}|${region.regionId}`,
        });

        const record = {
          opportunityId,
          templateId: template.templateId,
          tier,
          regionId: region.regionId,
          polityId: region.polityId,
          familyId: template.familyId,
          branchAxis: template.branchAxis,
          state: this._initialLifecycleState,
          rewardReservationId: `resv_${opportunityId.slice(4, 16)}`,
          fallbackBindingId: undefined,
          dilemmaArchetype: template.dilemmaArchetype,
          primaryNpcRole: template.primaryNpcRole,
          resolutionStructure: template.resolutionStructure,
          createdAtDay: 0,
          updatedAtDay: 0,
        };
        assertPureLogicalOpportunity(record);
        opportunities.push(record);

        if (!placementsByRegion.has(region.regionId)) {
          placementsByRegion.set(region.regionId, []);
        }
        placementsByRegion.get(region.regionId).push(record);
        slotIndex += 1;
      }
    }

    return {
      planVersion: RARITY_PLAN_VERSION,
      tuningProfileId: this._tuningProfile.profileId,
      worldId: this._worldId,
      candidateCatalogHash: this._catalog.catalogHash,
      opportunities,
      claimedWorldUniques: [],
    };
  }

  _buildTierSlotRequirements(tier, cfg, targetCount, tierRng) {
    const slots = [];
    const shuffledPolities = tierRng.shuffle(CANONICAL_RARITY_POLITIES);

    let lifeScheduled = 0;
    let advScheduled = 0;
    const nextBalancedAxis = () => {
      if (lifeScheduled < cfg.lifeLineMinGuarantee && advScheduled < cfg.adventureLineMinGuarantee) {
        if (lifeScheduled <= advScheduled) {
          lifeScheduled += 1;
          return 'life';
        }
        advScheduled += 1;
        return 'adventure';
      }
      if (lifeScheduled < cfg.lifeLineMinGuarantee) {
        lifeScheduled += 1;
        return 'life';
      }
      if (advScheduled < cfg.adventureLineMinGuarantee) {
        advScheduled += 1;
        return 'adventure';
      }
      const pick = tierRng.nextFloat() < 0.5 ? 'life' : 'adventure';
      if (pick === 'life') lifeScheduled += 1;
      else advScheduled += 1;
      return pick;
    };

    // 1. Honor forcedFamilyIds belonging to this tier first
    for (const forcedFam of this._forcedFamilyIds) {
      if (slots.length >= targetCount) break;
      const matches = this._catalog.listByFamily(forcedFam).filter((t) => t.rarityTier === tier);
      if (matches.length > 0) {
        const tpl = matches[0];
        if (tpl.branchAxis === 'life') lifeScheduled += 1;
        else if (tpl.branchAxis === 'adventure') advScheduled += 1;
        slots.push({
          polityId: tpl.polityAffinity[0],
          branchAxis: tpl.branchAxis,
          forcedFamilyId: forcedFam,
          strictPolity: false,
          strictAxis: true,
        });
      }
    }

    // 2. Schedule per-polity minimum quotas across all 4 polities
    for (let round = 0; round < cfg.perPolityMin; round += 1) {
      for (const polityId of shuffledPolities) {
        if (slots.length >= targetCount) break;
        const alreadyForPolity = slots.filter((s) => s.polityId === polityId).length;
        if (alreadyForPolity > round) continue;
        const needStrictAxis =
          lifeScheduled < cfg.lifeLineMinGuarantee || advScheduled < cfg.adventureLineMinGuarantee;
        slots.push({
          polityId,
          branchAxis: nextBalancedAxis(),
          forcedFamilyId: null,
          strictPolity: true,
          strictAxis: needStrictAxis,
        });
      }
    }

    // 3. Guarantee explicit lifeLineMinGuarantee & adventureLineMinGuarantee (crucial for T4 where perPolityMin=0)
    let polityCursor = 0;
    while (lifeScheduled < cfg.lifeLineMinGuarantee && slots.length < targetCount) {
      lifeScheduled += 1;
      slots.push({
        polityId: shuffledPolities[polityCursor % shuffledPolities.length],
        branchAxis: 'life',
        forcedFamilyId: null,
        strictPolity: false,
        strictAxis: true,
      });
      polityCursor += 1;
    }
    while (advScheduled < cfg.adventureLineMinGuarantee && slots.length < targetCount) {
      advScheduled += 1;
      slots.push({
        polityId: shuffledPolities[polityCursor % shuffledPolities.length],
        branchAxis: 'adventure',
        forcedFamilyId: null,
        strictPolity: false,
        strictAxis: true,
      });
      polityCursor += 1;
    }

    // 4. Fill remaining slots up to targetCount evenly across shuffled polities (soft affinity while preserving 0-duplicate-family & 0-adjacent-clash hard rules)
    while (slots.length < targetCount) {
      const polityId = shuffledPolities[polityCursor % shuffledPolities.length];
      polityCursor += 1;
      slots.push({
        polityId,
        branchAxis: nextBalancedAxis(),
        forcedFamilyId: null,
        strictPolity: false,
        strictAxis: false,
      });
    }

    return slots;
  }

  _pickTemplateAndRegionForSlot({
    tier,
    slot,
    tierRng,
    regionsByPolity,
    placementsByRegion,
    usedHighTierFamilies,
    usedTier2Families,
    disabledSet,
    preferUnseenFamilies,
    seenFamilySet,
  }) {
    const tierTemplates = this._catalog.listByTier(tier);
    const candidateTemplates = tierRng.shuffle(tierTemplates).filter((tpl) => {
      if (disabledSet.has(tpl.familyId) && slot.forcedFamilyId !== tpl.familyId) return false;
      if (slot.forcedFamilyId && tpl.familyId !== slot.forcedFamilyId) return false;
      // Hard rule: T3 and T4 families NEVER duplicate within the same world
      if (tier >= 3 && usedHighTierFamilies.has(tpl.familyId)) return false;
      if (slot.strictAxis && slot.branchAxis && tpl.branchAxis !== slot.branchAxis) return false;
      return true;
    });

    // Order candidate templates by polity match + branchAxis preference + optional unseen-family preference
    const scoredTemplates = candidateTemplates
      .map((tpl) => {
        let score = 0;
        if (slot.polityId && tpl.polityAffinity.includes(slot.polityId)) score += 100;
        if (slot.branchAxis && tpl.branchAxis === slot.branchAxis) score += 45;
        if (tier === 2 && !usedTier2Families.has(tpl.familyId)) score += 30;
        if (preferUnseenFamilies && !seenFamilySet.has(tpl.familyId)) score += 15;
        score += tierRng.nextFloat() * 5;
        return { tpl, score };
      })
      .sort((a, b) => b.score - a.score);

    const primaryRegions = slot.polityId ? regionsByPolity.get(slot.polityId) || [] : this._regions;
    const regionPool = slot.strictPolity
      ? tierRng.shuffle(primaryRegions)
      : [...tierRng.shuffle(primaryRegions), ...tierRng.shuffle(this._regions.filter((r) => !primaryRegions.includes(r)))];

    let bestChoice = null;
    let bestChoiceScore = -Infinity;

    for (const { tpl, score: tplBaseScore } of scoredTemplates) {
      for (const reg of regionPool) {
        if (slot.strictPolity && slot.polityId && reg.polityId !== slot.polityId) continue;

        const localExisting = placementsByRegion.get(reg.regionId) || [];
        const neighborExisting = [];
        for (const adjId of reg.adjacentRegionIds) {
          const adjList = placementsByRegion.get(adjId);
          if (adjList) neighborExisting.push(...adjList);
        }

        // Adjacency & same-region structural diversity check
        const hasAdjacentStructuralClash = [...localExisting, ...neighborExisting].some(
          (opp) =>
            (opp.tier >= 2 || tier >= 2) &&
            (opp.familyId === tpl.familyId ||
              opp.dilemmaArchetype === tpl.dilemmaArchetype ||
              opp.primaryNpcRole === tpl.primaryNpcRole ||
              opp.resolutionStructure === tpl.resolutionStructure)
        );

        // Hard block on structural clash for T3 and T4!
        if (tier >= 3 && hasAdjacentStructuralClash) {
          continue;
        }

        let regScore = tplBaseScore;
        if (tpl.polityAffinity.includes(reg.polityId)) regScore += 40;
        if (!hasAdjacentStructuralClash) regScore += 60;

        // Biome affinity bonus
        const biomeOverlap = (tpl.requirements?.biomeTags || []).filter((b) => reg.biomeTags.includes(b)).length;
        regScore += biomeOverlap * 12;

        // Spread opportunities evenly across regions
        const sameTierHere = localExisting.filter((o) => o.tier === tier).length;
        const highTierHere = localExisting.filter((o) => o.tier >= 3).length;
        regScore -= sameTierHere * 25 + highTierHere * 35;

        if (regScore > bestChoiceScore) {
          bestChoiceScore = regScore;
          bestChoice = { template: tpl, region: reg };
        }
      }
    }

    return bestChoice;
  }

  /**
   * Transitions all `reserved` opportunities in `regionId` (or all regions if omitted)
   * into `available` when a logical region enters active world simulation.
   * Still creates ZERO 3D meshes.
   */
  activateRegionOpportunities(regionId = null, currentGameDay = 0) {
    const activated = [];
    for (const opp of this._state.opportunities) {
      if (opp.state !== 'reserved') continue;
      if (regionId && opp.regionId !== regionId) continue;
      opp.state = 'available';
      opp.updatedAtDay = Math.max(0, Math.floor(Number(currentGameDay) || 0));
      activated.push(opp.opportunityId);
    }
    return Object.freeze(activated);
  }

  /**
   * Enforces the canonical 7-state opportunity lifecycle:
   * `reserved -> available -> discovered -> active -> resolved -> claimed -> retired`
   */
  transitionOpportunityState(opportunityId, nextState, options = {}) {
    assertValidIdentityId(opportunityId, 'encounter', 'opportunityId');
    if (!OPPORTUNITY_LIFECYCLE_STATES.includes(nextState)) {
      throw new RangeError(`Unknown opportunity lifecycle state "${String(nextState)}"`);
    }
    const opp = this._state.opportunities.find((o) => o.opportunityId === opportunityId);
    if (!opp) {
      throw new RangeError(`Opportunity "${opportunityId}" not found in WorldRarityState`);
    }
    if (opp.state === nextState) {
      return deepFreeze(deepClone(opp));
    }

    const allowed = VALID_OPPORTUNITY_TRANSITIONS[opp.state] || [];
    if (!allowed.includes(nextState)) {
      throw new RangeError(
        `Illegal opportunity state transition for "${opportunityId}": ${opp.state} -> ${nextState} (allowed: ${allowed.join(', ') || 'none'})`
      );
    }

    opp.state = nextState;
    if (options.currentGameDay !== undefined) {
      opp.updatedAtDay = Math.max(opp.updatedAtDay || 0, Math.floor(Number(options.currentGameDay) || 0));
    }
    if (typeof options.fallbackBindingId === 'string' && options.fallbackBindingId.trim()) {
      opp.fallbackBindingId = options.fallbackBindingId.trim();
    }
    if (typeof options.rewardReservationId === 'string' && options.rewardReservationId.trim()) {
      opp.rewardReservationId = options.rewardReservationId.trim();
    }

    return deepFreeze(deepClone(opp));
  }

  /**
   * Registers a world-unique reward claim lock (`claimedWorldUniques`).
   * Returns `{ claimed: true, alreadyClaimed: false }` on first claim, or
   * `{ claimed: false, alreadyClaimed: true }` on replay/duplicate attempts.
   */
  registerWorldUniqueClaim(uniqueClaimId) {
    if (typeof uniqueClaimId !== 'string' || !uniqueClaimId.trim()) {
      throw new TypeError('uniqueClaimId must be a non-empty string');
    }
    const clean = uniqueClaimId.trim();
    if (this._state.claimedWorldUniques.includes(clean)) {
      return Object.freeze({ claimed: false, alreadyClaimed: true, uniqueClaimId: clean });
    }
    this._state.claimedWorldUniques.push(clean);
    return Object.freeze({ claimed: true, alreadyClaimed: false, uniqueClaimId: clean });
  }

  hasClaimedWorldUnique(uniqueClaimId) {
    return this._state.claimedWorldUniques.includes(String(uniqueClaimId || '').trim());
  }

  /**
   * Controlled periodic replenishment for T0-T2 under seasonal/ecological shifts.
   *
   * HARD INVARIANT:
   * T3 and T4 opportunities NEVER replenish or auto-refresh over game time,
   * regardless of elapsed days, season changes, or retired slots.
   */
  replenishPeriodicOpportunities({ currentGameDay = 0, reason = 'seasonal_cycle' } = {}) {
    const day = Math.max(0, Math.floor(Number(currentGameDay) || 0));
    const spawnedIds = [];
    const disabledSet = new Set(this._disabledFamilyIds);

    for (const tier of [0, 1, 2, 3, 4]) {
      // Absolute hard lock on T3 and T4 auto-refresh!
      if (tier >= 3) {
        continue;
      }
      const cfg = this._tuningProfile.encounterTiers[tier];
      if (!cfg || cfg.refreshAllowed !== true || !(cfg.refreshCooldownDays > 0)) {
        continue;
      }

      const activeForTier = this._state.opportunities.filter(
        (o) => o.tier === tier && ACTIVE_BUDGET_STATES.has(o.state)
      );
      if (activeForTier.length >= cfg.maxPerWorld) {
        continue;
      }

      // Count completed/retired slots whose cooldown has matured
      const maturedCompletedSlots = this._state.opportunities.filter(
        (o) =>
          o.tier === tier &&
          (o.state === 'claimed' || o.state === 'retired') &&
          !o.replenishedById &&
          day - (o.updatedAtDay || 0) >= cfg.refreshCooldownDays
      );

      for (const matured of maturedCompletedSlots) {
        const currentActiveCount = this._state.opportunities.filter(
          (o) => o.tier === tier && ACTIVE_BUDGET_STATES.has(o.state)
        ).length;
        if (currentActiveCount >= cfg.maxPerWorld) break;

        this._replenishCounter += 1;
        const rng = createForkedDeterministicRng(
          `${this._worldSeed}|replenish|day=${day}|reason=${reason}|seq=${this._replenishCounter}`
        );
        const candidates = this._catalog
          .listByTier(tier, { polityId: matured.polityId })
          .filter((t) => !disabledSet.has(t.familyId));
        if (candidates.length === 0) continue;

        const chosenTpl = candidates[Math.floor(rng.nextFloat() * candidates.length)];
        const newOppId = createEncounterId({
          deterministicSeed: `${this._worldId}|replenish|${this._replenishCounter}|day=${day}|${chosenTpl.templateId}`,
        });

        const fresh = {
          opportunityId: newOppId,
          templateId: chosenTpl.templateId,
          tier,
          regionId: matured.regionId,
          polityId: matured.polityId,
          familyId: chosenTpl.familyId,
          branchAxis: chosenTpl.branchAxis,
          state: 'available',
          rewardReservationId: `resv_${newOppId.slice(4, 16)}`,
          fallbackBindingId: undefined,
          dilemmaArchetype: chosenTpl.dilemmaArchetype,
          primaryNpcRole: chosenTpl.primaryNpcRole,
          resolutionStructure: chosenTpl.resolutionStructure,
          createdAtDay: day,
          updatedAtDay: day,
        };
        assertPureLogicalOpportunity(fresh);
        matured.replenishedById = newOppId;
        this._state.opportunities.push(fresh);
        spawnedIds.push(newOppId);
      }
    }

    return Object.freeze({
      currentGameDay: day,
      reason,
      spawnedOpportunityIds: Object.freeze(spawnedIds),
      t3RefreshedCount: 0,
      t4RefreshedCount: 0,
    });
  }

  getOpportunity(opportunityId) {
    const found = this._state.opportunities.find((o) => o.opportunityId === opportunityId);
    return found ? deepFreeze(deepClone(found)) : null;
  }

  listOpportunities(filter = {}) {
    return Object.freeze(
      this._state.opportunities
        .filter((o) => {
          if (filter.tier !== undefined && o.tier !== Number(filter.tier)) return false;
          if (filter.regionId && o.regionId !== filter.regionId) return false;
          if (filter.polityId && o.polityId !== normalizePolityId(filter.polityId)) return false;
          if (filter.branchAxis && o.branchAxis !== filter.branchAxis) return false;
          if (filter.state && o.state !== filter.state) return false;
          if (Array.isArray(filter.states) && !filter.states.includes(o.state)) return false;
          return true;
        })
        .map((o) => deepFreeze(deepClone(o)))
    );
  }

  /**
   * Computes remaining discoverable slots per tier (`0..4`) strictly bounded by `maxPerWorld`.
   * Passed directly to `RarityTuningConfig.computeEffectiveTierDistribution` / `rollWeightedEncounterTier`
   * and `HiddenLuckService.computeEncounterGenerationBias` so high luck NEVER breaks world caps!
   */
  getRemainingDiscoverableByTier(filter = {}) {
    const out = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    const normPolity = filter.polityId ? normalizePolityId(filter.polityId) : null;

    for (const tier of ENCOUNTER_TIER_IDS) {
      const cfg = this._tuningProfile.encounterTiers[tier];
      const maxCap = cfg ? cfg.maxPerWorld : 0;
      const alreadyProgressedCount = this._state.opportunities.filter(
        (o) => o.tier === tier && !DISCOVERABLE_STATES.has(o.state) && o.state !== 'retired'
      ).length;
      const capHeadroom = Math.max(0, maxCap - alreadyProgressedCount);

      const discoverablePool = this._state.opportunities.filter((o) => {
        if (o.tier !== tier) return false;
        if (!DISCOVERABLE_STATES.has(o.state)) return false;
        if (filter.regionId && o.regionId !== filter.regionId) return false;
        if (normPolity && o.polityId !== normPolity) return false;
        return true;
      }).length;

      out[tier] = Math.min(capHeadroom, discoverablePool);
    }

    return Object.freeze(out);
  }

  /**
   * Auditing helper verifying all world budget quotas, polity minimums, T4 dual-line
   * guarantees, zero T3/T4 family duplicates, and adjacent region structural diversity.
   */
  auditBudgetInvariants() {
    const violations = [];
    const opps = this._state.opportunities;
    const t34Families = new Set();

    for (const opp of opps) {
      assertPureLogicalOpportunity(opp);
      if (opp.tier >= 3) {
        if (t34Families.has(opp.familyId)) {
          violations.push(`DUPLICATE_HIGH_TIER_FAMILY:${opp.familyId}`);
        }
        t34Families.add(opp.familyId);
      }
    }

    for (const tier of ENCOUNTER_TIER_IDS) {
      const cfg = this._tuningProfile.encounterTiers[tier];
      const activeTierOpps = opps.filter((o) => o.tier === tier && o.createdAtDay === 0);
      if (activeTierOpps.length < cfg.minPerWorld || activeTierOpps.length > cfg.maxPerWorld) {
        violations.push(
          `TIER_${tier}_COUNT_OUT_OF_BOUNDS:${activeTierOpps.length} not in [${cfg.minPerWorld}, ${cfg.maxPerWorld}]`
        );
      }
      for (const polityId of CANONICAL_RARITY_POLITIES) {
        const pCount = activeTierOpps.filter((o) => o.polityId === polityId).length;
        if (pCount < cfg.perPolityMin) {
          violations.push(`TIER_${tier}_POLITY_MIN_SHORTFALL:${polityId}:${pCount}<${cfg.perPolityMin}`);
        }
      }
      const lifeCount = activeTierOpps.filter((o) => o.branchAxis === 'life').length;
      const advCount = activeTierOpps.filter((o) => o.branchAxis === 'adventure').length;
      if (lifeCount < cfg.lifeLineMinGuarantee) {
        violations.push(`TIER_${tier}_LIFE_LINE_SHORTFALL:${lifeCount}<${cfg.lifeLineMinGuarantee}`);
      }
      if (advCount < cfg.adventureLineMinGuarantee) {
        violations.push(`TIER_${tier}_ADVENTURE_LINE_SHORTFALL:${advCount}<${cfg.adventureLineMinGuarantee}`);
      }
    }

    // Check high-tier adjacency anti-repetition
    const highOpps = opps.filter((o) => o.tier >= 3 && o.createdAtDay === 0);
    for (let i = 0; i < highOpps.length; i += 1) {
      for (let j = i + 1; j < highOpps.length; j += 1) {
        const a = highOpps[i];
        const b = highOpps[j];
        const regA = this._regionById.get(a.regionId);
        const isSameOrAdjacent = a.regionId === b.regionId || Boolean(regA?.adjacentRegionIds?.includes(b.regionId));
        if (isSameOrAdjacent) {
          if (
            a.dilemmaArchetype === b.dilemmaArchetype ||
            a.primaryNpcRole === b.primaryNpcRole ||
            a.resolutionStructure === b.resolutionStructure
          ) {
            violations.push(`ADJACENT_STRUCTURAL_CLASH:${a.opportunityId}:${b.opportunityId}`);
          }
        }
      }
    }

    return Object.freeze({
      ok: violations.length === 0,
      valid: violations.length === 0,
      violations: Object.freeze(violations),
    });
  }

  /**
   * Exports canonical `WorldRarityState` matching `src/contracts/Rewards.d.ts` for host persistence.
   */
  exportWorldRarityState() {
    return deepFreeze({
      planVersion: this._state.planVersion,
      tuningProfileId: this._state.tuningProfileId,
      worldId: this._state.worldId,
      candidateCatalogHash: this._state.candidateCatalogHash,
      opportunities: this._state.opportunities.map((o) => ({
        opportunityId: o.opportunityId,
        templateId: o.templateId,
        tier: o.tier,
        regionId: o.regionId,
        polityId: o.polityId,
        familyId: o.familyId,
        branchAxis: o.branchAxis,
        state: o.state,
        ...(o.rewardReservationId ? { rewardReservationId: o.rewardReservationId } : {}),
        ...(o.fallbackBindingId ? { fallbackBindingId: o.fallbackBindingId } : {}),
      })),
      claimedWorldUniques: [...this._state.claimedWorldUniques],
    });
  }

  /**
   * Exports client-replication-safe opportunities (P0-3 privacy invariant):
   * Undiscovered secrets (`reserved` or `available`) are NEVER leaked over network sync frames.
   */
  exportRevealedOpportunitiesForReplication(subscribedRegionIds = null) {
    const regionFilter = Array.isArray(subscribedRegionIds) ? new Set(subscribedRegionIds) : null;
    return deepFreeze(
      this._state.opportunities
        .filter((o) => {
          if (o.state === 'reserved' || o.state === 'available') return false;
          if (regionFilter && !regionFilter.has(o.regionId)) return false;
          return true;
        })
        .map((o) => ({
          opportunityId: o.opportunityId,
          templateId: o.templateId,
          tier: o.tier,
          regionId: o.regionId,
          familyId: o.familyId,
          branchAxis: o.branchAxis,
          state: o.state,
          ...(o.fallbackBindingId ? { fallbackBindingId: o.fallbackBindingId } : {}),
        }))
    );
  }
}

export function createWorldRarityBudgetManager(options) {
  return new WorldRarityBudgetManager(options);
}
