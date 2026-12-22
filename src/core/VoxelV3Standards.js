/**
 * @file src/core/VoxelV3Standards.js
 * Legacy Voxel V3 budget table (100% backward-compatible) paired with the
 * frozen unified asset standard registry read-only resolver (WP-AC06).
 *
 * Pure ES module with zero `three` imports and zero Node-only APIs so both
 * browser/Vite showcase bundles and Node engineering gates share one source
 * of truth under `data/asset_standards/*.v1.json`.
 */

import registryData from '../../data/asset_standards/registry.v1.json' with { type: 'json' };
import commonData from '../../data/asset_standards/common.v1.json' with { type: 'json' };
import exemptionsData from '../../data/asset_standards/exemptions.v1.json' with { type: 'json' };
import releaseScopeData from '../../data/asset_standards/release_scope.v1.json' with { type: 'json' };
import buildingsRulesData from '../../data/asset_standards/buildings.v1.json' with { type: 'json' };
import propsRulesData from '../../data/asset_standards/props.v1.json' with { type: 'json' };
import furnishingsRulesData from '../../data/asset_standards/furnishings.v1.json' with { type: 'json' };
import creaturesRulesData from '../../data/asset_standards/creatures.v1.json' with { type: 'json' };
import floraRulesData from '../../data/asset_standards/flora.v1.json' with { type: 'json' };
import weaponsRulesData from '../../data/asset_standards/weapons.v1.json' with { type: 'json' };
import vehiclesRulesData from '../../data/asset_standards/vehicles.v1.json' with { type: 'json' };
import surfacesRulesData from '../../data/asset_standards/surfaces.v1.json' with { type: 'json' };

// X/Y/Z are occupied spans, not allocation sizes. Budgets apply to one inspection asset.
export const categories = [
  'buildings_and_architecture',
  'small_props_culinary_relics',
  'furnishings_and_interiors',
  'creatures_fauna_and_pets',
  'flora_and_landforms',
  'weapons_tools_and_wardrobe',
  'vehicles_ships_and_mechanisms',
];

export function categoryIndex(e) {
  const c = e.category;
  if (c === 'narrative' && /wzone_atlas/.test(e.id)) return 5;
  if (c === 'building' && /secret_lift|minecart_switch|hydro_hatch|siphon_sluice|chain_zipline/.test(e.id)) return 6;
  if (c === 'building' || c === 'complex') return 0;
  if (
    c === 'vessel' ||
    (['prop', 'furnishing'].includes(c) &&
      /商车|巡游车|矿车|邮递车|滑车架|升降板|齿轮|独轮车|绞盘|游春车|攻城车|投石车|轮补车/.test(e.name))
  ) {
    return 6;
  }
  if (c === 'furnishing' || (c === 'prop' && e.baseClass === 'PlaceableInteriorFurnishingBase')) return 2;
  if (['fauna', 'pet', 'creature'].includes(c)) return 3;
  if (['flora', 'biome_wonder', 'weather_curtain'].includes(c)) return 4;
  if (['garment', 'weapon_tool'].includes(c)) return 5;
  return 1;
}

export function standard(e) {
  const index = categoryIndex(e);
  const [ceiling, minGrid, colors, maxVertices, maxDrawCalls] = [
    [e.category === 'complex' ? 0.08 : 0.0625, [120, 90, 96], 24, 400000, 6],
    [0.008, [24, 12, 20], 16, 80000, 3],
    [0.02, [32, 28, 32], 18, 250000, 4],
    [e.creatureMeta?.sizeTier === 'colossal_megafauna' ? 0.036 : 0.025, [16, 22, 20], 12, 360000, 36],
    [0.05, [24, 22, 20], 12, 400000, 4],
    [0.01, [16, 48, 8], 12, 90000, 4],
    [0.04, [42, 36, 64], 18, 180000, 10],
  ][index];
  return { index, category: categories[index], ceiling, minGrid, colors, maxVertices, maxDrawCalls };
}

// ---------------------------------------------------------------------------
// Unified Frozen Asset Standard Registry (Read-Only Consumer API, WP-AC06)
// ---------------------------------------------------------------------------

