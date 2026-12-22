/**
 * @file scripts/engineering/lib/asset-standard-registry.mjs
 * Frozen per-category asset standard registry loader, structural validator,
 * and deterministic standard composer (WP-AC00).
 *
 * Enforces:
 * - Single source of truth under data/asset_standards/*.v1.json
 * - Rejection of unknown categories, unknown standards, unknown features,
 *   duplicate rules, contradictory thresholds, missing capability consumers,
 *   whole-category/permanent exemptions, and implicit default-category fallbacks.
 * - Strict precision composition (tightest maxVoxelSizeMeters wins) and
 *   union composition of required fields, gates, checks, materials, and consumers.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../../..');
export const DEFAULT_STANDARDS_DIR = path.join(DEFAULT_REPO_ROOT, 'data', 'asset_standards');

export const CANONICAL_GATES = Object.freeze(['S0', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7']);
export const DIAGNOSTIC_STATUSES = Object.freeze(['passed', 'failed', 'unverified', 'blocked']);
export const DIAGNOSTIC_SEVERITIES = Object.freeze(['error', 'warning', 'info']);

export const FORBIDDEN_FALLBACK_CATEGORY_NAMES = Object.freeze([
  'default',
  'fallback',
  'unknown',
  'other',
  'misc',
  '*',
  'any',
]);

export const REGISTRY_ERROR_CODES = Object.freeze({
  INVALID_SCHEMA: 'INVALID_SCHEMA',
  UNKNOWN_CATEGORY: 'UNKNOWN_CATEGORY',
  UNKNOWN_STANDARD_ID: 'UNKNOWN_STANDARD_ID',
  UNKNOWN_FEATURE: 'UNKNOWN_FEATURE',
  UNKNOWN_GATE: 'UNKNOWN_GATE',
  UNKNOWN_RIG_PROFILE: 'UNKNOWN_RIG_PROFILE',
  UNKNOWN_MATERIAL_KEY: 'UNKNOWN_MATERIAL_KEY',
  UNKNOWN_RULE_FILE: 'UNKNOWN_RULE_FILE',
  UNKNOWN_RULE_ID: 'UNKNOWN_RULE_ID',
  FORBIDDEN_FALLBACK_MATERIAL: 'FORBIDDEN_FALLBACK_MATERIAL',
  DUPLICATE_RULE: 'DUPLICATE_RULE',
  DUPLICATE_CATEGORY: 'DUPLICATE_CATEGORY',
  DUPLICATE_STANDARD: 'DUPLICATE_STANDARD',
  DUPLICATE_FEATURE: 'DUPLICATE_FEATURE',
  DUPLICATE_EXEMPTION: 'DUPLICATE_EXEMPTION',
  DUPLICATE_WAVE_SCOPE: 'DUPLICATE_WAVE_SCOPE',
  RULE_FILE_OWNERSHIP_CONFLICT: 'RULE_FILE_OWNERSHIP_CONFLICT',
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
  WHOLE_CATEGORY_EXEMPTION_FORBIDDEN: 'WHOLE_CATEGORY_EXEMPTION_FORBIDDEN',
  WILDCARD_EXEMPTION_FORBIDDEN: 'WILDCARD_EXEMPTION_FORBIDDEN',
  PERMANENT_EXEMPTION_FORBIDDEN: 'PERMANENT_EXEMPTION_FORBIDDEN',
  INVALID_EXEMPTION: 'INVALID_EXEMPTION',
  INVALID_RELEASE_SCOPE: 'INVALID_RELEASE_SCOPE',
  INVALID_DIAGNOSTIC_STATUS: 'INVALID_DIAGNOSTIC_STATUS',
});

const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const EPS = 1e-9;

export class AssetStandardRegistryError extends Error {
  constructor(message, code, errors = [], details = null) {
    super(message);
    this.name = 'AssetStandardRegistryError';
    this.code = code || REGISTRY_ERROR_CODES.INVALID_SCHEMA;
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
  const m = SEMVER_RE.exec(value.trim());
  if (!m) return null;
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]) };
}

function isValidIsoDate(value) {
  if (typeof value !== 'string') return false;
  const m = ISO_DATE_RE.exec(value.trim());
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function deepFreeze(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function readJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function normalizeCollection(collection, keyField, dupCode, basePath, errors) {
  const map = new Map();
  if (Array.isArray(collection)) {
    for (let i = 0; i < collection.length; i += 1) {
      const item = collection[i];
      const key = isPlainObject(item) ? item[keyField] : null;
      if (!isNonEmptyString(key)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: `${basePath}[${i}].${keyField}`,
          message: `Missing non-empty '${keyField}' in array entry.`,
        });
        continue;
      }
      if (map.has(key)) {
        errors.push({
          code: dupCode,
          path: `${basePath}[${i}].${keyField}`,
          message: `Duplicate ${keyField} '${key}'.`,
        });
        continue;
      }
      map.set(key, item);
    }
    return map;
  }
  if (isPlainObject(collection)) {
    for (const [key, item] of Object.entries(collection)) {
      if (!isNonEmptyString(key)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: basePath,
          message: `Empty key in '${basePath}'.`,
        });
        continue;
      }
      if (!isPlainObject(item)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: `${basePath}.${key}`,
          message: `Expected object for '${key}'.`,
        });
        continue;
      }
      if (item[keyField] !== undefined && item[keyField] !== key) {
        errors.push({
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: `${basePath}.${key}.${keyField}`,
          message: `Map key '${key}' disagrees with inner ${keyField} '${item[keyField]}'.`,
        });
      }
      map.set(key, item);
    }
    return map;
  }
  errors.push({
    code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
    path: basePath,
    message: `Expected object or array at '${basePath}'.`,
  });
  return map;
}

function checkUniqueStringArray(arr, basePath, errors, dupCode = REGISTRY_ERROR_CODES.DUPLICATE_RULE) {
  if (!Array.isArray(arr)) return;
  const seen = new Set();
  for (let i = 0; i < arr.length; i += 1) {
    const val = arr[i];
    if (!isNonEmptyString(val)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
        path: `${basePath}[${i}]`,
        message: `Expected non-empty string at '${basePath}[${i}]'.`,
      });
      continue;
    }
    if (seen.has(val)) {
      errors.push({
        code: dupCode,
        path: `${basePath}[${i}]`,
        message: `Duplicate entry '${val}' in '${basePath}'.`,
      });
      continue;
    }
    seen.add(val);
  }
}

function validateNumericBounds(boundObj, basePath, errors) {
  if (!isPlainObject(boundObj)) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
      path: basePath,
      message: `Threshold at '${basePath}' must be an object.`,
    });
    return;
  }
  const { min, max, warn, equals } = boundObj;
  for (const [k, v] of Object.entries({ min, max, warn, equals })) {
    if (v !== undefined && (typeof v !== 'number' || !Number.isFinite(v))) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: `${basePath}.${k}`,
        message: `Non-finite numeric threshold '${k}' at '${basePath}'.`,
      });
    }
  }
  if (typeof min === 'number' && typeof max === 'number' && min > max + EPS) {
    errors.push({
      code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
      path: basePath,
      message: `Contradictory threshold at '${basePath}': min (${min}) > max (${max}).`,
    });
  }
  if (typeof warn === 'number' && typeof max === 'number' && warn > max + EPS) {
    errors.push({
      code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
      path: basePath,
      message: `Contradictory threshold at '${basePath}': warn (${warn}) > max (${max}).`,
    });
  }
  if (typeof warn === 'number' && typeof min === 'number' && warn < min - EPS) {
    errors.push({
      code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
      path: basePath,
      message: `Contradictory threshold at '${basePath}': warn (${warn}) < min (${min}).`,
    });
  }
  if (typeof equals === 'number') {
    if (typeof min === 'number' && equals < min - EPS) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: basePath,
        message: `Contradictory threshold at '${basePath}': equals (${equals}) < min (${min}).`,
      });
    }
    if (typeof max === 'number' && equals > max + EPS) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: basePath,
        message: `Contradictory threshold at '${basePath}': equals (${equals}) > max (${max}).`,
      });
    }
  }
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
      code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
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
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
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
      code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
      path: basePath,
      message: `Composed metric '${metricKey}' has empty feasible range: min (${existing.min}) > max (${existing.max}) across [${existing.sources.join(', ')}].`,
    });
  }
  if (existing.equals !== undefined) {
    if (existing.min !== undefined && existing.equals < existing.min - EPS) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: basePath,
        message: `Composed metric '${metricKey}' has equals (${existing.equals}) < min (${existing.min}).`,
      });
    }
    if (existing.max !== undefined && existing.equals > existing.max + EPS) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: basePath,
        message: `Composed metric '${metricKey}' has equals (${existing.equals}) > max (${existing.max}).`,
      });
    }
  }
}

function validateRuleList(rules, basePath, context) {
  const { validGateSet, globalRuleIds, errors } = context;
  if (rules === undefined) return;
  if (!Array.isArray(rules)) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
      path: basePath,
      message: `Expected rules array at '${basePath}'.`,
    });
    return;
  }

  const localRuleIds = new Set();
  for (let i = 0; i < rules.length; i += 1) {
    const rule = rules[i];
    const rPath = `${basePath}[${i}]`;
    if (!isPlainObject(rule)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
        path: rPath,
        message: `Rule at '${rPath}' must be an object.`,
      });
      continue;
    }
    if (!isNonEmptyString(rule.ruleId)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
        path: `${rPath}.ruleId`,
        message: `Rule at '${rPath}' is missing non-empty ruleId.`,
      });
      continue;
    }
    if (localRuleIds.has(rule.ruleId) || globalRuleIds.has(rule.ruleId)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.DUPLICATE_RULE,
        path: `${rPath}.ruleId`,
        message: `Duplicate ruleId '${rule.ruleId}' detected at '${rPath}'.`,
      });
    } else {
      localRuleIds.add(rule.ruleId);
      globalRuleIds.add(rule.ruleId);
    }

    if (!validGateSet.has(rule.gate)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.UNKNOWN_GATE,
        path: `${rPath}.gate`,
        message: `Rule '${rule.ruleId}' references unknown gate '${rule.gate}'.`,
      });
    }
    if (!DIAGNOSTIC_SEVERITIES.includes(rule.severity)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
        path: `${rPath}.severity`,
        message: `Rule '${rule.ruleId}' has invalid severity '${rule.severity}'.`,
      });
    }
    if (!isNonEmptyString(rule.consumerId)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.MISSING_CAPABILITY_CONSUMER,
        path: `${rPath}.consumerId`,
        message: `Rule '${rule.ruleId}' must declare a non-empty real consumerId.`,
      });
    }
    if (
      rule.min !== undefined ||
      rule.max !== undefined ||
      rule.warn !== undefined ||
      rule.equals !== undefined
    ) {
      validateNumericBounds(rule, rPath, errors);
    }
  }
}

function resolveCanonicalRigId(rigId, rigProfiles) {
  if (!isPlainObject(rigProfiles) || !isNonEmptyString(rigId)) return rigId;
  const profile = rigProfiles[rigId];
  if (!isPlainObject(profile)) return rigId;
  return isNonEmptyString(profile.aliasOf) ? profile.aliasOf : rigId;
}

/**
 * Validates a frozen asset standard registry bundle (including common, categories,
 * standards, features, ruleFiles, exemptions, and releaseScope).
 *
 * Returns `{ ok, errors, warnings, summary }` without throwing so callers and
 * tests can inspect all detected errors deterministically.
 */
