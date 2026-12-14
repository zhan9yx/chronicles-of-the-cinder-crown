/**
 * @file src/core/RarityTuningConfig.js
 * Centralized, pure-data tunable rarity probability configuration for Chronicles of the Cinder Crown.
 *
 * Design mandate:
 * Every world rarity budget, encounter tier discovery weight, luck sensitivity, refresh rule,
 * cross-save repeat decay, item quality table, and provenance class rule lives in one clean
 * data-driven profile so designers can rebalance probabilities by editing a single number or
 * passing a partial override object to `createRarityTuningProfile()`.
 *
 * Strictly separates the 3 independent reward dimensions (Section 2.2):
 * 1. `encounterTier` (0..4: T0 Common -> T4 Heirloom)
 * 2. `itemQuality` ('common' | 'fine' | 'masterwork' | 'exquisite' | 'legendary')
 * 3. `provenanceClass` ('standard' | 'regional_craft' | 'named_encounter' | 'world_unique' | 'season_verified')
 */

export const RARITY_PLAN_VERSION = 1;

export const ENCOUNTER_TIER_IDS = Object.freeze([0, 1, 2, 3, 4]);

export const ENCOUNTER_TIER_META = Object.freeze({
  0: Object.freeze({ tier: 0, code: 'T0', key: 'common', nameKey: 'rarity.tier.t0', nameZh: '常见', nameEn: 'Common' }),
  1: Object.freeze({ tier: 1, code: 'T1', key: 'uncommon', nameKey: 'rarity.tier.t1', nameZh: '罕见', nameEn: 'Uncommon' }),
  2: Object.freeze({ tier: 2, code: 'T2', key: 'rare', nameKey: 'rarity.tier.t2', nameZh: '稀有', nameEn: 'Rare' }),
  3: Object.freeze({ tier: 3, code: 'T3', key: 'epic', nameKey: 'rarity.tier.t3', nameZh: '史诗', nameEn: 'Epic' }),
  4: Object.freeze({ tier: 4, code: 'T4', key: 'heirloom', nameKey: 'rarity.tier.t4', nameZh: '传世', nameEn: 'Heirloom' }),
});

export const ITEM_QUALITY_TIERS = Object.freeze([
  'common',
  'fine',
  'masterwork',
  'exquisite',
  'legendary',
]);

export const PROVENANCE_CLASSES = Object.freeze([
  'standard',
  'regional_craft',
  'named_encounter',
  'world_unique',
  'season_verified',
]);

export const RARITY_POLITY_COUNT = 4;

