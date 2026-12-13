/**
 * @file src/save/LegacySaveAdapter.js
 * WP-00-04 P0 Save Fidelity & Anti-Data-Loss Bidirectional Adapter.
 *
 * Responsibilities:
 * 1. Lossless bidirectional adaptation across the 4 V19 persistence domains whose
 *    runtime field names in src/main.js diverged from src/platform/SteamPlatformAndSaves.js:
 *      - Appearance: v19AppearanceSpec <-> characterFaceMorphAndOrigin <-> character.appearanceMorph
 *      - Wardrobe:   v19WardrobeState  <-> wardrobeFashionAndDyes      <-> systems.wardrobe
 *      - Maritime:   v19MaritimeState  <-> maritimeSeafaringState      <-> systems.maritime
 *      - Leases:     v19LeasedPremisesState <-> leasedPremisesAndStaff <-> systems.leasedPremises
 * 2. Explicit manually-verified semantic ID mapping tables for the 8 offshore islands
 *    and 4 vessel classes (zero array-index guessing).
 * 3. Conflict detection when both legacy runtime and platform fields are present and
 *    diverge: preserves raw copies in extensions._v19LegacyConflictBackups and records
 *    conflict diagnostics in v19Fidelity.migrationConflicts.
 * 4. Strict preservation of legitimate falsy / empty values (0, false, [], empty
 *    equipment slots with null values, 0 HP, 0 gold, empty inventory, empty dyes).
 * 5. Schema version validation (V1-V19 supported; unknown/invalid/future >19 rejected
 *    read-only), serializability pre-validation, storage error classification, and
 *    I0 helper functions for src/main.js capture/restore wiring.
 */

import {
  FACE_JAW_SHAPES_12,
  HAIRSTYLES_20,
  HAIR_COLORS_16,
  EYE_STYLES_AND_COLORS_12,
  FACIAL_MARKS_AND_BEARDS_12,
  SKIN_TONES_10,
  BODY_BUILDS_3,
  ORIGIN_BACKGROUNDS_8,
  STARTING_ALLEGIANCE_FACTIONS_6,
  HEIGHT_SCALE_MIN,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_DEFAULT,
} from '../systems/CharacterCreationAndFaceMorph3D.js';
import {
  FASHION_SLOT_IDS,
  FASHION_DYES_36_CATALOG,
  FASHION_DYE_IDS,
  getFashionGarmentById,
} from '../systems/WardrobeFashionAndDyeSystem3D.js';

export const LEGACY_SAVE_ADAPTER_VERSION = 1;
export const MIN_SUPPORTED_SAVE_SCHEMA_VERSION = 1;
export const MAX_SUPPORTED_SAVE_SCHEMA_VERSION = 19;

export const CANONICAL_V19_FIELD_PAIRS = Object.freeze({
  appearance: Object.freeze({
    runtimeKey: 'v19AppearanceSpec',
    platformKey: 'characterFaceMorphAndOrigin',
    contractPath: 'character.appearanceMorph',
  }),
  wardrobe: Object.freeze({
    runtimeKey: 'v19WardrobeState',
    platformKey: 'wardrobeFashionAndDyes',
    contractPath: 'systems.wardrobe',
  }),
  maritime: Object.freeze({
    runtimeKey: 'v19MaritimeState',
    platformKey: 'maritimeSeafaringState',
    contractPath: 'systems.maritime',
  }),
  leases: Object.freeze({
    runtimeKey: 'v19LeasedPremisesState',
    platformKey: 'leasedPremisesAndStaff',
    contractPath: 'systems.leasedPremises',
  }),
});

/**
 * Manually verified semantic 1-to-1 mapping between legacy platform island IDs
 * (SteamPlatformAndSaves.js:70-79) and live MaritimeSeafaringAndShips3D.js:2026-2210
 * island IDs. Never mapped by array index.
 */
export const LEGACY_PLATFORM_TO_RUNTIME_ISLAND_ID = Object.freeze({
  island_01_whitegull_lighthouse_key: 'island_01_cliff_lighthouse_islet',
  island_02_coral_siren_atoll: 'island_02_coral_atoll_pearl_lagoon',
  island_03_basalt_guano_crag: 'island_06_chalk_cliff_seabird_roost',
  island_04_sunken_galleon_shoal: 'island_03_sunken_golden_galleon_reef',
  island_05_ambergris_whale_isle: 'island_08_whaler_driftwood_supply_cay',
  island_06_monsoon_spice_archipelago: 'island_04_sea_cave_smuggler_cove',
  island_07_starfall_astrolabe_reef: 'island_07_mist_elven_astrolabe_ruins',
  island_08_cinder_volcanic_caldera_isle: 'island_05_volcanic_hotspring_blacksand',
});

export const RUNTIME_TO_LEGACY_PLATFORM_ISLAND_ID = Object.freeze(
  Object.fromEntries(
    Object.entries(LEGACY_PLATFORM_TO_RUNTIME_ISLAND_ID).map(([legacyId, runtimeId]) => [
      runtimeId,
      legacyId,
    ])
  )
);

/**
 * Manually verified semantic 1-to-1 mapping between legacy platform vessel class IDs
 * (SteamPlatformAndSaves.js:63-68) and live MaritimeSeafaringAndShips3D.js:1531-1536
 * vessel archetype IDs.
 */
export const LEGACY_PLATFORM_TO_RUNTIME_VESSEL_ID = Object.freeze({
  wooden_skiff: 'coastal_wooden_skiff',
  lateen_cutter: 'lateen_merchant_cutter',
  twin_mast_caravel: 'twin_mast_armed_caravel',
  dwarven_steam_paddle_ship: 'dwarven_steam_paddle_barge',
});

export const RUNTIME_TO_LEGACY_PLATFORM_VESSEL_ID = Object.freeze(
  Object.fromEntries(
    Object.entries(LEGACY_PLATFORM_TO_RUNTIME_VESSEL_ID).map(([legacyId, runtimeId]) => [
      runtimeId,
      legacyId,
    ])
  )
);

export const MARITIME_MODE_RUNTIME_TO_PLATFORM = Object.freeze({
  ashore: 'moored_in_port',
  sailing: 'at_open_sea',
  anchored_offshore: 'anchored_off_island',
  exploring_island: 'anchored_off_island',
});

export const MARITIME_MODE_PLATFORM_TO_RUNTIME = Object.freeze({
  moored_in_port: 'ashore',
  at_open_sea: 'sailing',
  anchored_off_island: 'anchored_offshore',
});

const BODY_BUILD_TO_CONTRACT = Object.freeze({
  slender: 'slender',
  slim: 'slender',
  balanced: 'balanced',
  sturdy: 'broad',
  broad: 'broad',
  muscular: 'broad',
});

const BODY_BUILD_TO_V19 = Object.freeze({
  slender: 'slender',
  slim: 'slender',
  balanced: 'balanced',
  broad: 'sturdy',
  sturdy: 'sturdy',
  muscular: 'sturdy',
});

const LEGACY_BACKGROUND_TO_V19_ORIGIN = Object.freeze({
  wayfarer: 'origin_border_hunter',
  outlander: 'origin_border_hunter',
  hunter: 'origin_border_hunter',
  guild_artisan: 'origin_smith_apprentice',
  smith: 'origin_smith_apprentice',
  sailor: 'origin_south_sea_sailor',
  monastery_scribe: 'origin_fallen_scholar',
  sage: 'origin_fallen_scholar',
  hermit: 'origin_wandering_herbalist',
  urchin: 'origin_street_urchin',
  criminal: 'origin_street_urchin',
  scout: 'origin_woodland_scout',
  soldier: 'origin_woodland_scout',
  merchant: 'origin_caravan_clerk',
  noble: 'origin_caravan_clerk',
});

const ORIGIN_STARTER_OUTFIT_PRESETS_V19 = Object.freeze({
  origin_border_hunter: [
    'upper_common_patchwork_hemp_smock',
    'lower_common_patched_rolled_hemp_pants',
    'shoe_common_deerskin_walker_boots',
    'waist_common_brass_buckle_leather_belt',
  ],
  origin_smith_apprentice: [
    'upper_common_patchwork_hemp_smock',
    'lower_common_patched_rolled_hemp_pants',
    'shoe_common_deerskin_walker_boots',
    'waist_common_brass_buckle_leather_belt',
  ],
  origin_south_sea_sailor: [
    'hat_common_bamboo_rain_kasa',
    'upper_common_patchwork_hemp_smock',
    'lower_common_patched_rolled_hemp_pants',
    'shoe_common_straw_wayfarer_sandals',
    'waist_common_brass_buckle_leather_belt',
  ],
  origin_fallen_scholar: [
    'face_common_tortoiseshell_glasses',
    'upper_common_patchwork_hemp_smock',
    'lower_common_patched_rolled_hemp_pants',
    'shoe_common_deerskin_walker_boots',
    'waist_common_brass_buckle_leather_belt',
  ],
  origin_wandering_herbalist: [
    'hat_common_bamboo_rain_kasa',
    'upper_common_patchwork_hemp_smock',
    'lower_common_patched_rolled_hemp_pants',
    'shoe_common_straw_wayfarer_sandals',
    'cloak_common_herbalist_bamboo_creel',
  ],
  origin_street_urchin: [
    'upper_common_patchwork_hemp_smock',
    'lower_common_patched_rolled_hemp_pants',
    'shoe_common_straw_wayfarer_sandals',
    'waist_common_brass_buckle_leather_belt',
  ],
  origin_woodland_scout: [
    'upper_common_patchwork_hemp_smock',
    'lower_common_patched_rolled_hemp_pants',
    'shoe_common_deerskin_walker_boots',
    'waist_common_brass_buckle_leather_belt',
  ],
  origin_caravan_clerk: [
    'upper_common_tavern_bartender_vest',
    'lower_common_patched_rolled_hemp_pants',
    'shoe_common_deerskin_walker_boots',
    'waist_common_shopkeeper_abacus_pendant',
  ],
});

const FORBIDDEN_NUMERIC_AFFINITY_KEY_RE =
  /^(affinity|affinityScore|affinityPct|affinityPercent|favorability|bondScore|bondPoints|lovePoints|relationshipScore|npcAffinity|hiddenScore|rapportScore)$/i;

const KNOWN_TOP_LEVEL_SAVE_KEYS = new Set([
  'version',
  'schemaVersion',
  'legacySourceVersion',
  'migratedFromLegacy',
  'slotId',
  'slotLabel',
  'savedAt',
  'savedAtIso',
  'worldSeed',
  'seed',
  'dayCount',
  'timeOfDay',
  'difficultyMode',
  'playTimeSeconds',
  'currentRegionIdx',
  'currentRegionName',
  'regionName',
  'currentPosition',
  'gold',
  'goldGp',
  'mithrilOre',
  'hero',
  'character',
  'party',
  'inventory',
  'equipped',
  'affixItems',
  'craftingMaterials',
  'activeMealBuff',
  'guildState',
  'guildSystem',
  'fishingCookingState',
  'fishingCookingManager',
  'tradeState',
  'tradeSystem',
  'labyrinthState',
  'labyrinthController',
  'seasonWeatherState',
  'kingdomSettlementsState',
  'kingdomDirector',
  'mountStableState',
  'mountController',
  'homesteadFarmingState',
  'farmingSystem',
  'logHorizonEncounterState',
  'encounterDirector',
  'learnedOverskills',
  'neutralEnclaveDiplomacyState',
  'neutralDiplomacy',
  'mountBondAndPackState',
  'armorSetAwakeningState',
  'worldEvolutionState',
  'dungeonMeshiCulinaryState',
  'dungeonMeshiState',
  'isekaiGuildAndAppraisalState',
  'interconnectedSagaSnapshot',
  'subterraneanLabyrinthState',
  'ecologyAndHomesteadV18',
  'characterFaceMorphAndOrigin',
  'wardrobeFashionAndDyes',
  'leasedPremisesAndStaff',
  'companionPetsState',
  'maritimeSeafaringState',
  'hiddenNpcAffinityCipherBlob',
  'hiddenAffinityEngine',
  'initialAffinityDeeds',
  'productionAndEcologyState',
  'multiplayerSessionPrefs',
  'v19AppearanceSpec',
  'v19WardrobeState',
  'v19MaritimeState',
  'v19LeasedPremisesState',
  'v19Fidelity',
  'systems',
  'extensions',
  'xpAndProgression',
  'defeatedEnemyIds',
  'defeatedEnemies',
  'lootedChestIds',
  'lootedChests',
  'visitedLocations',
  'worldFlags',
  'loreAndBounties',
  'mechanisms',
  'sideQuestStates',
  'completedQuests',
  'deductionBoardExhibits',
  'clues',
  'unlockedAchievements',
  'crc32Signature',
  'checksum',
  'contractVersion',
  'gameVersion',
  'campaignId',
  'revision',
  'savedAtUtc',
  'units',
  'world',
  'clock',
  'rngState',
  '_loadedFromBackend',
]);

/* ============================================================================
 * PURE LOW-LEVEL UTILITIES
 * ========================================================================== */

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function finiteNumberOr(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function nonEmptyStringOr(value, fallback) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.length > 0) return trimmed;
  }
  return fallback;
}

function safeCloneValue(value, fallback = null) {
  if (value === undefined || value === null) return fallback;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch (_err) {
    return fallback;
  }
}

function uniqueStringList(arr) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    if (item === undefined || item === null) continue;
    const raw =
      typeof item === 'object' ? item.id || item.relicId || item.dishId || '' : item;
    const str = String(raw).trim();
    if (str && !seen.has(str)) {
      seen.add(str);
      out.push(str);
    }
  }
  return out;
}

function snapToHalfMeter(value) {
  const n = finiteNumberOr(value, 0);
  return Number((Math.round(n * 2) / 2).toFixed(2));
}

function pickCatalogIdOrPreserveExplicit(catalogList, rawId, fallbackIndex = 0) {
  if (typeof rawId === 'string') {
    const trimmed = rawId.trim();
    if (trimmed.length > 0) {
      return trimmed;
    }
  }
  if (!Array.isArray(catalogList) || catalogList.length === 0) {
    return '';
  }
  const idx = Math.max(0, Math.min(catalogList.length - 1, fallbackIndex));
  return catalogList[idx].id;
}

function resolveDyeIdOrPreserveExplicit(rawDyeId, fallback = 'dye_raw_flax_oat') {
  if (typeof rawDyeId === 'string') {
    const trimmed = rawDyeId.trim();
    if (trimmed.length > 0) {
      return trimmed;
    }
  }
  return FASHION_DYES_36_CATALOG[fallback] ? fallback : FASHION_DYE_IDS[0];
}