export function validateRegistry(registry) {
  const errors = [];
  const warnings = [];

  if (!isPlainObject(registry)) {
    return {
      ok: false,
      errors: [
        {
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: '$',
          message: 'Registry must be a non-null plain object.',
        },
      ],
      warnings: [],
      summary: {
        categories: 0,
        standards: 0,
        features: 0,
        rules: 0,
        ruleFiles: 0,
        exemptions: 0,
        activeWaves: 0,
      },
    };
  }

  if (registry.schemaVersion !== 1) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
      path: 'schemaVersion',
      message: `Unsupported registry schemaVersion '${registry.schemaVersion}'; expected 1.`,
    });
  }
  if (!parseSemver(registry.registryVersion)) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
      path: 'registryVersion',
      message: `Invalid semver registryVersion '${registry.registryVersion}'.`,
    });
  }
  if (!parseSemver(registry.standardVersion)) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
      path: 'standardVersion',
      message: `Invalid semver standardVersion '${registry.standardVersion}'.`,
    });
  }

  // 1. Implicit default-category fallback prohibition
  const policy = registry.resolutionPolicy;
  if (!isPlainObject(policy) || policy.rejectImplicitDefaultFallback !== true) {
    errors.push({
      code: REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
      path: 'resolutionPolicy.rejectImplicitDefaultFallback',
      message: 'resolutionPolicy.rejectImplicitDefaultFallback must be strictly true.',
    });
  }
  const forbiddenFallbackFields = [
    ['defaultCategory', registry.defaultCategory],
    ['fallbackCategory', registry.fallbackCategory],
    ['fallbackStandardId', registry.fallbackStandardId],
    ['resolutionPolicy.defaultCategory', policy?.defaultCategory],
    ['resolutionPolicy.fallbackCategory', policy?.fallbackCategory],
    ['resolutionPolicy.fallbackStandardId', policy?.fallbackStandardId],
  ];
  for (const [fieldPath, fieldVal] of forbiddenFallbackFields) {
    if (fieldVal !== undefined && fieldVal !== null) {
      errors.push({
        code: REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
        path: fieldPath,
        message: `Implicit default/fallback configuration '${fieldPath}' is forbidden.`,
      });
    }
  }

  const common = isPlainObject(registry.common) ? registry.common : null;
  if (!common) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
      path: 'common',
      message: 'Registry bundle must include common.v1.json payload under registry.common.',
    });
  }

  // Gates, materials, rigProfiles, hostSlots
  const validGateSet = new Set(
    Array.isArray(common?.diagnosticContract?.gates)
      ? common.diagnosticContract.gates.map((g) => g?.id).filter(isNonEmptyString)
      : CANONICAL_GATES
  );
  const allowedMaterials = new Set(
    Array.isArray(common?.semanticMaterials?.allowedKeys)
      ? common.semanticMaterials.allowedKeys
      : []
  );
  const forbiddenFallbackMaterials = new Set(
    Array.isArray(common?.semanticMaterials?.forbiddenFallbackKeysForNewAssets)
      ? common.semanticMaterials.forbiddenFallbackKeysForNewAssets
      : []
  );
  const rigProfiles = isPlainObject(common?.rigProfiles) ? common.rigProfiles : {};
  const canonicalHostSlots = new Set(
    Array.isArray(common?.garmentContractV2?.canonicalHostSlots)
      ? common.garmentContractV2.canonicalHostSlots
      : []
  );
  const canonicalOptTiers = new Set(
    Array.isArray(common?.garmentContractV2?.optTiers)
      ? common.garmentContractV2.optTiers
      : []
  );

  // Validate rigProfiles have consumers
  for (const [rigKey, rigDef] of Object.entries(rigProfiles)) {
    if (!isPlainObject(rigDef) || !isNonEmptyString(rigDef.consumerId)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.MISSING_CAPABILITY_CONSUMER,
        path: `common.rigProfiles.${rigKey}.consumerId`,
        message: `Rig profile '${rigKey}' must declare a non-empty consumerId.`,
      });
    }
  }

  // Validate monotonic 4-layer garment shell clearance ordering
  const shellLayers = common?.garmentContractV2?.shellLayers;
  if (isPlainObject(shellLayers)) {
    const order = ['L1', 'L2', 'L3', 'L4'];
    let prevMax = -Infinity;
    for (const tier of order) {
      const layer = shellLayers[tier];
      if (!isPlainObject(layer)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: `common.garmentContractV2.shellLayers.${tier}`,
          message: `Missing required garment shell layer '${tier}'.`,
        });
        continue;
      }
      const minC = layer.minClearanceMeters;
      const maxC = layer.maxClearanceMeters;
      if (
        typeof minC !== 'number' ||
        typeof maxC !== 'number' ||
        !Number.isFinite(minC) ||
        !Number.isFinite(maxC) ||
        minC <= 0 ||
        minC >= maxC
      ) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: `common.garmentContractV2.shellLayers.${tier}`,
          message: `Invalid shell clearance range for ${tier}: [${minC}, ${maxC}].`,
        });
      } else if (minC <= prevMax) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: `common.garmentContractV2.shellLayers.${tier}`,
          message: `Non-monotonic shell clearance order at ${tier}: min (${minC}) <= previous layer max (${prevMax}).`,
        });
      }
      if (typeof maxC === 'number' && Number.isFinite(maxC)) {
        prevMax = maxC;
      }
    }
  }

  // 2. Collect global rules and validate features
  const globalRuleIds = new Set();
  const ruleContext = { validGateSet, globalRuleIds, errors };
  if (common?.globalRules !== undefined) {
    validateRuleList(common.globalRules, 'common.globalRules', ruleContext);
  }

  const featureSource = registry.features !== undefined ? registry.features : common?.features;
  const featureMap = normalizeCollection(
    featureSource,
    'id',
    REGISTRY_ERROR_CODES.DUPLICATE_FEATURE,
    'common.features',
    errors
  );

  // 3. Normalize categories & standards
  const categoryMap = normalizeCollection(
    registry.categories,
    'category',
    REGISTRY_ERROR_CODES.DUPLICATE_CATEGORY,
    'categories',
    errors
  );
  const standardMap = normalizeCollection(
    registry.standards,
    'standardId',
    REGISTRY_ERROR_CODES.DUPLICATE_STANDARD,
    'standards',
    errors
  );

  // Reject forbidden implicit-fallback category names
  for (const catKey of categoryMap.keys()) {
    if (FORBIDDEN_FALLBACK_CATEGORY_NAMES.includes(catKey.toLowerCase())) {
      errors.push({
        code: REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
        path: `categories.${catKey}`,
        message: `Category name '${catKey}' is forbidden as an implicit fallback bucket.`,
      });
    }
  }

  // 4. Validate ruleFiles slots and unique ownership
  const ruleFileMap = new Map();
  const ruleFileCategoryOwner = new Map();
  const ruleFileStandardOwner = new Map();
  if (!Array.isArray(registry.ruleFiles)) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
      path: 'ruleFiles',
      message: 'registry.ruleFiles must be an array of Wave 1 rule file slots.',
    });
  } else {
    for (let i = 0; i < registry.ruleFiles.length; i += 1) {
      const rf = registry.ruleFiles[i];
      const rfPath = `ruleFiles[${i}]`;
      if (!isPlainObject(rf) || !isNonEmptyString(rf.file)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: rfPath,
          message: `Invalid ruleFile slot at '${rfPath}'.`,
        });
        continue;
      }
      if (ruleFileMap.has(rf.file)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.DUPLICATE_RULE,
          path: `${rfPath}.file`,
          message: `Duplicate ruleFile slot '${rf.file}'.`,
        });
        continue;
      }
      ruleFileMap.set(rf.file, rf);

      checkUniqueStringArray(rf.categories, `${rfPath}.categories`, errors);
      checkUniqueStringArray(rf.standardIds, `${rfPath}.standardIds`, errors);

      if (Array.isArray(rf.categories)) {
        for (const catKey of rf.categories) {
          if (!categoryMap.has(catKey)) {
            errors.push({
              code: REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY,
              path: `${rfPath}.categories`,
              message: `ruleFile '${rf.file}' references unknown category '${catKey}'.`,
            });
          } else if (ruleFileCategoryOwner.has(catKey)) {
            errors.push({
              code: REGISTRY_ERROR_CODES.RULE_FILE_OWNERSHIP_CONFLICT,
              path: `${rfPath}.categories`,
              message: `Category '${catKey}' is claimed by both '${ruleFileCategoryOwner.get(catKey)}' and '${rf.file}'.`,
            });
          } else {
            ruleFileCategoryOwner.set(catKey, rf.file);
          }
        }
      }

      if (Array.isArray(rf.standardIds)) {
        for (const stdId of rf.standardIds) {
          if (!standardMap.has(stdId)) {
            errors.push({
              code: REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID,
              path: `${rfPath}.standardIds`,
              message: `ruleFile '${rf.file}' references unknown standardId '${stdId}'.`,
            });
          } else if (ruleFileStandardOwner.has(stdId)) {
            errors.push({
              code: REGISTRY_ERROR_CODES.RULE_FILE_OWNERSHIP_CONFLICT,
              path: `${rfPath}.standardIds`,
              message: `Standard '${stdId}' is claimed by both '${ruleFileStandardOwner.get(stdId)}' and '${rf.file}'.`,
            });
          } else {
            ruleFileStandardOwner.set(stdId, rf.file);
          }
        }
      }
    }
  }

  // 5. Validate features
  for (const [fKey, feat] of featureMap.entries()) {
    const fPath = `common.features.${fKey}`;
    if (!isNonEmptyString(feat.consumerId)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.MISSING_CAPABILITY_CONSUMER,
        path: `${fPath}.consumerId`,
        message: `Feature '${fKey}' must declare a real non-empty consumerId.`,
      });
    }

    if (feat.minVoxelSizeMeters !== undefined || feat.maxVoxelSizeMeters !== undefined) {
      if (
        (feat.minVoxelSizeMeters !== undefined &&
          (typeof feat.minVoxelSizeMeters !== 'number' || feat.minVoxelSizeMeters <= 0)) ||
        (feat.maxVoxelSizeMeters !== undefined &&
          (typeof feat.maxVoxelSizeMeters !== 'number' || feat.maxVoxelSizeMeters <= 0))
      ) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: fPath,
          message: `Feature '${fKey}' has non-positive voxel size bound.`,
        });
      } else if (
        feat.minVoxelSizeMeters !== undefined &&
        feat.maxVoxelSizeMeters !== undefined &&
        feat.minVoxelSizeMeters > feat.maxVoxelSizeMeters + EPS
      ) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: fPath,
          message: `Feature '${fKey}' has minVoxelSizeMeters (${feat.minVoxelSizeMeters}) > maxVoxelSizeMeters (${feat.maxVoxelSizeMeters}).`,
        });
      }
    }

    checkUniqueStringArray(feat.allowedCategories, `${fPath}.allowedCategories`, errors);
    checkUniqueStringArray(feat.requiredFields, `${fPath}.requiredFields`, errors);
    checkUniqueStringArray(feat.forbiddenFields, `${fPath}.forbiddenFields`, errors);
    checkUniqueStringArray(feat.requiredMaterialKeys, `${fPath}.requiredMaterialKeys`, errors);
    checkUniqueStringArray(feat.requiredGates, `${fPath}.requiredGates`, errors);
    checkUniqueStringArray(feat.requiredChecks, `${fPath}.requiredChecks`, errors);
    checkUniqueStringArray(feat.incompatibleFeatures, `${fPath}.incompatibleFeatures`, errors);

    if (Array.isArray(feat.allowedCategories)) {
      for (const cat of feat.allowedCategories) {
        if (!categoryMap.has(cat)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY,
            path: `${fPath}.allowedCategories`,
            message: `Feature '${fKey}' references unknown allowedCategory '${cat}'.`,
          });
        }
      }
    }
    if (Array.isArray(feat.incompatibleFeatures)) {
      for (const otherF of feat.incompatibleFeatures) {
        if (otherF === fKey) {
          errors.push({
            code: REGISTRY_ERROR_CODES.CONTRADICTORY_FEATURES,
            path: `${fPath}.incompatibleFeatures`,
            message: `Feature '${fKey}' cannot be incompatible with itself.`,
          });
        } else if (!featureMap.has(otherF)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.UNKNOWN_FEATURE,
            path: `${fPath}.incompatibleFeatures`,
            message: `Feature '${fKey}' references unknown incompatible feature '${otherF}'.`,
          });
        }
      }
    }
    if (Array.isArray(feat.requiredGates)) {
      for (const gate of feat.requiredGates) {
        if (!validGateSet.has(gate)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.UNKNOWN_GATE,
            path: `${fPath}.requiredGates`,
            message: `Feature '${fKey}' references unknown gate '${gate}'.`,
          });
        }
      }
    }
    if (Array.isArray(feat.requiredMaterialKeys)) {
      for (const matKey of feat.requiredMaterialKeys) {
        if (!allowedMaterials.has(matKey)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.UNKNOWN_MATERIAL_KEY,
            path: `${fPath}.requiredMaterialKeys`,
            message: `Feature '${fKey}' references unknown material '${matKey}'.`,
          });
        } else if (forbiddenFallbackMaterials.has(matKey)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.FORBIDDEN_FALLBACK_MATERIAL,
            path: `${fPath}.requiredMaterialKeys`,
            message: `Feature '${fKey}' must not require fallback material '${matKey}'.`,
          });
        }
      }
    }
    if (Array.isArray(feat.requiredFields) && Array.isArray(feat.forbiddenFields)) {
      const forbiddenSet = new Set(feat.forbiddenFields);
      for (const rf of feat.requiredFields) {
        if (forbiddenSet.has(rf)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
            path: fPath,
            message: `Feature '${fKey}' both requires and forbids field '${rf}'.`,
          });
        }
      }
    }
    if (isPlainObject(feat.thresholds)) {
      for (const [tKey, tVal] of Object.entries(feat.thresholds)) {
        validateNumericBounds(tVal, `${fPath}.thresholds.${tKey}`, errors);
      }
    }
    validateRuleList(feat.rules, `${fPath}.rules`, ruleContext);
  }

  // 6. Validate standards
  for (const [stdId, std] of standardMap.entries()) {
    const sPath = `standards.${stdId}`;
    if (!parseSemver(std.standardVersion)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
        path: `${sPath}.standardVersion`,
        message: `Standard '${stdId}' has invalid semver '${std.standardVersion}'.`,
      });
    }
    if (!categoryMap.has(std.category)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY,
        path: `${sPath}.category`,
        message: `Standard '${stdId}' references unknown category '${std.category}'.`,
      });
    }
    if (Array.isArray(std.compatibleCategories)) {
      checkUniqueStringArray(std.compatibleCategories, `${sPath}.compatibleCategories`, errors);
      for (const compatCat of std.compatibleCategories) {
        if (!categoryMap.has(compatCat)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY,
            path: `${sPath}.compatibleCategories`,
            message: `Standard '${stdId}' references unknown compatibleCategory '${compatCat}'.`,
          });
        }
      }
    }
    if (!ruleFileMap.has(std.ruleFile)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.UNKNOWN_RULE_FILE,
        path: `${sPath}.ruleFile`,
        message: `Standard '${stdId}' references unknown ruleFile '${std.ruleFile}'.`,
      });
    }
    if (!rigProfiles[std.rigProfile]) {
      errors.push({
        code: REGISTRY_ERROR_CODES.UNKNOWN_RIG_PROFILE,
        path: `${sPath}.rigProfile`,
        message: `Standard '${stdId}' references unknown rigProfile '${std.rigProfile}'.`,
      });
    }
    if (std.hostSlot !== undefined && std.hostSlot !== null && !canonicalHostSlots.has(std.hostSlot)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_HOST_SLOT,
        path: `${sPath}.hostSlot`,
        message: `Standard '${stdId}' references invalid hostSlot '${std.hostSlot}'.`,
      });
    }

    // Geometry / budget threshold consistency
    const voxelGridRequired = std.voxelGridRequired !== false;
    if (voxelGridRequired) {
      if (typeof std.maxVoxelSizeMeters !== 'number' || !Number.isFinite(std.maxVoxelSizeMeters) || std.maxVoxelSizeMeters <= 0) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: `${sPath}.maxVoxelSizeMeters`,
          message: `Voxel standard '${stdId}' requires positive finite maxVoxelSizeMeters.`,
        });
      }
      if (typeof std.minVoxelSizeMeters !== 'number' || !Number.isFinite(std.minVoxelSizeMeters) || std.minVoxelSizeMeters <= 0) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: `${sPath}.minVoxelSizeMeters`,
          message: `Voxel standard '${stdId}' requires positive finite minVoxelSizeMeters.`,
        });
      }
      if (
        typeof std.minVoxelSizeMeters === 'number' &&
        typeof std.maxVoxelSizeMeters === 'number' &&
        std.minVoxelSizeMeters > std.maxVoxelSizeMeters + EPS
      ) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: sPath,
          message: `Standard '${stdId}' has minVoxelSizeMeters (${std.minVoxelSizeMeters}) > maxVoxelSizeMeters (${std.maxVoxelSizeMeters}).`,
        });
      }
      if (
        !Array.isArray(std.minGrid) ||
        std.minGrid.length !== 3 ||
        !std.minGrid.every((n) => Number.isInteger(n) && n > 0)
      ) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: `${sPath}.minGrid`,
          message: `Voxel standard '${stdId}' requires minGrid as 3 positive integers.`,
        });
      }
      if (!Number.isInteger(std.maxDrawCalls) || std.maxDrawCalls < 1) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: `${sPath}.maxDrawCalls`,
          message: `Voxel standard '${stdId}' requires maxDrawCalls >= 1.`,
        });
      }
      if (typeof std.maxVerticesLod0 !== 'number' || std.maxVerticesLod0 <= 0) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: `${sPath}.maxVerticesLod0`,
          message: `Voxel standard '${stdId}' requires positive maxVerticesLod0.`,
        });
      }
    } else {
      if (
        typeof std.minVoxelSizeMeters === 'number' &&
        typeof std.maxVoxelSizeMeters === 'number' &&
        std.minVoxelSizeMeters > std.maxVoxelSizeMeters + EPS
      ) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: sPath,
          message: `Standard '${stdId}' has minVoxelSizeMeters > maxVoxelSizeMeters.`,
        });
      }
      if (!Number.isInteger(std.maxDrawCalls) || std.maxDrawCalls < 0) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: `${sPath}.maxDrawCalls`,
          message: `Standard '${stdId}' requires integer maxDrawCalls >= 0.`,
        });
      }
    }

    if (
      typeof std.minVerticesLod0 === 'number' &&
      typeof std.maxVerticesLod0 === 'number' &&
      std.minVerticesLod0 > std.maxVerticesLod0
    ) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: `${sPath}.minVerticesLod0`,
        message: `Standard '${stdId}' has minVerticesLod0 (${std.minVerticesLod0}) > maxVerticesLod0 (${std.maxVerticesLod0}).`,
      });
    }
    if (
      typeof std.warnVerticesLod0 === 'number' &&
      typeof std.maxVerticesLod0 === 'number' &&
      std.warnVerticesLod0 > std.maxVerticesLod0
    ) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: `${sPath}.warnVerticesLod0`,
        message: `Standard '${stdId}' has warnVerticesLod0 (${std.warnVerticesLod0}) > maxVerticesLod0 (${std.maxVerticesLod0}).`,
      });
    }
    if (
      typeof std.maxVerticesLod0 === 'number' &&
      typeof std.galleryMaxVerticesLod0 === 'number' &&
      std.maxVerticesLod0 > std.galleryMaxVerticesLod0
    ) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: `${sPath}.galleryMaxVerticesLod0`,
        message: `Standard '${stdId}' has maxVerticesLod0 (${std.maxVerticesLod0}) > galleryMaxVerticesLod0 (${std.galleryMaxVerticesLod0}).`,
      });
    }
    if (
      typeof std.minVerticesSmallLod0 === 'number' &&
      typeof std.minVerticesStandardLod0 === 'number' &&
      std.minVerticesSmallLod0 > std.minVerticesStandardLod0
    ) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: `${sPath}.minVerticesSmallLod0`,
        message: `Standard '${stdId}' has minVerticesSmallLod0 (${std.minVerticesSmallLod0}) > minVerticesStandardLod0 (${std.minVerticesStandardLod0}).`,
      });
    }
    if (
      typeof std.minVerticesStandardLod0 === 'number' &&
      typeof std.maxVerticesLod0 === 'number' &&
      std.minVerticesStandardLod0 > std.maxVerticesLod0
    ) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: `${sPath}.minVerticesStandardLod0`,
        message: `Standard '${stdId}' has minVerticesStandardLod0 (${std.minVerticesStandardLod0}) > maxVerticesLod0 (${std.maxVerticesLod0}).`,
      });
    }
    if (
      typeof std.minVisibleBaseColors === 'number' &&
      typeof std.minBakedUniqueColors === 'number' &&
      std.minVisibleBaseColors > std.minBakedUniqueColors
    ) {
      errors.push({
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
        path: `${sPath}.minVisibleBaseColors`,
        message: `Standard '${stdId}' has minVisibleBaseColors (${std.minVisibleBaseColors}) > minBakedUniqueColors (${std.minBakedUniqueColors}).`,
      });
    }

    checkUniqueStringArray(std.defaultFeatures, `${sPath}.defaultFeatures`, errors);
    checkUniqueStringArray(std.requiredFields, `${sPath}.requiredFields`, errors);
    checkUniqueStringArray(std.forbiddenFields, `${sPath}.forbiddenFields`, errors);
    checkUniqueStringArray(std.requiredGates, `${sPath}.requiredGates`, errors);
    checkUniqueStringArray(std.requiredChecks, `${sPath}.requiredChecks`, errors);

    if (Array.isArray(std.requiredGates)) {
      for (const gate of std.requiredGates) {
        if (!validGateSet.has(gate)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.UNKNOWN_GATE,
            path: `${sPath}.requiredGates`,
            message: `Standard '${stdId}' references unknown gate '${gate}'.`,
          });
        }
      }
    }

    if (isPlainObject(std.thresholds)) {
      for (const [tKey, tVal] of Object.entries(std.thresholds)) {
        validateNumericBounds(tVal, `${sPath}.thresholds.${tKey}`, errors);
      }
    }
    validateRuleList(std.rules, `${sPath}.rules`, ruleContext);

    // Validate composed defaultFeatures + standard thresholds for internal contradictions
    const composedMetrics = new Map();
    if (voxelGridRequired && typeof std.maxVoxelSizeMeters === 'number') {
      mergeMetricBounds(
        composedMetrics,
        'voxel_size',
        { min: std.minVoxelSizeMeters, max: std.maxVoxelSizeMeters, unit: 'm' },
        stdId,
        sPath,
        errors
      );
    }
    if (typeof std.maxVerticesLod0 === 'number') {
      mergeMetricBounds(
        composedMetrics,
        'lod0_vertices',
        { min: std.minVerticesLod0, max: std.maxVerticesLod0, warn: std.warnVerticesLod0, unit: 'count' },
        stdId,
        sPath,
        errors
      );
    }
    if (isPlainObject(std.thresholds)) {
      for (const [tKey, tVal] of Object.entries(std.thresholds)) {
        mergeMetricBounds(composedMetrics, tKey, tVal, stdId, `${sPath}.thresholds.${tKey}`, errors);
      }
    }
    if (Array.isArray(std.rules)) {
      for (const r of std.rules) {
        if (isPlainObject(r) && isNonEmptyString(r.metric)) {
          mergeMetricBounds(composedMetrics, r.metric, r, r.ruleId, `${sPath}.rules`, errors);
        }
      }
    }

    const reqFieldSet = new Set(Array.isArray(std.requiredFields) ? std.requiredFields : []);
    const forbFieldSet = new Set(Array.isArray(std.forbiddenFields) ? std.forbiddenFields : []);
    const defFeats = Array.isArray(std.defaultFeatures) ? std.defaultFeatures : [];

    for (const fKey of defFeats) {
      const feat = featureMap.get(fKey);
      if (!feat) {
        errors.push({
          code: REGISTRY_ERROR_CODES.UNKNOWN_FEATURE,
          path: `${sPath}.defaultFeatures`,
          message: `Standard '${stdId}' references unknown defaultFeature '${fKey}'.`,
        });
        continue;
      }
      if (Array.isArray(feat.allowedCategories) && feat.allowedCategories.length > 0) {
        if (!feat.allowedCategories.includes(std.category)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.FEATURE_CATEGORY_INCOMPATIBLE,
            path: `${sPath}.defaultFeatures`,
            message: `Default feature '${fKey}' is not allowed for category '${std.category}' on standard '${stdId}'.`,
          });
        }
      }
      for (const otherF of defFeats) {
        if (otherF !== fKey && Array.isArray(feat.incompatibleFeatures) && feat.incompatibleFeatures.includes(otherF)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.CONTRADICTORY_FEATURES,
            path: `${sPath}.defaultFeatures`,
            message: `Standard '${stdId}' includes mutually incompatible defaultFeatures '${fKey}' and '${otherF}'.`,
          });
        }
      }
      if (feat.minVoxelSizeMeters !== undefined || feat.maxVoxelSizeMeters !== undefined) {
        mergeMetricBounds(
          composedMetrics,
          'voxel_size',
          { min: feat.minVoxelSizeMeters, max: feat.maxVoxelSizeMeters, unit: 'm' },
          `feature:${fKey}`,
          `${sPath}.defaultFeatures`,
          errors
        );
      }
      if (isPlainObject(feat.thresholds)) {
        for (const [tKey, tVal] of Object.entries(feat.thresholds)) {
          mergeMetricBounds(composedMetrics, tKey, tVal, `feature:${fKey}`, `${sPath}.defaultFeatures`, errors);
        }
      }
      if (Array.isArray(feat.rules)) {
        for (const r of feat.rules) {
          if (isPlainObject(r) && isNonEmptyString(r.metric)) {
            mergeMetricBounds(composedMetrics, r.metric, r, r.ruleId, `${sPath}.defaultFeatures`, errors);
          }
        }
      }
      for (const rf of feat.requiredFields || []) reqFieldSet.add(rf);
      for (const ff of feat.forbiddenFields || []) forbFieldSet.add(ff);
    }

    for (const rf of reqFieldSet) {
      if (forbFieldSet.has(rf)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: sPath,
          message: `Standard '${stdId}' (with defaultFeatures) both requires and forbids field '${rf}'.`,
        });
      }
    }
  }

  // 7. Validate categories cross-links to standards and ruleFiles
  for (const [catKey, cat] of categoryMap.entries()) {
    const cPath = `categories.${catKey}`;
    if (!ruleFileMap.has(cat.ruleFile)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.UNKNOWN_RULE_FILE,
        path: `${cPath}.ruleFile`,
        message: `Category '${catKey}' references unknown ruleFile '${cat.ruleFile}'.`,
      });
    }
    checkUniqueStringArray(cat.allowedStandardIds, `${cPath}.allowedStandardIds`, errors);
    const allowedSet = new Set(Array.isArray(cat.allowedStandardIds) ? cat.allowedStandardIds : []);
    if (allowedSet.size === 0) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
        path: `${cPath}.allowedStandardIds`,
        message: `Category '${catKey}' must allow at least one registered standardId.`,
      });
    }
    for (const stdId of allowedSet) {
      const std = standardMap.get(stdId);
      if (!std) {
        errors.push({
          code: REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID,
          path: `${cPath}.allowedStandardIds`,
          message: `Category '${catKey}' references unknown standardId '${stdId}'.`,
        });
      } else if (
        std.category !== catKey &&
        !(Array.isArray(std.compatibleCategories) && std.compatibleCategories.includes(catKey))
      ) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CATEGORY_STANDARD_MISMATCH,
          path: `${cPath}.allowedStandardIds`,
          message: `Standard '${stdId}' (category '${std.category}') is not compatible with category '${catKey}'.`,
        });
      }
    }

    if (cat.defaultStandardId !== null && cat.defaultStandardId !== undefined) {
      if (!standardMap.has(cat.defaultStandardId)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID,
          path: `${cPath}.defaultStandardId`,
          message: `Category '${catKey}' defaultStandardId '${cat.defaultStandardId}' does not exist.`,
        });
      } else if (!allowedSet.has(cat.defaultStandardId)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CATEGORY_STANDARD_MISMATCH,
          path: `${cPath}.defaultStandardId`,
          message: `Category '${catKey}' defaultStandardId '${cat.defaultStandardId}' is not in allowedStandardIds.`,
        });
      }
    }

    if (isPlainObject(cat.hostSlotToStandardId)) {
      for (const [slotKey, stdId] of Object.entries(cat.hostSlotToStandardId)) {
        if (!canonicalHostSlots.has(slotKey)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_HOST_SLOT,
            path: `${cPath}.hostSlotToStandardId.${slotKey}`,
            message: `Unknown hostSlot '${slotKey}' in category '${catKey}'.`,
          });
        }
        const std = standardMap.get(stdId);
        if (!std) {
          errors.push({
            code: REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID,
            path: `${cPath}.hostSlotToStandardId.${slotKey}`,
            message: `hostSlot '${slotKey}' maps to unknown standardId '${stdId}'.`,
          });
        } else if (std.hostSlot && std.hostSlot !== slotKey) {
          errors.push({
            code: REGISTRY_ERROR_CODES.HOST_SLOT_STANDARD_MISMATCH,
            path: `${cPath}.hostSlotToStandardId.${slotKey}`,
            message: `hostSlot '${slotKey}' maps to standard '${stdId}' whose hostSlot is '${std.hostSlot}'.`,
          });
        }
      }
    }
  }

  // 8. Validate any loaded Wave 1 rule files
  if (Array.isArray(registry.loadedRuleFiles)) {
    for (let i = 0; i < registry.loadedRuleFiles.length; i += 1) {
      const lrf = registry.loadedRuleFiles[i];
      const lPath = `loadedRuleFiles[${i}]`;
      if (!isPlainObject(lrf)) continue;
      validateRuleList(lrf.rules, `${lPath}.rules`, ruleContext);
    }
  }

  // 9. Validate explicit legacy mappings
  if (isPlainObject(registry.legacyMappings)) {
    for (const [entryId, mapping] of Object.entries(registry.legacyMappings)) {
      const mPath = `legacyMappings.${entryId}`;
      if (!isPlainObject(mapping) || mapping.frozen !== true) {
        errors.push({
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: mPath,
          message: `Legacy mapping for '${entryId}' must be an explicitly frozen object.`,
        });
        continue;
      }
      if (!categoryMap.has(mapping.category)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY,
          path: `${mPath}.category`,
          message: `Legacy mapping '${entryId}' references unknown category '${mapping.category}'.`,
        });
      }
      if (mapping.standardId !== undefined && !standardMap.has(mapping.standardId)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID,
          path: `${mPath}.standardId`,
          message: `Legacy mapping '${entryId}' references unknown standardId '${mapping.standardId}'.`,
        });
      }
    }
  }

  // 10. Validate exemptions (strictly per-entry/file, bounded expiry, no whole-category exemptions)
  let exemptionCount = 0;
  if (registry.exemptions !== undefined) {
    const ex = registry.exemptions;
    if (!isPlainObject(ex) || ex.schemaVersion !== 1 || !Array.isArray(ex.entries)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
        path: 'exemptions',
        message: 'exemptions must be a schemaVersion=1 object with an entries array.',
      });
    } else {
      exemptionCount = ex.entries.length;
      const seenExIds = new Set();
      for (let i = 0; i < ex.entries.length; i += 1) {
        const item = ex.entries[i];
        const ePath = `exemptions.entries[${i}]`;
        if (!isPlainObject(item)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
            path: ePath,
            message: 'Exemption entry must be an object.',
          });
          continue;
        }
        if (!isNonEmptyString(item.exemptionId)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
            path: `${ePath}.exemptionId`,
            message: 'Exemption must have a non-empty exemptionId.',
          });
        } else if (seenExIds.has(item.exemptionId)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.DUPLICATE_EXEMPTION,
            path: `${ePath}.exemptionId`,
            message: `Duplicate exemptionId '${item.exemptionId}'.`,
          });
        } else {
          seenExIds.add(item.exemptionId);
        }

        if (item.scopeType === 'category' || item.scopeType === 'all') {
          errors.push({
            code: REGISTRY_ERROR_CODES.WHOLE_CATEGORY_EXEMPTION_FORBIDDEN,
            path: `${ePath}.scopeType`,
            message: `Whole-category or global exemption scopeType '${item.scopeType}' is forbidden.`,
          });
        } else if (item.scopeType !== 'entry' && item.scopeType !== 'file') {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
            path: `${ePath}.scopeType`,
            message: `Exemption scopeType must be 'entry' or 'file', got '${item.scopeType}'.`,
          });
        }

        if (!Array.isArray(item.targetIds) || item.targetIds.length === 0) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
            path: `${ePath}.targetIds`,
            message: 'Exemption must list explicit targetIds.',
          });
        } else {
          checkUniqueStringArray(item.targetIds, `${ePath}.targetIds`, errors);
          for (const t of item.targetIds) {
            if (typeof t === 'string' && (t.includes('*') || t.includes('?') || t.toLowerCase() === 'all')) {
              errors.push({
                code: REGISTRY_ERROR_CODES.WILDCARD_EXEMPTION_FORBIDDEN,
                path: `${ePath}.targetIds`,
                message: `Wildcard exemption target '${t}' is forbidden.`,
              });
            }
          }
        }

        if (!categoryMap.has(item.category)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY,
            path: `${ePath}.category`,
            message: `Exemption '${item.exemptionId}' references unknown category '${item.category}'.`,
          });
        }

        if (!Array.isArray(item.exemptRuleIds) || item.exemptRuleIds.length === 0) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
            path: `${ePath}.exemptRuleIds`,
            message: `Exemption '${item.exemptionId}' must specify non-empty exemptRuleIds.`,
          });
        } else {
          checkUniqueStringArray(item.exemptRuleIds, `${ePath}.exemptRuleIds`, errors);
          for (const rid of item.exemptRuleIds) {
            if (!globalRuleIds.has(rid)) {
              errors.push({
                code: REGISTRY_ERROR_CODES.UNKNOWN_RULE_ID,
                path: `${ePath}.exemptRuleIds`,
                message: `Exemption '${item.exemptionId}' references unknown ruleId '${rid}'.`,
              });
            }
          }
        }

        if (!isNonEmptyString(item.reason)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
            path: `${ePath}.reason`,
            message: `Exemption '${item.exemptionId}' is missing reason.`,
          });
        }
        if (!isNonEmptyString(item.owner)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
            path: `${ePath}.owner`,
            message: `Exemption '${item.exemptionId}' is missing owner.`,
          });
        }
        if (!isNonEmptyString(item.exitCondition)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_EXEMPTION,
            path: `${ePath}.exitCondition`,
            message: `Exemption '${item.exemptionId}' is missing exitCondition.`,
          });
        }
        if (
          !isNonEmptyString(item.expiresAt) ||
          ['permanent', 'never', 'none', 'infinite'].includes(item.expiresAt.toLowerCase()) ||
          !isValidIsoDate(item.expiresAt)
        ) {
          errors.push({
            code: REGISTRY_ERROR_CODES.PERMANENT_EXEMPTION_FORBIDDEN,
            path: `${ePath}.expiresAt`,
            message: `Exemption '${item.exemptionId}' must specify a finite ISO date expiresAt (YYYY-MM-DD); got '${item.expiresAt}'.`,
          });
        }
      }
    }
  }

  // 11. Validate releaseScope (including Wave-8A/8B/8D counts & contracts)
  let activeWaveCount = 0;
  if (registry.releaseScope !== undefined) {
    const rs = registry.releaseScope;
    if (!isPlainObject(rs) || rs.schemaVersion !== 1 || !Array.isArray(rs.activeCloudWaves)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_RELEASE_SCOPE,
        path: 'releaseScope',
        message: 'releaseScope must be a schemaVersion=1 object with an activeCloudWaves array.',
      });
    } else {
      activeWaveCount = rs.activeCloudWaves.length;
      const seenWaveIds = new Set();
      for (let i = 0; i < rs.activeCloudWaves.length; i += 1) {
        const wave = rs.activeCloudWaves[i];
        const wPath = `releaseScope.activeCloudWaves[${i}]`;
        if (!isPlainObject(wave) || !isNonEmptyString(wave.waveId)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_RELEASE_SCOPE,
            path: wPath,
            message: 'Active cloud wave must have a non-empty waveId.',
          });
          continue;
        }
        if (seenWaveIds.has(wave.waveId)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.DUPLICATE_WAVE_SCOPE,
            path: `${wPath}.waveId`,
            message: `Duplicate active cloud waveId '${wave.waveId}'.`,
          });
          continue;
        }
        seenWaveIds.add(wave.waveId);

        if (Array.isArray(wave.categories)) {
          for (const catKey of wave.categories) {
            if (!categoryMap.has(catKey)) {
              errors.push({
                code: REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY,
                path: `${wPath}.categories`,
                message: `Release scope wave '${wave.waveId}' references unknown category '${catKey}'.`,
              });
            }
          }
        }

        if (wave.intakeVerificationStatus && !DIAGNOSTIC_STATUSES.includes(wave.intakeVerificationStatus)) {
          errors.push({
            code: REGISTRY_ERROR_CODES.INVALID_DIAGNOSTIC_STATUS,
            path: `${wPath}.intakeVerificationStatus`,
            message: `Invalid intakeVerificationStatus '${wave.intakeVerificationStatus}' on wave '${wave.waveId}'.`,
          });
        }

        // Strict internal arithmetic check on Wave-8B garment scope
        if (wave.waveId === 'Wave-8B' && isPlainObject(wave.contract)) {
          const c = wave.contract;
          const total = wave.totalGarments;
          if (isPlainObject(c.hostSlotCounts)) {
            let slotSum = 0;
            for (const [slotKey, count] of Object.entries(c.hostSlotCounts)) {
              if (!canonicalHostSlots.has(slotKey)) {
                errors.push({
                  code: REGISTRY_ERROR_CODES.INVALID_HOST_SLOT,
                  path: `${wPath}.contract.hostSlotCounts.${slotKey}`,
                  message: `Wave-8B references unknown hostSlot '${slotKey}'.`,
                });
              }
              slotSum += Number(count) || 0;
            }
            if (slotSum !== total) {
              errors.push({
                code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
                path: `${wPath}.contract.hostSlotCounts`,
                message: `Wave-8B hostSlotCounts sum (${slotSum}) !== totalGarments (${total}).`,
              });
            }
          }
          if (isPlainObject(c.optTierCounts)) {
            let optSum = 0;
            for (const [tierKey, count] of Object.entries(c.optTierCounts)) {
              if (!canonicalOptTiers.has(tierKey)) {
                errors.push({
                  code: REGISTRY_ERROR_CODES.INVALID_RELEASE_SCOPE,
                  path: `${wPath}.contract.optTierCounts.${tierKey}`,
                  message: `Wave-8B references unknown optTier '${tierKey}'.`,
                });
              }
              optSum += Number(count) || 0;
            }
            if (optSum !== total) {
              errors.push({
                code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
                path: `${wPath}.contract.optTierCounts`,
                message: `Wave-8B optTierCounts sum (${optSum}) !== totalGarments (${total}).`,
              });
            }
            const expectedSplit = (c.optTierCounts['G-OPT12'] || 0) + (c.optTierCounts['G-OPT123'] || 0);
            const expectedCloth = (c.optTierCounts['G-OPT13'] || 0) + (c.optTierCounts['G-OPT123'] || 0);
            if (c.splitSkirtCount !== expectedSplit) {
              errors.push({
                code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
                path: `${wPath}.contract.splitSkirtCount`,
                message: `Wave-8B splitSkirtCount (${c.splitSkirtCount}) !== G-OPT12 + G-OPT123 (${expectedSplit}).`,
              });
            }
            if (c.xpbdClothCount !== expectedCloth) {
              errors.push({
                code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
                path: `${wPath}.contract.xpbdClothCount`,
                message: `Wave-8B xpbdClothCount (${c.xpbdClothCount}) !== G-OPT13 + G-OPT123 (${expectedCloth}).`,
              });
            }
          }
          if (
            isPlainObject(c.antiCloneGates) &&
            c.antiCloneGates.globalMinUniqueShapes > total
          ) {
            errors.push({
              code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
              path: `${wPath}.contract.antiCloneGates.globalMinUniqueShapes`,
              message: `Wave-8B globalMinUniqueShapes (${c.antiCloneGates.globalMinUniqueShapes}) exceeds totalGarments (${total}).`,
            });
          }
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    summary: {
      categories: categoryMap.size,
      standards: standardMap.size,
      features: featureMap.size,
      rules: globalRuleIds.size,
      ruleFiles: ruleFileMap.size,
      exemptions: exemptionCount,
      activeWaves: activeWaveCount,
    },
  };
}

