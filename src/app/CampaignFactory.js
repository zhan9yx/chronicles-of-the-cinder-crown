/**
 * @file src/app/CampaignFactory.js
 * Canonical CharacterFactory, CampaignFactory, and Legacy HUD Submission Adapter.
 *
 * Invariants:
 * - Single authoritative producer of CharacterRecord and initial campaign SaveEnvelope.
 * - Legacy aliases (characterRecord wrapper, backgroundOriginId, v19AppearanceSpec,
 *   heroName, bodyBuild: 'sturdy', gold/balance/money) are strictly confined to
 *   `adaptLegacyCreatorSubmission(payload)` and NEVER leak onto CharacterDraft or
 *   CharacterRecord.
 * - Multi-homeland birthplace resolution (W6-B6): resolves seed-authentic homeland
 *   settlements & StartingRegionContext via `BirthplaceResolver`, eliminating the
 *   legacy Mill Gorge (0,0) / (-5.4, 4.6) hardcoded starter funnel while preserving
 *   100% backward compatibility with explicit/adapted coordinates and bare studio tests.
 * - Missing or invalid required fields (name, raceId, classId, originId, abilities,
 *   bodyProfile, appearanceMorph) fail explicitly with `CampaignValidationError`.
 * - Silent fallback to `monastery_scribe`, fixed level `3`, or default ability blocks
 *   is strictly forbidden.
 * - Canonical starting level is `1` unless explicitly overridden by campaign ruleset options.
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
import { EXPANDED_PLAYABLE_RACES } from '../rules/expansions/PlayableRacesAndMorphs.js';
import {
  EXPANDED_CLASSES,
  EXPANDED_SUBCLASSES_BY_ID,
} from '../rules/expansions/ClassesSubclassesAndFeats.js';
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
import {
  DEFAULT_GENERATOR_VERSION,
  DEFAULT_RULESET_ID,
  DEFAULT_WORLD_PRESET_ID,
} from './CampaignDraft.js';

const FORBIDDEN_CURRENCY_ALIASES = Object.freeze(['gold', 'balance', 'money']);
const FORBIDDEN_LEGACY_CHARACTER_FIELDS = Object.freeze([
  'backgroundOriginId',
  'v19AppearanceSpec',
  'gold',
  'balance',
  'money',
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
let _campaignIdSeq = 0;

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

  let snoutType = isNonEmptyString(rawMorph.snoutType) ? rawMorph.snoutType.trim() : undefined;
  let beardType = isNonEmptyString(rawMorph.beardType) ? rawMorph.beardType.trim() : undefined;
  if (!beardType && rf && isFiniteNumber(rf.dwarfBeardRings) && rf.dwarfBeardRings > 0) {
    beardType = `dwarven_clasps_${rf.dwarfBeardRings}`;
  }
  let auraType = isNonEmptyString(rawMorph.auraType) ? rawMorph.auraType.trim() : undefined;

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
 * Validates a full `CampaignDraft` object.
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

  if (!options.allowCharacterRecord || !validateCharacterRecord(campaignDraft.character).ok) {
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

    const record = {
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
    };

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
    character: clonePlain(character),
    party: Array.isArray(party) ? clonePlain(party) : [],
    clock: clonePlain(launchClock),
    systems: {
      combat: { activeEncounterId: null },
      quests: { activeQuestIds: [], completedQuestIds: [], worldFlags: {} },
      inventory: { entries: clonePlain(character.inventory) },
      wardrobe: {
        equippedSlots: clonePlain(character.equipped || {}),
        unlockedGarmentIds: character.equipped?.upper_outfit ? [character.equipped.upper_outfit] : [],
        dyesByGarmentUid: {},
      },
      maritime: {
        activeMode: 'moored_in_port',
        ownedVesselIds: [],
        discoveredIslandIds: [],
      },
      leasedPremises: { leases: [], hiredStaff: [] },
      economy: { goldGp: character.goldGp, copperMinor: 0 },
      companions: { activePetId: null, roster: [] },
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
    },
  };

  const crc32Signature = computeSaveCrc32Hex(unsignedEnvelope);
  const checksum = computeSaveChecksumHex({ ...unsignedEnvelope, crc32Signature });
  const envelope = {
    ...unsignedEnvelope,
    crc32Signature,
    checksum,
  };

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

/**
 * Authoritative CampaignFactory: constructs a validated level-1 campaign descriptor
 * and initial `SaveEnvelope` from a `CampaignDraft` or `{ seed, difficultyId, generatorVersion, character }`.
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

    const normalizedDraft = {
      draftId: input.draftId,
      seed: input.seed,
      difficultyId: input.difficultyId,
      worldPresetId: input.worldPresetId !== undefined ? input.worldPresetId : DEFAULT_WORLD_PRESET_ID,
      generatorVersion: input.generatorVersion,
      rulesetId: input.rulesetId !== undefined ? input.rulesetId : DEFAULT_RULESET_ID,
      character: input.character,
    };

    const isAlreadyCharacterRecord =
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

    const cleanSeed = normalizedDraft.seed.trim();
    let characterRecord;
    if (isAlreadyCharacterRecord) {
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
      characterRecord = clonePlain(normalizedDraft.character);
    } else {
      characterRecord = CharacterFactory.create(normalizedDraft.character, {
        ...(options.characterOptions || {}),
        seed: cleanSeed,
        generatorVersion: normalizedDraft.generatorVersion,
      });
    }

    let birthResolution = getCharacterBirthContext(characterRecord);
    if (!birthResolution) {
      birthResolution = resolveBirthplace({
        seed: cleanSeed,
        generatorVersion: normalizedDraft.generatorVersion,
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
    // Keep StartingRegionContext coordinates synchronized when an explicit override was supplied
    startingRegionContext.spawnWorldPos = clonePlain(characterRecord.spawnWorldPos);
    if (isPlainObject(startingRegionContext.spawn)) {
      startingRegionContext.spawn.position = clonePlain(characterRecord.spawnWorldPos);
    }

    _campaignIdSeq += 1;
    const campaignId = isNonEmptyString(options.campaignId)
      ? options.campaignId.trim()
      : `camp_v20_${String(_campaignIdSeq).padStart(4, '0')}`;

    const slotId = isNonEmptyString(options.slotId) ? options.slotId.trim() : 'initial_0';
    const regionId = isNonEmptyString(options.regionId)
      ? options.regionId.trim()
      : startingRegionContext.regionId;
    const regionName = isNonEmptyString(options.regionName)
      ? options.regionName.trim()
      : startingRegionContext.settlementNameZh;

    const initialSaveEnvelope = createInitialSaveEnvelope({
      campaignId,
      slotId,
      seed: cleanSeed,
      generatorVersion: normalizedDraft.generatorVersion,
      difficultyId: normalizedDraft.difficultyId.trim(),
      worldPresetId: normalizedDraft.worldPresetId.trim(),
      rulesetId: normalizedDraft.rulesetId.trim(),
      regionId,
      regionName,
      startingRegionContext,
      character: characterRecord,
      party: [],
      clock: options.clock || null,
      savedAtUtc: options.savedAtUtc || null,
    });

    return {
      contractVersion: CONTRACT_VERSION,
      campaignId,
      seed: cleanSeed,
      difficultyId: normalizedDraft.difficultyId.trim(),
      worldPresetId: normalizedDraft.worldPresetId.trim(),
      generatorVersion: normalizedDraft.generatorVersion,
      rulesetId: normalizedDraft.rulesetId.trim(),
      regionId,
      regionName,
      startingRegionContext,
      character: characterRecord,
      party: [characterRecord],
      clock: clonePlain(initialSaveEnvelope.clock),
      initialSaveEnvelope,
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
  computeSaveChecksumHex,
  computeSaveCrc32Hex,
};