function computeStableHexHash(text) {
  let hash = 0x811c9dc5;
  const str = String(text ?? '');
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * Deterministic CRC32 checksum matching SteamPlatformAndSaves.js.
 */
export function computeCrc32Checksum(text) {
  let crc = 0xffffffff;
  const str = String(text ?? '');
  for (let i = 0; i < str.length; i += 1) {
    crc ^= str.charCodeAt(i) & 0xff;
    for (let b = 0; b < 8; b += 1) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

/**
 * Deterministic FNV-1a 32-bit checksum matching SteamPlatformAndSaves.js.
 */
export function computeFnv1aChecksum(text) {
  return computeStableHexHash(text);
}

/**
 * Computes and attaches canonical crc32Signature and FNV-1a checksum to a
 * serializable save object without mutating the input.
 */
export function signSavePayload(payload) {
  if (!isPlainObject(payload)) {
    throw new TypeError('signSavePayload expects a plain object');
  }
  const { checksum: _oldChecksum, crc32Signature: _oldCrc, _loadedFromBackend: _backend, ...core } = payload;
  const crc32Signature = computeCrc32Checksum(JSON.stringify(core));
  const withCrc = {
    ...core,
    crc32Signature,
  };
  const checksum = computeFnv1aChecksum(JSON.stringify(withCrc));
  return {
    ...withCrc,
    checksum,
  };
}

/**
 * Verifies JSON syntax, CRC32 signature, and FNV-1a checksum of a save payload
 * or serialized JSON string, returning a contract-compliant SaveIntegrityReport.
 */
export function verifySavePayloadIntegrity(envelopeOrJson) {
  let parsed = envelopeOrJson;
  if (typeof envelopeOrJson === 'string') {
    if (envelopeOrJson.trim().length === 0) {
      return {
        validJson: false,
        hasChecksum: false,
        checksumVerified: false,
        crc32Verified: false,
        tamperDetected: true,
        expectedChecksum: null,
        providedChecksum: null,
        expectedCrc32: null,
        providedCrc32: null,
      };
    }
    try {
      parsed = JSON.parse(envelopeOrJson);
    } catch (_err) {
      return {
        validJson: false,
        hasChecksum: false,
        checksumVerified: false,
        crc32Verified: false,
        tamperDetected: true,
        expectedChecksum: null,
        providedChecksum: null,
        expectedCrc32: null,
        providedCrc32: null,
      };
    }
  }

  if (!isPlainObject(parsed)) {
    return {
      validJson: false,
      hasChecksum: false,
      checksumVerified: false,
      crc32Verified: false,
      tamperDetected: true,
      expectedChecksum: null,
      providedChecksum: null,
      expectedCrc32: null,
      providedCrc32: null,
    };
  }

  const hasFnv = typeof parsed.checksum === 'string' && parsed.checksum.length > 0;
  const hasCrc = typeof parsed.crc32Signature === 'string' && parsed.crc32Signature.length > 0;
  if (!hasFnv && !hasCrc) {
    return {
      validJson: true,
      hasChecksum: false,
      checksumVerified: true,
      crc32Verified: true,
      tamperDetected: false,
      expectedChecksum: null,
      providedChecksum: null,
      expectedCrc32: null,
      providedCrc32: null,
    };
  }

  const { checksum, _loadedFromBackend, ...restWithCrc } = parsed;
  const expectedChecksum = hasFnv ? computeFnv1aChecksum(JSON.stringify(restWithCrc)) : null;
  const fnvOk = !hasFnv || expectedChecksum === checksum;

  let expectedCrc32 = null;
  let crcOk = true;
  if (hasCrc) {
    const { crc32Signature, ...restWithoutCrc } = restWithCrc;
    expectedCrc32 = computeCrc32Checksum(JSON.stringify(restWithoutCrc));
    crcOk = expectedCrc32 === crc32Signature;
  }

  const checksumVerified = fnvOk && crcOk;
  return {
    validJson: true,
    hasChecksum: true,
    checksumVerified,
    crc32Verified: crcOk,
    tamperDetected: !checksumVerified,
    expectedChecksum,
    providedChecksum: hasFnv ? checksum : null,
    expectedCrc32,
    providedCrc32: hasCrc ? parsed.crc32Signature : null,
  };
}

function createFailureResult(code, message, extra = {}) {
  return {
    ok: false,
    code,
    errorCode: code,
    message,
    errorMessage: message,
    error: message,
    recoverable: Boolean(extra.recoverable),
    ...extra,
  };
}

/**
 * Recursively strips forbidden plain-text numeric affinity keys while
 * strictly preserving legitimate 0, false, empty string, null, and [] values.
 */
export function scrubForbiddenAffinityKeysDeep(input) {
  if (Array.isArray(input)) {
    return input.map((item) => scrubForbiddenAffinityKeysDeep(item));
  }
  if (!isPlainObject(input)) {
    return input;
  }
  const clean = {};
  for (const [k, v] of Object.entries(input)) {
    if (FORBIDDEN_NUMERIC_AFFINITY_KEY_RE.test(k)) {
      continue;
    }
    clean[k] = scrubForbiddenAffinityKeysDeep(v);
  }
  return clean;
}

/* ============================================================================
 * VALIDATION & ERROR CLASSIFICATION
 * ========================================================================== */

/**
 * Validates incoming save schema version against supported V1-V19 range.
 * Rejects future (> maxVersion) and invalid/unknown versions cleanly without
 * modifying any data.
 */
export function validateSaveSchemaVersion(rawPayload, options = {}) {
  const minVersion = options.minVersion ?? MIN_SUPPORTED_SAVE_SCHEMA_VERSION;
  const maxVersion = options.maxVersion ?? MAX_SUPPORTED_SAVE_SCHEMA_VERSION;

  if (!isPlainObject(rawPayload)) {
    return createFailureResult(
      'VALIDATION_FAILED',
      'Save payload must be a plain object'
    );
  }

  const hasSchemaVersion = Object.prototype.hasOwnProperty.call(
    rawPayload,
    'schemaVersion'
  );
  const hasVersion = Object.prototype.hasOwnProperty.call(rawPayload, 'version');

  if (!hasSchemaVersion && !hasVersion) {
    return {
      ok: true,
      sourceVersion: 1,
      unversionedLegacy: true,
    };
  }

  const parseSingleVersion = (rawVal, fieldName) => {
    if (typeof rawVal === 'number') {
      if (!Number.isInteger(rawVal)) {
        return createFailureResult(
          'UNSUPPORTED_SAVE_VERSION',
          `Invalid non-integer ${fieldName}: ${String(rawVal)}`,
          { detectedVersion: rawVal }
        );
      }
      if (rawVal > maxVersion) {
        return createFailureResult(
          'FUTURE_SCHEMA_VERSION',
          `Save ${fieldName} ${rawVal} exceeds supported maximum ${maxVersion}; refusing read/overwrite`,
          { detectedVersion: rawVal }
        );
      }
      if (rawVal < minVersion) {
        return createFailureResult(
          'UNSUPPORTED_SAVE_VERSION',
          `Save ${fieldName} ${rawVal} is below supported minimum ${minVersion}`,
          { detectedVersion: rawVal }
        );
      }
      return { ok: true, value: rawVal };
    }

    if (typeof rawVal === 'string' && /^\d+$/.test(rawVal.trim())) {
      const parsedInt = Number.parseInt(rawVal.trim(), 10);
      return parseSingleVersion(parsedInt, fieldName);
    }

    return createFailureResult(
      'UNSUPPORTED_SAVE_VERSION',
      `Unsupported or unrecognized ${fieldName}: ${JSON.stringify(rawVal)}`,
      { detectedVersion: rawVal }
    );
  };

  let schemaVer = null;
  let legacyVer = null;

  if (hasSchemaVersion && rawPayload.schemaVersion !== undefined) {
    const res = parseSingleVersion(rawPayload.schemaVersion, 'schemaVersion');
    if (!res.ok) return res;
    schemaVer = res.value;
  } else if (hasSchemaVersion && rawPayload.schemaVersion === undefined && !hasVersion) {
    return createFailureResult(
      'UNSUPPORTED_SAVE_VERSION',
      'schemaVersion is explicitly undefined'
    );
  }

  if (hasVersion && rawPayload.version !== undefined) {
    const res = parseSingleVersion(rawPayload.version, 'version');
    if (!res.ok) return res;
    legacyVer = res.value;
  } else if (hasVersion && rawPayload.version === undefined && schemaVer === null) {
    return createFailureResult(
      'UNSUPPORTED_SAVE_VERSION',
      'version is explicitly undefined'
    );
  }

  return {
    ok: true,
    sourceVersion: schemaVer ?? legacyVer ?? 1,
    unversionedLegacy: false,
  };
}

/**
 * Pre-validates that a save payload can be cleanly serialized to JSON without
 * circular references, BigInt/Symbol leaks, throwing getters/toJSON, or
 * Three.js/DOM runtime object leaks.
 */
export function validateSavePayloadSerializability(payload) {
  if (!isPlainObject(payload)) {
    return createFailureResult(
      'VALIDATION_FAILED',
      'Save payload must be a non-null plain object',
      { reason: 'INVALID_PAYLOAD_TYPE' }
    );
  }

  const visiting = new WeakSet();

  function walk(node, path, topLevelKey = null) {
    if (node === null || node === undefined) return null;
    const t = typeof node;
    if (t === 'bigint') {
      return createFailureResult(
        'VALIDATION_FAILED',
        `BigInt value at "${path}" cannot be serialized to JSON`,
        { reason: 'SERIALIZATION_FAILED', path }
      );
    }
    if (t === 'symbol') {
      return createFailureResult(
        'VALIDATION_FAILED',
        `Symbol value at "${path}" cannot be serialized to JSON`,
        { reason: 'SERIALIZATION_FAILED', path }
      );
    }
    if (t !== 'object') return null;

    // Allow live HiddenAffinityEngine instance at its sanctioned top-level key
    if (
      topLevelKey === 'hiddenAffinityEngine' &&
      typeof node.serializeOpaqueBondSnapshot === 'function'
    ) {
      return null;
    }

    if (
      node.isObject3D === true ||
      node.isMesh === true ||
      node.isMaterial === true ||
      node.isTexture === true ||
      node.isBufferGeometry === true ||
      typeof node.nodeType === 'number'
    ) {
      return createFailureResult(
        'VALIDATION_FAILED',
        `Runtime rendering/DOM object leak at "${path}" is forbidden in saves`,
        { reason: 'RUNTIME_OBJECT_LEAK', path }
      );
    }

    if (visiting.has(node)) {
      return createFailureResult(
        'VALIDATION_FAILED',
        `Circular reference detected at "${path}"`,
        { reason: 'CIRCULAR_REFERENCE', path }
      );
    }
    visiting.add(node);

    try {
      if (typeof node.toJSON === 'function') {
        const converted = node.toJSON();
        if (converted !== node) {
          const innerErr = walk(converted, `${path}.toJSON()`);
          if (innerErr) return innerErr;
          return null;
        }
      }

      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i += 1) {
          const innerErr = walk(node[i], `${path}[${i}]`);
          if (innerErr) return innerErr;
        }
        return null;
      }

      for (const key of Object.keys(node)) {
        const val = node[key];
        const childPath = path ? `${path}.${key}` : key;
        const innerErr = walk(val, childPath, path === '' ? key : null);
        if (innerErr) return innerErr;
      }
      return null;
    } catch (err) {
      return createFailureResult(
        'VALIDATION_FAILED',
        `Serialization threw at "${path}": ${err?.message || String(err)}`,
        { reason: 'SERIALIZATION_FAILED', path }
      );
    } finally {
      visiting.delete(node);
    }
  }

  const walkErr = walk(payload, '');
  if (walkErr) return walkErr;

  try {
    JSON.stringify(payload, (key, value) => {
      if (
        key === 'hiddenAffinityEngine' &&
        value &&
        typeof value.serializeOpaqueBondSnapshot === 'function'
      ) {
        return null;
      }
      return value;
    });
  } catch (err) {
    return createFailureResult(
      'VALIDATION_FAILED',
      `JSON serialization failed: ${err?.message || String(err)}`,
      { reason: 'SERIALIZATION_FAILED' }
    );
  }

  return { ok: true };
}

/**
 * Classifies browser/host storage exceptions into canonical SaveErrorCode values.
 */
export function classifyStorageError(err, fallbackCode = 'ATOMIC_WRITE_FAILED') {
  if (!err) {
    return createFailureResult(fallbackCode, 'Storage operation failed');
  }
  const name = String(err.name || '');
  const message = String(err.message || String(err));
  const numCode = Number(err.code);

  if (
    name === 'QuotaExceededError' ||
    name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    numCode === 22 ||
    numCode === 1014 ||
    /quota|storage full|exceeded/i.test(message)
  ) {
    return createFailureResult(
      'STORAGE_QUOTA_EXCEEDED',
      `Storage quota exceeded: ${message}`,
      { recoverable: true }
    );
  }

  if (
    name === 'SecurityError' ||
    /security|denied|disabled|unavailable|not available|private/i.test(message)
  ) {
    return createFailureResult(
      'STORAGE_UNAVAILABLE',
      `Storage unavailable: ${message}`,
      { recoverable: false }
    );
  }

  return createFailureResult(
    fallbackCode,
    `Storage write failed: ${message}`,
    { recoverable: true }
  );
}

/* ============================================================================
 * ISLAND & VESSEL ID MAPPING HELPERS
 * ========================================================================== */

export function mapIslandIdToRuntime(rawIslandId) {
  const key = String(rawIslandId || '').trim();
  if (!key) return '';
  return LEGACY_PLATFORM_TO_RUNTIME_ISLAND_ID[key] || key;
}

export function mapIslandIdToLegacyPlatform(rawIslandId) {
  const key = String(rawIslandId || '').trim();
  if (!key) return '';
  return RUNTIME_TO_LEGACY_PLATFORM_ISLAND_ID[key] || key;
}

export function mapVesselIdToRuntime(rawVesselId) {
  const key = String(rawVesselId || '').trim();
  if (!key) return '';
  return LEGACY_PLATFORM_TO_RUNTIME_VESSEL_ID[key] || key;
}

export function mapVesselIdToLegacyPlatform(rawVesselId) {
  const key = String(rawVesselId || '').trim();
  if (!key) return '';
  return RUNTIME_TO_LEGACY_PLATFORM_VESSEL_ID[key] || key;
}

function areEquivalentIslandIds(a, b) {
  const sa = String(a || '').trim();
  const sb = String(b || '').trim();
  return sa === sb || mapIslandIdToRuntime(sa) === mapIslandIdToRuntime(sb);
}

function areEquivalentVesselIds(a, b) {
  const sa = String(a || '').trim();
  const sb = String(b || '').trim();
  return sa === sb || mapVesselIdToRuntime(sa) === mapVesselIdToRuntime(sb);
}

/* ============================================================================
 * DOMAIN 1: APPEARANCE (v19AppearanceSpec <-> characterFaceMorphAndOrigin)
 * ========================================================================== */

export function adaptV19AppearanceBidirectional(
  rawState = {},
  hero = null,
  conflictCollector = null
) {
  const runtimeRaw = isPlainObject(rawState.v19AppearanceSpec)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.v19AppearanceSpec, {}))
    : isPlainObject(rawState.hero?.v19AppearanceSpec)
      ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.hero.v19AppearanceSpec, {}))
      : null;

  const platformRaw = isPlainObject(rawState.characterFaceMorphAndOrigin)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.characterFaceMorphAndOrigin, {}))
    : null;

  const contractRaw = isPlainObject(rawState.character?.appearanceMorph)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.character.appearanceMorph, {}))
    : isPlainObject(rawState.hero?.appearanceMorph)
      ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.hero.appearanceMorph, {}))
      : null;

  const heroMorph = isPlainObject(hero?.voxelMorph)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(hero.voxelMorph, {}))
    : {};

  // Conflict detection when both runtime and platform fields exist and diverge
  if (runtimeRaw && platformRaw && conflictCollector) {
    const compareKeys = [
      'raceId',
      'subraceId',
      'faceShapeId',
      'hairstyleId',
      'hairColorId',
      'eyeStyleId',
      'facialMarkId',
      'skinToneId',
      'bodyBuild',
      'heightScale',
      'originId',
    ];
    let hasConflict = false;
    for (const k of compareKeys) {
      if (
        runtimeRaw[k] !== undefined &&
        platformRaw[k] !== undefined &&
        runtimeRaw[k] !== platformRaw[k]
      ) {
        hasConflict = true;
        conflictCollector.conflicts.push(
          `appearance.${k}: v19AppearanceSpec=${JSON.stringify(runtimeRaw[k])} vs characterFaceMorphAndOrigin=${JSON.stringify(platformRaw[k])} (kept v19AppearanceSpec)`
        );
      }
    }
    const rtFaction = runtimeRaw.allegianceFactionId ?? runtimeRaw.factionId;
    const plFaction = platformRaw.allegianceFactionId ?? platformRaw.factionId;
    if (rtFaction !== undefined && plFaction !== undefined && rtFaction !== plFaction) {
      hasConflict = true;
      conflictCollector.conflicts.push(
        `appearance.allegianceFactionId: v19AppearanceSpec=${JSON.stringify(rtFaction)} vs characterFaceMorphAndOrigin=${JSON.stringify(plFaction)} (kept v19AppearanceSpec)`
      );
    }
    if (hasConflict) {
      conflictCollector.backups.appearance = {
        v19AppearanceSpec: safeCloneValue(runtimeRaw, {}),
        characterFaceMorphAndOrigin: safeCloneValue(platformRaw, {}),
      };
    }
  }

  // Merge priority: platform base -> contract morph -> runtime spec (wins on overlap)
  const merged = {
    ...(platformRaw || {}),
    ...(contractRaw || {}),
    ...(runtimeRaw || {}),
  };

  const raceId = nonEmptyStringOr(
    merged.raceId ?? rawState.character?.raceId ?? hero?.raceId,
    'human'
  );
  const subraceId =
    merged.subraceId !== undefined
      ? merged.subraceId
        ? String(merged.subraceId)
        : null
      : hero?.subraceId ?? null;
  const classId = nonEmptyStringOr(
    merged.classId ?? rawState.character?.classId ?? hero?.classId,
    'fighter'
  );

  const faceShapeId = pickCatalogIdOrPreserveExplicit(
    FACE_JAW_SHAPES_12,
    merged.faceShapeId ?? heroMorph.faceShapeId,
    0
  );
  const hairstyleId = pickCatalogIdOrPreserveExplicit(
    HAIRSTYLES_20,
    merged.hairstyleId ?? heroMorph.hairstyleId,
    0
  );
  const hairColorId = pickCatalogIdOrPreserveExplicit(
    HAIR_COLORS_16,
    merged.hairColorId ?? heroMorph.hairColorId,
    1
  );
  const eyeStyleId = pickCatalogIdOrPreserveExplicit(
    EYE_STYLES_AND_COLORS_12,
    merged.eyeStyleId ?? heroMorph.eyeStyleId,
    0
  );
  const facialMarkId = pickCatalogIdOrPreserveExplicit(
    FACIAL_MARKS_AND_BEARDS_12,
    merged.facialMarkId ?? heroMorph.facialMarkId,
    0
  );
  const skinToneId = pickCatalogIdOrPreserveExplicit(
    SKIN_TONES_10,
    merged.skinToneId ?? heroMorph.skinToneId,
    2
  );

  const rawBodyBuild =
    merged.bodyBuild ??
    (merged.bodyBuildId ? BODY_BUILD_TO_V19[merged.bodyBuildId] || merged.bodyBuildId : undefined) ??
    heroMorph.bodyBuild;
  const bodyBuild = pickCatalogIdOrPreserveExplicit(BODY_BUILDS_3, rawBodyBuild, 1);
  const bodyBuildId =
    merged.bodyBuildId !== undefined && typeof merged.bodyBuildId === 'string' && merged.bodyBuildId.trim()
      ? merged.bodyBuildId.trim()
      : BODY_BUILD_TO_CONTRACT[bodyBuild] || 'balanced';

  const rawHeight = finiteNumberOr(
    merged.heightScale ?? heroMorph.heightScale,
    HEIGHT_SCALE_DEFAULT
  );
  const heightScale = Number(
    Math.min(HEIGHT_SCALE_MAX, Math.max(HEIGHT_SCALE_MIN, rawHeight)).toFixed(3)
  );

  const rfSrc = {
    ...(isPlainObject(heroMorph.racialFeatures) ? heroMorph.racialFeatures : {}),
    ...(isPlainObject(platformRaw?.racialFeatures) ? platformRaw.racialFeatures : {}),
    ...(isPlainObject(runtimeRaw?.racialFeatures) ? runtimeRaw.racialFeatures : {}),
  };

  const defaultElfEar = raceId.includes('elf') ? 0.72 : 0;
  const defaultBeastEar = raceId.startsWith('beastkin_') ? 0.75 : 0;
  const defaultTail = raceId.startsWith('beastkin_') || raceId === 'tiefling' ? 0.7 : 0;
  const defaultBeard = raceId === 'dwarf' ? 2 : 0;
  const defaultHorn = raceId === 'tiefling' ? 2 : 0;

  const elfEarVal = Number(
    finiteNumberOr(rfSrc.elfEarLength ?? rfSrc.elfEarAngle, defaultElfEar).toFixed(3)
  );
  const beastEarVal = Number(
    finiteNumberOr(rfSrc.beastEarScale ?? rfSrc.beastEarTuft, defaultBeastEar).toFixed(3)
  );
  const tailVal = Number(finiteNumberOr(rfSrc.tailFluffiness, defaultTail).toFixed(3));
  const beardVal = Math.max(
    0,
    Math.min(6, Math.floor(finiteNumberOr(rfSrc.beardRingCount ?? rfSrc.dwarfBeardRings, defaultBeard)))
  );
  const hornVal = Math.max(
    0,
    Math.min(4, Math.floor(finiteNumberOr(rfSrc.hornCurvature ?? rfSrc.hornCrownStyle, defaultHorn)))
  );

  const racialFeatures = {
    ...safeCloneValue(rfSrc, {}),
    elfEarLength: elfEarVal,
    elfEarAngle: Number(finiteNumberOr(rfSrc.elfEarAngle ?? rfSrc.elfEarLength, elfEarVal).toFixed(3)),
    beastEarScale: beastEarVal,
    beastEarTuft: Number(finiteNumberOr(rfSrc.beastEarTuft ?? rfSrc.beastEarScale, beastEarVal).toFixed(3)),
    tailFluffiness: tailVal,
    beardRingCount: beardVal,
    dwarfBeardRings: Math.max(
      0,
      Math.min(6, Math.floor(finiteNumberOr(rfSrc.dwarfBeardRings ?? rfSrc.beardRingCount, beardVal)))
    ),
    hornCurvature: hornVal,
    hornCrownStyle: Math.max(
      0,
      Math.min(4, Math.floor(finiteNumberOr(rfSrc.hornCrownStyle ?? rfSrc.hornCurvature, hornVal)))
    ),
  };

  const mappedLegacyOrigin =
    LEGACY_BACKGROUND_TO_V19_ORIGIN[String(hero?.backgroundId || '').toLowerCase()] ||
    'origin_border_hunter';
  const rawOriginId =
    merged.originId ??
    merged.originBackgroundId ??
    rawState.character?.originId ??
    hero?.originId ??
    hero?.originBackgroundId ??
    mappedLegacyOrigin;
  const originId = pickCatalogIdOrPreserveExplicit(ORIGIN_BACKGROUNDS_8, rawOriginId, 0);
  const originMeta =
    ORIGIN_BACKGROUNDS_8.find((o) => o.id === originId) || ORIGIN_BACKGROUNDS_8[0];

  const rawAllegianceId =
    merged.allegianceFactionId ??
    merged.factionId ??
    rawState.character?.allegianceFactionId ??
    hero?.allegianceFactionId ??
    'faction_dawncrown_realm';
  const allegianceFactionId = pickCatalogIdOrPreserveExplicit(
    STARTING_ALLEGIANCE_FACTIONS_6,
    rawAllegianceId,
    0
  );
  const factionMeta =
    STARTING_ALLEGIANCE_FACTIONS_6.find((f) => f.id === allegianceFactionId) ||
    STARTING_ALLEGIANCE_FACTIONS_6[0];

  const abilityKeys = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
  const rawBase = isPlainObject(merged.baseAbilities) ? merged.baseAbilities : null;
  const rawBonuses = isPlainObject(merged.racialAbilityBonuses)
    ? merged.racialAbilityBonuses
    : null;
  const rawFinal = isPlainObject(merged.finalAbilities)
    ? merged.finalAbilities
    : isPlainObject(hero?.abilities)
      ? hero.abilities
      : { STR: 14, DEX: 14, CON: 14, INT: 12, WIS: 12, CHA: 10 };

  const baseAbilities = {};
  const racialAbilityBonuses = {};
  const finalAbilities = {};
  for (const k of abilityKeys) {
    const fin = Math.min(30, Math.max(1, Math.round(finiteNumberOr(rawFinal[k], 12))));
    const bon = Math.min(
      6,
      Math.max(
        0,
        Math.round(
          finiteNumberOr(
            rawBonuses?.[k],
            rawBase ? fin - finiteNumberOr(rawBase[k], fin) : 0
          )
        )
      )
    );
    const bas =
      rawBase && Number.isFinite(Number(rawBase[k]))
        ? Math.min(30, Math.max(1, Math.round(Number(rawBase[k]))))
        : Math.min(30, Math.max(1, fin - bon));
    baseAbilities[k] = bas;
    racialAbilityBonuses[k] = bon;
    finalAbilities[k] = fin;
  }

  const abilityMode =
    merged.abilityMode === 'standard_array' ? 'standard_array' : 'point_buy_27';
  const pointBuyBudget = 27;
  const spentPoints = Math.min(27, Math.max(0, Math.round(finiteNumberOr(merged.spentPoints, 27))));

  const morphHash = nonEmptyStringOr(
    merged.morphHash,
    computeStableHexHash(
      `${raceId}|${faceShapeId}|${hairstyleId}|${hairColorId}|${eyeStyleId}|${facialMarkId}|${skinToneId}|${bodyBuild}|${heightScale}`
    )
  );

  const characterFaceMorphAndOrigin = {
    ...safeCloneValue(merged, {}),
    schemaRev: 19,
    raceId,
    subraceId,
    classId,
    faceShapeId,
    hairstyleId,
    hairColorId,
    eyeStyleId,
    facialMarkId,
    skinToneId,
    bodyBuild,
    bodyBuildId,
    heightScale,
    morphHash,
    racialFeatures,
    abilityMode,
    pointBuyBudget,
    spentPoints,
    baseAbilities,
    racialAbilityBonuses,
    finalAbilities,
    originId,
    originTitleZh: nonEmptyStringOr(merged.originTitleZh, originMeta.fullNameZh),
    allegianceFactionId,
    factionId: allegianceFactionId,
    allegianceFactionNameZh: nonEmptyStringOr(
      merged.allegianceFactionNameZh,
      factionMeta.fullNameZh
    ),
    startingSettlementId: nonEmptyStringOr(
      merged.startingSettlementId,
      factionMeta.startingSettlementId
    ),
  };

  // Runtime spec expected by src/main.js (party[0].v19AppearanceSpec & applyV19AppearanceFashionAndInstrumentToRig3D)
  const v19AppearanceSpec = {
    ...safeCloneValue(merged, {}),
    raceId,
    subraceId,
    faceShapeId,
    hairstyleId,
    hairColorId,
    eyeStyleId,
    facialMarkId,
    skinToneId,
    bodyBuild,
    bodyBuildId,
    heightScale,
    morphHash,
    originId,
    factionId: allegianceFactionId,
    allegianceFactionId,
    racialFeatures: safeCloneValue(racialFeatures, {}),
  };

  return {
    characterFaceMorphAndOrigin,
    v19AppearanceSpec,
    hasExplicitSource: Boolean(runtimeRaw || platformRaw || contractRaw),
  };
}