export function assertValidRegistry(registry) {
  const report = validateRegistry(registry);
  if (!report.ok) {
    const first = report.errors[0];
    throw new AssetStandardRegistryError(
      `Invalid asset standard registry (${report.errors.length} error(s)): ${first.code} at ${first.path} -- ${first.message}`,
      first.code,
      report.errors
    );
  }
  return report;
}

/**
 * Loads the frozen standard registry JSON files from disk and validates them.
 */
export function loadAssetStandardRegistry(options = {}) {
  const dir = options.dir || DEFAULT_STANDARDS_DIR;
  const registryPath = path.join(dir, 'registry.v1.json');
  const registry = readJsonFile(registryPath);
  const common = readJsonFile(path.join(dir, registry.commonFile || 'common.v1.json'));
  const exemptions = readJsonFile(path.join(dir, registry.exemptionsFile || 'exemptions.v1.json'));
  const releaseScope = readJsonFile(path.join(dir, registry.releaseScopeFile || 'release_scope.v1.json'));

  const loadedRuleFiles = [];
  if (options.loadRuleFiles !== false && Array.isArray(registry.ruleFiles)) {
    for (const slot of registry.ruleFiles) {
      const candidate = path.join(dir, slot.file);
      if (fs.existsSync(candidate)) {
        const parsed = readJsonFile(candidate);
        loadedRuleFiles.push({ file: slot.file, ...parsed });
      }
    }
  }

  const bundle = {
    ...registry,
    common,
    exemptions,
    releaseScope,
    loadedRuleFiles,
  };

  if (options.validate !== false) {
    assertValidRegistry(bundle);
  }

  return deepFreeze(bundle);
}

