/**
 * @file src/app/CampaignFactory.js
 * Canonical CharacterFactory, CampaignFactory, Multi-Character Dual-World Orchestrator,
 * and Legacy HUD Submission Adapter (WP-02-04 / W6-B6 / W8-B6-04).
 *
 * Invariants:
 * - Single authoritative producer of CharacterRecord, dual-slice { passport, worldInstance },
 *   and initial campaign SaveEnvelope.
 * - Legacy aliases (characterRecord wrapper, backgroundOriginId, v19AppearanceSpec,
 *   heroName, bodyBuild: 'sturdy', gold/balance/money) are strictly confined to
 *   `adaptLegacyCreatorSubmission(payload)` and NEVER leak onto CharacterDraft or
 *   CharacterRecord.
 * - Multi-homeland birthplace resolution (W6-B6): resolves seed-authentic homeland
 *   settlements & StartingRegionContext via `BirthplaceResolver`, eliminating the
 *   legacy Mill Gorge (0,0) / (-5.4, 4.6) hardcoded starter funnel while preserving
 *   100% backward compatibility with explicit/adapted coordinates and bare studio tests.
 * - Multi-Character Roster & Cross-World Carryover (W8-B6-04):
 *   1) `characterSourceMode === 'create_new_character'`: creates a brand-new character
 *      with decoupled permanent `passportId` (`pass_*`) and unified private `hiddenFortune`
 *      (`HiddenLuckService.createInitialHiddenFortune` + portable 4-lane vector) without
 *      leaking raw luck numbers to public CharacterRecord or UI layers.
 *   2) `characterSourceMode === 'use_existing_passport'`: carries an existing
 *      `CharacterPassport` from `ProfileRosterStore` into a brand-new world or external
 *      friend world while preserving 100% of level, XP, appearance, bodyProfile, abilities,
 *      inventory item `instanceId`s, provenance stamps, learned skills/recipes/blueprints,
 *      mounts/pets/companions, and private `hiddenFortune`, defaulting target-world wallet
 *      to 0 GP on a brand-new world (unless explicit `travelGoldGp` is specified) with zero
 *      pollution of the character's original home world.
 * - Dual-World Preset Modes (W8-B6-04):
 *   1) `worldMode === 'free_random'`: custom/random/recommended-unseen seed + tunable
 *      `rarityPresetId` (`RARITY_TUNING_PRESETS`).
 *   2) `worldMode === 'official_standard'`: strictly locked to
 *      `getOfficialWorldPreset('standard_01')` (`worldSeed`, `generatorVersion`,
 *      `hubTopologyVersion`, `rarityPlanVersion`).
 * - Zero Unicode emoji and zero spaced middle-dot characters.
 */

import {
  ABILITY_KEYS,
  BODY_BUILD_IDS,
  CANONICAL_SAVE_SCHEMA_VERSION,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAppearanceMorph,
  validateBodyProfile,
  validateCharacterRecord,
  validateSaveEnvelope,
  validateTextHygiene,
  validateWorldClockState,
} from '../contracts/validators.js';
import {
  GRAND_HUB_TOPOLOGY_VERSION,
  getOfficialWorldPreset,
} from '../core/GrandHubTopologySpec.js';
import { createInitialHiddenFortune } from '../core/HiddenLuckService.js';
import {
  createCampaignId,
  createPassportId,
  createProfileId,
  createWorldId,
  isValidIdentityId,
  validateDecoupledIdentityBundle,
} from '../core/IdentityIds.js';
import {
  RARITY_PLAN_VERSION,
  RARITY_TUNING_PRESETS,
  createRarityTuningProfile,
} from '../core/RarityTuningConfig.js';
import { EXPANDED_PLAYABLE_RACES } from '../rules/expansions/PlayableRacesAndMorphs.js';
import {
  EXPANDED_CLASSES,
  EXPANDED_SUBCLASSES_BY_ID,
} from '../rules/expansions/ClassesSubclassesAndFeats.js';
import {
  scrubForbiddenAffinityKeysDeep,
  signSavePayload,
} from '../save/LegacySaveAdapter.js';
import {
  PASSPORT_SCHEMA_VERSION,
  PORTABILITY_STORAGE_FORMAT_VERSION,
  WORLD_INSTANCE_SCHEMA_VERSION,
  computeDeterministicPortableHash,
  createDeterministicHiddenFortune,
  deriveDeterministicItemInstanceId,
  preserveHiddenFortune,
} from '../save/PortableSaveMigration.js';
import {
  DEFAULT_LOCAL_PROFILE_ID,
  ProfileRosterStore,
  createProfileRosterStore,
} from '../save/ProfileRosterStore.js';
import {
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_MIN,
  ORIGIN_BACKGROUNDS_8,
  RACE_CARD_PRESENTATION,
  STARTING_ALLEGIANCE_FACTIONS_6,
  buildCanonicalBodyProfile,
  buildStarterInventoryAndEquipment,
  computeAppearanceMorphHash,
  toCanonicalBodyBuildId,
} from '../systems/CharacterCreationAndFaceMorph3D.js';
import {
  BIRTH_MODES,
  getCharacterBirthContext,
  getDraftWorldContext,
  getHomelandById,
  isValidBirthMode,
  registerCharacterBirthContext,
  registerDraftWorldContext,
  resolveBirthplace,
} from '../worldgen/birth/index.js';
import { reviewSeed } from '../world/generation/WorldCompatibility.js';
import {
  CAMPAIGN_WORLD_MODES,
  CHARACTER_SOURCE_MODES,
  DEFAULT_CHARACTER_SOURCE_MODE,
  DEFAULT_GENERATOR_VERSION,
  DEFAULT_OFFICIAL_WORLD_PRESET_ID,
  DEFAULT_RARITY_PRESET_ID,
  DEFAULT_RULESET_ID,
  DEFAULT_WORLD_MODE,
  DEFAULT_WORLD_PRESET_ID,
  generateRecommendedUnseenSeed,
  getDraftPassportContext,
  isValidCampaignWorldMode,
  isValidCharacterSourceMode,
  isValidRarityPresetId,
} from './CampaignDraft.js';

const FORBIDDEN_CURRENCY_ALIASES = Object.freeze(['gold', 'balance', 'money']);
const FORBIDDEN_LEGACY_CHARACTER_FIELDS = Object.freeze([
  'backgroundOriginId',
  'v19AppearanceSpec',
  'gold',
  'balance',
  'money',
]);
const FORBIDDEN_PUBLIC_FORTUNE_FIELDS = Object.freeze([
  'hiddenFortune',
  'baseLuck',
  'karmaStreak',
  'blessingShift',
  'fateTurbulence',
  'misfortuneDebt',
]);

const ORIGIN_BY_ID = new Map(ORIGIN_BACKGROUNDS_8.map((o) => [o.id, o]));
const FACTION_BY_ID = new Map(STARTING_ALLEGIANCE_FACTIONS_6.map((f) => [f.id, f]));

/**
 * Private WeakMap storing explicit starter overrides extracted from a legacy
 * `characterRecord` submission (`id`, `spawnWorldPos`, `goldGp`, `inventory`, `equipped`)
 * without polluting `CharacterDraft` with non-contract fields.
 */
const _ADAPTED_DRAFT_OVERRIDES = new WeakMap();

let _characterIdSeq = 0;
let _defaultProfileRosterStore = null;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidVec3(value) {
  return (
    isPlainObject(value) &&
    isFiniteNumber(value.x) &&
    isFiniteNumber(value.y) &&
    isFiniteNumber(value.z)
  );
}

function normalizeNullableString(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') return String(value);
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function clonePlain(value) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => clonePlain(item));
  }
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) {
      out[k] = clonePlain(v);
    }
  }
  return out;
}

function uniqueStrings(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  const seen = new Set();
  for (const raw of list) {
    if (typeof raw === 'string' && raw.trim().length > 0) {
      const clean = raw.trim();
      if (!seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    }
  }
  return out;
}

/**
 * Returns or initializes the shared default in-process `ProfileRosterStore`.
 */
export function getDefaultProfileRosterStore() {
  if (!_defaultProfileRosterStore) {
    _defaultProfileRosterStore = createProfileRosterStore();
  }
  return _defaultProfileRosterStore;
}

/**
 * Overrides the shared default `ProfileRosterStore` (or resets to null).
 */
export function setDefaultProfileRosterStore(store) {
  _defaultProfileRosterStore = store instanceof ProfileRosterStore ? store : null;
  return _defaultProfileRosterStore;
}

/**
 * Creates a unified private `hiddenFortune` payload combining:
 * - `HiddenLuckService.createInitialHiddenFortune` (`baseLuck`, `karmaStreak`,
 *   `blessingShift`, `fateTurbulence`, `misfortuneDebt`, `echoCount`, `lastOutcomeTag`)
 * - `PortableSaveMigration.createDeterministicHiddenFortune` (`schemaVersion: 1`,
 *   `seedVector`, `entropyDigest`, `encounterDriftBias`, `epochCounter`, `sealed: true`)
 * so both `HiddenLuckService` and `ProfileRosterStore` operate natively with zero loss.
 */
export function createUnifiedHiddenFortune(seedMaterial) {
  const materialStr =
    typeof seedMaterial === 'string' ? seedMaterial : JSON.stringify(seedMaterial);
  const portableVector = createDeterministicHiddenFortune(materialStr);
  const luckVector = createInitialHiddenFortune(materialStr);
  return {
    ...portableVector,
    ...luckVector,
  };
}

/**
 * Preserves an existing character's private `hiddenFortune` across cross-world travel
 * without reseeding or flattening either the 4-lane portable vector or `HiddenLuckService` axes.
 */
export function preserveUnifiedHiddenFortune(existingFortune, fallbackMaterial) {
  const materialStr =
    typeof fallbackMaterial === 'string' ? fallbackMaterial : JSON.stringify(fallbackMaterial);
  const preservedPortable = preserveHiddenFortune(existingFortune, materialStr);
  const hasHiddenLuckAxes =
    isPlainObject(existingFortune) &&
    isFiniteNumber(existingFortune.baseLuck) &&
    isFiniteNumber(existingFortune.fateTurbulence);
  const luckAxes = hasHiddenLuckAxes
    ? {
        version: Number.isInteger(existingFortune.version) ? existingFortune.version : 1,
        baseLuck: Number(existingFortune.baseLuck),
        karmaStreak: isFiniteNumber(existingFortune.karmaStreak)
          ? Number(existingFortune.karmaStreak)
          : 0,
        blessingShift: isFiniteNumber(existingFortune.blessingShift)
          ? Number(existingFortune.blessingShift)
          : 0,
        fateTurbulence: Number(existingFortune.fateTurbulence),
        misfortuneDebt: isFiniteNumber(existingFortune.misfortuneDebt)
          ? Number(existingFortune.misfortuneDebt)
          : 0,
        echoCount: Number.isInteger(existingFortune.echoCount) ? existingFortune.echoCount : 0,
        lastOutcomeTag: isNonEmptyString(existingFortune.lastOutcomeTag)
          ? existingFortune.lastOutcomeTag.trim()
          : 'none',
      }
    : createInitialHiddenFortune(preservedPortable.entropyDigest || materialStr);

  return {
    ...preservedPortable,
    ...luckAxes,
  };
}

const COMPATIBILITY_OPTION_KEYS = new Set(['supported', 'requirements', 'available']);
const COMPATIBILITY_DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const OPTIONAL_WORLD_VERSION_KEYS = Object.freeze([
  'hubTopologyVersion',
  'locationVersion',
  'layoutVersion',
  'plantProfileVersion',
  'rarityPlanVersion',
  'protocolVersion',
  'wireVersion',
]);
const OPTIONAL_WORLD_META_KEYS = Object.freeze([
  'presetId',
  'rulesetHash',
  'gameplayManifestHash',
  'visualManifestHash',
  'legacySource',
  'migrationSource',
  'legacy',
  'migratedFromLegacy',
  'schemaVersion',
  'migratedFromSchemaVersion',
  'legacySourceVersion',
]);

function readOwnSafeDataProperty(target, key) {
  if (!target || typeof target !== 'object') return { ok: true, found: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(target, key);
  if (!desc) return { ok: true, found: false, value: undefined };
  if (!Object.prototype.hasOwnProperty.call(desc, 'value')) {
    return { ok: false, reason: 'accessor_property' };
  }
  if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
  return { ok: true, found: true, value: desc.value };
}

function readCompatibilityOptions(options) {
  if (!options || typeof options !== 'object') return { ok: true, value: {} };
  const outer = readOwnSafeDataProperty(options, 'compatibility');
  if (!outer.ok) return outer;
  if (!outer.found || outer.value === undefined) return { ok: true, value: {} };
  const raw = outer.value;
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, reason: 'invalid_compatibility_options' };
  }
  const proto = Object.getPrototypeOf(raw);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, reason: 'invalid_compatibility_options' };
  }
  const out = {};
  for (const k of Reflect.ownKeys(raw)) {
    if (typeof k !== 'string') return { ok: false, reason: 'invalid_field_key' };
    if (COMPATIBILITY_DANGEROUS_KEYS.has(k)) return { ok: false, reason: 'dangerous_property' };
    if (!COMPATIBILITY_OPTION_KEYS.has(k)) return { ok: false, reason: 'unknown_field' };
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !Object.prototype.hasOwnProperty.call(desc, 'value')) {
      return { ok: false, reason: 'accessor_property' };
    }
    if (!desc.enumerable) return { ok: false, reason: 'non_enumerable_property' };
    if (desc.value !== undefined) out[k] = desc.value;
  }
  return { ok: true, value: out };
}