/* ============================================================================
 * DOMAIN 2: WARDROBE (v19WardrobeState <-> wardrobeFashionAndDyes)
 * ========================================================================== */

export function adaptV19WardrobeBidirectional(
  rawState = {},
  faceOrigin = null,
  conflictCollector = null
) {
  const runtimeRaw = isPlainObject(rawState.v19WardrobeState)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.v19WardrobeState, {}))
    : null;
  const platformRaw = isPlainObject(rawState.wardrobeFashionAndDyes)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.wardrobeFashionAndDyes, {}))
    : null;
  const contractRaw = isPlainObject(rawState.systems?.wardrobe)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.systems.wardrobe, {}))
    : null;

  // Conflict detection when both runtime and platform fields exist and diverge
  if (runtimeRaw && platformRaw && conflictCollector) {
    const conflicts = [];
    const rtGarments = Array.isArray(runtimeRaw.ownedGarments)
      ? runtimeRaw.ownedGarments.map((g) => `${g?.uid || ''}:${g?.garmentId || g?.id || ''}:${g?.primaryDyeId || ''}:${g?.accentDyeId || ''}`).sort()
      : null;
    const plGarments = Array.isArray(platformRaw.ownedGarments)
      ? platformRaw.ownedGarments.map((g) => `${g?.uid || ''}:${g?.garmentId || g?.id || ''}:${g?.primaryDyeId || ''}:${g?.accentDyeId || ''}`).sort()
      : null;
    if (rtGarments && plGarments && JSON.stringify(rtGarments) !== JSON.stringify(plGarments)) {
      conflicts.push(
        `wardrobe.ownedGarments: v19WardrobeState(${rtGarments.length}) differs from wardrobeFashionAndDyes(${plGarments.length}) (kept v19WardrobeState)`
      );
    }

    const rtPlayerSlots = isPlainObject(runtimeRaw.equippedByActor?.player)
      ? runtimeRaw.equippedByActor.player
      : null;
    const plPlayerSlots = isPlainObject(platformRaw.equippedSlots7)
      ? platformRaw.equippedSlots7
      : isPlainObject(platformRaw.equippedSlots)
        ? platformRaw.equippedSlots
        : isPlainObject(platformRaw.equippedByActor?.player)
          ? platformRaw.equippedByActor.player
          : null;
    if (rtPlayerSlots && plPlayerSlots) {
      for (const slotId of FASHION_SLOT_IDS) {
        const a = rtPlayerSlots[slotId] ?? null;
        const b = plPlayerSlots[slotId] ?? null;
        if (a !== b) {
          conflicts.push(
            `wardrobe.equipped.${slotId}: v19WardrobeState=${JSON.stringify(a)} vs wardrobeFashionAndDyes=${JSON.stringify(b)} (kept v19WardrobeState)`
          );
        }
      }
    }

    const rtDyes = isPlainObject(runtimeRaw.dyeInventory) ? runtimeRaw.dyeInventory : null;
    const plDyes = isPlainObject(platformRaw.dyeInventory)
      ? platformRaw.dyeInventory
      : isPlainObject(platformRaw.dyePasteInventory)
        ? platformRaw.dyePasteInventory
        : null;
    if (rtDyes && plDyes) {
      const allDyeKeys = new Set([...Object.keys(rtDyes), ...Object.keys(plDyes)]);
      for (const dk of allDyeKeys) {
        if (
          Object.prototype.hasOwnProperty.call(rtDyes, dk) &&
          Object.prototype.hasOwnProperty.call(plDyes, dk) &&
          Number(rtDyes[dk]) !== Number(plDyes[dk])
        ) {
          conflicts.push(
            `wardrobe.dyeInventory.${dk}: v19WardrobeState=${rtDyes[dk]} vs wardrobeFashionAndDyes=${plDyes[dk]} (kept v19WardrobeState)`
          );
        }
      }
    }

    if (conflicts.length > 0) {
      conflictCollector.conflicts.push(...conflicts);
      conflictCollector.backups.wardrobe = {
        v19WardrobeState: safeCloneValue(runtimeRaw, {}),
        wardrobeFashionAndDyes: safeCloneValue(platformRaw, {}),
      };
    }
  }

  const hasExplicit = Boolean(runtimeRaw || platformRaw || contractRaw);
  const src = {
    ...(platformRaw || {}),
    ...(contractRaw || {}),
    ...(runtimeRaw || {}),
  };

  let ownedGarments = [];
  if (Array.isArray(src.ownedGarments)) {
    ownedGarments = src.ownedGarments
      .filter((g) => isPlainObject(g) && (g.garmentId || g.id))
      .map((g, idx) => {
        const garmentId = String(g.garmentId || g.id);
        const bp = getFashionGarmentById(garmentId);
        const slot = nonEmptyStringOr(g.slot, bp?.slot || 'upper_outfit');
        const primaryDyeId = resolveDyeIdOrPreserveExplicit(
          g.primaryDyeId ?? bp?.defaultPrimaryDye,
          'dye_raw_flax_oat'
        );
        const accentDyeId = resolveDyeIdOrPreserveExplicit(
          g.accentDyeId ?? bp?.defaultAccentDye,
          'dye_oak_bark_tan'
        );
        return {
          ...safeCloneValue(g, {}),
          uid: nonEmptyStringOr(g.uid, `fash_${idx + 1}_${garmentId}`),
          garmentId,
          slot,
          primaryDyeId,
          accentDyeId,
          acquiredVia: nonEmptyStringOr(g.acquiredVia, 'starter_wayfarer_kit'),
          acquiredTimestamp: finiteNumberOr(g.acquiredTimestamp, 1735689600000),
        };
      });
  } else if (!hasExplicit) {
    const originKey = faceOrigin?.originId || 'origin_border_hunter';
    const presetIds =
      ORIGIN_STARTER_OUTFIT_PRESETS_V19[originKey] ||
      ORIGIN_STARTER_OUTFIT_PRESETS_V19.origin_border_hunter;
    ownedGarments = presetIds.map((gid, idx) => {
      const bp = getFashionGarmentById(gid);
      return {
        uid: `fash_${idx + 1}_${gid}`,
        garmentId: gid,
        nameZh: bp?.nameZh || gid,
        slot: bp?.slot || 'upper_outfit',
        collectionId: bp?.collectionId || 'commoner_artisan_wayfarer',
        primaryDyeId: resolveDyeIdOrPreserveExplicit(
          bp?.defaultPrimaryDye,
          'dye_raw_flax_oat'
        ),
        accentDyeId: resolveDyeIdOrPreserveExplicit(
          bp?.defaultAccentDye,
          'dye_oak_bark_tan'
        ),
        acquiredVia: 'legacy_origin_civilian_kit',
        acquiredTimestamp: 1735689600000,
      };
    });
  }

  const unlockedSet = new Set(uniqueStringList(src.unlockedGarmentIds || []));
  for (const inst of ownedGarments) {
    unlockedSet.add(inst.garmentId);
  }
  const unlockedGarmentIds = Array.from(unlockedSet);

  // Runtime equippedByActor.player takes precedence if runtimeRaw provided it;
  // otherwise platform equippedSlots7 / equippedByActor.player.
  const rawPlayerSlots =
    (isPlainObject(runtimeRaw?.equippedByActor?.player) && runtimeRaw.equippedByActor.player) ||
    (isPlainObject(runtimeRaw?.equippedSlots7) && runtimeRaw.equippedSlots7) ||
    (isPlainObject(src.equippedSlots7) && src.equippedSlots7) ||
    (isPlainObject(src.equippedByActor?.player) && src.equippedByActor.player) ||
    null;

  const equippedSlots7 = {};
  for (const slotId of FASHION_SLOT_IDS) {
    if (rawPlayerSlots && Object.prototype.hasOwnProperty.call(rawPlayerSlots, slotId)) {
      equippedSlots7[slotId] = rawPlayerSlots[slotId] ? String(rawPlayerSlots[slotId]) : null;
    } else if (!hasExplicit) {
      const starterHit = ownedGarments.find((g) => g.slot === slotId);
      equippedSlots7[slotId] = starterHit ? starterHit.uid : null;
    } else {
      equippedSlots7[slotId] = null;
    }
  }

  const rawEquippedByActor = isPlainObject(src.equippedByActor)
    ? safeCloneValue(src.equippedByActor, {})
    : {};
  const equippedByActor = {};
  for (const [actorId, actorSlots] of Object.entries(rawEquippedByActor)) {
    if (!isPlainObject(actorSlots)) continue;
    const cleanSlots = {};
    for (const slotId of FASHION_SLOT_IDS) {
      cleanSlots[slotId] = actorSlots[slotId] ? String(actorSlots[slotId]) : null;
    }
    equippedByActor[actorId] = cleanSlots;
  }
  equippedByActor.player = { ...equippedSlots7 };

  const garmentDyeOverrides = {};
  const rawOverrides = isPlainObject(src.garmentDyeOverrides)
    ? src.garmentDyeOverrides
    : {};
  for (const inst of ownedGarments) {
    garmentDyeOverrides[inst.uid] = {
      primaryDyeId: inst.primaryDyeId,
      accentDyeId: inst.accentDyeId,
    };
  }
  for (const [k, ov] of Object.entries(rawOverrides)) {
    if (isPlainObject(ov)) {
      garmentDyeOverrides[k] = {
        primaryDyeId: resolveDyeIdOrPreserveExplicit(ov.primaryDyeId, 'dye_raw_flax_oat'),
        accentDyeId: resolveDyeIdOrPreserveExplicit(ov.accentDyeId, 'dye_oak_bark_tan'),
      };
    }
  }

  // Strictly respect explicit empty dyeInventory ({}) and explicit 0 quantities
  const rawDyes =
    (isPlainObject(runtimeRaw?.dyeInventory) && runtimeRaw.dyeInventory) ||
    (isPlainObject(runtimeRaw?.dyePasteInventory) && runtimeRaw.dyePasteInventory) ||
    (isPlainObject(src.dyeInventory) && src.dyeInventory) ||
    (isPlainObject(src.dyePasteInventory) && src.dyePasteInventory) ||
    null;

  const dyePasteInventory = {};
  if (rawDyes) {
    for (const [dyeId, qty] of Object.entries(rawDyes)) {
      const n = Math.max(0, Math.floor(finiteNumberOr(qty, 0)));
      dyePasteInventory[dyeId] = n;
    }
  } else if (!hasExplicit) {
    dyePasteInventory.dye_woad_indigo = 2;
    dyePasteInventory.dye_madder_crimson = 2;
    dyePasteInventory.dye_marigold_warm_yellow = 2;
  }

  const outfitLookbookPresets = Array.isArray(src.outfitLookbookPresets)
    ? src.outfitLookbookPresets
        .filter((p) => isPlainObject(p))
        .map((p) => ({
          ...safeCloneValue(p, {}),
          slots: isPlainObject(p.slots) ? safeCloneValue(p.slots, {}) : {},
        }))
    : [];

  const completedMilestones = uniqueStringList(src.completedMilestones || []);
  const uidCounter = Math.max(
    1,
    Math.floor(finiteNumberOr(src.uidCounter, ownedGarments.length + 1))
  );
  const versionTag = nonEmptyStringOr(src.version, 'V19-R7-01');

  const wardrobeFashionAndDyes = {
    ...safeCloneValue(src, {}),
    schemaRev: 19,
    version: versionTag,
    uidCounter,
    unlockedGarmentIds,
    ownedGarments,
    equippedSlots7,
    equippedByActor,
    garmentDyeOverrides,
    dyePasteInventory,
    dyeInventory: { ...dyePasteInventory },
    outfitLookbookPresets,
    completedMilestones,
  };

  // Exact runtime shape expected by WardrobeFashionAndDyeSystem3D.deserializeWardrobeState
  const v19WardrobeState = {
    ...safeCloneValue(runtimeRaw || src, {}),
    version: versionTag,
    uidCounter,
    ownedGarments: safeCloneValue(ownedGarments, []),
    dyeInventory: { ...dyePasteInventory },
    equippedByActor: safeCloneValue(equippedByActor, { player: { ...equippedSlots7 } }),
    outfitLookbookPresets: safeCloneValue(outfitLookbookPresets, []),
    completedMilestones: [...completedMilestones],
  };
  // Keep runtime object free of platform-only duplicate wrapper keys if not originally present
  if (!runtimeRaw || !Object.prototype.hasOwnProperty.call(runtimeRaw, 'schemaRev')) {
    delete v19WardrobeState.schemaRev;
  }

  return {
    wardrobeFashionAndDyes,
    v19WardrobeState,
    hasExplicitSource: hasExplicit,
  };
}