/**
 * Finds explicit per-entry or per-file exemptions for an asset entry.
 */
export function findApplicableExemptions(entry, registry, options = {}) {
  const entryId = isNonEmptyString(entry?.entryId) ? entry.entryId : entry?.id;
  const sourcePath = isNonEmptyString(entry?.sourcePath) ? entry.sourcePath : null;
  const asOfDate = options.asOfDate || registry?.frozenAt || new Date().toISOString().slice(0, 10);
  const entries = registry?.exemptions?.entries;
  if (!Array.isArray(entries)) return { active: [], expired: [] };

  const active = [];
  const expired = [];
  for (const ex of entries) {
    const matchesEntry = ex.scopeType === 'entry' && entryId && ex.targetIds.includes(entryId);
    const matchesFile = ex.scopeType === 'file' && sourcePath && ex.targetIds.includes(sourcePath);
    if (!matchesEntry && !matchesFile) continue;
    if (ex.expiresAt < asOfDate) {
      expired.push(ex);
    } else {
      active.push(ex);
    }
  }
  return { active, expired };
}

export function getReleaseScopeForWave(waveId, registry) {
  const waves = registry?.releaseScope?.activeCloudWaves;
  if (!Array.isArray(waves)) return null;
  return waves.find((w) => w.waveId === waveId) || null;
}