const CANONICAL_GATES = Object.freeze(['S0', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7']);
const FORBIDDEN_FALLBACK_CATEGORY_NAMES = Object.freeze([
  'default',
  'fallback',
  'unknown',
  'other',
  'misc',
  '*',
  'any',
]);
const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/;
const EPS = 1e-9;

export const STANDARD_RESOLUTION_ERROR_CODES = Object.freeze({
  INVALID_SCHEMA: 'INVALID_SCHEMA',
  UNKNOWN_CATEGORY: 'UNKNOWN_CATEGORY',
  UNKNOWN_STANDARD_ID: 'UNKNOWN_STANDARD_ID',
  UNKNOWN_FEATURE: 'UNKNOWN_FEATURE',
  UNKNOWN_RIG_PROFILE: 'UNKNOWN_RIG_PROFILE',
  DUPLICATE_RULE: 'DUPLICATE_RULE',
  CONTRADICTORY_THRESHOLD: 'CONTRADICTORY_THRESHOLD',
  CONTRADICTORY_FEATURES: 'CONTRADICTORY_FEATURES',
  CATEGORY_STANDARD_MISMATCH: 'CATEGORY_STANDARD_MISMATCH',
  FEATURE_CATEGORY_INCOMPATIBLE: 'FEATURE_CATEGORY_INCOMPATIBLE',
  HOST_SLOT_REQUIRED: 'HOST_SLOT_REQUIRED',
  INVALID_HOST_SLOT: 'INVALID_HOST_SLOT',
  HOST_SLOT_STANDARD_MISMATCH: 'HOST_SLOT_STANDARD_MISMATCH',
  IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN: 'IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN',
  REGEX_CATEGORY_GUESSING_FORBIDDEN: 'REGEX_CATEGORY_GUESSING_FORBIDDEN',
  MISSING_CAPABILITY_CONSUMER: 'MISSING_CAPABILITY_CONSUMER',
  INCOMPATIBLE_STANDARD_VERSION: 'INCOMPATIBLE_STANDARD_VERSION',
});

export class FrozenStandardResolutionError extends Error {
  constructor(message, code, errors = [], details = null) {
    super(message);
    this.name = 'FrozenStandardResolutionError';
    this.code = code || STANDARD_RESOLUTION_ERROR_CODES.INVALID_SCHEMA;
    this.errors = Object.freeze([...errors]);
    this.details = details;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function parseSemver(value) {
  if (typeof value !== 'string') return null;
  const match = SEMVER_RE.exec(value.trim());
  if (!match) return null;
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]) };
}

function deepCloneAndFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => deepCloneAndFreeze(item)));
  }
  const out = {};
  for (const key of Object.keys(value)) {
    out[key] = deepCloneAndFreeze(value[key]);
  }
  return Object.freeze(out);
}

const RAW_CATEGORY_RULE_FILES = [
  buildingsRulesData,
  propsRulesData,
  furnishingsRulesData,
  creaturesRulesData,
  floraRulesData,
  weaponsRulesData,
  vehiclesRulesData,
  surfacesRulesData,
];

const CATEGORY_RULE_FILES_BY_NAME = {};
const LOADED_RULE_FILES_LIST = [];
const CATEGORY_RULES_BY_STANDARD = {};
const ALL_RULES_BY_ID = {};

for (const rawFile of RAW_CATEGORY_RULE_FILES) {
  const frozenFile = deepCloneAndFreeze(rawFile);
  const fileKey = frozenFile.ruleFile;
  CATEGORY_RULE_FILES_BY_NAME[fileKey] = frozenFile;
  LOADED_RULE_FILES_LIST.push(
    Object.freeze({
      file: fileKey,
      ...frozenFile,
    })
  );
  for (const rule of frozenFile.rules || []) {
    if (isNonEmptyString(rule?.ruleId)) {
      ALL_RULES_BY_ID[rule.ruleId] = rule;
    }
    for (const stdId of rule?.standardIds || []) {
      if (!CATEGORY_RULES_BY_STANDARD[stdId]) {
        CATEGORY_RULES_BY_STANDARD[stdId] = [];
      }
      CATEGORY_RULES_BY_STANDARD[stdId].push(rule);
    }
  }
}

for (const gr of commonData.globalRules || []) {
  if (isNonEmptyString(gr?.ruleId)) ALL_RULES_BY_ID[gr.ruleId] = deepCloneAndFreeze(gr);
}
for (const feat of Object.values(commonData.features || {})) {
  for (const fr of feat?.rules || []) {
    if (isNonEmptyString(fr?.ruleId)) ALL_RULES_BY_ID[fr.ruleId] = deepCloneAndFreeze(fr);
  }
}
for (const std of Object.values(registryData.standards || {})) {
  for (const sr of std?.rules || []) {
    if (isNonEmptyString(sr?.ruleId)) ALL_RULES_BY_ID[sr.ruleId] = deepCloneAndFreeze(sr);
  }
}

const FROZEN_CATEGORY_RULE_FILES = Object.freeze(CATEGORY_RULE_FILES_BY_NAME);
const FROZEN_CATEGORY_RULES_BY_STANDARD = Object.freeze(
  Object.fromEntries(
    Object.entries(CATEGORY_RULES_BY_STANDARD).map(([k, v]) => [k, Object.freeze([...v])])
  )
);
const FROZEN_RULES_BY_ID = Object.freeze(ALL_RULES_BY_ID);

const FROZEN_STANDARDS_REGISTRY = deepCloneAndFreeze({
  ...registryData,
  common: commonData,
  exemptions: exemptionsData,
  releaseScope: releaseScopeData,
  loadedRuleFiles: LOADED_RULE_FILES_LIST,
  categoryRuleFiles: CATEGORY_RULE_FILES_BY_NAME,
});