/* ============================================================================
 * DOMAIN 3: MARITIME (v19MaritimeState <-> maritimeSeafaringState)
 * ========================================================================== */

function normalizeRuntimeActiveVessel(rawVessel, fallbackCoords = null) {
  if (!isPlainObject(rawVessel)) return null;
  const archetypeId = nonEmptyStringOr(
    rawVessel.archetypeId ?? mapVesselIdToRuntime(rawVessel.vesselClassId),
    'coastal_wooden_skiff'
  );
  return {
    ...safeCloneValue(rawVessel, {}),
    instanceId: nonEmptyStringOr(
      rawVessel.instanceId ?? rawVessel.vesselUid,
      `vessel_${archetypeId}_1`
    ),
    archetypeId,
    mooredHarborId:
      rawVessel.mooredHarborId !== undefined
        ? rawVessel.mooredHarborId
          ? String(rawVessel.mooredHarborId)
          : null
        : null,
    anchoredIslandId:
      rawVessel.anchoredIslandId !== undefined
        ? rawVessel.anchoredIslandId
          ? mapIslandIdToRuntime(rawVessel.anchoredIslandId)
          : null
        : null,
    isAnchored: Boolean(rawVessel.isAnchored ?? false),
    x: Number(
      finiteNumberOr(
        rawVessel.x ?? rawVessel.oceanCoords?.worldX ?? fallbackCoords?.worldX,
        0
      ).toFixed(3)
    ),
    y: Number(finiteNumberOr(rawVessel.y, 3.8).toFixed(3)),
    z: Number(
      finiteNumberOr(
        rawVessel.z ?? rawVessel.oceanCoords?.worldZ ?? fallbackCoords?.worldZ,
        0
      ).toFixed(3)
    ),
    headingYaw: Number(
      finiteNumberOr(
        rawVessel.headingYaw ?? rawVessel.oceanCoords?.headingRad ?? fallbackCoords?.headingRad,
        0
      ).toFixed(4)
    ),
    hullHp: Math.max(0, finiteNumberOr(rawVessel.hullHp, 100)),
    freshWaterUnits: Math.max(0, finiteNumberOr(rawVessel.freshWaterUnits, 10)),
    lemonRationUnits: Math.max(0, finiteNumberOr(rawVessel.lemonRationUnits, 10)),
    steamCoalUnits: Math.max(0, finiteNumberOr(rawVessel.steamCoalUnits, 0)),
    cargoItems: Array.isArray(rawVessel.cargoItems)
      ? rawVessel.cargoItems.map((c) => safeCloneValue(c, c))
      : Array.isArray(rawVessel.holdCargoCrates)
        ? rawVessel.holdCargoCrates.map((c) => ({
            ...safeCloneValue(c, {}),
            itemId: nonEmptyStringOr(c?.itemId ?? c?.commodityId, 'spiced_tea_chest'),
            quantity: Math.max(0, Math.floor(finiteNumberOr(c?.quantity, 0))),
          }))
        : [],
    fishCatchItems: Array.isArray(rawVessel.fishCatchItems)
      ? rawVessel.fishCatchItems.map((f) => safeCloneValue(f, f))
      : [],
    distanceSailedM: Math.max(0, finiteNumberOr(rawVessel.distanceSailedM, 0)),
  };
}

function normalizePlatformVesselRecord(v, idx = 0) {
  const rawClassId = nonEmptyStringOr(
    v.vesselClassId ?? mapVesselIdToLegacyPlatform(v.archetypeId),
    'coastal_wooden_skiff'
  );
  const rawCoords = isPlainObject(v.oceanCoords) ? v.oceanCoords : {};
  const rawCrates = Array.isArray(v.holdCargoCrates)
    ? v.holdCargoCrates
    : Array.isArray(v.cargoItems)
      ? v.cargoItems
      : [];

  const holdCargoCrates = rawCrates
    .filter((c) => isPlainObject(c))
    .map((c, cIdx) => ({
      ...safeCloneValue(c, {}),
      crateId: nonEmptyStringOr(c.crateId, `crate_${idx + 1}_${cIdx + 1}`),
      commodityId: nonEmptyStringOr(c.commodityId ?? c.itemId, 'spiced_tea_chest'),
      quantity: Math.max(0, Math.floor(finiteNumberOr(c.quantity, 0))),
      weightKg: Math.max(0, Number(finiteNumberOr(c.weightKg, 25).toFixed(2))),
    }));

  return {
    ...safeCloneValue(v, {}),
    vesselUid: nonEmptyStringOr(v.vesselUid ?? v.instanceId, `ship_${idx + 1}`),
    vesselClassId: rawClassId,
    archetypeId: nonEmptyStringOr(v.archetypeId, mapVesselIdToRuntime(rawClassId)),
    vesselNameZh: nonEmptyStringOr(v.vesselNameZh, '白鸥远航号'),
    ownershipKind: v.ownershipKind === 'chartered' ? 'chartered' : 'owned',
    charterExpiryDay:
      v.charterExpiryDay !== undefined && v.charterExpiryDay !== null
        ? Math.max(0, Math.floor(finiteNumberOr(v.charterExpiryDay, 1)))
        : null,
    mooredHarborId:
      v.mooredHarborId !== undefined
        ? v.mooredHarborId
          ? String(v.mooredHarborId)
          : null
        : null,
    oceanCoords: {
      ...safeCloneValue(rawCoords, {}),
      worldX: Number(finiteNumberOr(rawCoords.worldX ?? v.x, 0).toFixed(2)),
      worldZ: Number(finiteNumberOr(rawCoords.worldZ ?? v.z, 0).toFixed(2)),
      longitudeDeg: Number(finiteNumberOr(rawCoords.longitudeDeg, 122.45).toFixed(4)),
      latitudeDeg: Number(finiteNumberOr(rawCoords.latitudeDeg, 28.6).toFixed(4)),
      headingRad: Number(finiteNumberOr(rawCoords.headingRad ?? v.headingYaw, 0).toFixed(4)),
    },
    holdCargoCrates,
  };
}