export function getReleaseScopeForCategory(category, registry) {
  const waves = registry?.releaseScope?.activeCloudWaves;
  if (!Array.isArray(waves)) return [];
  return waves.filter((w) => Array.isArray(w.categories) && w.categories.includes(category));
}

/**
 * Formats a unified diagnostic record (Astra Plan Section 3.1), strictly
 * enforcing passed / failed / unverified / blocked status semantics.
 */
export function createDiagnosticRecord(params) {
  const {
    entryId,
    standard,
    gate,
    rule,
    severity = 'error',
    measured = null,
    limit = null,
    unit = null,
    variant = null,
    pose = null,
    frame = null,
    sourcePath = null,
    status,
    message = null,
  } = params || {};

  if (!DIAGNOSTIC_STATUSES.includes(status)) {
    throw new AssetStandardRegistryError(
      `Invalid diagnostic status '${status}'; must be one of ${DIAGNOSTIC_STATUSES.join(', ')}.`,
      REGISTRY_ERROR_CODES.INVALID_DIAGNOSTIC_STATUS
    );
  }
  if (!CANONICAL_GATES.includes(gate)) {
    throw new AssetStandardRegistryError(
      `Invalid diagnostic gate '${gate}'; must be one of ${CANONICAL_GATES.join(', ')}.`,
      REGISTRY_ERROR_CODES.UNKNOWN_GATE
    );
  }
  if (!DIAGNOSTIC_SEVERITIES.includes(severity)) {
    throw new AssetStandardRegistryError(
      `Invalid diagnostic severity '${severity}'.`,
      REGISTRY_ERROR_CODES.INVALID_SCHEMA
    );
  }
  return Object.freeze({
    entryId: entryId ?? null,
    standard: standard ?? null,
    gate,
    rule,
    severity,
    measured,
    limit,
    unit,
    variant,
    pose,
    frame,
    sourcePath,
    status,
    ...(message !== null ? { message } : {}),
  });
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
  throw new AssetStandardRegistryError(
    `Failed to resolve asset standard for '${entryId || '<unknown>'}': ${first.code} -- ${first.message}`,
    first.code,
    errors,
    { entryId: entryId || null }
  );
}