const KNOWN_CONSUMERS = (() => {
  const set = new Set();
  for (const feat of Object.values(FROZEN_STANDARDS_REGISTRY.common.features || {})) {
    if (isNonEmptyString(feat?.consumerId)) set.add(feat.consumerId);
  }
  for (const rig of Object.values(FROZEN_STANDARDS_REGISTRY.common.rigProfiles || {})) {
    if (isNonEmptyString(rig?.consumerId)) set.add(rig.consumerId);
  }
  for (const rule of Object.values(FROZEN_RULES_BY_ID)) {
    if (isNonEmptyString(rule?.consumerId)) set.add(rule.consumerId);
  }
  return Object.freeze(set);
})();

function resolveCanonicalRigId(rigId, rigProfiles) {
  if (!isPlainObject(rigProfiles) || !isNonEmptyString(rigId)) return rigId;
  const profile = rigProfiles[rigId];
  if (!isPlainObject(profile)) return rigId;
  return isNonEmptyString(profile.aliasOf) ? profile.aliasOf : rigId;
}

function mergeMetricBounds(targetMap, metricKey, boundObj, sourceLabel, basePath, errors) {
  if (!isPlainObject(boundObj)) return;
  const { min, max, warn, equals, unit } = boundObj;
  const hasAny = min !== undefined || max !== undefined || warn !== undefined || equals !== undefined;
  if (!hasAny) return;

  const existing = targetMap.get(metricKey) || {
    min: undefined,
    max: undefined,
    warn: undefined,
    equals: undefined,
    unit: undefined,
    sources: [],
  };

  if (unit !== undefined && existing.unit !== undefined && unit !== existing.unit) {
    errors.push({
      code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_THRESHOLD,
      path: basePath,
      message: `Contradictory units for metric '${metricKey}': '${existing.unit}' vs '${unit}' (${sourceLabel}).`,
    });
  } else if (unit !== undefined) {
    existing.unit = unit;
  }

  if (typeof min === 'number') {
    existing.min = existing.min === undefined ? min : Math.max(existing.min, min);
  }
  if (typeof max === 'number') {
    existing.max = existing.max === undefined ? max : Math.min(existing.max, max);
  }
  if (typeof warn === 'number') {
    existing.warn = existing.warn === undefined ? warn : Math.min(existing.warn, warn);
  }
  if (typeof equals === 'number') {
    if (existing.equals !== undefined && Math.abs(existing.equals - equals) > EPS) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: basePath,
        message: `Contradictory exact equality bounds for metric '${metricKey}': ${existing.equals} vs ${equals}.`,
      });
    } else {
      existing.equals = equals;
    }
  }

  existing.sources.push(sourceLabel);
  targetMap.set(metricKey, existing);

  if (existing.min !== undefined && existing.max !== undefined && existing.min > existing.max + EPS) {
    errors.push({
      code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_THRESHOLD,
      path: basePath,
      message: `Composed metric '${metricKey}' has empty feasible range: min (${existing.min}) > max (${existing.max}).`,
    });
  }
  if (existing.equals !== undefined) {
    if (existing.min !== undefined && existing.equals < existing.min - EPS) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: basePath,
        message: `Composed metric '${metricKey}' has equals (${existing.equals}) < min (${existing.min}).`,
      });
    }
    if (existing.max !== undefined && existing.equals > existing.max + EPS) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: basePath,
        message: `Composed metric '${metricKey}' has equals (${existing.equals}) > max (${existing.max}).`,
      });
    }
  }
}

function rejectOrThrow(errors, entryId, options) {
  const first = errors[0];
  if (options?.throwOnError === false) {
    return Object.freeze({
      ok: false,
      standard: null,
      errors: Object.freeze([...errors]),
    });
  }
  throw new FrozenStandardResolutionError(
    `Failed to resolve frozen asset standard for '${entryId || '<unknown>'}': ${first.code} -- ${first.message}`,
    first.code,
    errors,
    { entryId: entryId || null }
  );
}

/**
 * Returns the deep-frozen unified asset standard registry bundle.
 */
export function getFrozenStandardsRegistry() {
  return FROZEN_STANDARDS_REGISTRY;
}

/**
 * Returns a deep-frozen category rule file by filename (e.g. 'creatures.v1.json')
 * or by registered category name (e.g. 'quadruped' -> creatures.v1.json).
 */
export function getCategoryRuleFile(ruleFileOrCategory) {
  if (!isNonEmptyString(ruleFileOrCategory)) return null;
  const key = ruleFileOrCategory.trim();
  if (FROZEN_CATEGORY_RULE_FILES[key]) return FROZEN_CATEGORY_RULE_FILES[key];
  const catDef = FROZEN_STANDARDS_REGISTRY.categories[key];
  if (catDef && FROZEN_CATEGORY_RULE_FILES[catDef.ruleFile]) {
    return FROZEN_CATEGORY_RULE_FILES[catDef.ruleFile];
  }
  return null;
}