export function adaptV19MaritimeBidirectional(
  rawState = {},
  conflictCollector = null
) {
  const runtimeRaw = isPlainObject(rawState.v19MaritimeState)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.v19MaritimeState, {}))
    : null;
  const platformRaw = isPlainObject(rawState.maritimeSeafaringState)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.maritimeSeafaringState, {}))
    : null;
  const contractRaw = isPlainObject(rawState.systems?.maritime)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.systems.maritime, {}))
    : null;

  // Conflict detection when both runtime and platform fields exist and diverge semantically
  if (runtimeRaw && platformRaw && conflictCollector) {
    const conflicts = [];
    const rtIslands = Array.isArray(runtimeRaw.discoveredIslandIds)
      ? runtimeRaw.discoveredIslandIds.map(mapIslandIdToRuntime).sort()
      : null;
    const rawPlIslands = Array.isArray(platformRaw.discoveredOffshoreIslandIds)
      ? platformRaw.discoveredOffshoreIslandIds
      : Array.isArray(platformRaw.discoveredOffshoreIslands)
        ? platformRaw.discoveredOffshoreIslands
        : null;
    const plIslands = rawPlIslands ? rawPlIslands.map(mapIslandIdToRuntime).sort() : null;
    if (rtIslands && plIslands && JSON.stringify(rtIslands) !== JSON.stringify(plIslands)) {
      conflicts.push(
        `maritime.discoveredIslands: v19MaritimeState=${JSON.stringify(rtIslands)} vs maritimeSeafaringState=${JSON.stringify(plIslands)} (kept v19MaritimeState)`
      );
    }

    const rtStatusMapped =
      MARITIME_MODE_RUNTIME_TO_PLATFORM[runtimeRaw.sailingMode] || null;
    if (
      rtStatusMapped &&
      platformRaw.navigationStatus &&
      rtStatusMapped !== platformRaw.navigationStatus
    ) {
      conflicts.push(
        `maritime.navigationStatus: v19MaritimeState.sailingMode=${JSON.stringify(runtimeRaw.sailingMode)} vs maritimeSeafaringState.navigationStatus=${JSON.stringify(platformRaw.navigationStatus)} (kept v19MaritimeState)`
      );
    }

    const rtActiveArch = runtimeRaw.activeVessel?.archetypeId || null;
    const plActiveRec =
      Array.isArray(platformRaw.ownedOrCharteredVessels) && platformRaw.activeVesselUid
        ? platformRaw.ownedOrCharteredVessels.find(
            (v) => v?.vesselUid === platformRaw.activeVesselUid
          )
        : null;
    const plActiveArch = plActiveRec
      ? plActiveRec.archetypeId || mapVesselIdToRuntime(plActiveRec.vesselClassId)
      : null;
    if (rtActiveArch && plActiveArch && !areEquivalentVesselIds(rtActiveArch, plActiveArch)) {
      conflicts.push(
        `maritime.activeVessel: v19MaritimeState=${JSON.stringify(rtActiveArch)} vs maritimeSeafaringState=${JSON.stringify(plActiveArch)} (kept v19MaritimeState)`
      );
    }

    if (conflicts.length > 0) {
      conflictCollector.conflicts.push(...conflicts);
      conflictCollector.backups.maritime = {
        v19MaritimeState: safeCloneValue(runtimeRaw, {}),
        maritimeSeafaringState: safeCloneValue(platformRaw, {}),
      };
    }
  }

  const hasExplicit = Boolean(runtimeRaw || platformRaw || contractRaw);
  const src = {
    ...(platformRaw || {}),
    ...(contractRaw || {}),
    ...(runtimeRaw || {}),
  };

  // 1. Resolve discovered islands cleanly across both schemas
  let runtimeDiscoveredIslands = [];
  let platformDiscoveredIslands = [];
  if (runtimeRaw && Array.isArray(runtimeRaw.discoveredIslandIds)) {
    runtimeDiscoveredIslands = uniqueStringList(runtimeRaw.discoveredIslandIds);
    platformDiscoveredIslands = [...runtimeDiscoveredIslands];
  } else if (contractRaw && Array.isArray(contractRaw.discoveredIslandIds)) {
    runtimeDiscoveredIslands = uniqueStringList(contractRaw.discoveredIslandIds);
    platformDiscoveredIslands = [...runtimeDiscoveredIslands];
  } else if (platformRaw && Array.isArray(platformRaw.discoveredOffshoreIslandIds)) {
    platformDiscoveredIslands = uniqueStringList(platformRaw.discoveredOffshoreIslandIds);
    runtimeDiscoveredIslands = uniqueStringList(
      platformDiscoveredIslands.map(mapIslandIdToRuntime)
    );
  }

  // 2. Resolve sailingMode <-> navigationStatus
  let sailingMode = 'ashore';
  let navigationStatus = 'moored_in_port';
  if (runtimeRaw && typeof runtimeRaw.sailingMode === 'string' && runtimeRaw.sailingMode.trim()) {
    sailingMode = runtimeRaw.sailingMode.trim();
    navigationStatus =
      MARITIME_MODE_RUNTIME_TO_PLATFORM[sailingMode] ||
      (typeof platformRaw?.navigationStatus === 'string'
        ? platformRaw.navigationStatus
        : 'moored_in_port');
  } else if (
    contractRaw &&
    typeof contractRaw.sailingMode === 'string' &&
    contractRaw.sailingMode.trim()
  ) {
    sailingMode = contractRaw.sailingMode.trim();
    navigationStatus = MARITIME_MODE_RUNTIME_TO_PLATFORM[sailingMode] || 'moored_in_port';
  } else if (
    platformRaw &&
    typeof platformRaw.navigationStatus === 'string' &&
    ['moored_in_port', 'at_open_sea', 'anchored_off_island'].includes(
      platformRaw.navigationStatus
    )
  ) {
    navigationStatus = platformRaw.navigationStatus;
    sailingMode = MARITIME_MODE_PLATFORM_TO_RUNTIME[navigationStatus] || 'ashore';
  }

  // 3. Resolve vessels & activeVessel
  let ownedOrCharteredVessels = [];
  let ownedVesselIds = [];
  let activeRental = null;
  let activeVessel = null;

  if (runtimeRaw || (contractRaw && (Array.isArray(contractRaw.ownedVesselIds) || contractRaw.activeVessel !== undefined))) {
    const rtSource = runtimeRaw || contractRaw;
    ownedVesselIds = Array.isArray(rtSource.ownedVesselIds)
      ? uniqueStringList(rtSource.ownedVesselIds)
      : [];
    activeRental = isPlainObject(rtSource.activeRental)
      ? safeCloneValue(rtSource.activeRental, null)
      : null;
    activeVessel = isPlainObject(rtSource.activeVessel)
      ? normalizeRuntimeActiveVessel(rtSource.activeVessel, platformRaw?.openSeaCoordinates)
      : null;

    // Build platform ownedOrCharteredVessels projection from runtime truth
    const projected = [];
    const seenIds = new Set();

    if (activeVessel) {
      const existingPlatformMatch = Array.isArray(platformRaw?.ownedOrCharteredVessels)
        ? platformRaw.ownedOrCharteredVessels.find(
            (pv) =>
              pv &&
              (pv.vesselUid === activeVessel.instanceId ||
                areEquivalentVesselIds(pv.archetypeId || pv.vesselClassId, activeVessel.archetypeId))
          )
        : null;
      const isRented = Boolean(
        activeRental &&
          (activeRental.vesselInstanceId === activeVessel.instanceId ||
            (!ownedVesselIds.includes(activeVessel.archetypeId) &&
              activeRental.archetypeId === activeVessel.archetypeId))
      );
      projected.push(
        normalizePlatformVesselRecord(
          {
            ...(existingPlatformMatch ? safeCloneValue(existingPlatformMatch, {}) : {}),
            vesselUid: activeVessel.instanceId,
            vesselClassId:
              existingPlatformMatch?.vesselClassId ||
              mapVesselIdToLegacyPlatform(activeVessel.archetypeId),
            archetypeId: activeVessel.archetypeId,
            ownershipKind: isRented ? 'chartered' : 'owned',
            mooredHarborId: activeVessel.mooredHarborId,
            oceanCoords: {
              ...(existingPlatformMatch?.oceanCoords
                ? safeCloneValue(existingPlatformMatch.oceanCoords, {})
                : {}),
              worldX: activeVessel.x,
              worldZ: activeVessel.z,
              headingRad: activeVessel.headingYaw,
            },
            holdCargoCrates: activeVessel.cargoItems,
          },
          0
        )
      );
      seenIds.add(activeVessel.archetypeId);
    }

    ownedVesselIds.forEach((archId, idx) => {
      if (seenIds.has(archId)) return;
      seenIds.add(archId);
      const existingPlatformMatch = Array.isArray(platformRaw?.ownedOrCharteredVessels)
        ? platformRaw.ownedOrCharteredVessels.find(
            (pv) =>
              pv &&
              areEquivalentVesselIds(pv.archetypeId || pv.vesselClassId, archId)
          )
        : null;
      projected.push(
        normalizePlatformVesselRecord(
          {
            ...(existingPlatformMatch ? safeCloneValue(existingPlatformMatch, {}) : {}),
            vesselUid: existingPlatformMatch?.vesselUid || `vessel_${archId}_${idx + 1}`,
            vesselClassId:
              existingPlatformMatch?.vesselClassId || mapVesselIdToLegacyPlatform(archId),
            archetypeId: archId,
            ownershipKind: 'owned',
            mooredHarborId:
              existingPlatformMatch?.mooredHarborId ?? platformRaw?.currentHarborId ?? null,
          },
          projected.length
        )
      );
    });

    if (activeRental && activeRental.archetypeId && !seenIds.has(activeRental.archetypeId)) {
      projected.push(
        normalizePlatformVesselRecord(
          {
            vesselUid: nonEmptyStringOr(
              activeRental.vesselInstanceId,
              `rental_${activeRental.archetypeId}`
            ),
            vesselClassId: mapVesselIdToLegacyPlatform(activeRental.archetypeId),
            archetypeId: activeRental.archetypeId,
            ownershipKind: 'chartered',
            mooredHarborId: activeRental.originHarborId ?? null,
          },
          projected.length
        )
      );
    }

    ownedOrCharteredVessels = projected;
  } else if (platformRaw) {
    ownedOrCharteredVessels = Array.isArray(platformRaw.ownedOrCharteredVessels)
      ? platformRaw.ownedOrCharteredVessels
          .filter((v) => isPlainObject(v))
          .map((v, idx) => normalizePlatformVesselRecord(v, idx))
      : [];

    ownedVesselIds = uniqueStringList(
      ownedOrCharteredVessels
        .filter((v) => v.ownershipKind !== 'chartered')
        .map((v) => v.archetypeId || mapVesselIdToRuntime(v.vesselClassId))
    );

    const activePlatformRec =
      platformRaw.activeVesselUid !== undefined
        ? platformRaw.activeVesselUid
          ? ownedOrCharteredVessels.find((v) => v.vesselUid === platformRaw.activeVesselUid) ||
            null
          : null
        : ownedOrCharteredVessels[0] || null;

    if (activePlatformRec) {
      if (activePlatformRec.ownershipKind === 'chartered') {
        activeRental = {
          vesselInstanceId: activePlatformRec.vesselUid,
          archetypeId:
            activePlatformRec.archetypeId ||
            mapVesselIdToRuntime(activePlatformRec.vesselClassId),
          originHarborId: activePlatformRec.mooredHarborId ?? platformRaw.currentHarborId ?? null,
          feePaidGold: finiteNumberOr(activePlatformRec.feePaidGold, 0),
          charterExpiryDay: activePlatformRec.charterExpiryDay ?? null,
        };
      }
      activeVessel = normalizeRuntimeActiveVessel(
        {
          instanceId: activePlatformRec.vesselUid,
          archetypeId:
            activePlatformRec.archetypeId ||
            mapVesselIdToRuntime(activePlatformRec.vesselClassId),
          mooredHarborId: activePlatformRec.mooredHarborId,
          anchoredIslandId: activePlatformRec.anchoredIslandId ?? null,
          isAnchored:
            activePlatformRec.isAnchored !== undefined
              ? Boolean(activePlatformRec.isAnchored)
              : navigationStatus === 'anchored_off_island',
          x: activePlatformRec.oceanCoords?.worldX ?? platformRaw.openSeaCoordinates?.worldX ?? 0,
          y: activePlatformRec.y ?? 3.8,
          z: activePlatformRec.oceanCoords?.worldZ ?? platformRaw.openSeaCoordinates?.worldZ ?? 0,
          headingYaw:
            activePlatformRec.oceanCoords?.headingRad ??
            platformRaw.openSeaCoordinates?.headingRad ??
            0,
          hullHp: activePlatformRec.hullHp ?? 100,
          freshWaterUnits: activePlatformRec.freshWaterUnits ?? 10,
          lemonRationUnits: activePlatformRec.lemonRationUnits ?? 10,
          steamCoalUnits: activePlatformRec.steamCoalUnits ?? 0,
          cargoItems: activePlatformRec.holdCargoCrates,
          fishCatchItems: activePlatformRec.fishCatchItems ?? [],
          distanceSailedM: activePlatformRec.distanceSailedM ?? 0,
        },
        platformRaw.openSeaCoordinates
      );
    }
  }

  // 4. Open sea coordinates & cargo hold manifest
  const rawSeaPos = isPlainObject(platformRaw?.openSeaCoordinates)
    ? platformRaw.openSeaCoordinates
    : null;
  const openSeaCoordinates = activeVessel
    ? {
        ...(rawSeaPos ? safeCloneValue(rawSeaPos, {}) : {}),
        worldX: Number(finiteNumberOr(activeVessel.x, 0).toFixed(2)),
        worldZ: Number(finiteNumberOr(activeVessel.z, 0).toFixed(2)),
        longitudeDeg: Number(finiteNumberOr(rawSeaPos?.longitudeDeg, 118.25).toFixed(4)),
        latitudeDeg: Number(finiteNumberOr(rawSeaPos?.latitudeDeg, 24.8).toFixed(4)),
        headingRad: Number(finiteNumberOr(activeVessel.headingYaw, 0).toFixed(4)),
      }
    : rawSeaPos
      ? {
          ...safeCloneValue(rawSeaPos, {}),
          worldX: Number(finiteNumberOr(rawSeaPos.worldX, 0).toFixed(2)),
          worldZ: Number(finiteNumberOr(rawSeaPos.worldZ, 0).toFixed(2)),
          longitudeDeg: Number(finiteNumberOr(rawSeaPos.longitudeDeg, 0).toFixed(4)),
          latitudeDeg: Number(finiteNumberOr(rawSeaPos.latitudeDeg, 0).toFixed(4)),
          headingRad: Number(finiteNumberOr(rawSeaPos.headingRad, 0).toFixed(4)),
        }
      : {
          worldX: 320,
          worldZ: 746,
          longitudeDeg: 118.25,
          latitudeDeg: 24.8,
          headingRad: 0,
        };

  const rawCargoManifest = Array.isArray(platformRaw?.cargoHoldManifest)
    ? platformRaw.cargoHoldManifest
    : Array.isArray(activeVessel?.cargoItems)
      ? activeVessel.cargoItems
      : [];
  const cargoHoldManifest = rawCargoManifest
    .filter((c) => isPlainObject(c))
    .map((c, idx) => ({
      ...safeCloneValue(c, {}),
      crateId: nonEmptyStringOr(c.crateId, `hold_crate_${idx + 1}`),
      commodityId: nonEmptyStringOr(c.commodityId ?? c.itemId, 'salt_fish_barrel'),
      quantity: Math.max(0, Math.floor(finiteNumberOr(c.quantity, 0))),
      weightKg: Math.max(0, Number(finiteNumberOr(c.weightKg, 20).toFixed(2))),
    }));

  const activeVesselUid =
    activeVessel !== null
      ? activeVessel.instanceId
      : platformRaw && Object.prototype.hasOwnProperty.call(platformRaw, 'activeVesselUid')
        ? platformRaw.activeVesselUid
          ? String(platformRaw.activeVesselUid)
          : null
        : ownedOrCharteredVessels[0]?.vesselUid || null;

  const currentHarborId =
    activeVessel && Object.prototype.hasOwnProperty.call(activeVessel, 'mooredHarborId')
      ? activeVessel.mooredHarborId
      : platformRaw && Object.prototype.hasOwnProperty.call(platformRaw, 'currentHarborId')
        ? platformRaw.currentHarborId
          ? String(platformRaw.currentHarborId)
          : null
        : hasExplicit
          ? null
          : 'harbor_01_seagull_estuary_port';

  const navigationWindBonus = finiteNumberOr(
    runtimeRaw?.navigationWindBonus ??
      contractRaw?.navigationWindBonus ??
      platformRaw?.navigationWindBonus,
    0
  );

  // Preserve custom/marker keys from both sources
  const extraKeys = {};
  const skipPlatformKeys = new Set([
    'schemaRev',
    'totalOffshoreIslandsCatalogCount',
    'ownedOrCharteredVessels',
    'activeVesselUid',
    'navigationStatus',
    'currentHarborId',
    'openSeaCoordinates',
    'cargoHoldManifest',
    'discoveredOffshoreIslandIds',
    'ownedVesselIds',
    'discoveredIslandIds',
    'navigationWindBonus',
    'sailingMode',
    'activeRental',
    'activeVessel',
  ]);
  for (const [k, v] of Object.entries(src)) {
    if (!skipPlatformKeys.has(k)) {
      extraKeys[k] = safeCloneValue(v, v);
    }
  }

  const maritimeSeafaringState = {
    ...extraKeys,
    schemaRev: 19,
    totalOffshoreIslandsCatalogCount: 8,
    ownedOrCharteredVessels,
    activeVesselUid,
    navigationStatus,
    currentHarborId,
    openSeaCoordinates,
    cargoHoldManifest,
    discoveredOffshoreIslandIds: platformDiscoveredIslands,
    navigationWindBonus,
  };

  // Exact runtime shape expected by MaritimeSeafaringDirector3D.deserializeState
  const v19MaritimeState = {
    ...extraKeys,
    ownedVesselIds,
    discoveredIslandIds: runtimeDiscoveredIslands,
    navigationWindBonus,
    sailingMode,
    activeRental,
    activeVessel,
  };

  return {
    maritimeSeafaringState,
    v19MaritimeState,
    hasExplicitSource: hasExplicit,
  };
}

/* ============================================================================
 * DOMAIN 4: LEASED PREMISES (v19LeasedPremisesState <-> leasedPremisesAndStaff)
 * ========================================================================== */