/**
 * Resolves and composes the frozen effective standard for an asset entry.
 *
 * Composition rules (Astra Plan Section 2):
 * - Exactly one primary category standard + zero or more composable feature standards.
 * - Precision takes the strictest value (minimum maxVoxelSizeMeters, maximum minVoxelSizeMeters).
 * - Required fields, gates, checks, semantic materials, and consumers take the union.
 * - Unknown category, unknown standardId, unknown feature, missing consumer,
 *   contradictory features/thresholds, wrong hostSlot, and implicit default-category
 *   fallbacks are strictly rejected.
 */
export function resolveStandard(entry, registry, options = {}) {
  const errors = [];

  if (!isPlainObject(entry)) {
    return rejectOrThrow(
      [
        {
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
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
          code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
          path: 'entry.entryId',
          message: 'Entry must declare a non-empty entryId (or id).',
        },
      ],
      null,
      options
    );
  }

  if (options.skipRegistryValidation !== true) {
    const regCheck = validateRegistry(registry);
    if (!regCheck.ok) {
      return rejectOrThrow(regCheck.errors, entryId, options);
    }
  }

  // Explicitly reject regex/name guessing flags
  if (entry.inferCategory === true || options.inferCategoryFromName === true || options.allowRegexFallback === true) {
    return rejectOrThrow(
      [
        {
          code: REGISTRY_ERROR_CODES.REGEX_CATEGORY_GUESSING_FORBIDDEN,
          path: 'entry.category',
          message: 'Inferring asset categories from Chinese names, filenames, or regular expressions is forbidden.',
        },
      ],
      entryId,
      options
    );
  }

  const categories = registry.categories;
  const standards = registry.standards;
  const common = registry.common;
  const featuresMap = registry.features || common.features || {};
  const rigProfiles = common.rigProfiles || {};
  const canonicalHostSlots = new Set(common.garmentContractV2?.canonicalHostSlots || []);
  const canonicalOptTiers = new Set(common.garmentContractV2?.optTiers || []);
  const hostSlotToMountSlots = common.garmentContractV2?.hostSlotToMountSlots || {};

  if (entry.optTier !== undefined && entry.optTier !== null) {
    if (!isNonEmptyString(entry.optTier) || !canonicalOptTiers.has(entry.optTier)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
        path: 'entry.optTier',
        message: `Invalid garment optTier '${entry.optTier}'; must be one of ${[...canonicalOptTiers].join(', ')}.`,
      });
    }
  }

  let requestedCategory = isNonEmptyString(entry.category) ? entry.category.trim() : null;
  let requestedStandardId = isNonEmptyString(entry.standardId) ? entry.standardId.trim() : null;
  let resolutionSource = 'explicit_standard_id';

  // Reject missing category + missing standardId (no implicit default-category fallback!)
  if (!requestedCategory && !requestedStandardId) {
    const legacy = options.allowFrozenLegacyMapping === true ? registry.legacyMappings?.[entryId] : null;
    if (legacy && legacy.frozen === true) {
      requestedCategory = legacy.category;
      requestedStandardId = legacy.standardId || null;
      resolutionSource = 'explicit_legacy_migration';
    } else {
      return rejectOrThrow(
        [
          {
            code: REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
            path: 'entry.category',
            message: `Entry '${entryId}' declared neither category nor standardId; implicit default-category fallback is forbidden.`,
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
            code: REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
            path: 'entry.category',
            message: `Category '${requestedCategory}' is a forbidden fallback bucket and cannot be resolved.`,
          },
        ],
        entryId,
        options
      );
    }
    if (!categories[requestedCategory]) {
      return rejectOrThrow(
        [
          {
            code: REGISTRY_ERROR_CODES.UNKNOWN_CATEGORY,
            path: 'entry.category',
            message: `Unknown asset category '${requestedCategory}' for entry '${entryId}'.`,
          },
        ],
        entryId,
        options
      );
    }
  }

  let resolvedStandard = null;
  let resolvedCategory = requestedCategory;
  let entryHostSlot = null;

  const explicitHostSlot = isNonEmptyString(entry.hostSlot) ? entry.hostSlot.trim() : null;
  const metaSlot = isNonEmptyString(entry.garmentMeta?.slot) ? entry.garmentMeta.slot.trim() : null;
  if (explicitHostSlot && metaSlot && explicitHostSlot !== metaSlot) {
    errors.push({
      code: REGISTRY_ERROR_CODES.HOST_SLOT_STANDARD_MISMATCH,
      path: 'entry.hostSlot',
      message: `entry.hostSlot '${explicitHostSlot}' disagrees with garmentMeta.slot '${metaSlot}'.`,
    });
  }
  entryHostSlot = explicitHostSlot || metaSlot || null;

  if (entryHostSlot && !canonicalHostSlots.has(entryHostSlot)) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_HOST_SLOT,
      path: 'entry.hostSlot',
      message: `Invalid garment hostSlot '${entryHostSlot}'; must be one of ${[...canonicalHostSlots].join(', ')}.`,
    });
  }

  if (requestedStandardId) {
    resolvedStandard = standards[requestedStandardId];
    if (!resolvedStandard) {
      errors.push({
        code: REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID,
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
          code: REGISTRY_ERROR_CODES.CATEGORY_STANDARD_MISMATCH,
          path: 'entry.standardId',
          message: `Standard '${requestedStandardId}' (category '${resolvedStandard.category}') does not match entry category '${resolvedCategory}'.`,
        });
      }
    } else {
      resolvedCategory = resolvedStandard.category;
    }
  } else {
    resolutionSource = resolutionSource === 'explicit_legacy_migration' ? resolutionSource : 'explicit_category';
    const catDef = categories[resolvedCategory];
    if (catDef.requiresExplicitStandardId === true) {
      errors.push({
        code: REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID,
        path: 'entry.standardId',
        message: `Category '${resolvedCategory}' requires an explicit standardId (${catDef.allowedStandardIds.join(', ')}); implicit fallback is forbidden.`,
      });
      return rejectOrThrow(errors, entryId, options);
    }
    if (catDef.requiresExplicitHostSlot === true) {
      if (!entryHostSlot) {
        errors.push({
          code: REGISTRY_ERROR_CODES.HOST_SLOT_REQUIRED,
          path: 'entry.hostSlot',
          message: `Category '${resolvedCategory}' requires an explicit canonical hostSlot; implicit slot fallback is forbidden.`,
        });
        return rejectOrThrow(errors, entryId, options);
      }
      if (errors.length > 0) {
        return rejectOrThrow(errors, entryId, options);
      }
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
      resolvedStandard = mappedId ? standards[mappedId] : null;
      if (!resolvedStandard) {
        errors.push({
          code: REGISTRY_ERROR_CODES.UNKNOWN_STANDARD_ID,
          path: 'entry.hostSlot',
          message: `No standard registered for category '${resolvedCategory}' and hostSlot '${entryHostSlot}'.`,
        });
        return rejectOrThrow(errors, entryId, options);
      }
    } else {
      const defId = catDef.defaultStandardId;
      resolvedStandard = defId ? standards[defId] : null;
      if (!resolvedStandard) {
        errors.push({
          code: REGISTRY_ERROR_CODES.IMPLICIT_DEFAULT_FALLBACK_FORBIDDEN,
          path: 'entry.standardId',
          message: `Category '${resolvedCategory}' has no unambiguous standardId and requires explicit standardId.`,
        });
        return rejectOrThrow(errors, entryId, options);
      }
    }
  }

  // Verify hostSlot agreement with standard
  let finalHostSlot = entryHostSlot;
  if (resolvedStandard.hostSlot) {
    if (finalHostSlot && finalHostSlot !== resolvedStandard.hostSlot) {
      errors.push({
        code: REGISTRY_ERROR_CODES.HOST_SLOT_STANDARD_MISMATCH,
        path: 'entry.hostSlot',
        message: `Standard '${resolvedStandard.standardId}' requires hostSlot '${resolvedStandard.hostSlot}', got '${finalHostSlot}'.`,
      });
    } else if (!finalHostSlot) {
      finalHostSlot = resolvedStandard.hostSlot;
    }
  }

  // Verify semver major compatibility if entry declared standardVersion
  if (entry.standardVersion !== undefined) {
    const requestedVer = parseSemver(entry.standardVersion);
    const frozenVer = parseSemver(resolvedStandard.standardVersion);
    if (!requestedVer || !frozenVer || requestedVer.major !== frozenVer.major) {
      errors.push({
        code: REGISTRY_ERROR_CODES.INCOMPATIBLE_STANDARD_VERSION,
        path: 'entry.standardVersion',
        message: `Entry standardVersion '${entry.standardVersion}' is incompatible with frozen '${resolvedStandard.standardVersion}'.`,
      });
    }
  }

  // Verify entry rigProfile if explicitly declared
  let finalRigProfile = resolvedStandard.rigProfile;
  if (isNonEmptyString(entry.rigProfile)) {
    if (!rigProfiles[entry.rigProfile]) {
      errors.push({
        code: REGISTRY_ERROR_CODES.UNKNOWN_RIG_PROFILE,
        path: 'entry.rigProfile',
        message: `Entry '${entryId}' declares unknown rigProfile '${entry.rigProfile}'.`,
      });
    } else {
      const reqCanon = resolveCanonicalRigId(entry.rigProfile, rigProfiles);
      const stdCanon = resolveCanonicalRigId(resolvedStandard.rigProfile, rigProfiles);
      if (reqCanon !== stdCanon) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
          path: 'entry.rigProfile',
          message: `Entry rigProfile '${entry.rigProfile}' contradicts standard rigProfile '${resolvedStandard.rigProfile}'.`,
        });
      }
      finalRigProfile = entry.rigProfile;
    }
  }

  // Compose features (defaultFeatures union entry.features)
  if (entry.features !== undefined && !Array.isArray(entry.features)) {
    errors.push({
      code: REGISTRY_ERROR_CODES.INVALID_SCHEMA,
      path: 'entry.features',
      message: 'entry.features must be an array of registered feature identifiers.',
    });
  }

  const featureSet = new Set(resolvedStandard.defaultFeatures || []);
  if (entry.optTier === 'G-OPT12' || entry.optTier === 'G-OPT123') {
    featureSet.add('split_skirt');
  }
  if (entry.optTier === 'G-OPT13' || entry.optTier === 'G-OPT123') {
    featureSet.add('xpbd_cloth');
  }
  if (Array.isArray(entry.features)) {
    for (let i = 0; i < entry.features.length; i += 1) {
      const fKey = entry.features[i];
      if (!isNonEmptyString(fKey) || !featuresMap[fKey]) {
        errors.push({
          code: REGISTRY_ERROR_CODES.UNKNOWN_FEATURE,
          path: `entry.features[${i}]`,
          message: `Unknown feature '${fKey}' requested by entry '${entryId}'.`,
        });
      } else {
        featureSet.add(fKey);
      }
    }
  }

  // Verify declared entry capabilities have real registered consumers
  const knownConsumers = new Set();
  for (const feat of Object.values(featuresMap)) {
    if (isNonEmptyString(feat?.consumerId)) knownConsumers.add(feat.consumerId);
  }
  for (const rig of Object.values(rigProfiles)) {
    if (isNonEmptyString(rig?.consumerId)) knownConsumers.add(rig.consumerId);
  }
  for (const r of common.globalRules || []) {
    if (isNonEmptyString(r?.consumerId)) knownConsumers.add(r.consumerId);
  }
  for (const std of Object.values(standards)) {
    for (const r of std?.rules || []) {
      if (isNonEmptyString(r?.consumerId)) knownConsumers.add(r.consumerId);
    }
  }

  if (Array.isArray(entry.capabilities)) {
    for (let i = 0; i < entry.capabilities.length; i += 1) {
      const cap = entry.capabilities[i];
      const capConsumer = isPlainObject(cap) ? cap.consumerId : featuresMap[cap]?.consumerId;
      if (!isNonEmptyString(capConsumer) || !knownConsumers.has(capConsumer)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.MISSING_CAPABILITY_CONSUMER,
          path: `entry.capabilities[${i}]`,
          message: `Capability declaration '${isPlainObject(cap) ? cap.id : cap}' has no real registered consumer.`,
        });
      }
    }
  }

  // Validate feature category compatibility, pairwise feature incompatibility, and compose thresholds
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

  const pushRule = (r) => {
    if (!isPlainObject(r) || !isNonEmptyString(r.ruleId)) return;
    if (seenRuleIds.has(r.ruleId)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.DUPLICATE_RULE,
        path: 'rules',
        message: `Duplicate rule '${r.ruleId}' encountered during standard composition.`,
      });
      return;
    }
    seenRuleIds.add(r.ruleId);
    composedRules.push(r);
    if (isNonEmptyString(r.consumerId)) consumers.add(r.consumerId);
    if (isNonEmptyString(r.metric)) {
      mergeMetricBounds(metricMap, r.metric, r, r.ruleId, `rule.${r.ruleId}`, errors);
    }
  };

  for (const gr of common.globalRules || []) pushRule(gr);
  for (const sr of resolvedStandard.rules || []) pushRule(sr);

  const rigConsumer = rigProfiles[finalRigProfile]?.consumerId;
  if (isNonEmptyString(rigConsumer)) consumers.add(rigConsumer);

  for (const fKey of featureList) {
    const feat = featuresMap[fKey];
    if (!feat) continue;
    if (!isNonEmptyString(feat.consumerId)) {
      errors.push({
        code: REGISTRY_ERROR_CODES.MISSING_CAPABILITY_CONSUMER,
        path: `features.${fKey}`,
        message: `Feature '${fKey}' has no registered consumerId.`,
      });
    } else {
      consumers.add(feat.consumerId);
    }
    if (Array.isArray(feat.allowedCategories) && feat.allowedCategories.length > 0) {
      if (!feat.allowedCategories.includes(resolvedCategory)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.FEATURE_CATEGORY_INCOMPATIBLE,
          path: `entry.features`,
          message: `Feature '${fKey}' is incompatible with category '${resolvedCategory}'.`,
        });
      }
    }
    for (const otherF of featureList) {
      if (otherF !== fKey && Array.isArray(feat.incompatibleFeatures) && feat.incompatibleFeatures.includes(otherF)) {
        errors.push({
          code: REGISTRY_ERROR_CODES.CONTRADICTORY_FEATURES,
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
        code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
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
      code: REGISTRY_ERROR_CODES.CONTRADICTORY_THRESHOLD,
      path: 'voxelSizeMeters',
      message: `Composed minVoxelSizeMeters (${minVoxelSizeMeters}) > maxVoxelSizeMeters (${maxVoxelSizeMeters}).`,
    });
  }

  if (errors.length > 0) {
    return rejectOrThrow(errors, entryId, options);
  }

  const catDef = categories[resolvedCategory];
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

  const exemptions = findApplicableExemptions({ entryId, sourcePath: entry.sourcePath }, registry, options);
  const activeWaves = getReleaseScopeForCategory(resolvedCategory, registry);

  return deepFreeze({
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
    activeExemptions: exemptions.active,
    expiredExemptions: exemptions.expired,
    activeWaveScopes: activeWaves.map((w) => w.waveId),
    resolutionSource,
  });
}

export function tryResolveStandard(entry, registry, options = {}) {
  const res = resolveStandard(entry, registry, { ...options, throwOnError: false });
  if (res.ok === true && res.standard === undefined) {
    return Object.freeze({ ok: true, standard: res, errors: Object.freeze([]) });
  }
  return res;
}