function deepFreeze(value) {
  if (!value || typeof value !== 'object') return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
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

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function nextFloatFromRng(rng) {
  if (typeof rng === 'function') return rng();
  if (rng && typeof rng.nextFloat === 'function') return rng.nextFloat();
  if (rng && typeof rng.next === 'function') return rng.next();
  throw new TypeError('rng must be a function or an object exposing nextFloat() or next()');
}

function buildBaseProfile() {
  return {
    profileId: 'STANDARD_BALANCED',
    labelKey: 'rarity.preset.standard_balanced',
    labelZh: '标准均衡',
    labelEn: 'Standard Balanced',
    planVersion: RARITY_PLAN_VERSION,
    allowUnbalancedDebug: false,

    encounterTiers: {
      0: {
        tier: 0,
        code: 'T0',
        minPerWorld: 80,
        maxPerWorld: 140,
        perPolityMin: 16,
        baseDiscoveryWeight: 0.56,
        luckSensitivity: 0.05,
        refreshAllowed: true,
        refreshCooldownDays: 3,
        crossSaveRepeatDecay: 0.10,
        lifeLineMinGuarantee: 32,
        adventureLineMinGuarantee: 32,
      },
      1: {
        tier: 1,
        code: 'T1',
        minPerWorld: 32,
        maxPerWorld: 56,
        perPolityMin: 6,
        baseDiscoveryWeight: 0.27,
        luckSensitivity: 0.14,
        refreshAllowed: true,
        refreshCooldownDays: 14,
        crossSaveRepeatDecay: 0.25,
        lifeLineMinGuarantee: 12,
        adventureLineMinGuarantee: 12,
      },
      2: {
        tier: 2,
        code: 'T2',
        minPerWorld: 12,
        maxPerWorld: 20,
        perPolityMin: 2,
        baseDiscoveryWeight: 0.12,
        luckSensitivity: 0.24,
        refreshAllowed: true,
        refreshCooldownDays: 30,
        crossSaveRepeatDecay: 0.45,
        lifeLineMinGuarantee: 4,
        adventureLineMinGuarantee: 4,
      },
      3: {
        tier: 3,
        code: 'T3',
        minPerWorld: 4,
        maxPerWorld: 8,
        perPolityMin: 1,
        baseDiscoveryWeight: 0.04,
        luckSensitivity: 0.34,
        refreshAllowed: false,
        refreshCooldownDays: 0,
        crossSaveRepeatDecay: 0.70,
        lifeLineMinGuarantee: 2,
        adventureLineMinGuarantee: 2,
      },
      4: {
        tier: 4,
        code: 'T4',
        minPerWorld: 2,
        maxPerWorld: 3,
        perPolityMin: 0,
        baseDiscoveryWeight: 0.01,
        luckSensitivity: 0.42,
        refreshAllowed: false,
        refreshCooldownDays: 0,
        crossSaveRepeatDecay: 0.85,
        lifeLineMinGuarantee: 1,
        adventureLineMinGuarantee: 1,
      },
    },

    // Replaces legacy Tier-5 60% legendary inflation with bounded, clean craftsmanship curves.
    // Note: encounterTier and itemQuality are orthogonal — a 'fine' item can still be a T4 world_unique!
    itemQualityWeights: {
      0: { common: 0.78, fine: 0.19, masterwork: 0.028, exquisite: 0.002, legendary: 0.0 },
      1: { common: 0.48, fine: 0.38, masterwork: 0.12, exquisite: 0.019, legendary: 0.001 },
      2: { common: 0.22, fine: 0.44, masterwork: 0.26, exquisite: 0.072, legendary: 0.008 },
      3: { common: 0.08, fine: 0.28, masterwork: 0.42, exquisite: 0.185, legendary: 0.035 },
      4: { common: 0.05, fine: 0.15, masterwork: 0.38, exquisite: 0.30, legendary: 0.12 },
    },

    maxLegendaryQualityCap: 0.15,

    provenanceClassRules: {
      standard: {
        provenanceClass: 'standard',
        minEncounterTier: 0,
        requiresProvenanceStamp: false,
        tradableDefault: true,
        allowOffspringInheritUnique: false,
        verifiedOnly: false,
        exhibitEligible: false,
      },
      regional_craft: {
        provenanceClass: 'regional_craft',
        minEncounterTier: 1,
        requiresProvenanceStamp: true,
        tradableDefault: true,
        allowOffspringInheritUnique: false,
        verifiedOnly: false,
        exhibitEligible: true,
      },
      named_encounter: {
        provenanceClass: 'named_encounter',
        minEncounterTier: 2,
        requiresProvenanceStamp: true,
        tradableDefault: true,
        allowOffspringInheritUnique: false,
        verifiedOnly: false,
        exhibitEligible: true,
      },
      world_unique: {
        provenanceClass: 'world_unique',
        minEncounterTier: 3,
        requiresProvenanceStamp: true,
        tradableDefault: false,
        allowOffspringInheritUnique: false,
        verifiedOnly: false,
        exhibitEligible: true,
      },
      season_verified: {
        provenanceClass: 'season_verified',
        minEncounterTier: 3,
        requiresProvenanceStamp: true,
        tradableDefault: true,
        allowOffspringInheritUnique: false,
        verifiedOnly: true,
        exhibitEligible: true,
      },
    },

    luckClamps: {
      minEffectiveWeightMultiplier: 0.72,
      maxEffectiveWeightMultiplier: 1.45,
      minRareVariantMultiplier: 0.75,
      maxRareVariantMultiplier: 1.55,
      baseSerendipityChance: 0.14,
      baseGrimTwistChance: 0.08,
      maxTwistTriggerChance: 0.42,
      qualityLuckNudgeCap: 0.08,
    },
  };
}

function mergeProfile(baseObj, overrides) {
  const next = deepClone(baseObj);
  if (!isPlainObject(overrides)) return next;

  const topScalarKeys = [
    'profileId',
    'labelKey',
    'labelZh',
    'labelEn',
    'planVersion',
    'allowUnbalancedDebug',
    'maxLegendaryQualityCap',
  ];
  for (const key of topScalarKeys) {
    if (overrides[key] !== undefined) {
      next[key] = overrides[key];
    }
  }

  if (isPlainObject(overrides.encounterTiers)) {
    for (const tierKey of ENCOUNTER_TIER_IDS) {
      const patch = overrides.encounterTiers[tierKey] ?? overrides.encounterTiers[String(tierKey)];
      if (isPlainObject(patch)) {
        next.encounterTiers[tierKey] = {
          ...next.encounterTiers[tierKey],
          ...patch,
          tier: tierKey,
          code: ENCOUNTER_TIER_META[tierKey].code,
        };
      }
    }
  }

  if (isPlainObject(overrides.itemQualityWeights)) {
    for (const tierKey of ENCOUNTER_TIER_IDS) {
      const patch = overrides.itemQualityWeights[tierKey] ?? overrides.itemQualityWeights[String(tierKey)];
      if (isPlainObject(patch)) {
        next.itemQualityWeights[tierKey] = {
          ...next.itemQualityWeights[tierKey],
          ...patch,
        };
      }
    }
  }

  if (isPlainObject(overrides.provenanceClassRules)) {
    for (const cls of PROVENANCE_CLASSES) {
      const patch = overrides.provenanceClassRules[cls];
      if (isPlainObject(patch)) {
        next.provenanceClassRules[cls] = {
          ...next.provenanceClassRules[cls],
          ...patch,
          provenanceClass: cls,
        };
      }
    }
  }

  if (isPlainObject(overrides.luckClamps)) {
    next.luckClamps = {
      ...next.luckClamps,
      ...overrides.luckClamps,
    };
  }

  return next;
}

const STANDARD_BALANCED_RAW = buildBaseProfile();

const GENEROUS_ADVENTURE_RAW = mergeProfile(STANDARD_BALANCED_RAW, {
  profileId: 'GENEROUS_ADVENTURE',
  labelKey: 'rarity.preset.generous_adventure',
  labelZh: '丰饶奇遇',
  labelEn: 'Generous Adventure',
  encounterTiers: {
    0: { baseDiscoveryWeight: 0.45, refreshCooldownDays: 2 },
    1: { minPerWorld: 36, maxPerWorld: 64, baseDiscoveryWeight: 0.30, refreshCooldownDays: 10 },
    2: { minPerWorld: 16, maxPerWorld: 26, perPolityMin: 3, baseDiscoveryWeight: 0.16, refreshCooldownDays: 21 },
    3: { minPerWorld: 6, maxPerWorld: 10, perPolityMin: 1, baseDiscoveryWeight: 0.065 },
    4: { minPerWorld: 2, maxPerWorld: 4, baseDiscoveryWeight: 0.025, lifeLineMinGuarantee: 1, adventureLineMinGuarantee: 1 },
  },
  itemQualityWeights: {
    2: { common: 0.16, fine: 0.42, masterwork: 0.31, exquisite: 0.095, legendary: 0.015 },
    3: { common: 0.05, fine: 0.22, masterwork: 0.45, exquisite: 0.225, legendary: 0.055 },
    4: { common: 0.03, fine: 0.12, masterwork: 0.36, exquisite: 0.34, legendary: 0.15 },
  },
  maxLegendaryQualityCap: 0.18,
  luckClamps: {
    maxEffectiveWeightMultiplier: 1.55,
    baseSerendipityChance: 0.18,
  },
});

const SCARCE_HARDCORE_RAW = mergeProfile(STANDARD_BALANCED_RAW, {
  profileId: 'SCARCE_HARDCORE',
  labelKey: 'rarity.preset.scarce_hardcore',
  labelZh: '严苛稀缺',
  labelEn: 'Scarce Hardcore',
  encounterTiers: {
    0: { minPerWorld: 80, maxPerWorld: 130, baseDiscoveryWeight: 0.66, refreshCooldownDays: 5 },
    1: { minPerWorld: 28, maxPerWorld: 48, perPolityMin: 6, baseDiscoveryWeight: 0.22, refreshCooldownDays: 21 },
    2: { minPerWorld: 10, maxPerWorld: 16, perPolityMin: 2, baseDiscoveryWeight: 0.085, refreshCooldownDays: 45 },
    3: { minPerWorld: 4, maxPerWorld: 6, perPolityMin: 1, baseDiscoveryWeight: 0.028 },
    4: { minPerWorld: 2, maxPerWorld: 2, baseDiscoveryWeight: 0.007, lifeLineMinGuarantee: 1, adventureLineMinGuarantee: 1 },
  },
  itemQualityWeights: {
    1: { common: 0.58, fine: 0.33, masterwork: 0.08, exquisite: 0.01, legendary: 0.0 },
    2: { common: 0.30, fine: 0.45, masterwork: 0.20, exquisite: 0.046, legendary: 0.004 },
    3: { common: 0.12, fine: 0.34, masterwork: 0.38, exquisite: 0.14, legendary: 0.02 },
    4: { common: 0.08, fine: 0.22, masterwork: 0.40, exquisite: 0.23, legendary: 0.07 },
  },
  maxLegendaryQualityCap: 0.10,
  luckClamps: {
    minEffectiveWeightMultiplier: 0.65,
    maxEffectiveWeightMultiplier: 1.30,
    baseSerendipityChance: 0.10,
    baseGrimTwistChance: 0.12,
  },
});

const DEBUG_FAST_DISCOVERY_RAW = mergeProfile(STANDARD_BALANCED_RAW, {
  profileId: 'DEBUG_FAST_DISCOVERY',
  labelKey: 'rarity.preset.debug_fast_discovery',
  labelZh: '快速验证预设',
  labelEn: 'Debug Fast Discovery',
  allowUnbalancedDebug: true,
  encounterTiers: {
    0: { baseDiscoveryWeight: 0.15, refreshCooldownDays: 1 },
    1: { baseDiscoveryWeight: 0.20, refreshCooldownDays: 1 },
    2: { baseDiscoveryWeight: 0.25, refreshCooldownDays: 1 },
    3: { minPerWorld: 6, maxPerWorld: 12, baseDiscoveryWeight: 0.25 },
    4: { minPerWorld: 2, maxPerWorld: 6, baseDiscoveryWeight: 0.15, lifeLineMinGuarantee: 1, adventureLineMinGuarantee: 1 },
  },
  itemQualityWeights: {
    3: { common: 0.05, fine: 0.20, masterwork: 0.40, exquisite: 0.25, legendary: 0.10 },
    4: { common: 0.02, fine: 0.10, masterwork: 0.33, exquisite: 0.35, legendary: 0.20 },
  },
  maxLegendaryQualityCap: 0.25,
  luckClamps: {
    maxEffectiveWeightMultiplier: 1.80,
    baseSerendipityChance: 0.26,
    baseGrimTwistChance: 0.14,
    maxTwistTriggerChance: 0.60,
  },
});

export const DEFAULT_RARITY_TUNING_PROFILE = deepFreeze(STANDARD_BALANCED_RAW);

export const RARITY_TUNING_PRESETS = Object.freeze({
  STANDARD_BALANCED: DEFAULT_RARITY_TUNING_PROFILE,
  GENEROUS_ADVENTURE: deepFreeze(GENEROUS_ADVENTURE_RAW),
  SCARCE_HARDCORE: deepFreeze(SCARCE_HARDCORE_RAW),
  DEBUG_FAST_DISCOVERY: deepFreeze(DEBUG_FAST_DISCOVERY_RAW),
});

export const RARITY_TUNING_PRESET_IDS = Object.freeze(Object.keys(RARITY_TUNING_PRESETS));

/**
 * Validates a rarity tuning profile against world budget math, anti-inflation caps,
 * and T4 life+adventure minimum guarantees.
 *
 * @param {object} profile
 * @returns {Readonly<{ valid: boolean, errors: ReadonlyArray<{ path: string, code: string, message: string }> }>}
 */
export function validateRarityTuningProfile(profile) {
  const errors = [];
  const push = (path, code, message) => errors.push(Object.freeze({ path, code, message }));

  if (!isPlainObject(profile)) {
    push('profile', 'INVALID_PROFILE', 'Rarity tuning profile must be an object');
    return Object.freeze({ ok: false, valid: false, errors: Object.freeze(errors) });
  }

  if (typeof profile.profileId !== 'string' || !profile.profileId.trim()) {
    push('profileId', 'MISSING_PROFILE_ID', 'profileId must be a non-empty string');
  }

  const maxCap = Number(profile.maxLegendaryQualityCap);
  const hardCeiling = profile.allowUnbalancedDebug ? 0.35 : 0.25;
  if (!Number.isFinite(maxCap) || maxCap < 0 || maxCap > hardCeiling) {
    push(
      'maxLegendaryQualityCap',
      'LEGENDARY_CAP_OUT_OF_RANGE',
      `maxLegendaryQualityCap must be in [0, ${hardCeiling}] to prevent legacy 60% legendary inflation`
    );
  }

  if (!isPlainObject(profile.encounterTiers)) {
    push('encounterTiers', 'MISSING_ENCOUNTER_TIERS', 'encounterTiers map (0..4) is required');
  } else {
    let totalBaseWeight = 0;
    for (const tier of ENCOUNTER_TIER_IDS) {
      const cfg = profile.encounterTiers[tier];
      const prefix = `encounterTiers.${tier}`;
      if (!isPlainObject(cfg)) {
        push(prefix, 'MISSING_TIER_CONFIG', `Missing configuration for encounter tier ${tier}`);
        continue;
      }

      const requiredNonNegInts = [
        'minPerWorld',
        'maxPerWorld',
        'perPolityMin',
        'refreshCooldownDays',
        'lifeLineMinGuarantee',
        'adventureLineMinGuarantee',
      ];
      for (const field of requiredNonNegInts) {
        if (!Number.isInteger(cfg[field]) || cfg[field] < 0) {
          push(`${prefix}.${field}`, 'INVALID_INTEGER', `${field} must be a non-negative integer`);
        }
      }

      if (cfg.minPerWorld > cfg.maxPerWorld) {
        push(`${prefix}.minPerWorld`, 'MIN_EXCEEDS_MAX', `minPerWorld (${cfg.minPerWorld}) > maxPerWorld (${cfg.maxPerWorld})`);
      }

      if (cfg.perPolityMin * RARITY_POLITY_COUNT > cfg.maxPerWorld) {
        push(
          `${prefix}.perPolityMin`,
          'POLITY_MIN_EXCEEDS_MAX',
          `perPolityMin (${cfg.perPolityMin}) * ${RARITY_POLITY_COUNT} exceeds maxPerWorld (${cfg.maxPerWorld})`
        );
      }

      if (cfg.lifeLineMinGuarantee + cfg.adventureLineMinGuarantee > cfg.maxPerWorld) {
        push(
          `${prefix}.lifeLineMinGuarantee`,
          'LINE_GUARANTEES_EXCEED_MAX',
          `lifeLineMinGuarantee + adventureLineMinGuarantee exceeds maxPerWorld (${cfg.maxPerWorld})`
        );
      }

      if (tier === 4 && !profile.allowUnbalancedDebug) {
        if (cfg.minPerWorld < 2) {
          push(`${prefix}.minPerWorld`, 'T4_WORLD_GUARANTEE_BROKEN', 'T4 Heirloom requires minPerWorld >= 2');
        }
        if (cfg.lifeLineMinGuarantee < 1 || cfg.adventureLineMinGuarantee < 1) {
          push(
            `${prefix}.lifeLineMinGuarantee`,
            'T4_DUAL_LINE_GUARANTEE_BROKEN',
            'T4 Heirloom must guarantee at least 1 life line and 1 adventure line per world'
          );
        }
        if (cfg.refreshAllowed !== false) {
          push(`${prefix}.refreshAllowed`, 'T4_REFRESH_FORBIDDEN', 'T4 Heirloom encounters must not auto-refresh');
        }
      }

      if (tier === 3 && !profile.allowUnbalancedDebug && cfg.refreshAllowed !== false) {
        push(`${prefix}.refreshAllowed`, 'T3_REFRESH_FORBIDDEN', 'T3 Epic encounters must not auto-refresh');
      }

      if (!Number.isFinite(cfg.baseDiscoveryWeight) || cfg.baseDiscoveryWeight < 0) {
        push(`${prefix}.baseDiscoveryWeight`, 'INVALID_WEIGHT', 'baseDiscoveryWeight must be >= 0');
      } else {
        totalBaseWeight += cfg.baseDiscoveryWeight;
      }

      if (!Number.isFinite(cfg.luckSensitivity) || cfg.luckSensitivity < 0 || cfg.luckSensitivity > 1) {
        push(`${prefix}.luckSensitivity`, 'INVALID_LUCK_SENSITIVITY', 'luckSensitivity must be in [0, 1]');
      }

      if (!Number.isFinite(cfg.crossSaveRepeatDecay) || cfg.crossSaveRepeatDecay < 0 || cfg.crossSaveRepeatDecay > 1) {
        push(`${prefix}.crossSaveRepeatDecay`, 'INVALID_REPEAT_DECAY', 'crossSaveRepeatDecay must be in [0, 1]');
      }

      if (typeof cfg.refreshAllowed !== 'boolean') {
        push(`${prefix}.refreshAllowed`, 'INVALID_BOOLEAN', 'refreshAllowed must be a boolean');
      }
    }

    if (totalBaseWeight <= 0) {
      push('encounterTiers', 'ZERO_TOTAL_DISCOVERY_WEIGHT', 'Total baseDiscoveryWeight across tiers must be > 0');
    }
  }

  if (!isPlainObject(profile.itemQualityWeights)) {
    push('itemQualityWeights', 'MISSING_QUALITY_WEIGHTS', 'itemQualityWeights (0..4) is required');
  } else {
    for (const tier of ENCOUNTER_TIER_IDS) {
      const table = profile.itemQualityWeights[tier];
      const prefix = `itemQualityWeights.${tier}`;
      if (!isPlainObject(table)) {
        push(prefix, 'MISSING_QUALITY_TABLE', `Missing itemQualityWeights for tier ${tier}`);
        continue;
      }
      let sum = 0;
      for (const q of ITEM_QUALITY_TIERS) {
        const w = table[q];
        if (!Number.isFinite(w) || w < 0) {
          push(`${prefix}.${q}`, 'INVALID_QUALITY_WEIGHT', `Quality weight "${q}" must be a non-negative number`);
        } else {
          sum += w;
        }
      }
      if (Math.abs(sum - 1.0) > 0.001) {
        push(prefix, 'QUALITY_WEIGHTS_NOT_NORMALIZED', `Quality weights for tier ${tier} must sum to 1.0 (got ${sum.toFixed(4)})`);
      }
      if (Number.isFinite(maxCap) && table.legendary > maxCap + 1e-6) {
        push(
          `${prefix}.legendary`,
          'LEGENDARY_INFLATION_DETECTED',
          `Tier ${tier} legendary weight (${table.legendary}) exceeds maxLegendaryQualityCap (${maxCap})`
        );
      }
    }
  }

  if (!isPlainObject(profile.provenanceClassRules)) {
    push('provenanceClassRules', 'MISSING_PROVENANCE_RULES', 'provenanceClassRules is required');
  } else {
    for (const cls of PROVENANCE_CLASSES) {
      const rule = profile.provenanceClassRules[cls];
      if (!isPlainObject(rule)) {
        push(`provenanceClassRules.${cls}`, 'MISSING_PROVENANCE_RULE', `Missing provenance class rule "${cls}"`);
      } else if (!Number.isInteger(rule.minEncounterTier) || rule.minEncounterTier < 0 || rule.minEncounterTier > 4) {
        push(`provenanceClassRules.${cls}.minEncounterTier`, 'INVALID_TIER', 'minEncounterTier must be integer 0..4');
      }
    }
  }

  if (!isPlainObject(profile.luckClamps)) {
    push('luckClamps', 'MISSING_LUCK_CLAMPS', 'luckClamps is required');
  } else {
    const lc = profile.luckClamps;
    if (!(lc.minEffectiveWeightMultiplier > 0 && lc.minEffectiveWeightMultiplier <= 1)) {
      push('luckClamps.minEffectiveWeightMultiplier', 'INVALID_CLAMP', 'minEffectiveWeightMultiplier must be in (0, 1]');
    }
    if (!(lc.maxEffectiveWeightMultiplier >= 1 && lc.maxEffectiveWeightMultiplier <= 2.5)) {
      push('luckClamps.maxEffectiveWeightMultiplier', 'INVALID_CLAMP', 'maxEffectiveWeightMultiplier must be in [1, 2.5]');
    }
    if (!(lc.maxTwistTriggerChance >= 0 && lc.maxTwistTriggerChance <= 0.75)) {
      push('luckClamps.maxTwistTriggerChance', 'INVALID_CLAMP', 'maxTwistTriggerChance must be in [0, 0.75]');
    }
  }

  return Object.freeze({
    ok: errors.length === 0,
    valid: errors.length === 0,
    errors: Object.freeze(errors),
  });
}

/**
 * Builds a validated, deeply frozen rarity tuning profile from a preset name and/or partial overrides.
 * Tuning any probability later is literally editing one number in the override object.
 *
 * Examples:
 *   createRarityTuningProfile('GENEROUS_ADVENTURE')
 *   createRarityTuningProfile({ encounterTiers: { 4: { maxPerWorld: 4, baseDiscoveryWeight: 0.02 } } })
 *   createRarityTuningProfile('SCARCE_HARDCORE', { encounterTiers: { 3: { maxPerWorld: 7 } } })
 *
 * @param {string | object} [presetOrOverrides='STANDARD_BALANCED']
 * @param {object} [extraOverrides]
 */
export function createRarityTuningProfile(presetOrOverrides = 'STANDARD_BALANCED', extraOverrides = null) {
  let base = DEFAULT_RARITY_TUNING_PROFILE;
  let overrides = null;

  if (typeof presetOrOverrides === 'string') {
    const presetKey = presetOrOverrides.trim();
    if (!Object.prototype.hasOwnProperty.call(RARITY_TUNING_PRESETS, presetKey)) {
      throw new TypeError(
        `Unknown rarity tuning preset "${presetKey}". Expected one of: ${RARITY_TUNING_PRESET_IDS.join(', ')}`
      );
    }
    base = RARITY_TUNING_PRESETS[presetKey];
    overrides = extraOverrides;
  } else if (isPlainObject(presetOrOverrides)) {
    const basePresetName =
      typeof presetOrOverrides.basePreset === 'string' && presetOrOverrides.basePreset.trim()
        ? presetOrOverrides.basePreset.trim()
        : null;
    if (basePresetName) {
      if (!Object.prototype.hasOwnProperty.call(RARITY_TUNING_PRESETS, basePresetName)) {
        throw new TypeError(`Unknown basePreset "${basePresetName}"`);
      }
      base = RARITY_TUNING_PRESETS[basePresetName];
    }
    overrides = extraOverrides
      ? mergeProfile(mergeProfile(base, presetOrOverrides), extraOverrides)
      : presetOrOverrides;
  } else if (presetOrOverrides !== undefined && presetOrOverrides !== null) {
    throw new TypeError('presetOrOverrides must be a preset name string or an override object');
  }

  const merged = overrides ? mergeProfile(base, overrides) : deepClone(base);
  const check = validateRarityTuningProfile(merged);
  if (!check.valid) {
    const summary = check.errors.map((e) => `${e.path}: ${e.message}`).join('; ');
    throw new RangeError(`Invalid rarity tuning profile: ${summary}`);
  }
  return deepFreeze(merged);
}

/**
 * Computes the normalized effective encounter tier distribution (T0..T4) given a rarity profile
 * and optional luck / remaining world budget / cross-save repeat context.
 *
 * Guarantees:
 * - Tiers whose remaining world budget is <= 0 receive weight 0 (never breaks world budgets).
 * - Luck gently shifts higher tiers proportional to `luckSensitivity`, clamped by `luckClamps`.
 * - Returned probabilities sum to 1.0 (unless all tiers are exhausted, in which case totalWeight is 0).
 *
 * @param {object} [profile=DEFAULT_RARITY_TUNING_PROFILE]
 * @param {object} [luckContext]
 * @param {number} [luckContext.effectiveLuck=0] Clamped to [-1, +1]
 * @param {number} [luckContext.fateTurbulence=0] Clamped to [0, 1]
 * @param {Record<number, number>} [luckContext.worldRemainingByTier] Remaining budget slots per tier
 * @param {Record<number, number>} [luckContext.crossSaveSeenTierCounts] Prior-save repeat counts per tier
 * @param {number[]} [luckContext.allowedTiers] Optional subset of allowed tiers
 */
export function computeEffectiveTierDistribution(profile = DEFAULT_RARITY_TUNING_PROFILE, luckContext = {}) {
  const activeProfile = profile || DEFAULT_RARITY_TUNING_PROFILE;
  const ctx = isPlainObject(luckContext) ? luckContext : {};

  const effectiveLuck = clamp(Number(ctx.effectiveLuck) || 0, -1, 1);
  const fateTurbulence = clamp(Number(ctx.fateTurbulence) || 0, 0, 1);
  const remainingMap = isPlainObject(ctx.worldRemainingByTier) ? ctx.worldRemainingByTier : null;
  const seenMap = isPlainObject(ctx.crossSaveSeenTierCounts) ? ctx.crossSaveSeenTierCounts : null;
  const allowedSet = Array.isArray(ctx.allowedTiers) ? new Set(ctx.allowedTiers.map(Number)) : null;

  const minMult = activeProfile.luckClamps?.minEffectiveWeightMultiplier ?? 0.72;
  const maxMult = activeProfile.luckClamps?.maxEffectiveWeightMultiplier ?? 1.45;

  const weights = {};
  const appliedMultipliers = {};
  const exhaustedTiers = [];
  let totalWeight = 0;

  for (const tier of ENCOUNTER_TIER_IDS) {
    const cfg = activeProfile.encounterTiers[tier];
    if (!cfg || (allowedSet && !allowedSet.has(tier))) {
      weights[tier] = 0;
      appliedMultipliers[tier] = 0;
      continue;
    }

    if (remainingMap) {
      const rem = remainingMap[tier] ?? remainingMap[String(tier)];
      if (rem !== undefined && Number(rem) <= 0) {
        weights[tier] = 0;
        appliedMultipliers[tier] = 0;
        exhaustedTiers.push(tier);
        continue;
      }
    }

    // Gentle directional luck shift: positive luck nudges rare tiers upward, T0 stays steady/slightly lower
    const directionalSign = tier === 0 ? -0.35 : 1.0;
    const turbulenceBoost = tier >= 2 ? fateTurbulence * cfg.luckSensitivity * 0.18 : 0;
    const rawLuckMultiplier = 1.0 + effectiveLuck * cfg.luckSensitivity * directionalSign + turbulenceBoost;
    const clampedLuckMultiplier = clamp(rawLuckMultiplier, minMult, maxMult);

    // Optional cross-save repeat decay when choosing unseen recommendations
    let repeatMultiplier = 1.0;
    if (seenMap) {
      const seenCount = Math.max(0, Number(seenMap[tier] ?? seenMap[String(tier)] ?? 0));
      if (seenCount > 0 && cfg.crossSaveRepeatDecay > 0) {
        repeatMultiplier = Math.max(0.15, Math.pow(1 - cfg.crossSaveRepeatDecay * 0.5, Math.min(seenCount, 6)));
      }
    }

    const effectiveWeight = Math.max(0, cfg.baseDiscoveryWeight * clampedLuckMultiplier * repeatMultiplier);
    weights[tier] = effectiveWeight;
    appliedMultipliers[tier] = clampedLuckMultiplier * repeatMultiplier;
    totalWeight += effectiveWeight;
  }

  const probabilities = {};
  for (const tier of ENCOUNTER_TIER_IDS) {
    probabilities[tier] = totalWeight > 0 ? weights[tier] / totalWeight : 0;
  }

  return deepFreeze({
    profileId: activeProfile.profileId,
    weights,
    probabilities,
    appliedMultipliers,
    totalWeight,
    effectiveLuck,
    fateTurbulence,
    exhaustedTiers,
  });
}

/**
 * Deterministically rolls a weighted encounter tier (T0..T4) using the provided RNG,
 * tuning profile, and optional luck/world-budget context.
 *
 * @param {Function | { nextFloat?: Function, next?: Function }} rng
 * @param {object} [profile=DEFAULT_RARITY_TUNING_PROFILE]
 * @param {object} [context={}]
 */
export function rollWeightedEncounterTier(rng, profile = DEFAULT_RARITY_TUNING_PROFILE, context = {}) {
  const distribution = computeEffectiveTierDistribution(profile, context);
  if (distribution.totalWeight <= 0) {
    return Object.freeze({
      tier: null,
      code: null,
      probability: 0,
      roll: 0,
      exhausted: true,
      distribution,
    });
  }

  const rawRoll = Number(nextFloatFromRng(rng));
  const roll = clamp(Number.isFinite(rawRoll) ? rawRoll : 0, 0, 0.999999999);

  let cumulative = 0;
  let chosenTier = ENCOUNTER_TIER_IDS[ENCOUNTER_TIER_IDS.length - 1];
  for (const tier of ENCOUNTER_TIER_IDS) {
    const p = distribution.probabilities[tier];
    if (p <= 0) continue;
    cumulative += p;
    chosenTier = tier;
    if (roll < cumulative) {
      break;
    }
  }

  return Object.freeze({
    tier: chosenTier,
    code: ENCOUNTER_TIER_META[chosenTier].code,
    probability: distribution.probabilities[chosenTier],
    roll,
    exhausted: false,
    distribution,
  });
}

/**
 * Rolls an item's craftsmanship quality independently from its encounter tier,
 * strictly bounded by `maxLegendaryQualityCap` so high-tier luck never triggers 60% inflation.
 *
 * @param {Function | { nextFloat?: Function, next?: Function }} rng
 * @param {object} [profile=DEFAULT_RARITY_TUNING_PROFILE]
 * @param {number} [encounterTier=0]
 * @param {object} [luckContext={}]
 */
export function rollItemQualityForTier(
  rng,
  profile = DEFAULT_RARITY_TUNING_PROFILE,
  encounterTier = 0,
  luckContext = {}
) {
  const activeProfile = profile || DEFAULT_RARITY_TUNING_PROFILE;
  const tier = clamp(Math.round(Number(encounterTier) || 0), 0, 4);
  const baseTable = activeProfile.itemQualityWeights[tier];
  const effectiveLuck = clamp(Number(luckContext?.effectiveLuck) || 0, -1, 1);
  const nudgeCap = activeProfile.luckClamps?.qualityLuckNudgeCap ?? 0.08;
  const maxLegendaryCap = activeProfile.maxLegendaryQualityCap ?? 0.15;

  const adjusted = { ...baseTable };
  const shift = effectiveLuck * nudgeCap;
  if (shift > 0) {
    const fromCommon = Math.min(adjusted.common * 0.5, shift);
    adjusted.common -= fromCommon;
    adjusted.masterwork += fromCommon * 0.55;
    adjusted.exquisite += fromCommon * 0.35;
    const legGain = Math.min(fromCommon * 0.10, Math.max(0, maxLegendaryCap - adjusted.legendary));
    adjusted.legendary += legGain;
    adjusted.fine += fromCommon * 0.10 - legGain;
  } else if (shift < 0) {
    const down = Math.min(adjusted.exquisite * 0.4, -shift);
    adjusted.exquisite -= down;
    adjusted.common += down * 0.6;
    adjusted.fine += down * 0.4;
  }

  let total = 0;
  for (const q of ITEM_QUALITY_TIERS) {
    adjusted[q] = Math.max(0, adjusted[q]);
    total += adjusted[q];
  }

  const rawRoll = Number(nextFloatFromRng(rng));
  const roll = clamp(Number.isFinite(rawRoll) ? rawRoll : 0, 0, 0.999999999);
  let cumulative = 0;
  let quality = 'common';
  for (const q of ITEM_QUALITY_TIERS) {
    cumulative += total > 0 ? adjusted[q] / total : 0;
    quality = q;
    if (roll < cumulative) break;
  }

  return Object.freeze({
    quality,
    encounterTier: tier,
    roll,
    legendaryCapApplied: maxLegendaryCap,
  });
}

/**
 * Evaluates whether a given provenance class is eligible for an encounter tier and trust domain.
 */
export function evaluateProvenanceClassRule(
  profile = DEFAULT_RARITY_TUNING_PROFILE,
  provenanceClass = 'standard',
  options = {}
) {
  const activeProfile = profile || DEFAULT_RARITY_TUNING_PROFILE;
  const rule = activeProfile.provenanceClassRules?.[provenanceClass] ?? null;
  if (!rule) {
    return Object.freeze({ allowed: false, reason: 'UNKNOWN_PROVENANCE_CLASS', rule: null });
  }
  const tier = Number(options.encounterTier ?? 0);
  const trustDomain = options.trustDomain ?? 'personal';
  if (tier < rule.minEncounterTier) {
    return Object.freeze({ allowed: false, reason: 'TIER_BELOW_MINIMUM', rule });
  }
  if (rule.verifiedOnly && trustDomain !== 'verified') {
    return Object.freeze({ allowed: false, reason: 'VERIFIED_DOMAIN_REQUIRED', rule });
  }
  return Object.freeze({ allowed: true, reason: 'OK', rule });
}