function runtimeLeaseToPlatformRecord(lease, idx = 0) {
  const contract = isPlainObject(lease.contract) ? lease.contract : {};
  const premisesId = nonEmptyStringOr(
    lease.premisesId ?? contract.premisesId,
    `premises_${idx + 1}`
  );
  const placements = Array.isArray(lease.placements) ? lease.placements : [];
  const placedFurnitureGrid = placements
    .filter((f) => isPlainObject(f))
    .map((f, fIdx) => ({
      ...safeCloneValue(f, {}),
      instanceId: nonEmptyStringOr(
        f.instanceId ?? f.placementId,
        `furn_${idx + 1}_${fIdx + 1}`
      ),
      furnitureId: nonEmptyStringOr(
        f.furnitureId ?? f.archetypeId,
        'oak_dining_table'
      ),
      gridX: snapToHalfMeter(f.gridX ?? f.x ?? 0),
      gridZ: snapToHalfMeter(f.gridZ ?? f.z ?? 0),
      elevationY: Number(finiteNumberOr(f.elevationY ?? f.y, 0).toFixed(3)),
      yawRad: Number(
        finiteNumberOr(
          f.yawRad ??
            f.rotationY ??
            (f.rotationDeg !== undefined ? (Number(f.rotationDeg) * Math.PI) / 180 : 0),
          0
        ).toFixed(4)
      ),
    }));

  const displayShelfStock = [];
  for (const f of placements) {
    if (!isPlainObject(f) || !Array.isArray(f.stockedMerchandise)) continue;
    f.stockedMerchandise.forEach((m, mIdx) => {
      if (!isPlainObject(m)) return;
      displayShelfStock.push({
        ...safeCloneValue(m, {}),
        slotId: nonEmptyStringOr(
          m.slotId,
          `${f.placementId || 'shelf'}_${mIdx + 1}`
        ),
        itemId: String(m.itemId || ''),
        quantity: Math.max(0, Math.floor(finiteNumberOr(m.quantity, 0))),
        askingPriceGold: Math.max(
          0,
          Math.floor(finiteNumberOr(m.askingPriceGold ?? m.unitPriceGp, 0))
        ),
      });
    });
  }

  const rawStaff = Array.isArray(lease.staffState?.staff)
    ? lease.staffState.staff
    : [];
  const staffContracts = rawStaff
    .filter((st) => isPlainObject(st))
    .map((st) => {
      const cleanStaff = scrubForbiddenAffinityKeysDeep(safeCloneValue(st, {}));
      return {
        ...cleanStaff,
        npcId: String(st.npcId || st.staffId || ''),
        npcNameZh: nonEmptyStringOr(st.npcNameZh ?? st.nameZh, '街坊帮工'),
        roleId: nonEmptyStringOr(st.roleId, 'shop_clerk'),
        contractKind:
          st.contractKind === 'friendship_invited' ? 'friendship_invited' : 'hired_wage',
        dailyWageGold: Math.max(
          0,
          Math.floor(finiteNumberOr(st.dailyWageGold ?? st.dailyWageGp, 0))
        ),
        assignedStationId: nonEmptyStringOr(st.assignedStationId, 'front_counter'),
        active: st.active !== false,
      };
    });

  return {
    leaseId: nonEmptyStringOr(lease.leaseId ?? contract.leaseId, premisesId),
    premisesId,
    premisesArchetypeId: nonEmptyStringOr(
      contract.archetypeMode ?? lease.premisesArchetypeId,
      'riverside_hearth_tavern'
    ),
    premisesNameZh: nonEmptyStringOr(
      contract.customSignboardTitleZh ?? lease.premisesNameZh,
      '临街木廊酒馆'
    ),
    settlementId: nonEmptyStringOr(
      contract.settlementId ?? lease.settlementId,
      'mill_gorge_outpost'
    ),
    signedDay: Math.max(1, Math.floor(finiteNumberOr(contract.signedDay, 1))),
    leaseExpiryDay: Math.max(
      1,
      Math.floor(
        finiteNumberOr(
          contract.leaseExpiryDay,
          Math.max(1, finiteNumberOr(contract.remainingPaidDays, 30))
        )
      )
    ),
    weeklyRentGold: Math.max(
      0,
      Math.floor(finiteNumberOr(contract.weeklyRentGp ?? lease.weeklyRentGold, 0))
    ),
    autoRenew: Boolean(contract.autoRenew ?? lease.autoRenew ?? false),
    gridSnapStepM: 0.5,
    placedFurnitureGrid,
    displayShelfStock,
    staffContracts,
    ironCashboxPendingGold: Math.max(
      0,
      Math.floor(
        finiteNumberOr(
          contract.strongboxPendingGoldGp ?? lease.ironCashboxPendingGold,
          0
        )
      )
    ),
  };
}

function platformRecordToRuntimeLease(p, idx = 0) {
  const premisesId = nonEmptyStringOr(p.premisesId ?? p.leaseId, `premises_${idx + 1}`);
  const placements = Array.isArray(p.placedFurnitureGrid)
    ? p.placedFurnitureGrid
        .filter((f) => isPlainObject(f))
        .map((f, fIdx) => ({
          ...safeCloneValue(f, {}),
          placementId: nonEmptyStringOr(
            f.placementId ?? f.instanceId,
            `place_${idx + 1}_${fIdx + 1}`
          ),
          archetypeId: nonEmptyStringOr(
            f.archetypeId ?? f.furnitureId,
            'oak_dining_table'
          ),
          gridX: snapToHalfMeter(f.gridX ?? f.x ?? 0),
          gridZ: snapToHalfMeter(f.gridZ ?? f.z ?? 0),
          rotationDeg:
            f.rotationDeg !== undefined
              ? finiteNumberOr(f.rotationDeg, 0)
              : Number(
                  ((finiteNumberOr(f.yawRad ?? f.rotationY, 0) * 180) / Math.PI).toFixed(2)
                ),
          stockedMerchandise: Array.isArray(f.stockedMerchandise)
            ? safeCloneValue(f.stockedMerchandise, [])
            : [],
        }))
    : [];

  if (Array.isArray(p.displayShelfStock) && p.displayShelfStock.length > 0 && placements.length > 0) {
    if (placements[0].stockedMerchandise.length === 0) {
      placements[0].stockedMerchandise = p.displayShelfStock.map((s) => ({
        ...safeCloneValue(s, {}),
        itemId: String(s.itemId || ''),
        quantity: Math.max(0, Math.floor(finiteNumberOr(s.quantity, 0))),
        unitPriceGp: Math.max(0, Math.floor(finiteNumberOr(s.askingPriceGold, 0))),
      }));
    }
  }

  const staff = Array.isArray(p.staffContracts)
    ? p.staffContracts
        .filter((st) => isPlainObject(st))
        .map((st, sIdx) => ({
          ...scrubForbiddenAffinityKeysDeep(safeCloneValue(st, {})),
          staffId: nonEmptyStringOr(st.staffId ?? st.npcId, `staff_${idx + 1}_${sIdx + 1}`),
          npcId: String(st.npcId || ''),
          nameZh: nonEmptyStringOr(st.nameZh ?? st.npcNameZh, '街坊帮工'),
          roleId: nonEmptyStringOr(st.roleId, 'shop_clerk'),
          dailyWageGp: Math.max(
            0,
            Math.floor(finiteNumberOr(st.dailyWageGp ?? st.dailyWageGold, 0))
          ),
          active: st.active !== false,
        }))
    : [];

  return {
    leaseId: nonEmptyStringOr(p.leaseId, premisesId),
    premisesId,
    contract: {
      premisesId,
      leaseId: nonEmptyStringOr(p.leaseId, premisesId),
      settlementId: nonEmptyStringOr(p.settlementId, 'mill_gorge_outpost'),
      signedDay: Math.max(1, Math.floor(finiteNumberOr(p.signedDay, 1))),
      leaseExpiryDay: Math.max(1, Math.floor(finiteNumberOr(p.leaseExpiryDay, 30))),
      autoRenew: Boolean(p.autoRenew),
      active: p.active !== false,
      customSignboardTitleZh: nonEmptyStringOr(p.premisesNameZh, '临街木廊酒馆'),
      structuralState: nonEmptyStringOr(
        p.structuralState,
        'weatherproof_tiled_shopfront'
      ),
      archetypeMode: nonEmptyStringOr(
        p.premisesArchetypeId,
        'bustling_tavern_restaurant'
      ),
      ownerPeerId: nonEmptyStringOr(p.ownerPeerId, 'local_host'),
      coopAuthorizedPeers: Array.isArray(p.coopAuthorizedPeers)
        ? [...p.coopAuthorizedPeers]
        : ['local_host'],
      weeklyRentGp: Math.max(0, Math.floor(finiteNumberOr(p.weeklyRentGold, 85))),
      securityDepositGp: Math.max(0, Math.floor(finiteNumberOr(p.securityDepositGp, 0))),
      remainingPaidDays: Math.max(
        0,
        Math.floor(
          finiteNumberOr(
            p.remainingPaidDays,
            Math.max(0, finiteNumberOr(p.leaseExpiryDay, 30) - finiteNumberOr(p.signedDay, 1))
          )
        )
      ),
      totalDaysOperated: Math.max(0, Math.floor(finiteNumberOr(p.totalDaysOperated, 0))),
      strongboxPendingGoldGp: Math.max(
        0,
        Math.floor(finiteNumberOr(p.ironCashboxPendingGold, 0))
      ),
      cumulativeGrossRevenueGp: Math.max(
        0,
        Math.floor(finiteNumberOr(p.cumulativeGrossRevenueGp, 0))
      ),
      cumulativeWagesPaidGp: Math.max(
        0,
        Math.floor(finiteNumberOr(p.cumulativeWagesPaidGp, 0))
      ),
      cumulativeRentPaidGp: Math.max(
        0,
        Math.floor(finiteNumberOr(p.cumulativeRentPaidGp, 0))
      ),
      ledgerHistory: Array.isArray(p.ledgerHistory) ? safeCloneValue(p.ledgerHistory, []) : [],
    },
    placements,
    staffState: {
      staff,
      unlockedSpecialties: Array.isArray(p.unlockedSpecialties)
        ? safeCloneValue(p.unlockedSpecialties, [])
        : [],
    },
  };
}

function normalizePlatformLeaseEntry(p, idx = 0) {
  const furnitureList = Array.isArray(p.placedFurnitureGrid)
    ? p.placedFurnitureGrid.map((f, fIdx) => ({
        ...safeCloneValue(f, {}),
        instanceId: nonEmptyStringOr(f.instanceId, `furn_${idx + 1}_${fIdx + 1}`),
        furnitureId: nonEmptyStringOr(f.furnitureId, 'oak_dining_table'),
        gridX: snapToHalfMeter(f.gridX ?? f.x ?? 0),
        gridZ: snapToHalfMeter(f.gridZ ?? f.z ?? 0),
        elevationY: Number(finiteNumberOr(f.elevationY ?? f.y, 0).toFixed(3)),
        yawRad: Number(finiteNumberOr(f.yawRad ?? f.rotationY, 0).toFixed(4)),
      }))
    : [];

  const shelfStock = Array.isArray(p.displayShelfStock)
    ? p.displayShelfStock.map((s, sIdx) => ({
        ...safeCloneValue(s, {}),
        slotId: nonEmptyStringOr(s.slotId, `shelf_${sIdx + 1}`),
        itemId: String(s.itemId || ''),
        quantity: Math.max(0, Math.floor(finiteNumberOr(s.quantity, 1))),
        askingPriceGold: Math.max(0, Math.floor(finiteNumberOr(s.askingPriceGold, 10))),
      }))
    : [];

  const staffContracts = Array.isArray(p.staffContracts)
    ? p.staffContracts.map((st) => {
        const cleanStaff = scrubForbiddenAffinityKeysDeep(safeCloneValue(st, {}));
        return {
          ...cleanStaff,
          npcId: String(st.npcId || ''),
          npcNameZh: nonEmptyStringOr(st.npcNameZh, '街坊帮工'),
          roleId: nonEmptyStringOr(st.roleId, 'shop_clerk'),
          contractKind:
            st.contractKind === 'friendship_invited' ? 'friendship_invited' : 'hired_wage',
          dailyWageGold: Math.max(0, Math.floor(finiteNumberOr(st.dailyWageGold, 8))),
          assignedStationId: nonEmptyStringOr(st.assignedStationId, 'front_counter'),
          active: st.active !== false,
        };
      })
    : [];

  return {
    ...safeCloneValue(p, {}),
    leaseId: nonEmptyStringOr(p.leaseId, `lease_${idx + 1}`),
    premisesId: nonEmptyStringOr(p.premisesId ?? p.leaseId, `premises_${idx + 1}`),
    premisesArchetypeId: nonEmptyStringOr(p.premisesArchetypeId, 'riverside_hearth_tavern'),
    premisesNameZh: nonEmptyStringOr(p.premisesNameZh, '临街木廊酒馆'),
    settlementId: nonEmptyStringOr(p.settlementId, 'mill_gorge_outpost'),
    signedDay: Math.max(1, Math.floor(finiteNumberOr(p.signedDay, 1))),
    leaseExpiryDay: Math.max(1, Math.floor(finiteNumberOr(p.leaseExpiryDay, 30))),
    weeklyRentGold: Math.max(0, Math.floor(finiteNumberOr(p.weeklyRentGold, 85))),
    autoRenew: Boolean(p.autoRenew),
    gridSnapStepM: 0.5,
    placedFurnitureGrid: furnitureList,
    displayShelfStock: shelfStock,
    staffContracts,
    ironCashboxPendingGold: Math.max(
      0,
      Math.floor(finiteNumberOr(p.ironCashboxPendingGold, 0))
    ),
  };
}

export function adaptV19LeasedPremisesBidirectional(
  rawState = {},
  conflictCollector = null
) {
  const runtimeRaw = isPlainObject(rawState.v19LeasedPremisesState)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.v19LeasedPremisesState, {}))
    : null;
  const platformRaw = isPlainObject(rawState.leasedPremisesAndStaff)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.leasedPremisesAndStaff, {}))
    : null;
  const contractRaw = isPlainObject(rawState.systems?.leasedPremises)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.systems.leasedPremises, {}))
    : null;

  // Conflict detection when both runtime and platform fields exist and diverge
  if (runtimeRaw && platformRaw && conflictCollector) {
    const rtIds = Array.isArray(runtimeRaw.leases)
      ? runtimeRaw.leases.map((l) => String(l?.premisesId || '')).filter(Boolean).sort()
      : [];
    const plList = Array.isArray(platformRaw.leasedPremises)
      ? platformRaw.leasedPremises
      : Array.isArray(platformRaw.leases)
        ? platformRaw.leases
        : Array.isArray(platformRaw.activeLeaseIds)
          ? platformRaw.activeLeaseIds.map((id) => ({ premisesId: id }))
          : [];
    const plIds = plList
      .map((l) => String(l?.premisesId || l?.leaseId || ''))
      .filter(Boolean)
      .sort();
    if (JSON.stringify(rtIds) !== JSON.stringify(plIds)) {
      conflictCollector.conflicts.push(
        `leases.premisesIds: v19LeasedPremisesState=${JSON.stringify(rtIds)} vs leasedPremisesAndStaff=${JSON.stringify(plIds)} (kept v19LeasedPremisesState)`
      );
      conflictCollector.backups.leases = {
        v19LeasedPremisesState: safeCloneValue(runtimeRaw, {}),
        leasedPremisesAndStaff: safeCloneValue(platformRaw, {}),
      };
    }
  }

  const hasExplicit = Boolean(runtimeRaw || platformRaw || contractRaw);
  const src = {
    ...(platformRaw || {}),
    ...(contractRaw || {}),
    ...(runtimeRaw || {}),
  };

  let leases = [];
  let leasedPremises = [];

  if (runtimeRaw && Array.isArray(runtimeRaw.leases)) {
    leases = runtimeRaw.leases
      .filter((entry) => isPlainObject(entry))
      .map((entry) => {
        const cleanEntry = scrubForbiddenAffinityKeysDeep(safeCloneValue(entry, {}));
        const contract = isPlainObject(cleanEntry.contract)
          ? {
              ...cleanEntry.contract,
              ledgerHistory: Array.isArray(cleanEntry.contract.ledgerHistory)
                ? cleanEntry.contract.ledgerHistory
                : [],
            }
          : {};
        return {
          ...cleanEntry,
          premisesId: String(cleanEntry.premisesId || contract.premisesId || ''),
          contract,
          placements: Array.isArray(cleanEntry.placements) ? cleanEntry.placements : [],
          staffState: isPlainObject(cleanEntry.staffState)
            ? {
                ...cleanEntry.staffState,
                staff: Array.isArray(cleanEntry.staffState.staff)
                  ? cleanEntry.staffState.staff
                  : [],
                unlockedSpecialties: Array.isArray(
                  cleanEntry.staffState.unlockedSpecialties
                )
                  ? cleanEntry.staffState.unlockedSpecialties
                  : [],
              }
            : { staff: [], unlockedSpecialties: [] },
        };
      });
    leasedPremises = leases.map((lease, idx) => runtimeLeaseToPlatformRecord(lease, idx));
  } else if (contractRaw && Array.isArray(contractRaw.leases)) {
    leases = safeCloneValue(contractRaw.leases, []);
    leasedPremises = leases.map((lease, idx) => runtimeLeaseToPlatformRecord(lease, idx));
  } else if (platformRaw) {
    const rawPlatformList = Array.isArray(platformRaw.leasedPremises)
      ? platformRaw.leasedPremises
      : Array.isArray(platformRaw.contracts)
        ? platformRaw.contracts
        : Array.isArray(platformRaw.leases)
          ? platformRaw.leases
          : [];
    leasedPremises = rawPlatformList
      .filter((p) => isPlainObject(p))
      .map((p, idx) => normalizePlatformLeaseEntry(p, idx));
    leases = Array.isArray(platformRaw.leases)
      ? safeCloneValue(platformRaw.leases, [])
      : leasedPremises.map((p, idx) => platformRecordToRuntimeLease(p, idx));
  }

  const totalPendingCashboxGold = leasedPremises.reduce(
    (sum, lp) => sum + Math.max(0, finiteNumberOr(lp.ironCashboxPendingGold, 0)),
    0
  );

  // Preserve custom/marker keys from both inputs
  const extraKeys = {};
  const skipKeys = new Set([
    'schemaRev',
    'schemaVersion',
    'furnitureGridUnitM',
    'totalFurnitureCatalogCount',
    'leasedPremises',
    'leasedPremisesCount',
    'totalPendingCashboxGold',
    'leases',
    'contracts',
  ]);
  for (const [k, v] of Object.entries(src)) {
    if (!skipKeys.has(k)) {
      extraKeys[k] = safeCloneValue(v, v);
    }
  }

  const leasedPremisesAndStaff = {
    ...extraKeys,
    schemaRev: 19,
    furnitureGridUnitM: 0.5,
    totalFurnitureCatalogCount: 42,
    leasedPremises,
    leases: safeCloneValue(leases, []),
    leasedPremisesCount: leases.length,
    totalPendingCashboxGold,
  };

  // Exact runtime shape expected by LeasablePremisesAndShopkeepingManager3D.restoreLeasedPremisesState
  const v19LeasedPremisesState = {
    ...extraKeys,
    schemaVersion: 19,
    leasedPremisesCount: leases.length,
    leases: safeCloneValue(leases, []),
  };

  return {
    leasedPremisesAndStaff,
    v19LeasedPremisesState,
    hasExplicitSource: hasExplicit,
  };
}