function buildCompatibilityWorldPayload(input, normalizedDraft, officialPreset) {
  const payload = {
    seed: normalizedDraft.seed.trim(),
    worldMode: normalizedDraft.worldMode,
    worldPresetId: normalizedDraft.worldPresetId.trim(),
    generatorVersion: normalizedDraft.generatorVersion,
    rulesetId: normalizedDraft.rulesetId.trim(),
  };
  if (normalizedDraft.officialPresetId !== undefined && normalizedDraft.officialPresetId !== null) {
    payload.officialPresetId = normalizedDraft.officialPresetId;
  }
  if (normalizedDraft.rarityPresetId !== undefined && normalizedDraft.rarityPresetId !== null) {
    payload.rarityPresetId = normalizedDraft.rarityPresetId;
  }
  for (const key of OPTIONAL_WORLD_VERSION_KEYS) {
    const prop = readOwnSafeDataProperty(input, key);
    if (!prop.ok) return prop;
    if (prop.found && prop.value !== undefined) {
      payload[key] = prop.value;
    }
  }
  for (const key of OPTIONAL_WORLD_META_KEYS) {
    const prop = readOwnSafeDataProperty(input, key);
    if (!prop.ok) return prop;
    if (prop.found && prop.value !== undefined && prop.value !== null) {
      payload[key] = prop.value;
    }
  }
  if (officialPreset) {
    if (payload.hubTopologyVersion === undefined) {
      payload.hubTopologyVersion = officialPreset.hubTopologyVersion;
    }
    if (payload.rarityPlanVersion === undefined) {
      payload.rarityPlanVersion = officialPreset.rarityPlanVersion;
    }
    if (payload.rulesetHash === undefined) {
      payload.rulesetHash = officialPreset.rulesetHash;
    }
    if (payload.gameplayManifestHash === undefined) {
      payload.gameplayManifestHash = officialPreset.gameplayManifestHash;
    }
  }
  return { ok: true, value: payload };
}

function throwCompatibilityError(reason, compatibility = null) {
  const gaps = Array.isArray(compatibility?.gaps) ? compatibility.gaps : [];
  const errors =
    gaps.length > 0
      ? gaps
          .filter((g) => g.blocking)
          .map((g) => ({
            path: g.path.join('.'),
            code: 'WORLD_COMPATIBILITY_FAILED',
            reason: g.reason,
            module: g.module,
            dependencyPath: [...g.path],
            message: `${g.module} failed compatibility review (${g.reason})`,
          }))
      : [
          {
            path: 'compatibility',
            code: 'WORLD_COMPATIBILITY_FAILED',
            reason,
            message: `Campaign compatibility review failed (${reason})`,
          },
        ];
  const err = new CampaignValidationError(
    'WORLD_COMPATIBILITY_FAILED',
    `Campaign compatibility pre-validation failed: ${reason}`,
    errors
  );
  err.reason = reason;
  err.compatibility = compatibility;
  throw err;
}

/**
 * Structured validation error thrown by CharacterFactory and CampaignFactory.
 */
export class CampaignValidationError extends Error {
  constructor(code, message, errors = []) {
    super(message);
    this.name = 'CampaignValidationError';
    this.code = code;
    this.errors = Array.isArray(errors) ? errors : [];
  }
}

function hasDirectMorphKeys(obj) {
  if (!isPlainObject(obj)) return false;
  return Boolean(
    obj.faceShapeId ||
      obj.hairstyleId ||
      obj.hairColorId ||
      obj.eyeStyleId ||
      obj.facialMarkId ||
      obj.skinToneId ||
      obj.bodyBuildId ||
      obj.bodyBuild
  );
}

function adaptAppearanceMorphCandidate(rawMorph, { raceId = '', subraceId = null } = {}) {
  if (!isPlainObject(rawMorph)) {
    return null;
  }

  const rawBuild = rawMorph.bodyBuildId ?? rawMorph.bodyBuild;
  const mappedBuild = toCanonicalBodyBuildId(rawBuild, { strict: true });
  const bodyBuildId = mappedBuild || (typeof rawBuild === 'string' ? rawBuild.trim() : '');

  const heightScale =
    rawMorph.heightScale !== undefined && rawMorph.heightScale !== null
      ? Number(rawMorph.heightScale)
      : NaN;

  const rf = isPlainObject(rawMorph.racialFeatures)
    ? {
        ...(isFiniteNumber(rawMorph.racialFeatures.elfEarAngle)
          ? { elfEarAngle: Number(rawMorph.racialFeatures.elfEarAngle) }
          : {}),
        ...(isFiniteNumber(rawMorph.racialFeatures.beastEarTuft)
          ? { beastEarTuft: Number(rawMorph.racialFeatures.beastEarTuft) }
          : {}),
        ...(isFiniteNumber(rawMorph.racialFeatures.tailFluffiness)
          ? { tailFluffiness: Number(rawMorph.racialFeatures.tailFluffiness) }
          : {}),
        ...(isFiniteNumber(rawMorph.racialFeatures.dwarfBeardRings)
          ? { dwarfBeardRings: Math.round(Number(rawMorph.racialFeatures.dwarfBeardRings)) }
          : {}),
        ...(isFiniteNumber(rawMorph.racialFeatures.hornCrownStyle)
          ? { hornCrownStyle: Math.round(Number(rawMorph.racialFeatures.hornCrownStyle)) }
          : {}),
      }
    : undefined;

  const lineageKind = rawMorph.lineageKind || RACE_CARD_PRESENTATION[raceId]?.lineageKind || '';

  let earType = isNonEmptyString(rawMorph.earType) ? rawMorph.earType.trim() : undefined;
  if (!earType && rf) {
    if (isFiniteNumber(rf.beastEarTuft) && rf.beastEarTuft > 0.08) {
      earType =
        lineageKind === 'beastkin_cat'
          ? `beastkin_cat_${rf.beastEarTuft.toFixed(2)}`
          : `beastkin_wolf_${rf.beastEarTuft.toFixed(2)}`;
    } else if (isFiniteNumber(rf.elfEarAngle) && rf.elfEarAngle > 0.08) {
      earType = `elven_pointed_${rf.elfEarAngle.toFixed(2)}`;
    }
  }

  let hornType = isNonEmptyString(rawMorph.hornType) ? rawMorph.hornType.trim() : undefined;
  if (!hornType && rf && isFiniteNumber(rf.hornCrownStyle) && rf.hornCrownStyle > 0) {
    hornType = `horn_crown_style_${rf.hornCrownStyle}`;
  }

  const snoutType = isNonEmptyString(rawMorph.snoutType) ? rawMorph.snoutType.trim() : undefined;
  let beardType = isNonEmptyString(rawMorph.beardType) ? rawMorph.beardType.trim() : undefined;
  if (!beardType && rf && isFiniteNumber(rf.dwarfBeardRings) && rf.dwarfBeardRings > 0) {
    beardType = `dwarven_clasps_${rf.dwarfBeardRings}`;
  }
  const auraType = isNonEmptyString(rawMorph.auraType) ? rawMorph.auraType.trim() : undefined;

  const morphOut = {
    faceShapeId: typeof rawMorph.faceShapeId === 'string' ? rawMorph.faceShapeId.trim() : '',
    hairstyleId: typeof rawMorph.hairstyleId === 'string' ? rawMorph.hairstyleId.trim() : '',
    hairColorId: typeof rawMorph.hairColorId === 'string' ? rawMorph.hairColorId.trim() : '',
    eyeStyleId: typeof rawMorph.eyeStyleId === 'string' ? rawMorph.eyeStyleId.trim() : '',
    facialMarkId: typeof rawMorph.facialMarkId === 'string' ? rawMorph.facialMarkId.trim() : '',
    skinToneId: typeof rawMorph.skinToneId === 'string' ? rawMorph.skinToneId.trim() : '',
    bodyBuildId,
    heightScale,
    ...(earType ? { earType } : {}),
    ...(hornType ? { hornType } : {}),
    ...(snoutType ? { snoutType } : {}),
    ...(beardType ? { beardType } : {}),
    ...(auraType ? { auraType } : {}),
    ...(rf && Object.keys(rf).length > 0 ? { racialFeatures: rf } : {}),
  };

  const canComputeHash =
    isNonEmptyString(morphOut.faceShapeId) &&
    isNonEmptyString(morphOut.hairstyleId) &&
    isNonEmptyString(morphOut.hairColorId) &&
    isNonEmptyString(morphOut.eyeStyleId) &&
    isNonEmptyString(morphOut.facialMarkId) &&
    isNonEmptyString(morphOut.skinToneId) &&
    BODY_BUILD_IDS.includes(morphOut.bodyBuildId) &&
    isFiniteNumber(morphOut.heightScale);

  morphOut.morphHash = isNonEmptyString(rawMorph.morphHash)
    ? rawMorph.morphHash.trim()
    : canComputeHash
      ? computeAppearanceMorphHash({ ...morphOut, raceId, subraceId })
      : '';

  return morphOut;
}

/**
 * Boundary adapter converting legacy HUD creator submissions
 * (`{ characterRecord, backgroundOriginId, heroName, v19AppearanceSpec, ... }`)
 * into a strictly canonical `CharacterDraft` with zero legacy alias leakage.
 *
 * NOTE: Does NOT invent missing required fields (no `monastery_scribe` or default level 3).
 */
export function adaptLegacyCreatorSubmission(payload) {
  if (!isPlainObject(payload)) {
    throw new CampaignValidationError(
      'INVALID_SUBMISSION_PAYLOAD',
      'Creator submission payload must be a plain object',
      [{ path: 'payload', code: 'INVALID_SUBMISSION_PAYLOAD', message: 'Expected plain object payload' }]
    );
  }

  const nested = isPlainObject(payload.characterRecord) ? payload.characterRecord : null;
  const source = nested ?? payload;

  // 1. Hero Name (never silently fall back to hardcoded default hero name)
  const rawName = source.name ?? source.heroName ?? payload.heroName ?? payload.name;
  const name = typeof rawName === 'string' ? rawName.trim() : '';

  // 2. Race & Subrace (guard against V7 creatorForm where creatorForm.originId held raceId)
  let rawRaceId = source.raceId ?? payload.raceId;
  if (
    !isNonEmptyString(rawRaceId) &&
    isNonEmptyString(payload.originId) &&
    Boolean(EXPANDED_PLAYABLE_RACES[payload.originId.trim()]) &&
    (isNonEmptyString(payload.backgroundOriginId) || isNonEmptyString(payload.originBackgroundId))
  ) {
    rawRaceId = payload.originId;
  }
  const raceId = typeof rawRaceId === 'string' ? rawRaceId.trim() : '';
  const subraceId = normalizeNullableString(source.subraceId ?? payload.subraceId);

  // 3. Class & Subclass
  const rawClassId = source.classId ?? payload.classId;
  const classId = typeof rawClassId === 'string' ? rawClassId.trim() : '';
  const subclassId = normalizeNullableString(source.subclassId ?? payload.subclassId);

  // 4. Origin Background (CRITICAL: unpack nested.originId / payload.backgroundOriginId, never monastery_scribe)
  let rawOriginId = '';
  if (nested && isNonEmptyString(nested.originId)) {
    rawOriginId = nested.originId;
  } else if (isNonEmptyString(payload.backgroundOriginId)) {
    rawOriginId = payload.backgroundOriginId;
  } else if (isNonEmptyString(source.backgroundOriginId)) {
    rawOriginId = source.backgroundOriginId;
  } else if (isNonEmptyString(payload.originBackgroundId)) {
    rawOriginId = payload.originBackgroundId;
  } else if (isNonEmptyString(source.originBackgroundId)) {
    rawOriginId = source.originBackgroundId;
  } else if (isNonEmptyString(source.originId)) {
    rawOriginId = source.originId;
  } else if (isNonEmptyString(payload.originId)) {
    rawOriginId = payload.originId;
  }
  const originId = typeof rawOriginId === 'string' ? rawOriginId.trim() : '';

  // 5. Allegiance Faction & Optional Birth Mode
  const allegianceFactionId = normalizeNullableString(
    source.allegianceFactionId ??
      payload.allegianceFactionId ??
      source.factionId ??
      payload.factionId ??
      source.startingAllegianceId ??
      payload.startingAllegianceId
  );

  const rawBirthMode = source.birthMode ?? payload.birthMode;
  const birthMode = isNonEmptyString(rawBirthMode) ? rawBirthMode.trim() : undefined;
  const rawHomelandId = source.homelandId ?? payload.homelandId;
  const homelandId = isNonEmptyString(rawHomelandId) ? rawHomelandId.trim() : undefined;

  // 6. Six Ability Scores
  const rawAbilities =
    source.abilities ??
    payload.abilities ??
    source.finalAbilities ??
    payload.finalAbilities ??
    source.abilityScores ??
    payload.abilityScores ??
    null;

  let abilities = null;
  if (isPlainObject(rawAbilities)) {
    abilities = {};
    for (const key of ABILITY_KEYS) {
      if (rawAbilities[key] !== undefined) {
        abilities[key] = Number(rawAbilities[key]);
      }
    }
  }

  // 7. AppearanceMorph
  const rawMorphSource =
    source.appearanceMorph ??
    payload.appearanceMorph ??
    source.v19AppearanceSpec ??
    payload.v19AppearanceSpec ??
    source.morphSpec ??
    payload.morphSpec ??
    source.faceMorph ??
    payload.faceMorph ??
    (hasDirectMorphKeys(source) ? source : hasDirectMorphKeys(payload) ? payload : null);

  const appearanceMorph = adaptAppearanceMorphCandidate(rawMorphSource, { raceId, subraceId });

  // 8. BodyProfile (preserve explicit meter profile, or derive when raceId & morph dimensions are valid)
  let bodyProfile = null;
  if (isPlainObject(source.bodyProfile)) {
    bodyProfile = clonePlain(source.bodyProfile);
  } else if (isPlainObject(payload.bodyProfile)) {
    bodyProfile = clonePlain(payload.bodyProfile);
  } else if (
    isNonEmptyString(raceId) &&
    Boolean(EXPANDED_PLAYABLE_RACES[raceId]) &&
    appearanceMorph &&
    BODY_BUILD_IDS.includes(appearanceMorph.bodyBuildId) &&
    isFiniteNumber(appearanceMorph.heightScale) &&
    appearanceMorph.heightScale >= HEIGHT_SCALE_MIN &&
    appearanceMorph.heightScale <= HEIGHT_SCALE_MAX
  ) {
    bodyProfile = buildCanonicalBodyProfile({
      raceId,
      bodyBuildId: appearanceMorph.bodyBuildId,
      heightScale: appearanceMorph.heightScale,
    });
  }

  // 9. Starting Skills
  const rawSkills =
    (Array.isArray(source.startingSkills) && source.startingSkills) ||
    (Array.isArray(payload.startingSkills) && payload.startingSkills) ||
    (Array.isArray(source.skills) && source.skills) ||
    (Array.isArray(source.skillProficiencies) && source.skillProficiencies) ||
    null;

  const startingSkills = Array.isArray(rawSkills)
    ? Array.from(
        new Set(rawSkills.filter((sk) => isNonEmptyString(sk)).map((sk) => sk.trim()))
      )
    : undefined;

  const draft = {
    name,
    raceId,
    subraceId,
    classId,
    subclassId,
    originId,
    allegianceFactionId,
    ...(birthMode !== undefined ? { birthMode } : {}),
    ...(homelandId !== undefined ? { homelandId } : {}),
    abilities,
    bodyProfile,
    appearanceMorph,
    ...(startingSkills !== undefined ? { startingSkills } : {}),
  };

  if (isNonEmptyString(payload.seed)) {
    registerDraftWorldContext(draft, {
      seed: payload.seed.trim(),
      generatorVersion: payload.generatorVersion,
    });
  }

  // Capture explicit spawn/gold/inventory/equipped from nested characterRecord or legacy payload
  // inside private WeakMap so CharacterRecord fidelity is 100% preserved without polluting CharacterDraft.
  const overrides = {};
  const rawId = source.id ?? payload.id;
  if (isNonEmptyString(rawId)) {
    overrides.id = rawId.trim();
  }

  const rawSpawn = source.spawnWorldPos ?? payload.spawnWorldPos;
  if (isValidVec3(rawSpawn)) {
    overrides.spawnWorldPos = {
      x: Number(rawSpawn.x),
      y: Number(rawSpawn.y),
      z: Number(rawSpawn.z),
    };
  }

  const rawGold =
    source.goldGp ??
    payload.goldGp ??
    source.gold ??
    payload.gold ??
    source.balance ??
    payload.balance ??
    source.money ??
    payload.money;
  if (isFiniteNumber(rawGold) && rawGold >= 0) {
    overrides.goldGp = Number(rawGold);
  }

  const rawInv = Array.isArray(source.inventory)
    ? source.inventory
    : Array.isArray(payload.inventory)
      ? payload.inventory
      : null;
  if (Array.isArray(rawInv)) {
    overrides.inventory = clonePlain(rawInv);
  }

  const rawEquipped = isPlainObject(source.equipped)
    ? source.equipped
    : isPlainObject(payload.equipped)
      ? payload.equipped
      : null;
  if (isPlainObject(rawEquipped)) {
    overrides.equipped = clonePlain(rawEquipped);
  }

  if (Object.keys(overrides).length > 0) {
    _ADAPTED_DRAFT_OVERRIDES.set(draft, overrides);
  }

  return draft;
}