/**
 * Looks up a frozen rule definition by ruleId across global, feature, registry,
 * and category rule files.
 */
export function getFrozenRuleById(ruleId) {
  if (!isNonEmptyString(ruleId)) return null;
  return FROZEN_RULES_BY_ID[ruleId.trim()] || null;
}

/**
 * Lists all frozen canonical category names in deterministic sorted order.
 */
export function listFrozenCategories() {
  return Object.freeze(Object.keys(FROZEN_STANDARDS_REGISTRY.categories).sort());
}

/**
 * Lists frozen canonical standard IDs, optionally filtered by category.
 */
export function listFrozenStandardIds(category = null) {
  if (category !== null && category !== undefined) {
    const catDef = FROZEN_STANDARDS_REGISTRY.categories[String(category).trim()];
    return catDef ? Object.freeze([...catDef.allowedStandardIds]) : Object.freeze([]);
  }
  return Object.freeze(Object.keys(FROZEN_STANDARDS_REGISTRY.standards).sort());
}

/**
 * Resolves and composes a deep-frozen read-only asset standard directly from
 * the unified frozen registry and its Wave 1 category rule files.
 *
 * Unlike legacy `standard(e)`, this entry forbids implicit default-category
 * fallbacks and regex/name category inference.
 */
export function resolveFrozenStandard(entry, options = {}) {
  const errors = [];
  if (!isPlainObject(entry)) {
    return rejectOrThrow(
      [
        {
          code: STANDARD_RESOLUTION_ERROR_CODES.INVALID_SCHEMA,
          path: 'entry',
          message: 'Entry must be a non-null plain object.',
        },
      ],
      null,
      options
    );
  }

  const entryId = isNonEmptyString(entry.entryId)
    ? entry.entryId.trim()
    : isNonEmptyString(entry.id)
      ? entry.id.trim()
      : null;
  if (!entryId) {
    return rejectOrThrow(
      [
        {
          code: STANDARD_RESOLUTION_ERROR_CODES.INVALID_SCHEMA,
          path: 'entry.entryId',
          message: 'Entry must declare a non-empty entryId (or id).',
        },
      ],
      null,
      options
    );
  }

  if (
    entry.inferCategory === true ||
    options.inferCategoryFromName === true ||
    options.allowRegexFallback === true
  ) {
    return rejectOrThrow(
      [
        {
          code: STANDARD_RESOLUTION_ERROR_CODES.REGEX_CATEGORY_GUESSING_FORBIDDEN,
          path: 'entry.category',
          message: 'Inferring asset categories from names, filenames, or regular expressions is forbidden.',
        },
      ],
      entryId,
      options
    );
  }

  const reg = FROZEN_STANDARDS_REGISTRY;
  const categoriesMap = reg.categories;
  const standardsMap = reg.standards;
  const common = reg.common;
  const featuresMap = common.features || {};
  const rigProfiles = common.rigProfiles || {};
  const canonicalHostSlots = new Set(common.garmentContractV2?.canonicalHostSlots || []);
  const canonicalOptTiers = new Set(common.garmentContractV2?.optTiers || []);
  const hostSlotToMountSlots = common.garmentContractV2?.hostSlotToMountSlots || {};

  if (entry.optTier !== undefined && entry.optTier !== null) {
    if (!isNonEmptyString(entry.optTier) || !canonicalOptTiers.has(entry.optTier)) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.INVALID_SCHEMA,
        path: 'entry.optTier',
        message: `Invalid garment optTier '${entry.optTier}'.`,
      });
    }
  }

  let requestedCategory = isNonEmptyString(entry.category) ? entry.category.trim() : null;
  let requestedStandardId = isNonEmptyString(entry.standardId) ? entry.standardId.trim() : null;
  let resolutionSource = 'explicit_standard_id';

  if (!requestedCategory && !requestedStandardId) {
    const legacy = options.allowFrozenLegacyMapping === true ? reg.legacyMappings?.[entryId] : null;
    if (legacy && legacy.frozen === true) {
      requestedCategory = legacy.category;
      requestedStandardId = legacy.standardId || null;
      resolutionSource = 'explicit_legacy_migration';
    } else {
      return rejectOrThrow(
        [
          {
            code: STANDARD_RESOLUTION_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
            path: 'entry.category',
            message: `Entry '${entryId}' declared neither category nor standardId; implicit fallback is forbidden.`,
          },
        ],
        entryId,
        options
      );
    }
  }

  if (requestedCategory) {
    if (FORBIDDEN_FALLBACK_CATEGORY_NAMES.includes(requestedCategory.toLowerCase())) {
      return rejectOrThrow(
        [
          {
            code: STANDARD_RESOLUTION_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
            path: 'entry.category',
            message: `Category '${requestedCategory}' is a forbidden fallback bucket.`,
          },
        ],
        entryId,
        options
      );
    }
    if (!categoriesMap[requestedCategory]) {
      return rejectOrThrow(
        [
          {
            code: STANDARD_RESOLUTION_ERROR_CODES.UNKNOWN_CATEGORY,
            path: 'entry.category',
            message: `Unknown asset category '${requestedCategory}' for entry '${entryId}'.`,
          },
        ],
        entryId,
        options
      );
    }
  }

  const explicitHostSlot = isNonEmptyString(entry.hostSlot) ? entry.hostSlot.trim() : null;
  const metaSlot = isNonEmptyString(entry.garmentMeta?.slot) ? entry.garmentMeta.slot.trim() : null;
  if (explicitHostSlot && metaSlot && explicitHostSlot !== metaSlot) {
    errors.push({
      code: STANDARD_RESOLUTION_ERROR_CODES.HOST_SLOT_STANDARD_MISMATCH,
      path: 'entry.hostSlot',
      message: `entry.hostSlot '${explicitHostSlot}' disagrees with garmentMeta.slot '${metaSlot}'.`,
    });
  }
  let entryHostSlot = explicitHostSlot || metaSlot || null;
  if (entryHostSlot && !canonicalHostSlots.has(entryHostSlot)) {
    errors.push({
      code: STANDARD_RESOLUTION_ERROR_CODES.INVALID_HOST_SLOT,
      path: 'entry.hostSlot',
      message: `Invalid garment hostSlot '${entryHostSlot}'.`,
    });
  }

  let resolvedStandard = null;
  let resolvedCategory = requestedCategory;

  if (requestedStandardId) {
    resolvedStandard = standardsMap[requestedStandardId];
    if (!resolvedStandard) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.UNKNOWN_STANDARD_ID,
        path: 'entry.standardId',
        message: `Unknown standardId '${requestedStandardId}' for entry '${entryId}'.`,
      });
      return rejectOrThrow(errors, entryId, options);
    }
    if (resolvedCategory) {
      const compat =
        resolvedStandard.category === resolvedCategory ||
        (Array.isArray(resolvedStandard.compatibleCategories) &&
          resolvedStandard.compatibleCategories.includes(resolvedCategory));
      if (!compat) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.CATEGORY_STANDARD_MISMATCH,
          path: 'entry.standardId',
          message: `Standard '${requestedStandardId}' (category '${resolvedStandard.category}') does not match entry category '${resolvedCategory}'.`,
        });
      }
    } else {
      resolvedCategory = resolvedStandard.category;
    }
  } else {
    resolutionSource =
      resolutionSource === 'explicit_legacy_migration' ? resolutionSource : 'explicit_category';
    const catDef = categoriesMap[resolvedCategory];
    if (catDef.requiresExplicitStandardId === true) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.UNKNOWN_STANDARD_ID,
        path: 'entry.standardId',
        message: `Category '${resolvedCategory}' requires an explicit standardId.`,
      });
      return rejectOrThrow(errors, entryId, options);
    }
    if (catDef.requiresExplicitHostSlot === true) {
      if (!entryHostSlot) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.HOST_SLOT_REQUIRED,
          path: 'entry.hostSlot',
          message: `Category '${resolvedCategory}' requires an explicit canonical hostSlot.`,
        });
        return rejectOrThrow(errors, entryId, options);
      }
      if (errors.length > 0) return rejectOrThrow(errors, entryId, options);
      let mappedId = catDef.hostSlotToStandardId?.[entryHostSlot];
      const entryFeaturesArr = Array.isArray(entry.features) ? entry.features : [];
      if (
        mappedId === 'garment.lower' &&
        (entryFeaturesArr.includes('split_skirt') ||
          entry.optTier === 'G-OPT12' ||
          entry.optTier === 'G-OPT123')
      ) {
        mappedId = 'garment.lower.split';
      }
      resolvedStandard = mappedId ? standardsMap[mappedId] : null;
      if (!resolvedStandard) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.UNKNOWN_STANDARD_ID,
          path: 'entry.hostSlot',
          message: `No standard registered for category '${resolvedCategory}' and hostSlot '${entryHostSlot}'.`,
        });
        return rejectOrThrow(errors, entryId, options);
      }
    } else {
      const defId = catDef.defaultStandardId;
      resolvedStandard = defId ? standardsMap[defId] : null;
      if (!resolvedStandard) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
          path: 'entry.standardId',
          message: `Category '${resolvedCategory}' requires explicit standardId.`,
        });
        return rejectOrThrow(errors, entryId, options);
      }
    }
  }

  let finalHostSlot = entryHostSlot;
  if (resolvedStandard.hostSlot) {
    if (finalHostSlot && finalHostSlot !== resolvedStandard.hostSlot) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.HOST_SLOT_STANDARD_MISMATCH,
        path: 'entry.hostSlot',
        message: `Standard '${resolvedStandard.standardId}' requires hostSlot '${resolvedStandard.hostSlot}', got '${finalHostSlot}'.`,
      });
    } else if (!finalHostSlot) {
      finalHostSlot = resolvedStandard.hostSlot;
    }
  }

  if (entry.standardVersion !== undefined) {
    const reqVer = parseSemver(entry.standardVersion);
    const frozenVer = parseSemver(resolvedStandard.standardVersion);
    if (!reqVer || !frozenVer || reqVer.major !== frozenVer.major) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.INCOMPATIBLE_STANDARD_VERSION,
        path: 'entry.standardVersion',
        message: `Entry standardVersion '${entry.standardVersion}' is incompatible with frozen '${resolvedStandard.standardVersion}'.`,
      });
    }
  }

  let finalRigProfile = resolvedStandard.rigProfile;
  if (isNonEmptyString(entry.rigProfile)) {
    if (!rigProfiles[entry.rigProfile]) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.UNKNOWN_RIG_PROFILE,
        path: 'entry.rigProfile',
        message: `Entry '${entryId}' declares unknown rigProfile '${entry.rigProfile}'.`,
      });
    } else {
      const reqCanon = resolveCanonicalRigId(entry.rigProfile, rigProfiles);
      const stdCanon = resolveCanonicalRigId(resolvedStandard.rigProfile, rigProfiles);
      if (reqCanon !== stdCanon) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: 'entry.rigProfile',
          message: `Entry rigProfile '${entry.rigProfile}' contradicts standard rigProfile '${resolvedStandard.rigProfile}'.`,
        });
      }
      finalRigProfile = entry.rigProfile;
    }
  }

  if (entry.features !== undefined && !Array.isArray(entry.features)) {
    errors.push({
      code: STANDARD_RESOLUTION_ERROR_CODES.INVALID_SCHEMA,
      path: 'entry.features',
      message: 'entry.features must be an array of registered feature identifiers.',
    });
  }

  const featureSet = new Set(resolvedStandard.defaultFeatures || []);
  if (entry.optTier === 'G-OPT12' || entry.optTier === 'G-OPT123') featureSet.add('split_skirt');
  if (entry.optTier === 'G-OPT13' || entry.optTier === 'G-OPT123') featureSet.add('xpbd_cloth');
  if (Array.isArray(entry.features)) {
    for (let i = 0; i < entry.features.length; i += 1) {
      const fKey = entry.features[i];
      if (!isNonEmptyString(fKey) || !featuresMap[fKey]) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.UNKNOWN_FEATURE,
          path: `entry.features[${i}]`,
          message: `Unknown feature '${fKey}' requested by entry '${entryId}'.`,
        });
      } else {
        featureSet.add(fKey);
      }
    }
  }

  if (Array.isArray(entry.capabilities)) {
    for (let i = 0; i < entry.capabilities.length; i += 1) {
      const cap = entry.capabilities[i];
      const capConsumer = isPlainObject(cap) ? cap.consumerId : featuresMap[cap]?.consumerId;
      if (!isNonEmptyString(capConsumer) || !KNOWN_CONSUMERS.has(capConsumer)) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.MISSING_CAPABILITY_CONSUMER,
          path: `entry.capabilities[${i}]`,
          message: `Capability declaration '${isPlainObject(cap) ? cap.id : cap}' has no registered consumer.`,
        });
      }
    }
  }

  const featureList = [...featureSet].sort();
  const metricMap = new Map();
  const voxelGridRequired = resolvedStandard.voxelGridRequired !== false;
  let maxVoxelSizeMeters = resolvedStandard.maxVoxelSizeMeters ?? null;
  let minVoxelSizeMeters = resolvedStandard.minVoxelSizeMeters ?? null;

  if (voxelGridRequired && typeof maxVoxelSizeMeters === 'number') {
    mergeMetricBounds(
      metricMap,
      'voxel_size',
      { min: minVoxelSizeMeters ?? undefined, max: maxVoxelSizeMeters, unit: 'm' },
      resolvedStandard.standardId,
      'standard',
      errors
    );
  }
  if (typeof resolvedStandard.maxVerticesLod0 === 'number') {
    mergeMetricBounds(
      metricMap,
      'lod0_vertices',
      {
        min: resolvedStandard.minVerticesLod0,
        max: resolvedStandard.maxVerticesLod0,
        warn: resolvedStandard.warnVerticesLod0,
        unit: 'count',
      },
      resolvedStandard.standardId,
      'standard',
      errors
    );
  }
  if (isPlainObject(resolvedStandard.thresholds)) {
    for (const [tKey, tVal] of Object.entries(resolvedStandard.thresholds)) {
      mergeMetricBounds(metricMap, tKey, tVal, resolvedStandard.standardId, `thresholds.${tKey}`, errors);
    }
  }

  const requiredFields = new Set(resolvedStandard.requiredFields || []);
  const forbiddenFields = new Set(resolvedStandard.forbiddenFields || []);
  const requiredMaterialKeys = new Set(resolvedStandard.requiredMaterialKeys || []);
  const requiredGates = new Set(resolvedStandard.requiredGates || []);
  const requiredChecks = new Set(resolvedStandard.requiredChecks || []);
  const consumers = new Set();
  const composedRules = [];
  const seenRuleIds = new Set();

  const pushRule = (rule) => {
    if (!isPlainObject(rule) || !isNonEmptyString(rule.ruleId)) return;
    if (seenRuleIds.has(rule.ruleId)) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.DUPLICATE_RULE,
        path: 'rules',
        message: `Duplicate rule '${rule.ruleId}' encountered during composition.`,
      });
      return;
    }
    seenRuleIds.add(rule.ruleId);
    composedRules.push(rule);
    if (isNonEmptyString(rule.consumerId)) consumers.add(rule.consumerId);
    if (isNonEmptyString(rule.metric)) {
      mergeMetricBounds(metricMap, rule.metric, rule, rule.ruleId, `rule.${rule.ruleId}`, errors);
    }
  };

  for (const gr of common.globalRules || []) pushRule(gr);
  for (const sr of resolvedStandard.rules || []) pushRule(sr);

  const categoryRules = FROZEN_CATEGORY_RULES_BY_STANDARD[resolvedStandard.standardId] || [];
  for (const cr of categoryRules) {
    pushRule(cr);
    if (isNonEmptyString(cr.checkId)) requiredChecks.add(cr.checkId);
    if (isNonEmptyString(cr.gate)) requiredGates.add(cr.gate);
  }

  const rigConsumer = rigProfiles[finalRigProfile]?.consumerId;
  if (isNonEmptyString(rigConsumer)) consumers.add(rigConsumer);

  for (const fKey of featureList) {
    const feat = featuresMap[fKey];
    if (!feat) continue;
    if (isNonEmptyString(feat.consumerId)) consumers.add(feat.consumerId);
    if (Array.isArray(feat.allowedCategories) && feat.allowedCategories.length > 0) {
      if (!feat.allowedCategories.includes(resolvedCategory)) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.FEATURE_CATEGORY_INCOMPATIBLE,
          path: 'entry.features',
          message: `Feature '${fKey}' is incompatible with category '${resolvedCategory}'.`,
        });
      }
    }
    for (const otherF of featureList) {
      if (
        otherF !== fKey &&
        Array.isArray(feat.incompatibleFeatures) &&
        feat.incompatibleFeatures.includes(otherF)
      ) {
        errors.push({
          code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_FEATURES,
          path: 'entry.features',
          message: `Features '${fKey}' and '${otherF}' are mutually incompatible.`,
        });
      }
    }
    if (typeof feat.maxVoxelSizeMeters === 'number') {
      maxVoxelSizeMeters =
        maxVoxelSizeMeters === null
          ? feat.maxVoxelSizeMeters
          : Math.min(maxVoxelSizeMeters, feat.maxVoxelSizeMeters);
    }
    if (typeof feat.minVoxelSizeMeters === 'number') {
      minVoxelSizeMeters =
        minVoxelSizeMeters === null
          ? feat.minVoxelSizeMeters
          : Math.max(minVoxelSizeMeters, feat.minVoxelSizeMeters);
    }
    if (feat.minVoxelSizeMeters !== undefined || feat.maxVoxelSizeMeters !== undefined) {
      mergeMetricBounds(
        metricMap,
        'voxel_size',
        { min: feat.minVoxelSizeMeters, max: feat.maxVoxelSizeMeters, unit: 'm' },
        `feature:${fKey}`,
        `features.${fKey}`,
        errors
      );
    }
    if (isPlainObject(feat.thresholds)) {
      for (const [tKey, tVal] of Object.entries(feat.thresholds)) {
        mergeMetricBounds(metricMap, tKey, tVal, `feature:${fKey}`, `features.${fKey}.thresholds.${tKey}`, errors);
      }
    }
    for (const rf of feat.requiredFields || []) requiredFields.add(rf);
    for (const ff of feat.forbiddenFields || []) forbiddenFields.add(ff);
    for (const mk of feat.requiredMaterialKeys || []) requiredMaterialKeys.add(mk);
    for (const g of feat.requiredGates || []) requiredGates.add(g);
    for (const ck of feat.requiredChecks || []) requiredChecks.add(ck);
    for (const fr of feat.rules || []) pushRule(fr);
  }

  for (const rf of requiredFields) {
    if (forbiddenFields.has(rf)) {
      errors.push({
        code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: 'requiredFields',
        message: `Composed standard for '${entryId}' both requires and forbids field '${rf}'.`,
      });
    }
  }
  if (
    minVoxelSizeMeters !== null &&
    maxVoxelSizeMeters !== null &&
    minVoxelSizeMeters > maxVoxelSizeMeters + EPS
  ) {
    errors.push({
      code: STANDARD_RESOLUTION_ERROR_CODES.CONTRADICTORY_THRESHOLD,
      path: 'voxelSizeMeters',
      message: `Composed minVoxelSizeMeters (${minVoxelSizeMeters}) > maxVoxelSizeMeters (${maxVoxelSizeMeters}).`,
    });
  }

  if (errors.length > 0) return rejectOrThrow(errors, entryId, options);

  const catDef = categoriesMap[resolvedCategory];
  const ruleFileObj = FROZEN_CATEGORY_RULE_FILES[resolvedStandard.ruleFile] || null;
  const categoryStandardSpec = ruleFileObj?.standards?.[resolvedStandard.standardId] || null;
  const sortedGates = CANONICAL_GATES.filter((g) => requiredGates.has(g));
  const thresholdsOut = {};
  for (const [k, v] of metricMap.entries()) {
    thresholdsOut[k] = {
      ...(v.min !== undefined ? { min: v.min } : {}),
      ...(v.max !== undefined ? { max: v.max } : {}),
      ...(v.warn !== undefined ? { warn: v.warn } : {}),
      ...(v.equals !== undefined ? { equals: v.equals } : {}),
      ...(v.unit !== undefined ? { unit: v.unit } : {}),
    };
  }

  const asOfDate = options.asOfDate || reg.frozenAt;
  const sourcePath = isNonEmptyString(entry.sourcePath) ? entry.sourcePath : null;
  const activeExemptions = [];
  const expiredExemptions = [];
  for (const ex of reg.exemptions?.entries || []) {
    const matchesEntry = ex.scopeType === 'entry' && ex.targetIds.includes(entryId);
    const matchesFile = ex.scopeType === 'file' && sourcePath && ex.targetIds.includes(sourcePath);
    if (!matchesEntry && !matchesFile) continue;
    if (ex.expiresAt < asOfDate) expiredExemptions.push(ex);
    else activeExemptions.push(ex);
  }

  const activeWaveScopes = (reg.releaseScope?.activeCloudWaves || [])
    .filter((w) => Array.isArray(w.categories) && w.categories.includes(resolvedCategory))
    .map((w) => w.waveId);

  return deepCloneAndFreeze({
    ok: true,
    entryId,
    standardId: resolvedStandard.standardId,
    standardVersion: resolvedStandard.standardVersion,
    standardRef: `${resolvedStandard.standardId}@${resolvedStandard.standardVersion}`,
    category: resolvedCategory,
    legacyV3Bucket: catDef.legacyV3Bucket ?? null,
    ruleFile: resolvedStandard.ruleFile,
    ownerWp: catDef.ownerWp,
    features: featureList,
    hostSlot: finalHostSlot,
    mountSlots: finalHostSlot ? [...(hostSlotToMountSlots[finalHostSlot] || [])] : [],
    geometryProfile: entry.geometryProfile || resolvedStandard.geometryProfile,
    rigProfile: finalRigProfile,
    materialProfile: entry.materialProfile || resolvedStandard.materialProfile,
    reviewProfile: entry.reviewProfile || resolvedStandard.reviewProfile,
    voxelGridRequired,
    maxVoxelSizeMeters,
    minVoxelSizeMeters,
    minGrid: resolvedStandard.minGrid ? [...resolvedStandard.minGrid] : null,
    minVisibleBaseColors: resolvedStandard.minVisibleBaseColors ?? null,
    minBakedUniqueColors: resolvedStandard.minBakedUniqueColors ?? null,
    maxVerticesLod0: resolvedStandard.maxVerticesLod0 ?? null,
    warnVerticesLod0: resolvedStandard.warnVerticesLod0 ?? null,
    galleryMaxVerticesLod0: resolvedStandard.galleryMaxVerticesLod0 ?? null,
    maxDrawCalls: resolvedStandard.maxDrawCalls,
    requiredFields: [...requiredFields].sort(),
    forbiddenFields: [...forbiddenFields].sort(),
    requiredMaterialKeys: [...requiredMaterialKeys].sort(),
    requiredGates: sortedGates,
    requiredChecks: [...requiredChecks].sort(),
    consumers: [...consumers].sort(),
    thresholds: thresholdsOut,
    rules: composedRules,
    categoryRules,
    categoryStandardSpec,
    activeExemptions,
    expiredExemptions,
    activeWaveScopes,
    resolutionSource,
  });
}

/**
 * Non-throwing wrapper around `resolveFrozenStandard`.
 */
export function tryResolveFrozenStandard(entry, options = {}) {
  const res = resolveFrozenStandard(entry, { ...options, throwOnError: false });
  if (res.ok === true && res.standard === undefined) {
    return Object.freeze({ ok: true, standard: res, errors: Object.freeze([]) });
  }
  return res;
}