/* ============================================================================
 * COMPOSITE BIDIRECTIONAL ADAPTER & EXTENSIONS PRESERVATION
 * ========================================================================== */

/**
 * Extracts unknown top-level fields and merges explicit rawState.extensions
 * without losing custom/mod/future-compatible extension data.
 */
export function extractPreservedExtensions(rawState = {}, conflictBackups = {}) {
  const existingExt = isPlainObject(rawState.extensions)
    ? scrubForbiddenAffinityKeysDeep(safeCloneValue(rawState.extensions, {}))
    : {};

  for (const [k, v] of Object.entries(rawState)) {
    if (KNOWN_TOP_LEVEL_SAVE_KEYS.has(k) || v === undefined) continue;
    if (FORBIDDEN_NUMERIC_AFFINITY_KEY_RE.test(k)) continue;
    existingExt[k] = scrubForbiddenAffinityKeysDeep(safeCloneValue(v, v));
  }

  if (conflictBackups && Object.keys(conflictBackups).length > 0) {
    existingExt._v19LegacyConflictBackups = {
      ...(isPlainObject(existingExt._v19LegacyConflictBackups)
        ? existingExt._v19LegacyConflictBackups
        : {}),
      ...safeCloneValue(conflictBackups, {}),
    };
  }

  return existingExt;
}

/**
 * Runs all 4 V19 domain adapters together and builds v19Fidelity + extensions.
 */
export function adaptAllFourV19Domains(rawState = {}, heroNormalized = null, meta = {}) {
  const conflictCollector = {
    conflicts: Array.isArray(rawState.v19Fidelity?.migrationConflicts)
      ? rawState.v19Fidelity.migrationConflicts.map(String)
      : [],
    backups: {},
  };

  const appearance = adaptV19AppearanceBidirectional(
    rawState,
    heroNormalized,
    conflictCollector
  );
  const wardrobe = adaptV19WardrobeBidirectional(
    rawState,
    appearance.characterFaceMorphAndOrigin,
    conflictCollector
  );
  const maritime = adaptV19MaritimeBidirectional(rawState, conflictCollector);
  const leases = adaptV19LeasedPremisesBidirectional(rawState, conflictCollector);

  const extensions = extractPreservedExtensions(rawState, conflictCollector.backups);

  const detectedSourceVersion = finiteNumberOr(meta.detectedSourceVersion, 19);
  const v19Fidelity = {
    legacySourceVersion: detectedSourceVersion,
    migratedFromLegacy: detectedSourceVersion < MAX_SUPPORTED_SAVE_SCHEMA_VERSION,
    v19DomainsPreserved: {
      characterFaceMorphAndOrigin: true,
      wardrobeFashionAndDyes: true,
      leasedPremisesAndStaff: true,
      companionPetsState: true,
      maritimeSeafaringState: true,
      hiddenNpcAffinityCipherBlob: true,
      productionAndEcologyState: true,
      multiplayerSessionPrefs: true,
    },
    forbiddenAffinityNumbersScrubbed: true,
    migrationConflicts: Array.from(new Set(conflictCollector.conflicts)),
  };

  return {
    characterFaceMorphAndOrigin: appearance.characterFaceMorphAndOrigin,
    v19AppearanceSpec: appearance.v19AppearanceSpec,
    wardrobeFashionAndDyes: wardrobe.wardrobeFashionAndDyes,
    v19WardrobeState: wardrobe.v19WardrobeState,
    maritimeSeafaringState: maritime.maritimeSeafaringState,
    v19MaritimeState: maritime.v19MaritimeState,
    leasedPremisesAndStaff: leases.leasedPremisesAndStaff,
    v19LeasedPremisesState: leases.v19LeasedPremisesState,
    v19Fidelity,
    extensions,
  };
}

/* ============================================================================
 * I0 MAIN.JS CAPTURE & RESTORE ADAPTER HELPERS
 * (Used by Track A Integrator in I0 when wiring src/main.js lines 5881-6144)
 * ========================================================================== */

/**
 * Pure adapter for src/main.js._captureSavePayload().
 * Enriches the captured payload with synchronized legacy v19* keys AND canonical
 * platform V19 domain keys without mutating gameApp or the input object.
 */
export function adaptLegacyCapturePayload(rawCapturedPayload = {}, gameApp = null) {
  const base = isPlainObject(rawCapturedPayload)
    ? safeCloneValue(rawCapturedPayload, {})
    : {};

  if (gameApp && typeof gameApp === 'object') {
    if (base.v19AppearanceSpec === undefined || base.v19AppearanceSpec === null) {
      base.v19AppearanceSpec =
        gameApp.party?.[0]?.v19AppearanceSpec ??
        gameApp.characterFaceMorphAndOrigin ??
        null;
    }
    if (base.v19WardrobeState === undefined || base.v19WardrobeState === null) {
      base.v19WardrobeState =
        gameApp.wardrobeSystem?.serializeWardrobeState?.() ??
        gameApp.wardrobeFashionAndDyes ??
        null;
    }
    if (base.v19MaritimeState === undefined || base.v19MaritimeState === null) {
      base.v19MaritimeState =
        gameApp.maritimeDirector?.serializeState?.() ??
        gameApp.maritimeSystem?.serialize?.() ??
        gameApp.maritimeSeafaringState ??
        null;
    }
    if (base.v19LeasedPremisesState === undefined || base.v19LeasedPremisesState === null) {
      base.v19LeasedPremisesState =
        gameApp.leasedPremisesManager?.serializeLeasedPremisesState?.() ??
        gameApp.premisesSystem?.serialize?.() ??
        gameApp.leasedPremisesAndStaff ??
        null;
    }
  }

  const adapted = adaptAllFourV19Domains(base, base.hero || base.party?.[0] || null, {
    detectedSourceVersion: finiteNumberOr(
      base.schemaVersion ?? base.version,
      MAX_SUPPORTED_SAVE_SCHEMA_VERSION
    ),
  });

  return {
    ...base,
    characterFaceMorphAndOrigin: adapted.characterFaceMorphAndOrigin,
    wardrobeFashionAndDyes: adapted.wardrobeFashionAndDyes,
    maritimeSeafaringState: adapted.maritimeSeafaringState,
    leasedPremisesAndStaff: adapted.leasedPremisesAndStaff,
    v19AppearanceSpec: adapted.v19AppearanceSpec,
    v19WardrobeState: adapted.v19WardrobeState,
    v19MaritimeState: adapted.v19MaritimeState,
    v19LeasedPremisesState: adapted.v19LeasedPremisesState,
    v19Fidelity: adapted.v19Fidelity,
    extensions: adapted.extensions,
  };
}

/**
 * Pure falsy-safe restore extractor for src/main.js._loadFromSlot().
 * Preserves 0 gold, 0 HP, 0 mithrilOre, false flags, [] inventory, empty equipment
 * slots (null), and resolves all 4 V19 domains from either runtime or platform keys.
 */
export function extractRuntimeRestoreBundle(loadedSnapshot = {}) {
  if (!isPlainObject(loadedSnapshot)) {
    return null;
  }
  const adapted = adaptAllFourV19Domains(
    loadedSnapshot,
    loadedSnapshot.hero || loadedSnapshot.party?.[0] || null,
    {
      detectedSourceVersion: finiteNumberOr(
        loadedSnapshot.legacySourceVersion ??
          loadedSnapshot.schemaVersion ??
          loadedSnapshot.version,
        MAX_SUPPORTED_SAVE_SCHEMA_VERSION
      ),
    }
  );

  return {
    seed: nonEmptyStringOr(
      loadedSnapshot.seed ?? loadedSnapshot.worldSeed ?? loadedSnapshot.world?.seed,
      ''
    ),
    gold: Math.max(
      0,
      finiteNumberOr(
        loadedSnapshot.gold ?? loadedSnapshot.goldGp ?? loadedSnapshot.character?.goldGp,
        180
      )
    ),
    mithrilOre: Math.max(0, finiteNumberOr(loadedSnapshot.mithrilOre, 3)),
    dayCount: Math.max(0, finiteNumberOr(loadedSnapshot.dayCount, 1)),
    currentRegionIdx: Math.max(0, finiteNumberOr(loadedSnapshot.currentRegionIdx, 0)),
    // Array.isArray check preserves explicit empty inventory [] instead of falling back!
    inventory: Array.isArray(loadedSnapshot.inventory)
      ? safeCloneValue(loadedSnapshot.inventory, [])
      : null,
    equipped: isPlainObject(loadedSnapshot.equipped)
      ? safeCloneValue(loadedSnapshot.equipped, {})
      : null,
    v19AppearanceSpec: adapted.v19AppearanceSpec,
    v19WardrobeState: adapted.v19WardrobeState,
    v19MaritimeState: adapted.v19MaritimeState,
    v19LeasedPremisesState: adapted.v19LeasedPremisesState,
    characterFaceMorphAndOrigin: adapted.characterFaceMorphAndOrigin,
    wardrobeFashionAndDyes: adapted.wardrobeFashionAndDyes,
    maritimeSeafaringState: adapted.maritimeSeafaringState,
    leasedPremisesAndStaff: adapted.leasedPremisesAndStaff,
    v19Fidelity: adapted.v19Fidelity,
    extensions: adapted.extensions,
    resolveMemberHp(savedMember, fallbackHp, maxHp) {
      const safeMax = Math.max(1, finiteNumberOr(maxHp, 1));
      const rawHp = finiteNumberOr(savedMember?.hp, finiteNumberOr(fallbackHp, safeMax));
      // Lower bound MUST be 0 (not 1) so dead/downed characters remain at 0 HP across load
      return Math.max(0, Math.min(safeMax, rawHp));
    },
  };
}

/* ============================================================================
 * CONTRACT INTEROP: V19 SNAPSHOT -> CANONICAL SaveEnvelope (src/contracts/Save.d.ts)
 * ========================================================================== */

/**
 * Projects a normalized V19 SaveSlotManager snapshot into a contract-compliant
 * SaveEnvelope (validatable via src/contracts/validators.js::validateSaveEnvelope).
 */