/**
 * Strictly validates a canonical `CharacterDraft` with zero silent fallbacks.
 */
export function validateCharacterDraft(draft, options = {}) {
  const errors = [];
  const path = options.path || 'characterDraft';

  if (!isPlainObject(draft)) {
    errors.push({
      path,
      code: 'INVALID_CHARACTER_DRAFT',
      message: 'CharacterDraft must be a plain object',
    });
    return { ok: false, errors };
  }

  for (const forbidden of FORBIDDEN_LEGACY_CHARACTER_FIELDS) {
    if (forbidden in draft) {
      errors.push({
        path: `${path}.${forbidden}`,
        code: FORBIDDEN_CURRENCY_ALIASES.includes(forbidden)
          ? 'FORBIDDEN_PARALLEL_CURRENCY_FIELD'
          : 'LEGACY_FIELD_LEAK',
        message: `Forbidden legacy field "${forbidden}" on CharacterDraft; run adaptLegacyCreatorSubmission first`,
      });
    }
  }

  if (!isNonEmptyString(draft.name)) {
    errors.push({
      path: `${path}.name`,
      code: 'MISSING_HERO_NAME',
      message: 'CharacterDraft.name is required',
    });
  } else {
    errors.push(...validateTextHygiene(draft.name, `${path}.name`).errors);
  }

  const raceDef = isNonEmptyString(draft.raceId) ? EXPANDED_PLAYABLE_RACES[draft.raceId] : null;
  if (!isNonEmptyString(draft.raceId)) {
    errors.push({
      path: `${path}.raceId`,
      code: 'MISSING_RACE_ID',
      message: 'CharacterDraft.raceId is required',
    });
  } else if (!raceDef) {
    errors.push({
      path: `${path}.raceId`,
      code: 'UNKNOWN_RACE_ID',
      message: `Unrecognized playable raceId "${draft.raceId}"`,
    });
  } else if (draft.subraceId !== null && draft.subraceId !== undefined) {
    if (
      typeof draft.subraceId !== 'string' ||
      !draft.subraceId.trim() ||
      (Array.isArray(raceDef.subraces) &&
        raceDef.subraces.length > 0 &&
        !raceDef.subraces.some((sr) => sr.id === draft.subraceId))
    ) {
      errors.push({
        path: `${path}.subraceId`,
        code: 'INVALID_SUBRACE_ID',
        message: `Invalid subraceId "${draft.subraceId}" for race "${draft.raceId}"`,
      });
    }
  }

  const classDef = isNonEmptyString(draft.classId) ? EXPANDED_CLASSES[draft.classId] : null;
  if (!isNonEmptyString(draft.classId)) {
    errors.push({
      path: `${path}.classId`,
      code: 'MISSING_CLASS_ID',
      message: 'CharacterDraft.classId is required',
    });
  } else if (!classDef) {
    errors.push({
      path: `${path}.classId`,
      code: 'UNKNOWN_CLASS_ID',
      message: `Unrecognized playable classId "${draft.classId}"`,
    });
  } else if (draft.subclassId !== null && draft.subclassId !== undefined) {
    const validInClass =
      Array.isArray(classDef.subclasses) && classDef.subclasses.some((sc) => sc.id === draft.subclassId);
    const validCrossClass = Boolean(
      EXPANDED_SUBCLASSES_BY_ID?.[draft.subclassId]?.compatibleClassIds?.includes(draft.classId)
    );
    if (typeof draft.subclassId !== 'string' || (!validInClass && !validCrossClass)) {
      errors.push({
        path: `${path}.subclassId`,
        code: 'INVALID_SUBCLASS_ID',
        message: `Invalid subclassId "${draft.subclassId}" for class "${draft.classId}"`,
      });
    }
  }

  if (!isNonEmptyString(draft.originId)) {
    errors.push({
      path: `${path}.originId`,
      code: 'MISSING_ORIGIN_ID',
      message: 'CharacterDraft.originId is required; silent fallback to monastery_scribe is forbidden',
    });
  } else if (!ORIGIN_BY_ID.has(draft.originId)) {
    errors.push({
      path: `${path}.originId`,
      code: 'UNKNOWN_ORIGIN_ID',
      message: `Unrecognized originId "${draft.originId}"; must be one of canonical V19/V20 origins`,
    });
  }

  if (draft.allegianceFactionId !== null && draft.allegianceFactionId !== undefined) {
    if (typeof draft.allegianceFactionId !== 'string' || !FACTION_BY_ID.has(draft.allegianceFactionId)) {
      errors.push({
        path: `${path}.allegianceFactionId`,
        code: 'UNKNOWN_ALLEGIANCE_FACTION_ID',
        message: `Unrecognized allegianceFactionId "${draft.allegianceFactionId}"`,
      });
    }
  }

  if (draft.birthMode !== undefined && draft.birthMode !== null) {
    if (!isValidBirthMode(draft.birthMode)) {
      errors.push({
        path: `${path}.birthMode`,
        code: 'INVALID_BIRTH_MODE',
        message: `birthMode must be one of [${BIRTH_MODES.join(', ')}]`,
      });
    }
  }

  if (draft.homelandId !== undefined && draft.homelandId !== null) {
    if (typeof draft.homelandId !== 'string' || !getHomelandById(draft.homelandId)) {
      errors.push({
        path: `${path}.homelandId`,
        code: 'UNKNOWN_HOMELAND_ID',
        message: `Unrecognized homelandId "${String(draft.homelandId)}"`,
      });
    }
  }

  const minAbility = options.strictCreationBounds ? 8 : 1;
  const maxAbility = options.strictCreationBounds ? 17 : 30;
  if (!isPlainObject(draft.abilities)) {
    errors.push({
      path: `${path}.abilities`,
      code: 'MISSING_ABILITIES',
      message: 'CharacterDraft.abilities object is required',
    });
  } else {
    for (const key of ABILITY_KEYS) {
      const score = draft.abilities[key];
      if (typeof score !== 'number' || !Number.isInteger(score) || score < minAbility || score > maxAbility) {
        errors.push({
          path: `${path}.abilities.${key}`,
          code: 'INVALID_ABILITY_SCORE',
          message: `Ability ${key} must be an integer in [${minAbility}, ${maxAbility}]`,
        });
      }
    }
  }

  const bodyCheck = validateBodyProfile(draft.bodyProfile, `${path}.bodyProfile`);
  errors.push(...bodyCheck.errors);
  if (
    bodyCheck.ok &&
    isNonEmptyString(draft.raceId) &&
    draft.bodyProfile.raceId !== draft.raceId
  ) {
    errors.push({
      path: `${path}.bodyProfile.raceId`,
      code: 'BODY_PROFILE_RACE_MISMATCH',
      message: `BodyProfile.raceId ("${draft.bodyProfile.raceId}") must match CharacterDraft.raceId ("${draft.raceId}")`,
    });
  }

  const morphCheck = validateAppearanceMorph(draft.appearanceMorph, `${path}.appearanceMorph`);
  errors.push(...morphCheck.errors);
  if (isPlainObject(draft.appearanceMorph)) {
    if ('bodyBuild' in draft.appearanceMorph || 'v19AppearanceSpec' in draft.appearanceMorph) {
      errors.push({
        path: `${path}.appearanceMorph`,
        code: 'LEGACY_MORPH_FIELD_LEAK',
        message: 'AppearanceMorph must use canonical bodyBuildId without legacy bodyBuild/v19AppearanceSpec aliases',
      });
    }
  }

  if (draft.startingSkills !== undefined) {
    if (
      !Array.isArray(draft.startingSkills) ||
      !draft.startingSkills.every((sk) => isNonEmptyString(sk))
    ) {
      errors.push({
        path: `${path}.startingSkills`,
        code: 'INVALID_STARTING_SKILLS',
        message: 'startingSkills must be an array of non-empty skill IDs',
      });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

/**
 * Validates a full `CampaignDraft` object (including dual-world preset locks
 * and multi-character roster source mode invariants).
 */
export function validateCampaignDraft(campaignDraft, options = {}) {
  const errors = [];
  if (!isPlainObject(campaignDraft) && !(campaignDraft && typeof campaignDraft === 'object')) {
    errors.push({
      path: 'campaignDraft',
      code: 'INVALID_CAMPAIGN_DRAFT',
      message: 'CampaignDraft must be an object',
    });
    return { ok: false, errors };
  }

  if (campaignDraft.draftId !== undefined && !isNonEmptyString(campaignDraft.draftId)) {
    errors.push({
      path: 'draftId',
      code: 'INVALID_DRAFT_ID',
      message: 'draftId must be a non-empty string when provided',
    });
  }
  if (!isNonEmptyString(campaignDraft.seed)) {
    errors.push({
      path: 'seed',
      code: 'MISSING_SEED',
      message: 'CampaignDraft.seed is required',
    });
  } else {
    errors.push(...validateTextHygiene(campaignDraft.seed, 'seed').errors);
  }
  if (!isNonEmptyString(campaignDraft.difficultyId)) {
    errors.push({
      path: 'difficultyId',
      code: 'MISSING_DIFFICULTY_ID',
      message: 'CampaignDraft.difficultyId is required',
    });
  } else {
    errors.push(...validateTextHygiene(campaignDraft.difficultyId, 'difficultyId').errors);
  }
  if (
    campaignDraft.worldPresetId !== undefined &&
    !isNonEmptyString(campaignDraft.worldPresetId)
  ) {
    errors.push({
      path: 'worldPresetId',
      code: 'INVALID_WORLD_PRESET_ID',
      message: 'CampaignDraft.worldPresetId must be a non-empty string',
    });
  }
  if (
    typeof campaignDraft.generatorVersion !== 'number' ||
    !Number.isInteger(campaignDraft.generatorVersion) ||
    campaignDraft.generatorVersion < 1
  ) {
    errors.push({
      path: 'generatorVersion',
      code: 'INVALID_GENERATOR_VERSION',
      message: 'CampaignDraft.generatorVersion must be a positive integer',
    });
  }
  if (campaignDraft.rulesetId !== undefined && !isNonEmptyString(campaignDraft.rulesetId)) {
    errors.push({
      path: 'rulesetId',
      code: 'INVALID_RULESET_ID',
      message: 'CampaignDraft.rulesetId must be a non-empty string',
    });
  }

  if (campaignDraft.worldMode !== undefined) {
    if (!isValidCampaignWorldMode(campaignDraft.worldMode)) {
      errors.push({
        path: 'worldMode',
        code: 'INVALID_WORLD_MODE',
        message: `worldMode must be one of [${CAMPAIGN_WORLD_MODES.join(', ')}]`,
      });
    } else if (campaignDraft.worldMode === 'official_standard') {
      const targetPresetId =
        campaignDraft.officialPresetId ||
        campaignDraft.worldPresetId ||
        DEFAULT_OFFICIAL_WORLD_PRESET_ID;
      const officialPreset = getOfficialWorldPreset(targetPresetId);
      if (!officialPreset) {
        errors.push({
          path: 'officialPresetId',
          code: 'UNKNOWN_OFFICIAL_WORLD_PRESET',
          message: `Unknown official world preset "${String(targetPresetId)}"`,
        });
      } else {
        if (
          isNonEmptyString(campaignDraft.seed) &&
          campaignDraft.seed.trim() !== officialPreset.worldSeed
        ) {
          errors.push({
            path: 'seed',
            code: 'LOCKED_OFFICIAL_WORLD_SEED_MISMATCH',
            message: `Official preset "${officialPreset.presetId}" locks seed to "${officialPreset.worldSeed}"`,
          });
        }
        if (
          Number.isInteger(campaignDraft.generatorVersion) &&
          campaignDraft.generatorVersion !== officialPreset.generatorVersion
        ) {
          errors.push({
            path: 'generatorVersion',
            code: 'LOCKED_OFFICIAL_GENERATOR_VERSION_MISMATCH',
            message: `Official preset "${officialPreset.presetId}" locks generatorVersion to ${officialPreset.generatorVersion}`,
          });
        }
      }
    }
  }

  if (campaignDraft.rarityPresetId !== undefined && campaignDraft.rarityPresetId !== null) {
    if (!isValidRarityPresetId(campaignDraft.rarityPresetId)) {
      errors.push({
        path: 'rarityPresetId',
        code: 'UNKNOWN_RARITY_PRESET_ID',
        message: `Unknown rarityPresetId "${String(campaignDraft.rarityPresetId)}"; expected key of RARITY_TUNING_PRESETS`,
      });
    }
  }

  const passportCtx =
    getDraftPassportContext(campaignDraft) ||
    getDraftPassportContext(campaignDraft.character) ||
    null;

  if (campaignDraft.characterSourceMode !== undefined) {
    if (!isValidCharacterSourceMode(campaignDraft.characterSourceMode)) {
      errors.push({
        path: 'characterSourceMode',
        code: 'INVALID_CHARACTER_SOURCE_MODE',
        message: `characterSourceMode must be one of [${CHARACTER_SOURCE_MODES.join(', ')}]`,
      });
    } else if (campaignDraft.characterSourceMode === 'use_existing_passport') {
      const hasSelectedPassportRef =
        isNonEmptyString(campaignDraft.selectedPassportId) ||
        isPlainObject(campaignDraft.existingPassport) ||
        isPlainObject(options.existingPassport) ||
        isNonEmptyString(passportCtx?.selectedPassportId) ||
        isPlainObject(passportCtx?.existingPassport);
      if (!hasSelectedPassportRef) {
        errors.push({
          path: 'selectedPassportId',
          code: 'MISSING_SELECTED_PASSPORT_ID',
          message: 'use_existing_passport requires selectedPassportId or existingPassport',
        });
      }
    }
  }

  if (campaignDraft.travelGoldGp !== undefined && campaignDraft.travelGoldGp !== null) {
    if (!isFiniteNumber(campaignDraft.travelGoldGp) || campaignDraft.travelGoldGp < 0) {
      errors.push({
        path: 'travelGoldGp',
        code: 'INVALID_TRAVEL_GOLD_GP',
        message: 'travelGoldGp must be a finite number >= 0 when provided',
      });
    }
  }

  const bypassCharacterDraftForEmbeddedPassport =
    campaignDraft.characterSourceMode === 'use_existing_passport' &&
    campaignDraft.character === undefined &&
    (isPlainObject(campaignDraft.existingPassport) ||
      isPlainObject(options.existingPassport) ||
      isPlainObject(passportCtx?.existingPassport));

  if (
    !bypassCharacterDraftForEmbeddedPassport &&
    (!options.allowCharacterRecord || !validateCharacterRecord(campaignDraft.character).ok)
  ) {
    errors.push(
      ...validateCharacterDraft(campaignDraft.character, {
        ...options,
        path: 'character',
      }).errors
    );
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

/**
 * Deterministic CRC-32 and dual-lane hex digest helpers for canonical SaveEnvelopes.
 */
export function computeSaveCrc32Hex(input) {
  const text = typeof input === 'string' ? input : JSON.stringify(input);
  let crc = 0xffffffff;
  for (let i = 0; i < text.length; i += 1) {
    crc ^= text.charCodeAt(i);
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

export function computeSaveChecksumHex(input, salt = 'cinder_v20') {
  const text = `${salt}:${typeof input === 'string' ? input : JSON.stringify(input)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < text.length; i += 1) {
    const c = text.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + (i + 1) * 31;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

function deriveSeedStateInt(seed) {
  let h = 0x9e3779b9;
  const s = String(seed || 'cinder');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x85ebca6b);
  }
  return (h >>> 0) || 1;
}

function assignPortableItemInstanceIds(rawInventory, passportId, worldId) {
  if (!Array.isArray(rawInventory)) return { inventory: [], instanceIdMap: {}, provenanceRefs: [] };
  const ordinalCounter = new Map();
  const instanceIdMap = {};
  const provenanceRefs = [];

  const inventory = rawInventory.map((entry, idx) => {
    const item = isPlainObject(entry)
      ? scrubForbiddenAffinityKeysDeep(clonePlain(entry))
      : { id: String(entry || `item_${idx + 1}`), quantity: 1 };
    const itemId = isNonEmptyString(item.id) ? item.id.trim() : `item_${idx + 1}`;
    const ord = ordinalCounter.get(itemId) || 0;
    ordinalCounter.set(itemId, ord + 1);

    const instanceId = isNonEmptyString(item.instanceId)
      ? item.instanceId.trim()
      : deriveDeterministicItemInstanceId(passportId, worldId, itemId, ord);
    instanceIdMap[`${itemId}#${ord}`] = instanceId;

    const normalized = {
      ...item,
      id: itemId,
      instanceId,
      quantity: Math.max(1, Math.floor(Number(item.quantity ?? 1) || 1)),
    };
    if (isPlainObject(item.provenanceStamp)) {
      normalized.provenanceStamp = clonePlain(item.provenanceStamp);
      if (!provenanceRefs.includes(instanceId)) {
        provenanceRefs.push(instanceId);
      }
    }
    return normalized;
  });

  return { inventory, instanceIdMap, provenanceRefs };
}

function scrubPublicCharacterRecord(record) {
  const clean = clonePlain(record);
  for (const forbidden of FORBIDDEN_PUBLIC_FORTUNE_FIELDS) {
    delete clean[forbidden];
  }
  return clean;
}

/**
 * Authoritative CharacterFactory: sole producer of canonical `CharacterRecord` objects.
 */
export const CharacterFactory = Object.freeze({
  validateDraft(draft, options = {}) {
    return validateCharacterDraft(draft, options);
  },

  create(draft, options = {}) {
    const validation = validateCharacterDraft(draft, options);
    if (!validation.ok) {
      const summary = validation.errors.map((e) => `${e.path} [${e.code}]`).join('; ');
      throw new CampaignValidationError(
        'CHARACTER_DRAFT_INVALID',
        `CharacterDraft validation failed: ${summary}`,
        validation.errors
      );
    }

    const adaptedOverrides = _ADAPTED_DRAFT_OVERRIDES.get(draft) || {};
    const draftWorldCtx = getDraftWorldContext(draft);
    const raceDef = EXPANDED_PLAYABLE_RACES[draft.raceId];
    const classDef = EXPANDED_CLASSES[draft.classId];
    const originDef = ORIGIN_BY_ID.get(draft.originId);
    const resolvedFactionId =
      draft.allegianceFactionId !== undefined
        ? draft.allegianceFactionId
        : STARTING_ALLEGIANCE_FACTIONS_6[0].id;
    const factionDef =
      (resolvedFactionId && FACTION_BY_ID.get(resolvedFactionId)) ||
      STARTING_ALLEGIANCE_FACTIONS_6[0];

    const resolvedSubraceId =
      draft.subraceId !== undefined
        ? draft.subraceId
        : (raceDef?.subraces?.[0]?.id ?? null);

    const resolvedSubclassId =
      draft.subclassId !== undefined
        ? draft.subclassId
        : (classDef?.subclasses?.[0]?.id ?? null);

    const startingLevel =
      options.startingLevel !== undefined ? options.startingLevel : 1;
    if (!Number.isInteger(startingLevel) || startingLevel < 1) {
      throw new CampaignValidationError(
        'INVALID_STARTING_LEVEL',
        `startingLevel must be a positive integer >= 1, received ${JSON.stringify(startingLevel)}`,
        [{ path: 'level', code: 'INVALID_LEVEL', message: 'startingLevel must be an integer >= 1' }]
      );
    }

    _characterIdSeq += 1;
    const characterId = isNonEmptyString(options.id)
      ? options.id.trim()
      : isNonEmptyString(adaptedOverrides.id)
        ? adaptedOverrides.id
        : `char_v20_${String(_characterIdSeq).padStart(4, '0')}`;

    // 4-Tier Spawn Coordinate Priority (W6-B6):
    // 1) Explicit `options.spawnWorldPos`
    // 2) Adapted legacy submission `adaptedOverrides.spawnWorldPos` (preserves T(02-04)-1 & T(02-04)-2)
    // 3) Seed-driven homeland resolution when `options.seed`, `CampaignDraft` WeakMap seed, or `draft.birthMode` exists
    // 4) Bare studio fallback `factionDef.spawnWorldPos` (preserves T(02-04)-5)
    const effectiveSeed = isNonEmptyString(options.seed)
      ? options.seed.trim()
      : isNonEmptyString(draftWorldCtx?.seed)
        ? draftWorldCtx.seed.trim()
        : null;
    const effectiveGeneratorVersion =
      Number.isInteger(options.generatorVersion) && options.generatorVersion >= 1
        ? options.generatorVersion
        : Number.isInteger(draftWorldCtx?.generatorVersion) && draftWorldCtx.generatorVersion >= 1
          ? draftWorldCtx.generatorVersion
          : DEFAULT_GENERATOR_VERSION;

    let resolvedBirthplace = null;
    let spawnWorldPos;

    if (isValidVec3(options.spawnWorldPos)) {
      spawnWorldPos = {
        x: Number(options.spawnWorldPos.x),
        y: Number(options.spawnWorldPos.y),
        z: Number(options.spawnWorldPos.z),
      };
    } else if (isValidVec3(adaptedOverrides.spawnWorldPos)) {
      spawnWorldPos = clonePlain(adaptedOverrides.spawnWorldPos);
    } else if (effectiveSeed || isNonEmptyString(draft.birthMode)) {
      resolvedBirthplace = resolveBirthplace({
        seed: effectiveSeed || undefined,
        generatorVersion: effectiveGeneratorVersion,
        raceId: draft.raceId,
        subraceId: resolvedSubraceId,
        classId: draft.classId,
        originId: originDef.id,
        allegianceFactionId: resolvedFactionId,
        birthMode: draft.birthMode,
        homelandId: draft.homelandId,
      });
      spawnWorldPos = clonePlain(resolvedBirthplace.spawnWorldPos);
    } else {
      spawnWorldPos = {
        x: Number(factionDef.spawnWorldPos.x),
        y: Number(factionDef.spawnWorldPos.y),
        z: Number(factionDef.spawnWorldPos.z),
      };
    }

    const goldGp =
      isFiniteNumber(options.goldGp) && options.goldGp >= 0
        ? Number(options.goldGp)
        : isFiniteNumber(adaptedOverrides.goldGp) && adaptedOverrides.goldGp >= 0
          ? Number(adaptedOverrides.goldGp)
          : Number(originDef.startingGoldGp);

    const starterKit = buildStarterInventoryAndEquipment({
      classId: draft.classId,
      originId: originDef.id,
      allegianceFactionId: factionDef.id,
    });

    const inventory = Array.isArray(options.inventory)
      ? clonePlain(options.inventory)
      : Array.isArray(adaptedOverrides.inventory)
        ? clonePlain(adaptedOverrides.inventory)
        : starterKit.inventory;

    const equipped = isPlainObject(options.equipped)
      ? clonePlain(options.equipped)
      : isPlainObject(adaptedOverrides.equipped)
        ? clonePlain(adaptedOverrides.equipped)
        : starterKit.equipped;

    const abilities = {};
    for (const key of ABILITY_KEYS) {
      abilities[key] = Number(draft.abilities[key]);
    }

    const record = scrubPublicCharacterRecord({
      id: characterId,
      name: draft.name.trim(),
      level: startingLevel,
      raceId: draft.raceId,
      subraceId: resolvedSubraceId,
      classId: draft.classId,
      subclassId: resolvedSubclassId,
      originId: originDef.id,
      allegianceFactionId: resolvedFactionId ?? null,
      abilities,
      bodyProfile: clonePlain(draft.bodyProfile),
      appearanceMorph: clonePlain(draft.appearanceMorph),
      spawnWorldPos,
      goldGp,
      inventory,
      equipped,
    });

    const recordCheck = validateCharacterRecord(record);
    if (!recordCheck.ok) {
      const summary = recordCheck.errors.map((e) => `${e.path} [${e.code}]`).join('; ');
      throw new CampaignValidationError(
        'CHARACTER_RECORD_INVALID',
        `Constructed CharacterRecord failed contract validation: ${summary}`,
        recordCheck.errors
      );
    }

    if (resolvedBirthplace) {
      registerCharacterBirthContext(record, resolvedBirthplace);
    }

    return record;
  },

  tryCreate(draft, options = {}) {
    try {
      const character = this.create(draft, options);
      return { ok: true, character };
    } catch (err) {
      if (err instanceof CampaignValidationError) {
        return {
          ok: false,
          code: err.code,
          message: err.message,
          errors: err.errors,
        };
      }
      throw err;
    }
  },
});

function buildCharacterRecordFromExistingPassport(
  passport,
  {
    seed,
    generatorVersion,
    birthMode,
    homelandId,
    explicitSpawnWorldPos,
    targetWorldWalletGoldGp,
  }
) {
  if (!isPlainObject(passport) || !isPlainObject(passport.identity) || !isPlainObject(passport.progression)) {
    throw new CampaignValidationError(
      'INVALID_EXISTING_PASSPORT',
      'use_existing_passport requires a valid CharacterPassport object with identity and progression',
      [{ path: 'existingPassport', code: 'INVALID_EXISTING_PASSPORT', message: 'Invalid CharacterPassport structure' }]
    );
  }

  const idObj = passport.identity;
  const progObj = passport.progression;
  const possObj = isPlainObject(passport.possessions) ? passport.possessions : {};

  const raceId = isNonEmptyString(idObj.raceId) ? idObj.raceId.trim() : 'human';
  if (!EXPANDED_PLAYABLE_RACES[raceId]) {
    throw new CampaignValidationError(
      'UNKNOWN_RACE_ID',
      `Passport raceId "${raceId}" is not a recognized playable race`,
      [{ path: 'existingPassport.identity.raceId', code: 'UNKNOWN_RACE_ID', message: `Unknown raceId "${raceId}"` }]
    );
  }

  const classId = isNonEmptyString(progObj.classId) ? progObj.classId.trim() : 'fighter';
  if (!EXPANDED_CLASSES[classId]) {
    throw new CampaignValidationError(
      'UNKNOWN_CLASS_ID',
      `Passport classId "${classId}" is not a recognized playable class`,
      [{ path: 'existingPassport.progression.classId', code: 'UNKNOWN_CLASS_ID', message: `Unknown classId "${classId}"` }]
    );
  }

  const originId = isNonEmptyString(idObj.originId) ? idObj.originId.trim() : '';
  if (!ORIGIN_BY_ID.has(originId)) {
    throw new CampaignValidationError(
      'UNKNOWN_ORIGIN_ID',
      `Passport originId "${originId}" is not a recognized canonical origin`,
      [{ path: 'existingPassport.identity.originId', code: 'UNKNOWN_ORIGIN_ID', message: `Unknown originId "${originId}"` }]
    );
  }

  const subraceId = idObj.subraceId ?? null;
  const subclassId = progObj.subclassId ?? null;
  const allegianceFactionId =
    idObj.allegianceFactionId && FACTION_BY_ID.has(idObj.allegianceFactionId)
      ? idObj.allegianceFactionId
      : null;

  let resolvedBirthplace = null;
  let spawnWorldPos;
  if (isValidVec3(explicitSpawnWorldPos)) {
    spawnWorldPos = {
      x: Number(explicitSpawnWorldPos.x),
      y: Number(explicitSpawnWorldPos.y),
      z: Number(explicitSpawnWorldPos.z),
    };
  } else {
    resolvedBirthplace = resolveBirthplace({
      seed,
      generatorVersion,
      raceId,
      subraceId,
      classId,
      originId,
      allegianceFactionId: allegianceFactionId || STARTING_ALLEGIANCE_FACTIONS_6[0].id,
      birthMode,
      homelandId,
    });
    spawnWorldPos = clonePlain(resolvedBirthplace.spawnWorldPos);
  }

  const abilities = {};
  for (const key of ABILITY_KEYS) {
    const val = Number(progObj.abilities?.[key]);
    abilities[key] = Number.isInteger(val) && val >= 1 && val <= 30 ? val : 10;
  }

  const rawAppearance = isPlainObject(idObj.appearance) ? clonePlain(idObj.appearance) : {};
  const adaptedAppearance = adaptAppearanceMorphCandidate(rawAppearance, { raceId, subraceId });
  const appearanceMorph =
    adaptedAppearance && validateAppearanceMorph(adaptedAppearance).ok
      ? adaptedAppearance
      : rawAppearance;

  const rawBody = isPlainObject(idObj.bodyProfile) ? clonePlain(idObj.bodyProfile) : null;
  const bodyProfile =
    rawBody && validateBodyProfile({ ...rawBody, raceId }).ok
      ? { ...rawBody, raceId }
      : buildCanonicalBodyProfile({
          raceId,
          bodyBuildId: appearanceMorph.bodyBuildId || 'balanced',
          heightScale: isFiniteNumber(appearanceMorph.heightScale) ? appearanceMorph.heightScale : 1.0,
        });

  const { inventory } = assignPortableItemInstanceIds(
    Array.isArray(possObj.inventory) ? possObj.inventory : [],
    passport.passportId,
    passport.homeWorldId || 'world_origin'
  );

  const level = Math.max(1, Math.floor(Number(progObj.level ?? 1) || 1));
  _characterIdSeq += 1;
  const actorId = isNonEmptyString(passport.legacyActorId)
    ? passport.legacyActorId.trim()
    : `char_v20_${String(_characterIdSeq).padStart(4, '0')}`;

  const record = scrubPublicCharacterRecord({
    id: actorId,
    name: isNonEmptyString(idObj.name) ? idObj.name.trim() : '无名旅人',
    level,
    raceId,
    subraceId,
    classId,
    subclassId,
    originId,
    allegianceFactionId,
    abilities,
    bodyProfile,
    appearanceMorph,
    spawnWorldPos,
    goldGp: Math.max(0, Number(targetWorldWalletGoldGp) || 0),
    inventory,
    equipped: isPlainObject(possObj.equippedBySlot) ? clonePlain(possObj.equippedBySlot) : {},
  });

  if (progObj.experience !== undefined && isFiniteNumber(Number(progObj.experience))) {
    record.xp = Math.max(0, Number(progObj.experience));
  }
  const vit = isPlainObject(progObj.vitality) ? progObj.vitality : {};
  for (const numKey of ['hp', 'maxHp', 'tempHp', 'poise', 'maxPoise', 'ac']) {
    if (vit[numKey] !== undefined && isFiniteNumber(Number(vit[numKey]))) {
      record[numKey] = Number(vit[numKey]);
    }
  }
  if (Array.isArray(progObj.feats) && progObj.feats.length > 0) {
    record.feats = clonePlain(progObj.feats);
  }
  if (Array.isArray(progObj.knownActions) && progObj.knownActions.length > 0) {
    record.knownActions = clonePlain(progObj.knownActions);
  }

  const recordCheck = validateCharacterRecord(record);
  if (!recordCheck.ok) {
    const summary = recordCheck.errors.map((e) => `${e.path} [${e.code}]`).join('; ');
    throw new CampaignValidationError(
      'CHARACTER_RECORD_INVALID',
      `Carried-over CharacterRecord failed contract validation: ${summary}`,
      recordCheck.errors
    );
  }

  if (resolvedBirthplace) {
    registerCharacterBirthContext(record, resolvedBirthplace);
  }
  return record;
}

/**
 * Constructs and signs a canonical `SaveEnvelope` (contractVersion = 1, schemaVersion = 20)
 * verified via `validateSaveEnvelope()`.
 */
export function createInitialSaveEnvelope({
  campaignId,
  slotId = 'initial_0',
  seed,
  generatorVersion = DEFAULT_GENERATOR_VERSION,
  difficultyId = 'balanced',
  worldPresetId = DEFAULT_WORLD_PRESET_ID,
  rulesetId = DEFAULT_RULESET_ID,
  regionId,
  regionName,
  startingRegionContext = null,
  character,
  party = [],
  clock = null,
  savedAtUtc = null,
  profileId = undefined,
  passportRef = undefined,
  worldInstanceRef = undefined,
  dualSliceVersion = undefined,
  wardrobeOverride = null,
  companionsOverride = null,
  extraExtensions = null,
} = {}) {
  const launchClock = clock || {
    schemaVersion: 1,
    totalGameSeconds: 28800,
    fractionalSecond: 0,
    epochDay: 0,
    calendarId: 'cinder_imperial',
    baseRate: 60,
    lastEventSequence: 0,
  };

  const clockCheck = validateWorldClockState(launchClock, 'clock');
  if (!clockCheck.ok) {
    throw new CampaignValidationError(
      'INVALID_INITIAL_CLOCK',
      'Initial campaign clock failed contract validation',
      clockCheck.errors
    );
  }

  const cleanCharacter = scrubPublicCharacterRecord(character);

  const unsignedEnvelope = {
    contractVersion: CONTRACT_VERSION,
    schemaVersion: CANONICAL_SAVE_SCHEMA_VERSION,
    gameVersion: '1.0.0-v20',
    campaignId,
    slotId,
    revision: 1,
    savedAtUtc: savedAtUtc || new Date().toISOString(),
    units: {
      length: CANONICAL_UNITS.length,
      time: CANONICAL_UNITS.time,
      angle: CANONICAL_UNITS.angle,
      currency: CANONICAL_UNITS.currency,
      currencyMinorUnit: CANONICAL_UNITS.currencyMinorUnit,
      currencyMinorPerMajor: CANONICAL_UNITS.currencyMinorPerMajor,
    },
    world: {
      seed,
      generatorVersion,
      regionId,
      regionName,
      difficultyId,
      worldDeltas: {},
    },
    character: cleanCharacter,
    party: Array.isArray(party) ? party.map((m) => scrubPublicCharacterRecord(m)) : [],
    clock: clonePlain(launchClock),
    systems: {
      combat: { activeEncounterId: null },
      quests: { activeQuestIds: [], completedQuestIds: [], worldFlags: {} },
      inventory: { entries: clonePlain(cleanCharacter.inventory) },
      wardrobe: isPlainObject(wardrobeOverride)
        ? clonePlain(wardrobeOverride)
        : {
            equippedSlots: clonePlain(cleanCharacter.equipped || {}),
            unlockedGarmentIds: cleanCharacter.equipped?.upper_outfit
              ? [cleanCharacter.equipped.upper_outfit]
              : [],
            dyesByGarmentUid: {},
          },
      maritime: {
        activeMode: 'moored_in_port',
        ownedVesselIds: [],
        discoveredIslandIds: [],
      },
      leasedPremises: { leases: [], hiredStaff: [] },
      economy: { goldGp: cleanCharacter.goldGp, copperMinor: 0 },
      companions: isPlainObject(companionsOverride)
        ? clonePlain(companionsOverride)
        : { activePetId: null, roster: [] },
    },
    rngState: {
      algorithm: 'mulberry32',
      state: deriveSeedStateInt(seed),
    },
    v19Fidelity: {
      legacySourceVersion: CANONICAL_SAVE_SCHEMA_VERSION,
      migratedFromLegacy: false,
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
      migrationConflicts: [],
    },
    extensions: {
      worldPresetId,
      rulesetId,
      ...(isPlainObject(startingRegionContext)
        ? { startingRegionContext: clonePlain(startingRegionContext) }
        : {}),
      ...(isPlainObject(extraExtensions) ? clonePlain(extraExtensions) : {}),
    },
    ...(profileId !== undefined ? { profileId } : {}),
    ...(passportRef !== undefined ? { passportRef: clonePlain(passportRef) } : {}),
    ...(worldInstanceRef !== undefined ? { worldInstanceRef: clonePlain(worldInstanceRef) } : {}),
    ...(dualSliceVersion !== undefined ? { dualSliceVersion } : {}),
  };

  const envelope = signSavePayload(scrubForbiddenAffinityKeysDeep(unsignedEnvelope));

  const envCheck = validateSaveEnvelope(envelope);
  if (!envCheck.ok) {
    const summary = envCheck.errors.map((e) => `${e.path} [${e.code}]`).join('; ');
    throw new CampaignValidationError(
      'INITIAL_SAVE_ENVELOPE_INVALID',
      `Initial SaveEnvelope failed contract validation: ${summary}`,
      envCheck.errors
    );
  }

  return envelope;
}

function buildPassportAndWorldSlices({
  profileId,
  passportId,
  worldId,
  campaignId,
  slotId,
  characterSourceMode,
  existingPassport,
  characterRecord,
  startingSkills,
  worldMode,
  officialPreset,
  worldPresetId,
  rarityPresetId,
  rarityTuningProfile,
  seed,
  generatorVersion,
  hubTopologyVersion,
  rarityPlanVersion,
  rulesetId,
  rulesetHash,
  gameplayManifestHash,
  difficultyId,
  regionId,
  regionName,
  startingRegionContext,
  clock,
  savedAtUtc,
  isExternalFriendWorld,
  externalWorldDescriptor,
}) {
  const nowUtc = savedAtUtc || new Date().toISOString();
  const { inventory: portableInventory, instanceIdMap, provenanceRefs: itemProvenanceRefs } =
    assignPortableItemInstanceIds(characterRecord.inventory, passportId, worldId);

  let passportCore;
  if (characterSourceMode === 'use_existing_passport' && isPlainObject(existingPassport)) {
    const preservedFortune = preserveUnifiedHiddenFortune(existingPassport.hiddenFortune, {
      profileId,
      passportId,
      name: characterRecord.name,
      raceId: characterRecord.raceId,
    });
    const mergedProvenanceRefs = uniqueStrings([
      ...(Array.isArray(existingPassport.provenanceRefs) ? existingPassport.provenanceRefs : []),
      ...itemProvenanceRefs,
    ]);
    const preservedHomeWorldId = existingPassport.homeWorldId || (isExternalFriendWorld ? null : worldId);

    passportCore = {
      ...clonePlain(existingPassport),
      version: PASSPORT_SCHEMA_VERSION,
      passportId,
      profileId,
      revision: Math.max(1, Math.floor(Number(existingPassport.revision ?? 1) || 1)),
      archived: false,
      updatedAtUtc: nowUtc,
      legacyActorId: characterRecord.id,
      identity: {
        ...(isPlainObject(existingPassport.identity) ? clonePlain(existingPassport.identity) : {}),
        name: characterRecord.name,
        raceId: characterRecord.raceId,
        subraceId: characterRecord.subraceId ?? null,
        cultureId:
          existingPassport.identity?.cultureId ||
          characterRecord.allegianceFactionId ||
          `culture_${characterRecord.raceId}`,
        originId: characterRecord.originId,
        allegianceFactionId: characterRecord.allegianceFactionId ?? null,
        appearance: clonePlain(characterRecord.appearanceMorph),
        bodyProfile: clonePlain(characterRecord.bodyProfile),
      },
      progression: {
        ...(isPlainObject(existingPassport.progression) ? clonePlain(existingPassport.progression) : {}),
        level: characterRecord.level,
        experience: Math.max(
          0,
          Number(existingPassport.progression?.experience ?? characterRecord.xp ?? 0) || 0
        ),
        classId: characterRecord.classId,
        subclassId: characterRecord.subclassId ?? null,
        abilities: clonePlain(characterRecord.abilities),
      },
      possessions: {
        ...(isPlainObject(existingPassport.possessions) ? clonePlain(existingPassport.possessions) : {}),
        travelGoldGp: characterRecord.goldGp,
        inventory: portableInventory,
        equippedBySlot: clonePlain(characterRecord.equipped || {}),
      },
      ownedPlotRefs: Array.isArray(existingPassport.ownedPlotRefs)
        ? clonePlain(existingPassport.ownedPlotRefs)
        : [],
      provenanceRefs: mergedProvenanceRefs,
      homeWorldId: preservedHomeWorldId,
      activeWorldId: worldId,
      travelState: isExternalFriendWorld
        ? {
            status: 'at_home',
            activeReceiptId: null,
            targetRoomId: externalWorldDescriptor?.roomId || null,
            targetWorldId: worldId,
            departedAtUtc: nowUtc,
          }
        : isPlainObject(existingPassport.travelState)
          ? clonePlain(existingPassport.travelState)
          : {
              status: 'at_home',
              activeReceiptId: null,
              targetRoomId: null,
              targetWorldId: null,
              departedAtUtc: null,
            },
      hiddenFortune: preservedFortune,
    };
    delete passportCore.checksum;
    delete passportCore.crc32Signature;
  } else {
    const freshFortune = createUnifiedHiddenFortune({
      profileId,
      passportId,
      worldId,
      seed,
      name: characterRecord.name,
      raceId: characterRecord.raceId,
      classId: characterRecord.classId,
      originId: characterRecord.originId,
    });

    passportCore = {
      version: PASSPORT_SCHEMA_VERSION,
      passportId,
      profileId,
      revision: 1,
      archived: false,
      createdAtUtc: nowUtc,
      updatedAtUtc: nowUtc,
      trustDomain: 'personal',
      legacyActorId: characterRecord.id,
      identity: {
        name: characterRecord.name,
        raceId: characterRecord.raceId,
        subraceId: characterRecord.subraceId ?? null,
        cultureId: characterRecord.allegianceFactionId || `culture_${characterRecord.raceId}`,
        originId: characterRecord.originId,
        allegianceFactionId: characterRecord.allegianceFactionId ?? null,
        appearance: clonePlain(characterRecord.appearanceMorph),
        bodyProfile: clonePlain(characterRecord.bodyProfile),
      },
      progression: {
        level: characterRecord.level,
        experience: characterRecord.xp !== undefined ? Math.max(0, Number(characterRecord.xp) || 0) : 0,
        classId: characterRecord.classId,
        subclassId: characterRecord.subclassId ?? null,
        classLevels: { [characterRecord.classId]: characterRecord.level },
        abilities: clonePlain(characterRecord.abilities),
        vitality: {},
        learnedSkillIds: uniqueStrings(startingSkills),
        feats: [],
        knownActions: [],
        professionProgress: [],
        recipeIds: [],
        blueprintIds: [],
      },
      possessions: {
        travelGoldGp: characterRecord.goldGp,
        inventory: portableInventory,
        equippedBySlot: clonePlain(characterRecord.equipped || {}),
        wardrobe: {
          equippedSlots: clonePlain(characterRecord.equipped || {}),
          unlockedGarmentIds: characterRecord.equipped?.upper_outfit
            ? [characterRecord.equipped.upper_outfit]
            : [],
          dyesByGarmentUid: {},
        },
        pets: [],
        companionIds: [],
        mountIds: [],
        titleIds: [],
        activeTitleId: null,
        claimBox: [],
      },
      ownedPlotRefs: [],
      provenanceRefs: itemProvenanceRefs,
      homeWorldId: worldId,
      activeWorldId: worldId,
      travelState: {
        status: 'at_home',
        activeReceiptId: null,
        targetRoomId: null,
        targetWorldId: null,
        departedAtUtc: null,
      },
      lastCommittedReceiptSeq: 0,
      appliedReceiptIds: [],
      hiddenFortune: freshFortune,
      v19Fidelity: null,
      extensions: {},
    };
  }

  const membershipId = `mem_${passportId}_${worldId}`;
  const commitId = `cmp_${computeDeterministicPortableHash(
    { profileId, passportId, worldId, campaignId },
    'campaign_launch_v1'
  ).slice(0, 12)}`;

  const worldName = officialPreset
    ? officialPreset.nameZh
    : `自由随机疆域 ${seed.slice(-4).toUpperCase()}`;

  const portabilityMeta = {
    storageFormatVersion: PORTABILITY_STORAGE_FORMAT_VERSION,
    profileId,
    passportId,
    passportRevision: passportCore.revision,
    worldId,
    worldRevision: 1,
    membershipId,
    commitId,
    worldMode,
    presetId: officialPreset ? officialPreset.presetId : null,
    worldName,
    rarityPresetId,
    hubTopologyVersion,
    rulesetHash,
    gameplayManifestHash,
    rarityPlanVersion,
    instanceIdMap,
    trustDomain: passportCore.trustDomain || 'personal',
    createdAtUtc: passportCore.createdAtUtc || nowUtc,
  };

  const companionsSnapshot = {
    activePetId: passportCore.possessions?.pets?.[0]?.id || null,
    roster: Array.isArray(passportCore.possessions?.pets)
      ? clonePlain(passportCore.possessions.pets)
      : [],
    pets: Array.isArray(passportCore.possessions?.pets)
      ? clonePlain(passportCore.possessions.pets)
      : [],
    companionIds: Array.isArray(passportCore.possessions?.companionIds)
      ? [...passportCore.possessions.companionIds]
      : [],
  };

  const worldInstanceCore = {
    version: WORLD_INSTANCE_SCHEMA_VERSION,
    worldId,
    ownerProfileId: isExternalFriendWorld
      ? externalWorldDescriptor?.ownerProfileId || profileId
      : profileId,
    campaignId,
    slotId,
    gameVersion: '1.0.0-v20',
    worldName,
    worldMode,
    presetId: officialPreset ? officialPreset.presetId : null,
    revision: 1,
    archived: false,
    createdAtUtc: nowUtc,
    updatedAtUtc: nowUtc,
    worldSeed: seed,
    generation: {
      worldSeed: seed,
      worldMode,
      presetId: officialPreset ? officialPreset.presetId : null,
      generatorVersion,
      hubTopologyVersion,
      rulesetHash,
      gameplayManifestHash,
      rarityPlanVersion,
    },
    difficultyId,
    regionId,
    regionName,
    clock: clonePlain(clock),
    regionIndex: {
      activeRegionId: regionId,
      revisions: { [regionId]: 1 },
    },
    regionDeltas: {
      legacyWorldDeltas: {},
      byRegionId: {},
    },
    worldFlags: {},
    settlements: [],
    territoryPlots: [],
    deepwellProgress: {
      deepwellId: `deepwell_${worldId}`,
      deepestFloorReached: 0,
      unlockedEntrances: ['enclave_caravan_greysail_cove_port'],
      defeatedBossIds: [],
      claimedFloorRewardKeys: [],
      floorStates: {},
    },
    worldRarityState: {
      planVersion: rarityPlanVersion,
      rarityPresetId,
      budgetLedger: { T1: 0, T2: 0, T3: 0, T4: 0 },
      reservedEncounterIds: [],
      revealedEncounterIds: [],
      resolvedEncounterIds: [],
      claimedUniqueKeys: [],
    },
    rarityTuningOverrides: {
      presetId: rarityPresetId,
      profile: clonePlain(rarityTuningProfile),
    },
    memberships: {
      [passportId]: {
        membershipId,
        passportId,
        worldId,
        role: isExternalFriendWorld ? 'visitor' : 'owner',
        regionId,
        position: clonePlain(characterRecord.spawnWorldPos),
        walletGoldGp: characterRecord.goldGp,
        reputationByFaction: {},
        lastVisitedAtUtc: nowUtc,
      },
    },
    economy: { goldGp: characterRecord.goldGp, copperMinor: 0 },
    ecology: null,
    questState: { activeQuestIds: [], completedQuestIds: [], worldFlags: {} },
    systems: {
      combat: { activeEncounterId: null },
      quests: { activeQuestIds: [], completedQuestIds: [], worldFlags: {} },
      maritime: {
        activeMode: 'moored_in_port',
        ownedVesselIds: [],
        discoveredIslandIds: [],
      },
      leasedPremises: { leases: [], hiredStaff: [] },
      economy: { goldGp: characterRecord.goldGp, copperMinor: 0 },
      companions: companionsSnapshot,
    },
    partySnapshot: [],
    rngState: {
      algorithm: 'mulberry32',
      state: deriveSeedStateInt(seed),
    },
    transactionJournal: {
      lastCommitId: commitId,
      lastTransactionId: commitId,
      commitSeq: 1,
    },
    v19Fidelity: null,
    extensions: {
      worldPresetId,
      rulesetId,
      worldMode,
      officialPresetId: officialPreset ? officialPreset.presetId : null,
      rarityPresetId,
      ...(isPlainObject(startingRegionContext)
        ? { startingRegionContext: clonePlain(startingRegionContext) }
        : {}),
      portabilityV1: portabilityMeta,
    },
  };

  const signedPassport = signSavePayload(scrubForbiddenAffinityKeysDeep(passportCore));
  const signedWorldInstance = signSavePayload(scrubForbiddenAffinityKeysDeep(worldInstanceCore));

  return {
    portableInventory,
    signedPassport,
    signedWorldInstance,
    portabilityMeta,
    companionsSnapshot,
  };
}

async function syncCampaignDualSliceToRoster(rosterStore, launchResult, options = {}) {
  if (!rosterStore || typeof rosterStore.getOrCreateDefaultProfile !== 'function') {
    return null;
  }

  const {
    profileId,
    passportId,
    worldId,
    characterSourceMode,
    worldMode,
    officialPresetId,
    regionId,
    regionName,
    character,
    passport,
    worldInstance,
  } = launchResult;

  const profEnsure = await rosterStore.getOrCreateDefaultProfile({
    profileId,
    displayName: options.profileDisplayName,
  });
  if (!profEnsure?.ok) {
    return profEnsure;
  }

  const isExternalFriendWorld = isPlainObject(options.externalWorldDescriptor);

  if (characterSourceMode === 'create_new_character') {
    const adopted = await rosterStore.adoptMigratedDualSlice(
      {
        profilePatch: { profileId },
        passport,
        worldInstance,
      },
      {
        profileId,
        displayName: options.profileDisplayName,
      }
    );
    if (!adopted?.ok) {
      return adopted;
    }

    if (options.activate !== false) {
      const bound = await rosterStore.bindCharacterToWorld(passportId, worldId, {
        regionId,
        position: character.spawnWorldPos,
        initialWorldWalletGoldGp: character.goldGp,
        setAsHomeWorld: false,
        activate: true,
      });
      if (bound?.ok) {
        return bound;
      }
    }
    return adopted;
  }

  // characterSourceMode === 'use_existing_passport'
  let storedPassRes = await rosterStore.getCharacterPassport(passportId);
  if (!storedPassRes?.ok) {
    // Seed passport into store if caller passed an in-memory passport not yet persisted in this store
    const createdPass = await rosterStore.createCharacterPassport(profileId, {
      ...passport,
      passportId,
      homeWorldId: passport.homeWorldId,
      activeWorldId: passport.activeWorldId,
      hiddenFortune: passport.hiddenFortune,
    });
    if (!createdPass?.ok) {
      return createdPass;
    }
    storedPassRes = createdPass;
  } else {
    // Update only travelGoldGp & active metadata without touching homeWorldId, World 1, or hiddenFortune
    const updatedPass = await rosterStore.updateCharacterPassport(passportId, {
      legacyActorId: character.id,
      possessions: {
        travelGoldGp: character.goldGp,
      },
    });
    if (updatedPass?.ok) {
      storedPassRes = updatedPass;
    }
  }

  if (isExternalFriendWorld) {
    return rosterStore.bindCharacterToWorld(passportId, worldId, {
      externalWorldDescriptor: options.externalWorldDescriptor,
    });
  }

  let storedWorldRes = await rosterStore.getWorldInstance(worldId);
  if (!storedWorldRes?.ok) {
    const createWorldRes = await rosterStore.createWorldInstance(profileId, {
      ...worldInstance,
      worldId,
      worldMode,
      presetId: worldMode === 'official_standard' ? (officialPresetId || 'standard_01') : null,
      worldSeed: worldInstance.worldSeed,
      generatorVersion: worldInstance.generation.generatorVersion,
      hubTopologyVersion: worldInstance.generation.hubTopologyVersion,
      rarityPlanVersion: worldInstance.generation.rarityPlanVersion,
      rulesetHash: worldInstance.generation.rulesetHash,
      gameplayManifestHash: worldInstance.generation.gameplayManifestHash,
      regionId,
      regionName,
    });
    if (!createWorldRes?.ok) {
      return createWorldRes;
    }
    // Synchronize exact GrandHubTopologySpec official_standard generation fields (seed & generatorVersion 3)
    const syncedWorld = await rosterStore.updateWorldInstance(worldId, {
      worldName: worldInstance.worldName,
      worldSeed: worldInstance.worldSeed,
      generation: worldInstance.generation,
      worldRarityState: worldInstance.worldRarityState,
      rarityTuningOverrides: worldInstance.rarityTuningOverrides,
      economy: worldInstance.economy,
      questState: worldInstance.questState,
      systems: worldInstance.systems,
      extensions: worldInstance.extensions,
    });
    if (syncedWorld?.ok) {
      storedWorldRes = syncedWorld;
    } else {
      storedWorldRes = createWorldRes;
    }
  }

  return rosterStore.bindCharacterToWorld(passportId, worldId, {
    regionId,
    position: character.spawnWorldPos,
    initialWorldWalletGoldGp: character.goldGp,
    setAsHomeWorld: false,
    activate: options.activate !== false,
  });
}

/**
 * Authoritative CampaignFactory: constructs a validated campaign descriptor,
 * decoupled dual slices (`{ passport, worldInstance }`), and V20 `SaveEnvelope`
 * from a `CampaignDraft` or `{ seed, difficultyId, generatorVersion, character }`.
 */
export const CampaignFactory = Object.freeze({
  createInitialSaveEnvelope,

  create(input, options = {}) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      throw new CampaignValidationError(
        'INVALID_CAMPAIGN_INPUT',
        'CampaignFactory.create expects a CampaignDraft or campaign config object',
        [{ path: 'campaignDraft', code: 'INVALID_CAMPAIGN_DRAFT', message: 'Expected campaign config object' }]
      );
    }

    const passportCtx =
      getDraftPassportContext(input) ||
      getDraftPassportContext(input.character) ||
      null;

    // Resolve World Preset Mode ('free_random' vs 'official_standard')
    const inferredOfficialFromPreset =
      input.worldMode === undefined &&
      Boolean(getOfficialWorldPreset(input.officialPresetId || input.worldPresetId));
    const resolvedWorldMode =
      input.worldMode !== undefined
        ? input.worldMode
        : inferredOfficialFromPreset
          ? 'official_standard'
          : DEFAULT_WORLD_MODE;

    const targetOfficialId =
      input.officialPresetId ||
      (getOfficialWorldPreset(input.worldPresetId) ? input.worldPresetId : DEFAULT_OFFICIAL_WORLD_PRESET_ID);
    const officialPreset =
      resolvedWorldMode === 'official_standard'
        ? getOfficialWorldPreset(targetOfficialId)
        : null;

    let candidateSeed = input.seed;
    if (resolvedWorldMode === 'official_standard' && officialPreset) {
      if (candidateSeed === undefined || candidateSeed === null || candidateSeed === '') {
        candidateSeed = officialPreset.worldSeed;
      }
    } else if (
      resolvedWorldMode === 'free_random' &&
      (options.recommendUnseenSeed === true ||
        input.useRecommendedUnseenSeed === true ||
        ((candidateSeed === undefined || candidateSeed === null || candidateSeed === '') &&
          options.seenSeeds !== undefined))
    ) {
      candidateSeed = generateRecommendedUnseenSeed(
        options.seenSeeds || [],
        input.draftId || 'factory'
      );
    }

    const candidateGeneratorVersion =
      resolvedWorldMode === 'official_standard' &&
      officialPreset &&
      input.generatorVersion === undefined
        ? officialPreset.generatorVersion
        : input.generatorVersion;

    const resolvedRarityPresetId =
      resolvedWorldMode === 'official_standard' && officialPreset
        ? input.rarityPresetId ?? officialPreset.defaultRarityPresetId ?? DEFAULT_RARITY_PRESET_ID
        : input.rarityPresetId ?? options.rarityPresetId ?? DEFAULT_RARITY_PRESET_ID;

    const resolvedCharacterSourceMode =
      input.characterSourceMode ??
      options.characterSourceMode ??
      passportCtx?.characterSourceMode ??
      (isPlainObject(options.existingPassport) || isPlainObject(input.existingPassport)
        ? 'use_existing_passport'
        : DEFAULT_CHARACTER_SOURCE_MODE);

    const existingPassport =
      (isPlainObject(options.existingPassport) && options.existingPassport) ||
      (isPlainObject(input.existingPassport) && input.existingPassport) ||
      (isPlainObject(passportCtx?.existingPassport) && passportCtx.existingPassport) ||
      null;

    const selectedPassportId =
      options.selectedPassportId ??
      input.selectedPassportId ??
      passportCtx?.selectedPassportId ??
      existingPassport?.passportId ??
      null;

    const explicitTravelGold =
      options.travelGoldGp !== undefined
        ? options.travelGoldGp
        : input.travelGoldGp !== undefined
          ? input.travelGoldGp
          : passportCtx?.travelGoldGp !== undefined
            ? passportCtx.travelGoldGp
            : null;

    const normalizedDraft = {
      draftId: input.draftId,
      seed: candidateSeed,
      difficultyId: input.difficultyId,
      worldMode: resolvedWorldMode,
      officialPresetId: officialPreset ? officialPreset.presetId : input.officialPresetId,
      rarityPresetId: resolvedRarityPresetId,
      worldPresetId:
        officialPreset
          ? officialPreset.presetId
          : input.worldPresetId !== undefined
            ? input.worldPresetId
            : DEFAULT_WORLD_PRESET_ID,
      generatorVersion: candidateGeneratorVersion,
      rulesetId: input.rulesetId !== undefined ? input.rulesetId : DEFAULT_RULESET_ID,
      characterSourceMode: resolvedCharacterSourceMode,
      selectedPassportId,
      ...(explicitTravelGold !== null ? { travelGoldGp: explicitTravelGold } : {}),
      ...(existingPassport ? { existingPassport } : {}),
      character: input.character,
    };

    const isAlreadyCharacterRecord =
      resolvedCharacterSourceMode === 'create_new_character' &&
      isPlainObject(normalizedDraft.character) &&
      isNonEmptyString(normalizedDraft.character.id) &&
      isValidVec3(normalizedDraft.character.spawnWorldPos) &&
      Array.isArray(normalizedDraft.character.inventory) &&
      validateCharacterRecord(normalizedDraft.character).ok;

    const draftCheck = validateCampaignDraft(normalizedDraft, {
      ...options,
      allowCharacterRecord: isAlreadyCharacterRecord,
    });
    if (!draftCheck.ok) {
      const summary = draftCheck.errors.map((e) => `${e.path} [${e.code}]`).join('; ');
      throw new CampaignValidationError(
        'CAMPAIGN_DRAFT_INVALID',
        `CampaignDraft validation failed: ${summary}`,
        draftCheck.errors
      );
    }

    if (
      resolvedWorldMode === 'official_standard' &&
      officialPreset &&
      resolvedRarityPresetId !== (officialPreset.defaultRarityPresetId || DEFAULT_RARITY_PRESET_ID)
    ) {
      throw new CampaignValidationError(
        'LOCKED_OFFICIAL_RARITY_PRESET_MISMATCH',
        `Official preset "${officialPreset.presetId}" locks rarityPresetId to "${officialPreset.defaultRarityPresetId}"`,
        [
          {
            path: 'rarityPresetId',
            code: 'LOCKED_OFFICIAL_RARITY_PRESET_MISMATCH',
            message: `Official preset locks rarityPresetId to "${officialPreset.defaultRarityPresetId}"`,
          },
        ]
      );
    }

    const compatOptions = readCompatibilityOptions(options);
    if (!compatOptions.ok) {
      throwCompatibilityError(compatOptions.reason);
    }
    const compatWorld = buildCompatibilityWorldPayload(input, normalizedDraft, officialPreset);
    if (!compatWorld.ok) {
      throwCompatibilityError(compatWorld.reason);
    }
    const compatibility = reviewSeed({
      mode: 'create',
      world: compatWorld.value,
      ...compatOptions.value,
    });
    if (!compatibility.ok) {
      throwCompatibilityError(compatibility.reason, compatibility);
    }

    if (resolvedCharacterSourceMode === 'use_existing_passport' && !existingPassport) {
      throw new CampaignValidationError(
        'PASSPORT_LOAD_REQUIRED',
        `CharacterPassport "${String(selectedPassportId)}" must be loaded from ProfileRosterStore (use CampaignFactory.createWithRoster or draft.selectExistingPassport)`,
        [
          {
            path: 'existingPassport',
            code: 'PASSPORT_LOAD_REQUIRED',
            message: 'In-memory CharacterPassport required for synchronous CampaignFactory.create',
          },
        ]
      );
    }

    // Allocate decoupled permanent identities (P0-5: profileId, passportId, worldId, campaignId)
    const rawProfileId =
      options.profileId ||
      input.profileId ||
      passportCtx?.profileId ||
      existingPassport?.profileId ||
      DEFAULT_LOCAL_PROFILE_ID;
    const profileId = isValidIdentityId(rawProfileId, 'profile')
      ? rawProfileId
      : createProfileId({ deterministicSeed: String(rawProfileId) });

    let passportId;
    if (resolvedCharacterSourceMode === 'use_existing_passport') {
      const existingPid = existingPassport.passportId;
      if (!isNonEmptyString(existingPid) || !existingPid.startsWith('pass_')) {
        throw new CampaignValidationError(
          'INVALID_PASSPORT_ID',
          `Existing CharacterPassport has invalid passportId "${String(existingPid)}"`,
          [{ path: 'existingPassport.passportId', code: 'INVALID_PASSPORT_ID', message: 'Expected pass_* identifier' }]
        );
      }
      passportId = isValidIdentityId(existingPid, 'passport')
        ? existingPid
        : createPassportId({ deterministicSeed: existingPid });
    } else if (isNonEmptyString(options.passportId)) {
      if (!isValidIdentityId(options.passportId.trim(), 'passport')) {
        throw new CampaignValidationError(
          'INVALID_PASSPORT_ID',
          `options.passportId "${options.passportId}" is not a valid canonical passport ID`,
          [{ path: 'passportId', code: 'INVALID_PASSPORT_ID', message: 'Expected valid pass_* identity ID' }]
        );
      }
      passportId = options.passportId.trim();
    } else {
      passportId = createPassportId(
        options.deterministicIdSeed
          ? { deterministicSeed: `passport:${options.deterministicIdSeed}` }
          : undefined
      );
    }

    const isExternalFriendWorld = isPlainObject(options.externalWorldDescriptor);
    const existingWorldObj = isPlainObject(options.existingWorldInstance)
      ? options.existingWorldInstance
      : null;

    let worldId;
    const candidateWorldId =
      options.worldId ||
      existingWorldObj?.worldId ||
      options.externalWorldDescriptor?.worldId ||
      null;
    if (isNonEmptyString(candidateWorldId)) {
      const trimmedWid = candidateWorldId.trim();
      worldId = isValidIdentityId(trimmedWid, 'world')
        ? trimmedWid
        : createWorldId({ deterministicSeed: trimmedWid });
    } else {
      worldId = createWorldId(
        options.deterministicIdSeed
          ? { deterministicSeed: `world:${options.deterministicIdSeed}` }
          : undefined
      );
    }

    const campaignId = isNonEmptyString(options.campaignId)
      ? options.campaignId.trim()
      : createCampaignId(
          options.deterministicIdSeed
            ? { deterministicSeed: `campaign:${options.deterministicIdSeed}` }
            : undefined
        );

    const idBundleCheck = validateDecoupledIdentityBundle({
      profileId,
      passportId,
      worldId,
      ...(isValidIdentityId(campaignId, 'campaign') ? { campaignId } : {}),
    });
    if (!idBundleCheck.valid) {
      throw new CampaignValidationError(
        'IDENTITY_DECOUPLING_VIOLATION',
        `Decoupled identity check failed: ${idBundleCheck.errors.map((e) => `${e.field}[${e.code}]`).join('; ')}`,
        idBundleCheck.errors.map((e) => ({ path: e.field, code: e.code, message: e.message }))
      );
    }

    const cleanSeed = normalizedDraft.seed.trim();
    const generatorVersion = normalizedDraft.generatorVersion;
    const hubTopologyVersion = officialPreset
      ? officialPreset.hubTopologyVersion
      : GRAND_HUB_TOPOLOGY_VERSION;
    const rarityPlanVersion = officialPreset
      ? officialPreset.rarityPlanVersion
      : RARITY_PLAN_VERSION;
    const rulesetHash = officialPreset
      ? officialPreset.rulesetHash
      : 'cinder_ruleset_v20_free';
    const gameplayManifestHash = officialPreset
      ? officialPreset.gameplayManifestHash
      : 'cinder_gameplay_v20_free';
    const rarityTuningProfile = createRarityTuningProfile(
      RARITY_TUNING_PRESETS[resolvedRarityPresetId],
      isPlainObject(options.rarityTuningOverrides) ? options.rarityTuningOverrides : undefined
    );

    let characterRecord;
    let startingSkills = [];

    if (resolvedCharacterSourceMode === 'use_existing_passport') {
      const existingMembership = isPlainObject(existingWorldObj?.memberships?.[passportId])
        ? existingWorldObj.memberships[passportId]
        : null;
      // Protect Day-1 economy on brand-new worlds: default wallet is 0 GP unless explicit travelGoldGp is carried
      const baseTargetWorldWallet = existingMembership
        ? Math.max(0, Number(existingMembership.walletGoldGp) || 0)
        : 0;
      const allowanceGp =
        explicitTravelGold !== null && explicitTravelGold !== undefined
          ? Math.max(0, Number(explicitTravelGold) || 0)
          : 0;
      const targetWorldWalletGoldGp = baseTargetWorldWallet + allowanceGp;

      characterRecord = buildCharacterRecordFromExistingPassport(existingPassport, {
        seed: cleanSeed,
        generatorVersion,
        birthMode: normalizedDraft.character?.birthMode,
        homelandId: normalizedDraft.character?.homelandId,
        explicitSpawnWorldPos:
          options.characterOptions?.spawnWorldPos ?? existingMembership?.position ?? null,
        targetWorldWalletGoldGp,
      });
      startingSkills = Array.isArray(existingPassport.progression?.learnedSkillIds)
        ? [...existingPassport.progression.learnedSkillIds]
        : [];
    } else if (isAlreadyCharacterRecord) {
      if (!ORIGIN_BY_ID.has(normalizedDraft.character.originId)) {
        throw new CampaignValidationError(
          'CHARACTER_RECORD_INVALID',
          `Unrecognized originId "${normalizedDraft.character.originId}" on CharacterRecord`,
          [
            {
              path: 'character.originId',
              code: 'UNKNOWN_ORIGIN_ID',
              message: `Unrecognized originId "${normalizedDraft.character.originId}"`,
            },
          ]
        );
      }
      characterRecord = scrubPublicCharacterRecord(normalizedDraft.character);
    } else {
      characterRecord = CharacterFactory.create(normalizedDraft.character, {
        ...(options.characterOptions || {}),
        seed: cleanSeed,
        generatorVersion,
      });
      startingSkills = Array.isArray(normalizedDraft.character?.startingSkills)
        ? [...normalizedDraft.character.startingSkills]
        : [];
    }

    // Ensure every inventory item on characterRecord carries its deterministic portable instanceId
    const { inventory: instanceTaggedInventory } = assignPortableItemInstanceIds(
      characterRecord.inventory,
      passportId,
      resolvedCharacterSourceMode === 'use_existing_passport'
        ? existingPassport.homeWorldId || worldId
        : worldId
    );
    characterRecord = {
      ...characterRecord,
      inventory: instanceTaggedInventory,
    };

    let birthResolution = getCharacterBirthContext(characterRecord);
    if (!birthResolution) {
      birthResolution = resolveBirthplace({
        seed: cleanSeed,
        generatorVersion,
        raceId: characterRecord.raceId,
        subraceId: characterRecord.subraceId,
        classId: characterRecord.classId,
        originId: characterRecord.originId,
        allegianceFactionId: characterRecord.allegianceFactionId,
        birthMode: normalizedDraft.character?.birthMode,
        homelandId: normalizedDraft.character?.homelandId,
      });
    }

    const startingRegionContext = clonePlain(birthResolution.startingRegionContext);
    startingRegionContext.spawnWorldPos = clonePlain(characterRecord.spawnWorldPos);
    if (isPlainObject(startingRegionContext.spawn)) {
      startingRegionContext.spawn.position = clonePlain(characterRecord.spawnWorldPos);
    }

    const slotId = isNonEmptyString(options.slotId) ? options.slotId.trim() : 'initial_0';
    const regionId = isNonEmptyString(options.regionId)
      ? options.regionId.trim()
      : startingRegionContext.regionId;
    const regionName = isNonEmptyString(options.regionName)
      ? options.regionName.trim()
      : startingRegionContext.settlementNameZh;
    const savedAtUtc = options.savedAtUtc || new Date().toISOString();

    const launchClock = options.clock || {
      schemaVersion: 1,
      totalGameSeconds: 28800,
      fractionalSecond: 0,
      epochDay: 0,
      calendarId: 'cinder_imperial',
      baseRate: 60,
      lastEventSequence: 0,
    };

    const {
      signedPassport,
      signedWorldInstance,
      portabilityMeta,
      companionsSnapshot,
    } = buildPassportAndWorldSlices({
      profileId,
      passportId,
      worldId,
      campaignId,
      slotId,
      characterSourceMode: resolvedCharacterSourceMode,
      existingPassport,
      characterRecord,
      startingSkills,
      worldMode: resolvedWorldMode,
      officialPreset,
      worldPresetId: normalizedDraft.worldPresetId.trim(),
      rarityPresetId: resolvedRarityPresetId,
      rarityTuningProfile,
      seed: cleanSeed,
      generatorVersion,
      hubTopologyVersion,
      rarityPlanVersion,
      rulesetId: normalizedDraft.rulesetId.trim(),
      rulesetHash,
      gameplayManifestHash,
      difficultyId: normalizedDraft.difficultyId.trim(),
      regionId,
      regionName,
      startingRegionContext,
      clock: launchClock,
      savedAtUtc,
      isExternalFriendWorld,
      externalWorldDescriptor: options.externalWorldDescriptor || null,
    });

    const passportRef = {
      id: passportId,
      revision: signedPassport.revision,
      checksum: signedPassport.checksum,
      storageFormatVersion: 1,
    };
    const worldInstanceRef = {
      id: worldId,
      revision: signedWorldInstance.revision,
      checksum: signedWorldInstance.checksum,
      storageFormatVersion: 1,
    };

    const extraExtensions = {
      worldMode: resolvedWorldMode,
      officialPresetId: officialPreset ? officialPreset.presetId : null,
      rarityPresetId: resolvedRarityPresetId,
      characterSourceMode: resolvedCharacterSourceMode,
      portabilityV1: portabilityMeta,
      _hiddenFortune: clonePlain(signedPassport.hiddenFortune),
      ...(Array.isArray(signedPassport.progression?.learnedSkillIds) &&
      signedPassport.progression.learnedSkillIds.length > 0
        ? { learnedSkillIds: [...signedPassport.progression.learnedSkillIds] }
        : {}),
      ...(Array.isArray(signedPassport.progression?.recipeIds) &&
      signedPassport.progression.recipeIds.length > 0
        ? { recipeIds: [...signedPassport.progression.recipeIds] }
        : {}),
      ...(Array.isArray(signedPassport.progression?.blueprintIds) &&
      signedPassport.progression.blueprintIds.length > 0
        ? { blueprintIds: [...signedPassport.progression.blueprintIds] }
        : {}),
      ...(Array.isArray(signedPassport.possessions?.mountIds) &&
      signedPassport.possessions.mountIds.length > 0
        ? { mountStableState: { ownedMountIds: [...signedPassport.possessions.mountIds] } }
        : {}),
      ...(Array.isArray(signedPassport.provenanceRefs) &&
      signedPassport.provenanceRefs.length > 0
        ? { provenanceRefs: [...signedPassport.provenanceRefs] }
        : {}),
    };

    const initialSaveEnvelope = createInitialSaveEnvelope({
      campaignId,
      slotId,
      seed: cleanSeed,
      generatorVersion,
      difficultyId: normalizedDraft.difficultyId.trim(),
      worldPresetId: normalizedDraft.worldPresetId.trim(),
      rulesetId: normalizedDraft.rulesetId.trim(),
      regionId,
      regionName,
      startingRegionContext,
      character: characterRecord,
      party: [],
      clock: launchClock,
      savedAtUtc,
      profileId,
      passportRef,
      worldInstanceRef,
      dualSliceVersion: 1,
      wardrobeOverride: signedPassport.possessions?.wardrobe || null,
      companionsOverride: companionsSnapshot,
      extraExtensions,
    });

    const result = {
      contractVersion: CONTRACT_VERSION,
      profileId,
      passportId,
      worldId,
      campaignId,
      characterSourceMode: resolvedCharacterSourceMode,
      worldMode: resolvedWorldMode,
      officialPresetId: officialPreset ? officialPreset.presetId : null,
      rarityPresetId: resolvedRarityPresetId,
      rarityTuningProfile,
      seed: cleanSeed,
      difficultyId: normalizedDraft.difficultyId.trim(),
      worldPresetId: normalizedDraft.worldPresetId.trim(),
      generatorVersion,
      hubTopologyVersion,
      rarityPlanVersion,
      rulesetId: normalizedDraft.rulesetId.trim(),
      regionId,
      regionName,
      startingRegionContext,
      character: characterRecord,
      party: [characterRecord],
      clock: clonePlain(initialSaveEnvelope.clock),
      passport: signedPassport,
      worldInstance: signedWorldInstance,
      envelope: initialSaveEnvelope,
      initialSaveEnvelope,
      dualSlice: {
        passport: signedPassport,
        worldInstance: signedWorldInstance,
        envelope: initialSaveEnvelope,
      },
      compatibility,
      rosterSyncPromise: null,
    };

    if (options.skipRosterRegistration !== true) {
      const targetRosterStore = options.rosterStore || getDefaultProfileRosterStore();
      result.rosterSyncPromise = syncCampaignDualSliceToRoster(targetRosterStore, result, options);
    }

    return result;
  },

  /**
   * Async campaign creation entrypoint with full awaited `ProfileRosterStore` read/write/bind:
   * - Automatically loads `selectedPassportId` from `ProfileRosterStore` when
   *   `characterSourceMode === 'use_existing_passport'`.
   * - Automatically inspects existing worlds in `ProfileRosterStore` when
   *   `options.recommendUnseenSeed === true` so unseen seeds never collide with prior worlds.
   * - Registers/binds `(profile, passport, worldInstance)` and returns synchronized
   *   revision/checksum references on `envelope` (`initialSaveEnvelope`).
   */
  async createWithRoster(input, options = {}) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      throw new CampaignValidationError(
        'INVALID_CAMPAIGN_INPUT',
        'CampaignFactory.createWithRoster expects a CampaignDraft or campaign config object',
        [{ path: 'campaignDraft', code: 'INVALID_CAMPAIGN_DRAFT', message: 'Expected campaign config object' }]
      );
    }

    const rosterStore = options.rosterStore || getDefaultProfileRosterStore();
    const passportCtx =
      getDraftPassportContext(input) ||
      getDraftPassportContext(input.character) ||
      null;

    const sourceMode =
      input.characterSourceMode ??
      options.characterSourceMode ??
      passportCtx?.characterSourceMode ??
      (isPlainObject(options.existingPassport) || isPlainObject(input.existingPassport)
        ? 'use_existing_passport'
        : DEFAULT_CHARACTER_SOURCE_MODE);

    let resolvedExistingPassport =
      (isPlainObject(options.existingPassport) && options.existingPassport) ||
      (isPlainObject(input.existingPassport) && input.existingPassport) ||
      (isPlainObject(passportCtx?.existingPassport) && passportCtx.existingPassport) ||
      null;

    const selectedPassportId =
      options.selectedPassportId ??
      input.selectedPassportId ??
      passportCtx?.selectedPassportId ??
      resolvedExistingPassport?.passportId ??
      null;

    if (sourceMode === 'use_existing_passport' && !resolvedExistingPassport) {
      if (!isNonEmptyString(selectedPassportId)) {
        throw new CampaignValidationError(
          'MISSING_SELECTED_PASSPORT_ID',
          'use_existing_passport requires a non-empty selectedPassportId',
          [{ path: 'selectedPassportId', code: 'MISSING_SELECTED_PASSPORT_ID', message: 'selectedPassportId is required' }]
        );
      }
      const fetched = await rosterStore.getCharacterPassport(selectedPassportId.trim());
      if (!fetched?.ok || !isPlainObject(fetched.passport)) {
        throw new CampaignValidationError(
          fetched?.code || 'PASSPORT_NOT_FOUND',
          fetched?.message || `CharacterPassport "${selectedPassportId}" not found in ProfileRosterStore`,
          [{ path: 'selectedPassportId', code: 'PASSPORT_NOT_FOUND', message: 'Passport not found in roster store' }]
        );
      }
      if (fetched.passport.archived) {
        throw new CampaignValidationError(
          'PASSPORT_ARCHIVED',
          `CharacterPassport "${selectedPassportId}" is archived and cannot launch a new campaign`,
          [{ path: 'selectedPassportId', code: 'PASSPORT_ARCHIVED', message: 'Archived passport cannot launch campaign' }]
        );
      }
      resolvedExistingPassport = fetched.passport;
    }

    let seenSeeds = options.seenSeeds;
    const targetProfileId =
      options.profileId ||
      input.profileId ||
      passportCtx?.profileId ||
      resolvedExistingPassport?.profileId ||
      DEFAULT_LOCAL_PROFILE_ID;

    if (
      (options.recommendUnseenSeed === true || input.useRecommendedUnseenSeed === true) &&
      seenSeeds === undefined &&
      typeof rosterStore.listWorldInstances === 'function'
    ) {
      const worldsListed = await rosterStore.listWorldInstances(targetProfileId, {
        includeArchived: true,
      });
      if (worldsListed?.ok && Array.isArray(worldsListed.worlds)) {
        seenSeeds = worldsListed.worlds;
      }
    }

    const created = this.create(input, {
      ...options,
      profileId: targetProfileId,
      existingPassport: resolvedExistingPassport || undefined,
      seenSeeds,
      skipRosterRegistration: true,
    });

    const syncRes = await syncCampaignDualSliceToRoster(rosterStore, created, options);
    if (syncRes && syncRes.ok === false) {
      throw new CampaignValidationError(
        syncRes.code || 'ROSTER_SYNC_FAILED',
        syncRes.message || 'Failed to register campaign dual-slice in ProfileRosterStore',
        [{ path: 'rosterStore', code: syncRes.code || 'ROSTER_SYNC_FAILED', message: syncRes.message || 'Roster sync failed' }]
      );
    }

    const persistedPassport = isPlainObject(syncRes?.passport) ? syncRes.passport : created.passport;
    const persistedWorld = isPlainObject(syncRes?.worldInstance)
      ? syncRes.worldInstance
      : created.worldInstance;
    const persistedProfile = isPlainObject(syncRes?.profile) ? syncRes.profile : null;

    const syncedEnvelope = signSavePayload(
      scrubForbiddenAffinityKeysDeep({
        ...clonePlain(created.initialSaveEnvelope),
        passportRef: {
          id: created.passportId,
          revision: persistedPassport.revision,
          checksum: persistedPassport.checksum,
          storageFormatVersion: 1,
        },
        worldInstanceRef: {
          id: created.worldId,
          revision: persistedWorld.revision,
          checksum: persistedWorld.checksum,
          storageFormatVersion: 1,
        },
        extensions: {
          ...clonePlain(created.initialSaveEnvelope.extensions),
          portabilityV1: {
            ...clonePlain(created.initialSaveEnvelope.extensions.portabilityV1),
            passportRevision: persistedPassport.revision,
            worldRevision: persistedWorld.revision,
          },
        },
      })
    );

    const envCheck = validateSaveEnvelope(syncedEnvelope);
    if (!envCheck.ok) {
      const summary = envCheck.errors.map((e) => `${e.path} [${e.code}]`).join('; ');
      throw new CampaignValidationError(
        'INITIAL_SAVE_ENVELOPE_INVALID',
        `Synchronized SaveEnvelope failed contract validation: ${summary}`,
        envCheck.errors
      );
    }

    return {
      ...created,
      profile: persistedProfile,
      passport: persistedPassport,
      worldInstance: persistedWorld,
      envelope: syncedEnvelope,
      initialSaveEnvelope: syncedEnvelope,
      dualSlice: {
        passport: persistedPassport,
        worldInstance: persistedWorld,
        envelope: syncedEnvelope,
      },
      rosterSyncPromise: Promise.resolve(syncRes),
    };
  },

  tryCreate(input, options = {}) {
    try {
      const campaign = this.create(input, options);
      return { ok: true, campaign };
    } catch (err) {
      if (err instanceof CampaignValidationError) {
        return {
          ok: false,
          code: err.code,
          message: err.message,
          errors: err.errors,
        };
      }
      throw err;
    }
  },
});

export default {
  CampaignValidationError,
  adaptLegacyCreatorSubmission,
  validateCharacterDraft,
  validateCampaignDraft,
  CharacterFactory,
  CampaignFactory,
  createInitialSaveEnvelope,
  createUnifiedHiddenFortune,
  preserveUnifiedHiddenFortune,
  getDefaultProfileRosterStore,
  setDefaultProfileRosterStore,
  computeSaveChecksumHex,
  computeSaveCrc32Hex,
};