export function toCanonicalSaveEnvelope(v19Snapshot = {}, options = {}) {
  const snap = isPlainObject(v19Snapshot) ? v19Snapshot : {};
  const adapted = adaptAllFourV19Domains(snap, snap.hero || snap.party?.[0] || null, {
    detectedSourceVersion: finiteNumberOr(
      snap.legacySourceVersion ?? snap.schemaVersion ?? snap.version,
      19
    ),
  });

  const hero = isPlainObject(snap.hero)
    ? snap.hero
    : Array.isArray(snap.party) && isPlainObject(snap.party[0])
      ? snap.party[0]
      : {};
  const face = adapted.characterFaceMorphAndOrigin;
  const savedAtMs = finiteNumberOr(snap.savedAt, Date.now());
  const savedAtUtc =
    typeof snap.savedAtIso === 'string' && !Number.isNaN(Date.parse(snap.savedAtIso))
      ? snap.savedAtIso
      : new Date(savedAtMs).toISOString();

  const normalizeInventoryEntry = (item, idx) => {
    if (typeof item === 'string') {
      return { id: item || `item_${idx + 1}`, quantity: 1 };
    }
    if (isPlainObject(item)) {
      return {
        id: nonEmptyStringOr(item.id ?? item.itemId, `item_${idx + 1}`),
        quantity: Math.max(1, Math.floor(finiteNumberOr(item.quantity ?? item.qty, 1))),
      };
    }
    return { id: `item_${idx + 1}`, quantity: 1 };
  };

  const makeContractCharacter = (unit, isHero) => {
    const u = isPlainObject(unit) ? unit : {};
    const raceId = nonEmptyStringOr(u.raceId ?? (isHero ? face.raceId : null), 'human');
    const abilities = {};
    for (const k of ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']) {
      abilities[k] = Math.min(
        30,
        Math.max(
          1,
          Math.round(finiteNumberOr(u.abilities?.[k] ?? face.finalAbilities?.[k], 10))
        )
      );
    }
    const pos = isPlainObject(u.spawnWorldPos)
      ? u.spawnWorldPos
      : isPlainObject(u.position)
        ? u.position
        : { x: 0, y: 0, z: 0 };

    const rawBody = isPlainObject(u.bodyProfile) ? u.bodyProfile : {};
    const bodyProfile = {
      raceId: nonEmptyStringOr(rawBody.raceId, raceId),
      stature: Math.max(0.5, finiteNumberOr(rawBody.stature, 1.74)),
      shoulderWidth: Math.max(0.1, finiteNumberOr(rawBody.shoulderWidth, 0.44)),
      chestDepth: Math.max(0.1, finiteNumberOr(rawBody.chestDepth, 0.24)),
      waistWidth: Math.max(0.1, finiteNumberOr(rawBody.waistWidth, 0.31)),
      hipWidth: Math.max(0.1, finiteNumberOr(rawBody.hipWidth, 0.35)),
      armLength: Math.max(0.1, finiteNumberOr(rawBody.armLength, 0.64)),
      legLength: Math.max(0.1, finiteNumberOr(rawBody.legLength, 0.86)),
      headScale: Math.max(0.5, finiteNumberOr(rawBody.headScale, 1.0)),
      footPlaneY: 0,
    };

    const extraAppearance = {};
    const skipAppearanceMeta = new Set([
      'gold',
      'balance',
      'money',
      'backgroundOriginId',
    ]);
    const morphSource = isHero
      ? face
      : isPlainObject(u.appearanceMorph)
        ? u.appearanceMorph
        : face;
    for (const [k, v] of Object.entries(morphSource)) {
      if (!skipAppearanceMeta.has(k) && v !== undefined) {
        extraAppearance[k] = safeCloneValue(v, v);
      }
    }

    const appearanceMorph = {
      ...extraAppearance,
      faceShapeId: nonEmptyStringOr(morphSource.faceShapeId, face.faceShapeId),
      hairstyleId: nonEmptyStringOr(morphSource.hairstyleId, face.hairstyleId),
      hairColorId: nonEmptyStringOr(morphSource.hairColorId, face.hairColorId),
      eyeStyleId: nonEmptyStringOr(morphSource.eyeStyleId, face.eyeStyleId),
      facialMarkId: nonEmptyStringOr(morphSource.facialMarkId, face.facialMarkId),
      skinToneId: nonEmptyStringOr(morphSource.skinToneId, face.skinToneId),
      bodyBuildId:
        BODY_BUILD_TO_CONTRACT[morphSource.bodyBuildId ?? morphSource.bodyBuild] ||
        BODY_BUILD_TO_CONTRACT[face.bodyBuild] ||
        'balanced',
      heightScale: Number(
        Math.min(
          HEIGHT_SCALE_MAX,
          Math.max(HEIGHT_SCALE_MIN, finiteNumberOr(morphSource.heightScale, face.heightScale))
        ).toFixed(3)
      ),
      morphHash: nonEmptyStringOr(morphSource.morphHash, face.morphHash),
    };

    const rawInventory = isHero
      ? Array.isArray(snap.inventory)
        ? snap.inventory
        : Array.isArray(u.inventory)
          ? u.inventory
          : []
      : Array.isArray(u.inventory)
        ? u.inventory
        : [];

    const resolvedGoldGp = isHero
      ? Math.max(
          0,
          finiteNumberOr(
            u.goldGp ?? snap.goldGp ?? snap.gold,
            0
          )
        )
      : Math.max(0, finiteNumberOr(u.goldGp, 0));

    const record = {
      id: nonEmptyStringOr(u.id, isHero ? 'hero_0' : 'party_member'),
      name: nonEmptyStringOr(u.name, '艾尔文·星烬'),
      level: Math.max(1, Math.floor(finiteNumberOr(u.level, 1))),
      raceId,
      subraceId: u.subraceId ?? null,
      classId: nonEmptyStringOr(u.classId, 'fighter'),
      subclassId: u.subclassId ?? null,
      originId: nonEmptyStringOr(
        u.originId ?? (isHero ? face.originId : null),
        'origin_border_hunter'
      ),
      allegianceFactionId: u.allegianceFactionId ?? (isHero ? face.allegianceFactionId : null),
      abilities,
      bodyProfile,
      appearanceMorph,
      spawnWorldPos: {
        x: finiteNumberOr(pos.x, 0),
        y: finiteNumberOr(pos.y, 0),
        z: finiteNumberOr(pos.z, 0),
      },
      goldGp: resolvedGoldGp,
      inventory: rawInventory.map(normalizeInventoryEntry),
      equipped: isPlainObject(u.equipped)
        ? safeCloneValue(u.equipped, {})
        : isHero && isPlainObject(snap.equipped)
          ? safeCloneValue(snap.equipped, {})
          : {},
    };

    // Preserve falsy-safe combat & vitality fields (including hp: 0, isAlive: false, xp: 0)
    if (u.hp !== undefined && Number.isFinite(Number(u.hp))) {
      record.hp = Math.max(0, Number(u.hp));
    }
    if (u.maxHp !== undefined && Number.isFinite(Number(u.maxHp))) {
      record.maxHp = Math.max(1, Number(u.maxHp));
    }
    if (u.tempHp !== undefined && Number.isFinite(Number(u.tempHp))) {
      record.tempHp = Math.max(0, Number(u.tempHp));
    }
    if (u.xp !== undefined && Number.isFinite(Number(u.xp))) {
      record.xp = Math.max(0, Number(u.xp));
    }
    if (u.poise !== undefined && Number.isFinite(Number(u.poise))) {
      record.poise = Math.max(0, Number(u.poise));
    }
    if (u.maxPoise !== undefined && Number.isFinite(Number(u.maxPoise))) {
      record.maxPoise = Math.max(0, Number(u.maxPoise));
    }
    if (u.ac !== undefined && Number.isFinite(Number(u.ac))) {
      record.ac = Number(u.ac);
    }
    if (typeof u.isAlive === 'boolean') record.isAlive = u.isAlive;
    if (typeof u.isDead === 'boolean') record.isDead = u.isDead;
    if (typeof u.isDowned === 'boolean') record.isDowned = u.isDowned;
    if (Array.isArray(u.feats)) record.feats = safeCloneValue(u.feats, []);
    if (Array.isArray(u.knownActions)) record.knownActions = safeCloneValue(u.knownActions, []);
    if (Array.isArray(u.conditions)) record.conditions = safeCloneValue(u.conditions, []);
    if (isPlainObject(u.deathSaves)) record.deathSaves = safeCloneValue(u.deathSaves, {});

    return record;
  };

  const heroSource = isPlainObject(snap.character) ? snap.character : hero;
  const companions = isPlainObject(snap.character) && Array.isArray(snap.party)
    ? snap.party.map((m) => makeContractCharacter(m, false))
    : Array.isArray(snap.party)
      ? snap.party.slice(1).map((m) => makeContractCharacter(m, false))
      : [];

  const targetSchemaVersion = options.schemaVersion === 20 ? 20 : 19;
  const rawSlotId = nonEmptyStringOr(options.slotId ?? snap.slotId, 'slot_1')
    .toLowerCase()
    .replace(/[^a-z0-9_/-]/g, '');
  const canonicalSlotId = /^[a-z0-9][a-z0-9_/-]{0,63}$/.test(rawSlotId)
    ? rawSlotId
    : 'slot_1';

  const heroRecord = makeContractCharacter(heroSource, true);
  const rawDayCount =
    snap.dayCount !== undefined && snap.dayCount !== null && Number.isFinite(Number(snap.dayCount))
      ? Math.max(0, Math.floor(Number(snap.dayCount)))
      : snap.clock && Number.isInteger(snap.clock.epochDay)
        ? snap.clock.epochDay + 1
        : 1;

  const existingClock = isPlainObject(snap.clock) ? snap.clock : null;
  const clock = existingClock
    ? {
        schemaVersion: 1,
        totalGameSeconds: Math.max(0, finiteNumberOr(existingClock.totalGameSeconds, 0)),
        fractionalSecond:
          finiteNumberOr(existingClock.fractionalSecond, 0) >= 0 &&
          finiteNumberOr(existingClock.fractionalSecond, 0) < 1
            ? finiteNumberOr(existingClock.fractionalSecond, 0)
            : 0,
        epochDay: Math.max(0, Math.floor(finiteNumberOr(existingClock.epochDay, 0))),
        calendarId: nonEmptyStringOr(existingClock.calendarId, 'cinder_imperial'),
        baseRate: Math.max(1, finiteNumberOr(existingClock.baseRate, 60)),
        lastEventSequence: Math.max(0, Math.floor(finiteNumberOr(existingClock.lastEventSequence, 0))),
      }
    : {
        schemaVersion: 1,
        totalGameSeconds: Math.max(0, finiteNumberOr(snap.playTimeSeconds, 0)),
        fractionalSecond: 0,
        epochDay: Math.max(0, rawDayCount > 0 ? rawDayCount - 1 : 0),
        calendarId: 'cinder_imperial',
        baseRate: 60,
        lastEventSequence: 0,
      };

  const mergedWardrobeSystem = {
    ...safeCloneValue(adapted.wardrobeFashionAndDyes, {}),
    ...safeCloneValue(adapted.v19WardrobeState, {}),
    equippedSlots7: safeCloneValue(adapted.wardrobeFashionAndDyes.equippedSlots7, {}),
    dyePasteInventory: safeCloneValue(adapted.wardrobeFashionAndDyes.dyePasteInventory, {}),
    unlockedGarmentIds: safeCloneValue(adapted.wardrobeFashionAndDyes.unlockedGarmentIds, []),
    garmentDyeOverrides: safeCloneValue(adapted.wardrobeFashionAndDyes.garmentDyeOverrides, {}),
  };

  const mergedMaritimeSystem = {
    ...safeCloneValue(adapted.maritimeSeafaringState, {}),
    ...safeCloneValue(adapted.v19MaritimeState, {}),
    ownedOrCharteredVessels: safeCloneValue(adapted.maritimeSeafaringState.ownedOrCharteredVessels, []),
    discoveredOffshoreIslandIds: safeCloneValue(adapted.maritimeSeafaringState.discoveredOffshoreIslandIds, []),
    navigationStatus: adapted.maritimeSeafaringState.navigationStatus,
    currentHarborId: adapted.maritimeSeafaringState.currentHarborId,
    openSeaCoordinates: safeCloneValue(adapted.maritimeSeafaringState.openSeaCoordinates, {}),
    cargoHoldManifest: safeCloneValue(adapted.maritimeSeafaringState.cargoHoldManifest, []),
  };

  const mergedLeasesSystem = {
    ...safeCloneValue(adapted.leasedPremisesAndStaff, {}),
    ...safeCloneValue(adapted.v19LeasedPremisesState, {}),
    leasedPremises: safeCloneValue(adapted.leasedPremisesAndStaff.leasedPremises, []),
    totalPendingCashboxGold: adapted.leasedPremisesAndStaff.totalPendingCashboxGold,
  };

  const existingSystems = isPlainObject(snap.systems) ? snap.systems : {};
  const combatSystem = isPlainObject(existingSystems.combat)
    ? safeCloneValue(existingSystems.combat, null)
    : {
        ...(isPlainObject(snap.logHorizonEncounterState)
          ? safeCloneValue(snap.logHorizonEncounterState, {})
          : {}),
        ...(heroRecord.hp !== undefined ? { heroHp: heroRecord.hp } : {}),
        ...(heroRecord.maxHp !== undefined ? { heroMaxHp: heroRecord.maxHp } : {}),
      };

  const economySystem = isPlainObject(existingSystems.economy)
    ? safeCloneValue(existingSystems.economy, null)
    : {
        ...(isPlainObject(snap.tradeState) ? safeCloneValue(snap.tradeState, {}) : {}),
        currencyUnit: 'gp',
        balanceGp: heroRecord.goldGp,
        balanceCp: Math.round(heroRecord.goldGp * 100),
        ...(snap.mithrilOre !== undefined && Number.isFinite(Number(snap.mithrilOre))
          ? { mithrilOre: Math.max(0, Number(snap.mithrilOre)) }
          : {}),
      };

  const companionsSystem = isPlainObject(existingSystems.companions)
    ? safeCloneValue(existingSystems.companions, null)
    : isPlainObject(snap.companionPetsState)
      ? safeCloneValue(snap.companionPetsState, null)
      : null;

  const mergedExtensions = safeCloneValue(adapted.extensions, {});
  const preservedOptionalDomains = [
    'hiddenNpcAffinityCipherBlob',
    'productionAndEcologyState',
    'multiplayerSessionPrefs',
    'guildState',
    'fishingCookingState',
    'labyrinthState',
    'seasonWeatherState',
    'kingdomSettlementsState',
    'mountStableState',
    'homesteadFarmingState',
    'learnedOverskills',
    'neutralEnclaveDiplomacyState',
    'mountBondAndPackState',
    'armorSetAwakeningState',
    'worldEvolutionState',
    'dungeonMeshiCulinaryState',
    'isekaiGuildAndAppraisalState',
    'interconnectedSagaSnapshot',
    'subterraneanLabyrinthState',
    'ecologyAndHomesteadV18',
    'unlockedAchievements',
    'deductionBoardExhibits',
  ];
  for (const key of preservedOptionalDomains) {
    if (snap[key] !== undefined && snap[key] !== null && mergedExtensions[key] === undefined) {
      mergedExtensions[key] = scrubForbiddenAffinityKeysDeep(safeCloneValue(snap[key], snap[key]));
    }
  }
  mergedExtensions._v19Meta = {
    ...(isPlainObject(mergedExtensions._v19Meta) ? mergedExtensions._v19Meta : {}),
    dayCount: rawDayCount,
    timeOfDay: nonEmptyStringOr(snap.timeOfDay, 'golden_hour'),
    currentRegionIdx: Math.max(0, finiteNumberOr(snap.currentRegionIdx, 0)),
    ...(snap.mithrilOre !== undefined && Number.isFinite(Number(snap.mithrilOre))
      ? { mithrilOre: Math.max(0, Number(snap.mithrilOre)) }
      : {}),
  };

  const worldDeltas = isPlainObject(snap.world?.worldDeltas)
    ? safeCloneValue(snap.world.worldDeltas, {})
    : {
        defeatedEnemyIds: Array.isArray(snap.defeatedEnemyIds)
          ? [...snap.defeatedEnemyIds]
          : Array.isArray(snap.defeatedEnemies)
            ? [...snap.defeatedEnemies]
            : [],
        lootedChestIds: Array.isArray(snap.lootedChestIds)
          ? [...snap.lootedChestIds]
          : Array.isArray(snap.lootedChests)
            ? [...snap.lootedChests]
            : [],
        visitedLocations: Array.isArray(snap.visitedLocations) ? [...snap.visitedLocations] : [],
        worldFlags: isPlainObject(snap.worldFlags)
          ? scrubForbiddenAffinityKeysDeep(safeCloneValue(snap.worldFlags, {}))
          : {},
      };

  const canonicalFidelity = {
    ...safeCloneValue(adapted.v19Fidelity, {}),
    legacySourceVersion: Math.min(
      targetSchemaVersion,
      Math.max(
        1,
        Math.floor(
          finiteNumberOr(
            options.legacySourceVersion ??
              snap.v19Fidelity?.legacySourceVersion ??
              snap.legacySourceVersion ??
              snap.schemaVersion ??
              snap.version,
            19
          )
        )
      )
    ),
    migratedFromLegacy:
      typeof options.migratedFromLegacy === 'boolean'
        ? options.migratedFromLegacy
        : finiteNumberOr(
            snap.v19Fidelity?.legacySourceVersion ??
              snap.legacySourceVersion ??
              snap.schemaVersion ??
              snap.version,
            19
          ) < targetSchemaVersion,
    forbiddenAffinityNumbersScrubbed: true,
    canonicalCounts: {
      vesselClasses: 4,
      offshoreIslands: 8,
      oreVeinTypes: 24,
      homesteadCrops: 38,
      bardicScores: 36,
      musicalInstruments: 12,
      ...(isPlainObject(snap.v19Fidelity?.canonicalCounts) ? snap.v19Fidelity.canonicalCounts : {}),
    },
  };

  const envelopeCore = {
    contractVersion: 1,
    schemaVersion: targetSchemaVersion,
    gameVersion: nonEmptyStringOr(
      options.gameVersion ?? snap.gameVersion,
      targetSchemaVersion === 20 ? '1.0.0-v20' : '1.0.0-v19'
    ),
    campaignId: nonEmptyStringOr(
      options.campaignId ?? snap.campaignId,
      `camp_${computeStableHexHash(String(snap.world?.seed || snap.worldSeed || snap.seed || 'CINDER-7042-GORGE'))}`
    ),
    slotId: canonicalSlotId,
    revision: Math.max(0, Math.floor(finiteNumberOr(options.revision ?? snap.revision, 1))),
    savedAtUtc,
    units: {
      length: 'meter',
      time: 'second',
      angle: 'radian',
      currency: 'gp',
      currencyMinorUnit: 'cp',
      currencyMinorPerMajor: 100,
    },
    world: {
      seed: nonEmptyStringOr(snap.world?.seed ?? snap.worldSeed ?? snap.seed, 'CINDER-7042-GORGE'),
      generatorVersion: Math.max(1, Math.floor(finiteNumberOr(snap.world?.generatorVersion, 1))),
      regionId: nonEmptyStringOr(
        snap.world?.regionId ?? snap.visitedLocations?.[0],
        'anchor_mill_gorge'
      ),
      regionName: nonEmptyStringOr(
        snap.world?.regionName ?? snap.currentRegionName ?? snap.regionName,
        '碎石水车峡谷驿'
      ),
      difficultyId: nonEmptyStringOr(
        snap.world?.difficultyId ?? snap.difficultyMode,
        'balanced'
      ),
      worldDeltas,
    },
    character: heroRecord,
    party: companions,
    clock,
    systems: {
      combat: Object.keys(combatSystem || {}).length > 0 ? combatSystem : null,
      quests: isPlainObject(existingSystems.quests)
        ? safeCloneValue(existingSystems.quests, null)
        : {
            sideQuestStates: isPlainObject(snap.sideQuestStates)
              ? safeCloneValue(snap.sideQuestStates, {})
              : {},
            completedQuests: Array.isArray(snap.completedQuests) ? [...snap.completedQuests] : [],
          },
      inventory: isPlainObject(existingSystems.inventory)
        ? safeCloneValue(existingSystems.inventory, null)
        : {
            affixItems: Array.isArray(snap.affixItems) ? safeCloneValue(snap.affixItems, []) : [],
            craftingMaterials: isPlainObject(snap.craftingMaterials)
              ? safeCloneValue(snap.craftingMaterials, {})
              : {},
          },
      wardrobe: mergedWardrobeSystem,
      maritime: mergedMaritimeSystem,
      leasedPremises: mergedLeasesSystem,
      economy: economySystem,
      companions: companionsSystem,
    },
    rngState: isPlainObject(snap.rngState) ? safeCloneValue(snap.rngState, null) : null,
    v19Fidelity: canonicalFidelity,
    extensions: mergedExtensions,
  };

  const shouldSign =
    options.recomputeChecksum === true ||
    !snap.checksum ||
    snap.checksum === '00000000' ||
    !snap.crc32Signature ||
    snap.crc32Signature === '00000000';

  if (shouldSign) {
    return signSavePayload(envelopeCore);
  }

  return {
    ...envelopeCore,
    checksum: nonEmptyStringOr(snap.checksum, '00000000'),
    crc32Signature: nonEmptyStringOr(snap.crc32Signature, '00000000'),
  };
}
