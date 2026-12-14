/**
 * @file src/app/CampaignDraft.js
 * Unified 4-Step Character Creation, Multi-Character Roster Carryover & Dual-World Preset Draft Manager.
 *
 * Architectural invariants:
 * - Conforms strictly to CampaignDraft (src/contracts/Lifecycle.d.ts) and
 *   CharacterDraft (src/contracts/Character.d.ts).
 * - Supports two Character Source Modes (W8-B6-04):
 *     1. 'create_new_character'  (brand-new traveler -> fresh passportId & private hiddenFortune)
 *     2. 'use_existing_passport' (carry an existing CharacterPassport from ProfileRosterStore
 *                                 into a new or friend's world with zero home-world pollution)
 * - Supports two World Preset Modes (W8-B6-04):
 *     1. 'free_random'       (custom/random/recommended-unseen seed + tunable rarityPresetId)
 *     2. 'official_standard' (bound to getOfficialWorldPreset('standard_01'), locking official
 *                             worldSeed, generatorVersion, hubTopologyVersion, rarityPlanVersion)
 * - Four creation steps:
 *     Step 1: Race & Body Profile (raceId, subraceId, bodyProfile)
 *     Step 2: Facial & Visual Morph (appearanceMorph)
 *     Step 3: Class & Point-Buy Abilities (classId, subclassId, abilities, startingSkills)
 *     Step 4: Origin, Homeland Birth Mode, Allegiance Faction & Name
 *             (originId, birthMode, homelandId, allegianceFactionId, name)
 * - Arbitrary forward/backward step navigation (nextStep / prevStep / goToStep)
 *   preserves 100% of previously entered fields across all steps with zero loss.
 * - Editing world settings or regenerating world seed ONLY mutates CampaignDraft.seed
 *   and draft metadata; it NEVER triggers premature WorldSession creation or teardown.
 * - Links emitted CharacterDraft snapshots to `{ seed, generatorVersion }` via an
 *   internal WeakMap (`registerDraftWorldContext`) so `CharacterFactory.create(snap.character)`
 *   in read-only `src/main.js` resolves seed-authentic homeland coordinates with zero
 *   contract field pollution.
 * - Zero Unicode emoji and zero spaced middle-dot characters.
 */

import {
  ABILITY_KEYS,
  validateAppearanceMorph,
  validateBodyProfile,
  validateTextHygiene,
} from '../contracts/validators.js';
import {
  GRAND_HUB_TOPOLOGY_VERSION,
  getOfficialWorldPreset,
} from '../core/GrandHubTopologySpec.js';
import {
  RARITY_PLAN_VERSION,
  RARITY_TUNING_PRESETS,
  RARITY_TUNING_PRESET_IDS,
} from '../core/RarityTuningConfig.js';
import { EXPANDED_PLAYABLE_RACES, resolveRaceAndSubrace } from '../rules/expansions/PlayableRacesAndMorphs.js';
import { EXPANDED_CLASSES } from '../rules/expansions/ClassesSubclassesAndFeats.js';
import {
  BODY_BUILDS_3,
  CLASS_CARD_PRESENTATION,
  EYE_STYLES_AND_COLORS_12,
  FACE_JAW_SHAPES_12,
  FACIAL_MARKS_AND_BEARDS_12,
  HAIR_COLORS_16,
  HAIRSTYLES_20,
  HEIGHT_SCALE_DEFAULT,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_MIN,
  ORIGIN_BACKGROUNDS_8,
  RACE_CARD_PRESENTATION,
  SKIN_TONES_10,
  STARTING_ALLEGIANCE_FACTIONS_6,
  buildCanonicalAppearanceMorph,
  buildCanonicalBodyProfile,
  computeAppearanceMorphHash,
  toCanonicalBodyBuildId,
} from '../systems/CharacterCreationAndFaceMorph3D.js';
import {
  BIRTH_MODES,
  DEFAULT_BIRTH_MODE,
  getHomelandById,
  isValidBirthMode,
  normalizeBirthMode,
  previewHomelandChoice,
  registerDraftWorldContext,
  resolveRecommendedHomelandProfile,
} from '../worldgen/birth/index.js';

export const CREATION_STEP_MIN = 1;
export const CREATION_STEP_MAX = 4;

export const CAMPAIGN_DIFFICULTY_IDS = Object.freeze([
  'story',
  'balanced',
  'tactical',
  'honor',
]);

export const CHARACTER_SOURCE_MODES = Object.freeze([
  'create_new_character',
  'use_existing_passport',
]);
export const DEFAULT_CHARACTER_SOURCE_MODE = 'create_new_character';

export const CAMPAIGN_WORLD_MODES = Object.freeze([
  'free_random',
  'official_standard',
]);
export const DEFAULT_WORLD_MODE = 'free_random';
export const DEFAULT_OFFICIAL_WORLD_PRESET_ID = 'standard_01';
export const DEFAULT_RARITY_PRESET_ID = 'STANDARD_BALANCED';

export const DEFAULT_WORLD_PRESET_ID = 'standard_continent';
export const DEFAULT_RULESET_ID = 'dnd5e_cinder_v1';
export const DEFAULT_GENERATOR_VERSION = 2;
export const DEFAULT_DIFFICULTY_ID = 'balanced';

/**
 * Private WeakMap carrying selected existing CharacterPassport payloads across flat
 * `draft.getSnapshot()` boundaries without leaking private `hiddenFortune` numbers into UI JSON.
 */
const _DRAFT_PASSPORT_CONTEXT = new WeakMap();

let _draftSequence = 0;
let _seedSequence = 0;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clampNumber(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return n < min ? min : n > max ? max : n;
}

function cloneJsonSafe(value) {
  if (value === null || value === undefined || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cloneJsonSafe(item));
  }
  const copy = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) {
      copy[k] = cloneJsonSafe(v);
    }
  }
  return copy;
}

export function isValidCharacterSourceMode(mode) {
  return typeof mode === 'string' && CHARACTER_SOURCE_MODES.includes(mode.trim());
}

export function isValidCampaignWorldMode(mode) {
  return typeof mode === 'string' && CAMPAIGN_WORLD_MODES.includes(mode.trim());
}

export function isValidRarityPresetId(presetId) {
  return (
    typeof presetId === 'string' &&
    Object.prototype.hasOwnProperty.call(RARITY_TUNING_PRESETS, presetId.trim())
  );
}

export function registerDraftPassportContext(target, context) {
  if (target && typeof target === 'object' && isPlainObject(context)) {
    _DRAFT_PASSPORT_CONTEXT.set(target, cloneJsonSafe(context));
  }
  return target;
}

export function getDraftPassportContext(target) {
  if (!target || typeof target !== 'object') return null;
  const found = _DRAFT_PASSPORT_CONTEXT.get(target);
  return found ? cloneJsonSafe(found) : null;
}

/**
 * Extracts a strictly public UI roster card summary from a `CharacterPassport`.
 * NEVER exposes `hiddenFortune`, numeric luck scores, or internal seed vectors.
 */
export function extractPublicPassportSummary(passport) {
  if (!isPlainObject(passport)) return null;
  const passportId =
    typeof passport.passportId === 'string' && passport.passportId.trim()
      ? passport.passportId.trim()
      : null;
  if (!passportId) return null;

  const idObj = isPlainObject(passport.identity) ? passport.identity : {};
  const progObj = isPlainObject(passport.progression) ? passport.progression : {};
  const possObj = isPlainObject(passport.possessions) ? passport.possessions : {};
  const inv = Array.isArray(possObj.inventory) ? possObj.inventory : [];
  const provCount = Array.isArray(passport.provenanceRefs)
    ? passport.provenanceRefs.length
    : inv.filter((it) => isPlainObject(it?.provenanceStamp)).length;

  return Object.freeze({
    passportId,
    profileId: typeof passport.profileId === 'string' ? passport.profileId : null,
    name:
      (typeof idObj.name === 'string' && idObj.name.trim()) ||
      (typeof passport.name === 'string' && passport.name.trim()) ||
      '无名旅人',
    level: Math.max(1, Math.floor(Number(progObj.level ?? passport.level ?? 1) || 1)),
    raceId:
      (typeof idObj.raceId === 'string' && idObj.raceId.trim()) ||
      (typeof passport.raceId === 'string' && passport.raceId.trim()) ||
      'human',
    subraceId: idObj.subraceId ?? passport.subraceId ?? null,
    classId:
      (typeof progObj.classId === 'string' && progObj.classId.trim()) ||
      (typeof passport.classId === 'string' && passport.classId.trim()) ||
      'fighter',
    subclassId: progObj.subclassId ?? passport.subclassId ?? null,
    originId:
      (typeof idObj.originId === 'string' && idObj.originId.trim()) ||
      (typeof passport.originId === 'string' && passport.originId.trim()) ||
      'origin_border_hunter',
    allegianceFactionId: idObj.allegianceFactionId ?? passport.allegianceFactionId ?? null,
    inventoryCount: inv.length,
    provenanceCount: provCount,
    mountCount: Array.isArray(possObj.mountIds) ? possObj.mountIds.length : 0,
    petCount: Array.isArray(possObj.pets) ? possObj.pets.length : 0,
    homeWorldId: passport.homeWorldId ?? null,
    activeWorldId: passport.activeWorldId ?? null,
  });
}

/**
 * Deterministically generates a human-readable campaign seed string without side effects.
 */
export function generateCampaignSeed(entropyHint = '') {
  _seedSequence += 1;
  const text = `${entropyHint || 'cinder_crown'}:${_seedSequence}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const code = ((h >>> 0) % 9000) + 1000;
  const tagWords = ['CROWN', 'FORGE', 'VALE', 'HAVEN', 'SPIRE', 'EMBER', 'COAST', 'GLADE'];
  const word = tagWords[(h >>> 4) % tagWords.length];
  return `CINDER-${code}-${word}`;
}

function collectSeenSeedsSet(seenSeedsOrWorlds) {
  const seen = new Set();
  const std01 = getOfficialWorldPreset(DEFAULT_OFFICIAL_WORLD_PRESET_ID);
  if (std01?.worldSeed) {
    seen.add(String(std01.worldSeed).trim().toUpperCase());
  }
  if (!seenSeedsOrWorlds) return seen;

  const list =
    seenSeedsOrWorlds instanceof Set
      ? Array.from(seenSeedsOrWorlds)
      : Array.isArray(seenSeedsOrWorlds)
        ? seenSeedsOrWorlds
        : isPlainObject(seenSeedsOrWorlds) && Array.isArray(seenSeedsOrWorlds.worlds)
          ? seenSeedsOrWorlds.worlds
          : [];

  for (const item of list) {
    if (typeof item === 'string' && item.trim()) {
      seen.add(item.trim().toUpperCase());
    } else if (isPlainObject(item)) {
      const candidate = item.worldSeed ?? item.seed ?? item.generation?.worldSeed;
      if (typeof candidate === 'string' && candidate.trim()) {
        seen.add(candidate.trim().toUpperCase());
      }
    }
  }
  return seen;
}

/**
 * Deterministically recommends a fresh free-random campaign seed that has never appeared
 * in the player's previously visited worlds or official standard presets.
 */
export function generateRecommendedUnseenSeed(seenSeedsOrWorlds = [], entropyHint = '') {
  const seen = collectSeenSeedsSet(seenSeedsOrWorlds);
  for (let attempt = 0; attempt < 128; attempt += 1) {
    const candidate = generateCampaignSeed(`unseen:${entropyHint}:${attempt}`);
    if (!seen.has(candidate.toUpperCase())) {
      return candidate;
    }
  }
  return generateCampaignSeed(`unseen_fallback:${entropyHint}:${Date.now()}`);
}

function createDefaultAbilitiesForClass(classId, raceId, subraceId) {
  const pres = CLASS_CARD_PRESENTATION[classId] || CLASS_CARD_PRESENTATION.fighter;
  const base = pres.recommendedBase27 || { STR: 15, DEX: 13, CON: 14, INT: 8, WIS: 12, CHA: 10 };
  const { race, subrace } = resolveRaceAndSubrace(raceId, subraceId);
  const out = {};
  for (const key of ABILITY_KEYS) {
    const rBonus = Number(race?.abilityBonuses?.[key] || 0) + Number(subrace?.abilityBonuses?.[key] || 0);
    out[key] = clampNumber(Math.round((base[key] ?? 10) + rBonus), 8, 17);
  }
  return out;
}

function buildDefaultCharacterDraft(initial = {}) {
  const raceId = typeof initial.raceId === 'string' && EXPANDED_PLAYABLE_RACES[initial.raceId]
    ? initial.raceId
    : 'human';
  const raceDef = EXPANDED_PLAYABLE_RACES[raceId];
  const subraceId = initial.subraceId !== undefined
    ? (initial.subraceId || null)
    : (raceDef?.subraces?.[0]?.id ?? null);

  const classId = typeof initial.classId === 'string' && EXPANDED_CLASSES[initial.classId]
    ? initial.classId
    : 'fighter';
  const clsDef = EXPANDED_CLASSES[classId];
  const subclassId = initial.subclassId !== undefined
    ? (initial.subclassId || null)
    : (clsDef?.subclasses?.[0]?.id ?? null);

  const originHit = ORIGIN_BACKGROUNDS_8.find((o) => o.id === initial.originId) || ORIGIN_BACKGROUNDS_8[0];
  const factionHit =
    STARTING_ALLEGIANCE_FACTIONS_6.find((f) => f.id === (initial.allegianceFactionId ?? initial.factionId)) ||
    STARTING_ALLEGIANCE_FACTIONS_6[0];

  const birthMode = normalizeBirthMode(initial.birthMode);
  const homelandId =
    birthMode === 'custom_homeland' &&
    typeof initial.homelandId === 'string' &&
    initial.homelandId.trim()
      ? initial.homelandId.trim()
      : null;

  const rawMorph = isPlainObject(initial.appearanceMorph) ? initial.appearanceMorph : {};
  const bodyBuildId = toCanonicalBodyBuildId(
    rawMorph.bodyBuildId ?? rawMorph.bodyBuild ?? initial.bodyBuildId ?? initial.bodyBuild ?? BODY_BUILDS_3[1].id,
    { strict: false }
  );
  const heightScale = Number(
    clampNumber(
      rawMorph.heightScale ?? initial.heightScale ?? HEIGHT_SCALE_DEFAULT,
      HEIGHT_SCALE_MIN,
      HEIGHT_SCALE_MAX
    ).toFixed(4)
  );

  const appearanceMorph = buildCanonicalAppearanceMorph({
    raceId,
    subraceId,
    lineageKind: RACE_CARD_PRESENTATION[raceId]?.lineageKind,
    faceShapeId: rawMorph.faceShapeId ?? FACE_JAW_SHAPES_12[0].id,
    hairstyleId: rawMorph.hairstyleId ?? HAIRSTYLES_20[0].id,
    hairColorId: rawMorph.hairColorId ?? HAIR_COLORS_16[1].id,
    eyeStyleId: rawMorph.eyeStyleId ?? EYE_STYLES_AND_COLORS_12[0].id,
    facialMarkId: rawMorph.facialMarkId ?? FACIAL_MARKS_AND_BEARDS_12[0].id,
    skinToneId: rawMorph.skinToneId ?? SKIN_TONES_10[2].id,
    bodyBuildId,
    heightScale,
    earType: rawMorph.earType,
    hornType: rawMorph.hornType,
    snoutType: rawMorph.snoutType,
    beardType: rawMorph.beardType,
    auraType: rawMorph.auraType,
    racialFeatures: rawMorph.racialFeatures,
  });

  const bodyProfile = isPlainObject(initial.bodyProfile) && validateBodyProfile(initial.bodyProfile).ok
    ? cloneJsonSafe({ ...initial.bodyProfile, raceId })
    : buildCanonicalBodyProfile({
        raceId,
        bodyBuildId: appearanceMorph.bodyBuildId,
        heightScale: appearanceMorph.heightScale,
      });

  const abilities = isPlainObject(initial.abilities)
    ? cloneJsonSafe(initial.abilities)
    : createDefaultAbilitiesForClass(classId, raceId, subraceId);

  const startingSkills = Array.isArray(initial.startingSkills)
    ? Array.from(new Set(initial.startingSkills.filter((s) => typeof s === 'string' && s.trim())))
    : Array.from(new Set([...(clsDef?.defaultSkills || []).slice(0, 2), ...(originHit.bonusSkills || [])]));

  const name = typeof initial.name === 'string'
    ? initial.name.trim()
    : '艾林';

  return {
    name,
    raceId,
    subraceId,
    classId,
    subclassId,
    originId: originHit.id,
    allegianceFactionId: factionHit.id,
    birthMode,
    homelandId,
    abilities,
    bodyProfile,
    appearanceMorph,
    startingSkills,
  };
}

function projectPassportToCharacterDraft(passport, currentCharacter = {}) {
  const idObj = isPlainObject(passport?.identity) ? passport.identity : {};
  const progObj = isPlainObject(passport?.progression) ? passport.progression : {};
  const rawAppearance = isPlainObject(idObj.appearance) ? idObj.appearance : {};
  const rawBody = isPlainObject(idObj.bodyProfile) ? idObj.bodyProfile : undefined;

  return buildDefaultCharacterDraft({
    name: idObj.name || currentCharacter.name || '艾林',
    raceId: idObj.raceId || currentCharacter.raceId || 'human',
    subraceId: idObj.subraceId !== undefined ? idObj.subraceId : currentCharacter.subraceId,
    classId: progObj.classId || currentCharacter.classId || 'fighter',
    subclassId: progObj.subclassId !== undefined ? progObj.subclassId : currentCharacter.subclassId,
    originId: idObj.originId || currentCharacter.originId || ORIGIN_BACKGROUNDS_8[0].id,
    allegianceFactionId:
      idObj.allegianceFactionId !== undefined
        ? idObj.allegianceFactionId
        : currentCharacter.allegianceFactionId,
    birthMode: currentCharacter.birthMode || DEFAULT_BIRTH_MODE,
    homelandId: currentCharacter.homelandId || null,
    abilities: isPlainObject(progObj.abilities) ? progObj.abilities : currentCharacter.abilities,
    bodyProfile: rawBody || currentCharacter.bodyProfile,
    appearanceMorph: Object.keys(rawAppearance).length > 0 ? rawAppearance : currentCharacter.appearanceMorph,
    startingSkills: Array.isArray(progObj.learnedSkillIds) && progObj.learnedSkillIds.length > 0
      ? progObj.learnedSkillIds
      : currentCharacter.startingSkills,
  });
}

/**
 * Mutable 4-step campaign, multi-character roster, and dual-world preset draft controller.
 * Directly satisfies the `CampaignDraft` contract interface while providing
 * lossless step-by-step navigation and isolated world-seed editing.
 */
export class CampaignDraft {
  constructor(options = {}) {
    _draftSequence += 1;
    this.draftId = typeof options.draftId === 'string' && options.draftId.trim()
      ? options.draftId.trim()
      : `draft_v20_${String(_draftSequence).padStart(4, '0')}`;

    this.profileId = typeof options.profileId === 'string' && options.profileId.trim()
      ? options.profileId.trim()
      : null;

    this.difficultyId = typeof options.difficultyId === 'string' && options.difficultyId.trim()
      ? options.difficultyId.trim()
      : DEFAULT_DIFFICULTY_ID;

    const initialFreeSeed = typeof options.seed === 'string' && options.seed.trim()
      ? options.seed.trim()
      : generateCampaignSeed(this.draftId);

    const initialFreeGenVer =
      typeof options.generatorVersion === 'number' &&
      Number.isInteger(options.generatorVersion) &&
      options.generatorVersion >= 1
        ? options.generatorVersion
        : DEFAULT_GENERATOR_VERSION;

    const initialFreePresetId =
      typeof options.worldPresetId === 'string' && options.worldPresetId.trim()
        ? options.worldPresetId.trim()
        : DEFAULT_WORLD_PRESET_ID;

    const initialRarityPresetId =
      typeof options.rarityPresetId === 'string' && isValidRarityPresetId(options.rarityPresetId)
        ? options.rarityPresetId.trim()
        : DEFAULT_RARITY_PRESET_ID;

    this.rulesetId = typeof options.rulesetId === 'string' && options.rulesetId.trim()
      ? options.rulesetId.trim()
      : DEFAULT_RULESET_ID;

    this._savedFreeSeed = initialFreeSeed;
    this._savedFreeGeneratorVersion = initialFreeGenVer;
    this._savedFreeWorldPresetId =
      getOfficialWorldPreset(initialFreePresetId) ? DEFAULT_WORLD_PRESET_ID : initialFreePresetId;
    this._savedFreeRarityPresetId = initialRarityPresetId;

    this.worldMode = DEFAULT_WORLD_MODE;
    this.officialPresetId = null;
    this.worldPresetId = initialFreePresetId;
    this.seed = initialFreeSeed;
    this.generatorVersion = initialFreeGenVer;
    this.rarityPresetId = initialRarityPresetId;
    this.hubTopologyVersion =
      Number.isInteger(options.hubTopologyVersion) && options.hubTopologyVersion >= 1
        ? options.hubTopologyVersion
        : GRAND_HUB_TOPOLOGY_VERSION;
    this.rarityPlanVersion =
      Number.isInteger(options.rarityPlanVersion) && options.rarityPlanVersion >= 1
        ? options.rarityPlanVersion
        : RARITY_PLAN_VERSION;
    this.rulesetHash = null;
    this.gameplayManifestHash = null;

    // Apply requested worldMode (or auto-bind official_standard if options.worldMode === 'official_standard')
    const requestedWorldMode =
      typeof options.worldMode === 'string' && options.worldMode.trim()
        ? options.worldMode.trim()
        : DEFAULT_WORLD_MODE;
    if (requestedWorldMode === 'official_standard') {
      const targetOfficialId =
        options.officialPresetId ||
        (getOfficialWorldPreset(initialFreePresetId) ? initialFreePresetId : DEFAULT_OFFICIAL_WORLD_PRESET_ID);
      this._applyOfficialStandardPreset(targetOfficialId);
    } else if (!isValidCampaignWorldMode(requestedWorldMode)) {
      throw new Error(
        `Invalid worldMode "${requestedWorldMode}"; expected one of [${CAMPAIGN_WORLD_MODES.join(', ')}]`
      );
    }

    this.character = buildDefaultCharacterDraft(options.character || {});

    this._passportMapById = new Map();
    this.availablePassports = [];
    if (Array.isArray(options.availablePassports)) {
      this._ingestRosterPassports(options.availablePassports);
    }

    this.characterSourceMode = DEFAULT_CHARACTER_SOURCE_MODE;
    this.selectedPassportId = null;
    this._selectedPassportSnapshot = null;
    this.travelGoldGp =
      options.travelGoldGp !== undefined && options.travelGoldGp !== null
        ? Math.max(0, Number(options.travelGoldGp) || 0)
        : null;

    const existingCtx = getDraftPassportContext(options) || getDraftPassportContext(options.character);
    if (options.existingPassport && isPlainObject(options.existingPassport)) {
      this._ingestRosterPassports([options.existingPassport]);
      this._applyCharacterSourceSelection('use_existing_passport', options.existingPassport);
    } else if (existingCtx?.existingPassport) {
      this._ingestRosterPassports([existingCtx.existingPassport]);
      this._applyCharacterSourceSelection('use_existing_passport', existingCtx.existingPassport);
    } else if (options.characterSourceMode === 'use_existing_passport' || options.selectedPassportId) {
      const pid = options.selectedPassportId || null;
      if (pid) {
        this._applyCharacterSourceSelection('use_existing_passport', pid);
      } else {
        this.characterSourceMode = 'use_existing_passport';
      }
    }

    this._currentStep = Math.round(
      clampNumber(options.initialStep ?? options.currentStep ?? CREATION_STEP_MIN, CREATION_STEP_MIN, CREATION_STEP_MAX)
    );
    this._advancedWorldSettingsOpen = Boolean(options.advancedWorldSettingsOpen);
    this._visitedSteps = new Set([this._currentStep]);
    this._listeners = new Set();
    this._revision = 0;
  }

  get currentStep() {
    return this._currentStep;
  }

  get advancedWorldSettingsOpen() {
    return this._advancedWorldSettingsOpen;
  }

  get revision() {
    return this._revision;
  }

  get visitedSteps() {
    return Array.from(this._visitedSteps).sort((a, b) => a - b);
  }

  get isSeedLocked() {
    return this.worldMode === 'official_standard';
  }

  _applyOfficialStandardPreset(presetId = DEFAULT_OFFICIAL_WORLD_PRESET_ID) {
    const cleanId = typeof presetId === 'string' && presetId.trim()
      ? presetId.trim()
      : DEFAULT_OFFICIAL_WORLD_PRESET_ID;
    const preset = getOfficialWorldPreset(cleanId);
    if (!preset) {
      throw new Error(`Unknown official world preset "${cleanId}"`);
    }
    this.worldMode = 'official_standard';
    this.officialPresetId = preset.presetId;
    this.worldPresetId = preset.presetId;
    this.seed = preset.worldSeed;
    this.generatorVersion = preset.generatorVersion;
    this.hubTopologyVersion = preset.hubTopologyVersion;
    this.rarityPlanVersion = preset.rarityPlanVersion;
    this.rarityPresetId = preset.defaultRarityPresetId || DEFAULT_RARITY_PRESET_ID;
    this.rulesetHash = preset.rulesetHash;
    this.gameplayManifestHash = preset.gameplayManifestHash;
    return preset;
  }

  _ingestRosterPassports(passports = []) {
    if (!Array.isArray(passports)) return;
    for (const entry of passports) {
      if (!isPlainObject(entry)) continue;
      const summary = extractPublicPassportSummary(entry);
      if (!summary) continue;
      if (isPlainObject(entry.identity) && isPlainObject(entry.progression)) {
        this._passportMapById.set(summary.passportId, cloneJsonSafe(entry));
      }
      const existingIdx = this.availablePassports.findIndex(
        (s) => s.passportId === summary.passportId
      );
      if (existingIdx >= 0) {
        this.availablePassports[existingIdx] = summary;
      } else {
        this.availablePassports.push(summary);
      }
    }
  }

  _applyCharacterSourceSelection(mode, passportOrId = null) {
    if (!isValidCharacterSourceMode(mode)) {
      throw new Error(
        `Invalid characterSourceMode "${String(mode)}"; expected one of [${CHARACTER_SOURCE_MODES.join(', ')}]`
      );
    }
    const cleanMode = mode.trim();
    if (cleanMode === 'create_new_character') {
      this.characterSourceMode = 'create_new_character';
      this.selectedPassportId = null;
      this._selectedPassportSnapshot = null;
      return;
    }

    let resolvedPassport = null;
    let resolvedId = null;
    if (isPlainObject(passportOrId)) {
      this._ingestRosterPassports([passportOrId]);
      resolvedId =
        typeof passportOrId.passportId === 'string' && passportOrId.passportId.trim()
          ? passportOrId.passportId.trim()
          : null;
      if (!resolvedId) {
        throw new Error('selectExistingPassport requires an object with a valid non-empty passportId');
      }
      resolvedPassport = this._passportMapById.get(resolvedId) || cloneJsonSafe(passportOrId);
    } else if (typeof passportOrId === 'string' && passportOrId.trim()) {
      resolvedId = passportOrId.trim();
      resolvedPassport = this._passportMapById.get(resolvedId) || null;
    } else if (this.selectedPassportId) {
      resolvedId = this.selectedPassportId;
      resolvedPassport = this._passportMapById.get(resolvedId) || this._selectedPassportSnapshot;
    } else {
      throw new Error('use_existing_passport requires a valid passportId or CharacterPassport object');
    }

    this.characterSourceMode = 'use_existing_passport';
    this.selectedPassportId = resolvedId;
    this._selectedPassportSnapshot = resolvedPassport ? cloneJsonSafe(resolvedPassport) : null;

    if (resolvedPassport && isPlainObject(resolvedPassport.identity)) {
      this.character = projectPassportToCharacterDraft(resolvedPassport, this.character);
      if (!this.profileId && typeof resolvedPassport.profileId === 'string' && resolvedPassport.profileId.trim()) {
        this.profileId = resolvedPassport.profileId.trim();
      }
    }
  }

  _bindWorldContextToCharacterCopy(characterCopy) {
    registerDraftWorldContext(characterCopy, {
      seed: this.seed,
      generatorVersion: this.generatorVersion,
      worldPresetId: this.worldPresetId,
      worldMode: this.worldMode,
      officialPresetId: this.officialPresetId,
      rarityPresetId: this.rarityPresetId,
      difficultyId: this.difficultyId,
    });
    if (this.characterSourceMode === 'use_existing_passport') {
      registerDraftPassportContext(characterCopy, {
        characterSourceMode: this.characterSourceMode,
        selectedPassportId: this.selectedPassportId,
        profileId: this.profileId,
        travelGoldGp: this.travelGoldGp,
        existingPassport: this._selectedPassportSnapshot,
      });
    }
    return characterCopy;
  }

  _emitChange(changeType, details = {}) {
    this._revision += 1;
    const snapshot = this.getSnapshot();
    for (const listener of this._listeners) {
      listener({
        type: changeType,
        revision: this._revision,
        currentStep: this._currentStep,
        advancedWorldSettingsOpen: this._advancedWorldSettingsOpen,
        details,
        draft: snapshot,
      });
    }
  }

  onChange(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('CampaignDraft.onChange expects a function listener');
    }
    this._listeners.add(listener);
    return () => {
      this._listeners.delete(listener);
    };
  }

  /* ------------------------------------------------------------------------
   * Multi-Character Profile Roster Source Mode (W8-B6-04)
   * ---------------------------------------------------------------------- */

  setAvailableRosterPassports(passports = []) {
    this._passportMapById.clear();
    this.availablePassports = [];
    this._ingestRosterPassports(passports);
    if (
      this.characterSourceMode === 'use_existing_passport' &&
      this.selectedPassportId &&
      this._passportMapById.has(this.selectedPassportId)
    ) {
      this._selectedPassportSnapshot = cloneJsonSafe(
        this._passportMapById.get(this.selectedPassportId)
      );
      this.character = projectPassportToCharacterDraft(
        this._selectedPassportSnapshot,
        this.character
      );
    }
    this._emitChange('roster_passports_loaded', {
      count: this.availablePassports.length,
    });
    return this.availablePassports;
  }

  async loadRosterFromStore(rosterStore, options = {}) {
    if (!rosterStore || typeof rosterStore.listCharacterPassports !== 'function') {
      return [];
    }
    const targetProfileId =
      options.profileId ||
      this.profileId ||
      'prof_default_local';
    const listed = await rosterStore.listCharacterPassports(targetProfileId, {
      includeArchived: false,
    });
    if (!listed?.ok || !Array.isArray(listed.passports)) {
      return [];
    }
    this.profileId = listed.profileId || targetProfileId;
    return this.setAvailableRosterPassports(listed.passports);
  }

  setCharacterSourceMode(mode, passportOrId = null, options = {}) {
    this._applyCharacterSourceSelection(mode, passportOrId);
    if (options.travelGoldGp !== undefined) {
      this.setTravelGoldAllowance(options.travelGoldGp);
    }
    this._emitChange('character_source_mode_updated', {
      characterSourceMode: this.characterSourceMode,
      selectedPassportId: this.selectedPassportId,
    });
    return this;
  }

  selectExistingPassport(passportOrId, options = {}) {
    return this.setCharacterSourceMode('use_existing_passport', passportOrId, options);
  }

  async selectExistingPassportFromStore(rosterStore, passportId, options = {}) {
    if (!rosterStore || typeof rosterStore.getCharacterPassport !== 'function') {
      throw new TypeError('selectExistingPassportFromStore requires a valid ProfileRosterStore');
    }
    const res = await rosterStore.getCharacterPassport(passportId);
    if (!res?.ok || !res.passport) {
      throw new Error(
        res?.message || `CharacterPassport "${String(passportId)}" not found in ProfileRosterStore`
      );
    }
    return this.selectExistingPassport(res.passport, options);
  }

  resetToNewCharacter(characterPatch = null) {
    this._applyCharacterSourceSelection('create_new_character', null);
    if (isPlainObject(characterPatch)) {
      this.character = buildDefaultCharacterDraft({
        ...this.character,
        ...characterPatch,
      });
    }
    this._emitChange('character_source_mode_updated', {
      characterSourceMode: 'create_new_character',
      selectedPassportId: null,
    });
    return this;
  }

  setTravelGoldAllowance(amountGp) {
    if (amountGp === null || amountGp === undefined || amountGp === '') {
      this.travelGoldGp = null;
    } else {
      const n = Number(amountGp);
      if (!Number.isFinite(n) || n < 0) {
        throw new Error('travelGoldGp must be a non-negative finite number or null');
      }
      this.travelGoldGp = Number(n);
    }
    this._emitChange('travel_gold_allowance_updated', { travelGoldGp: this.travelGoldGp });
    return this;
  }

  getSelectedPassportSummary() {
    if (this.characterSourceMode !== 'use_existing_passport' || !this.selectedPassportId) {
      return null;
    }
    if (this._selectedPassportSnapshot) {
      return extractPublicPassportSummary(this._selectedPassportSnapshot);
    }
    return (
      this.availablePassports.find((p) => p.passportId === this.selectedPassportId) || {
        passportId: this.selectedPassportId,
        profileId: this.profileId,
        name: this.character.name,
        level: 1,
        raceId: this.character.raceId,
        subraceId: this.character.subraceId,
        classId: this.character.classId,
        subclassId: this.character.subclassId,
        originId: this.character.originId,
        allegianceFactionId: this.character.allegianceFactionId,
        inventoryCount: 0,
        provenanceCount: 0,
        mountCount: 0,
        petCount: 0,
        homeWorldId: null,
        activeWorldId: null,
      }
    );
  }

  /* ------------------------------------------------------------------------
   * Dual-World Preset Mode & Collapsible Advanced World Settings
   * (Zero WorldSession / Save Side Effects)
   * ---------------------------------------------------------------------- */

  setWorldMode(worldMode, presetId = DEFAULT_OFFICIAL_WORLD_PRESET_ID) {
    if (!isValidCampaignWorldMode(worldMode)) {
      throw new Error(
        `CampaignDraft.setWorldMode requires one of [${CAMPAIGN_WORLD_MODES.join(', ')}], received "${String(worldMode)}"`
      );
    }
    const cleanMode = worldMode.trim();
    if (cleanMode === 'official_standard') {
      if (this.worldMode === 'free_random') {
        this._savedFreeSeed = this.seed;
        this._savedFreeGeneratorVersion = this.generatorVersion;
        this._savedFreeWorldPresetId = this.worldPresetId;
        this._savedFreeRarityPresetId = this.rarityPresetId;
      }
      const preset = this._applyOfficialStandardPreset(presetId || DEFAULT_OFFICIAL_WORLD_PRESET_ID);
      this._emitChange('world_mode_updated', {
        worldMode: this.worldMode,
        officialPresetId: preset.presetId,
        seed: this.seed,
        generatorVersion: this.generatorVersion,
      });
      return this;
    }

    // Switch back to free_random
    this.worldMode = 'free_random';
    this.officialPresetId = null;
    this.worldPresetId = this._savedFreeWorldPresetId || DEFAULT_WORLD_PRESET_ID;
    this.seed = this._savedFreeSeed || generateCampaignSeed(this.draftId);
    this.generatorVersion = this._savedFreeGeneratorVersion || DEFAULT_GENERATOR_VERSION;
    this.hubTopologyVersion = GRAND_HUB_TOPOLOGY_VERSION;
    this.rarityPlanVersion = RARITY_PLAN_VERSION;
    this.rarityPresetId = this._savedFreeRarityPresetId || DEFAULT_RARITY_PRESET_ID;
    this.rulesetHash = null;
    this.gameplayManifestHash = null;

    this._emitChange('world_mode_updated', {
      worldMode: this.worldMode,
      officialPresetId: null,
      seed: this.seed,
      generatorVersion: this.generatorVersion,
    });
    return this;
  }

  setRarityPreset(rarityPresetId) {
    if (!isValidRarityPresetId(rarityPresetId)) {
      throw new Error(
        `Unknown rarityPresetId "${String(rarityPresetId)}"; expected one of [${RARITY_TUNING_PRESET_IDS.join(', ')}]`
      );
    }
    const clean = rarityPresetId.trim();
    if (this.worldMode === 'official_standard') {
      const lockedRarity =
        getOfficialWorldPreset(this.officialPresetId || DEFAULT_OFFICIAL_WORLD_PRESET_ID)
          ?.defaultRarityPresetId || DEFAULT_RARITY_PRESET_ID;
      if (clean !== lockedRarity) {
        throw new Error(
          `Official curated world "${this.officialPresetId}" locks rarityPresetId to "${lockedRarity}"`
        );
      }
      return this;
    }
    this.rarityPresetId = clean;
    this._savedFreeRarityPresetId = clean;
    this._emitChange('rarity_preset_updated', { rarityPresetId: this.rarityPresetId });
    return this;
  }

  getOfficialWorldPresetSummary() {
    const preset = getOfficialWorldPreset(
      this.officialPresetId || DEFAULT_OFFICIAL_WORLD_PRESET_ID
    );
    if (!preset) return null;
    return {
      presetId: preset.presetId,
      nameZh: preset.nameZh,
      nameEn: preset.nameEn,
      descriptionZh: preset.descriptionZh,
      worldSeed: preset.worldSeed,
      generatorVersion: preset.generatorVersion,
      hubTopologyVersion: preset.hubTopologyVersion,
      rarityPlanVersion: preset.rarityPlanVersion,
      defaultRarityPresetId: preset.defaultRarityPresetId,
      fixedHubCount: Array.isArray(preset.fixedHubIds) ? preset.fixedHubIds.length : 5,
    };
  }

  toggleAdvancedWorldSettings(forceOpen) {
    this._advancedWorldSettingsOpen =
      typeof forceOpen === 'boolean' ? forceOpen : !this._advancedWorldSettingsOpen;
    this._emitChange('advanced_world_settings_toggled', {
      open: this._advancedWorldSettingsOpen,
    });
    return this._advancedWorldSettingsOpen;
  }

  setDifficulty(difficultyId) {
    if (typeof difficultyId !== 'string' || !difficultyId.trim()) {
      throw new Error('CampaignDraft.setDifficulty requires a non-empty difficultyId string');
    }
    const clean = difficultyId.trim();
    const hygiene = validateTextHygiene(clean, 'difficultyId');
    if (!hygiene.ok) {
      throw new Error(hygiene.errors[0].message);
    }
    this.difficultyId = clean;
    this._emitChange('world_difficulty_updated', { difficultyId: this.difficultyId });
    return this;
  }

  setWorldPreset(worldPresetId) {
    if (typeof worldPresetId !== 'string' || !worldPresetId.trim()) {
      throw new Error('CampaignDraft.setWorldPreset requires a non-empty worldPresetId string');
    }
    const clean = worldPresetId.trim();
    const hygiene = validateTextHygiene(clean, 'worldPresetId');
    if (!hygiene.ok) {
      throw new Error(hygiene.errors[0].message);
    }
    if (getOfficialWorldPreset(clean)) {
      return this.setWorldMode('official_standard', clean);
    }
    if (this.worldMode === 'official_standard') {
      this.worldMode = 'free_random';
      this.officialPresetId = null;
      this.generatorVersion = this._savedFreeGeneratorVersion || DEFAULT_GENERATOR_VERSION;
    }
    this.worldPresetId = clean;
    this._savedFreeWorldPresetId = clean;
    this._emitChange('world_preset_updated', { worldPresetId: this.worldPresetId });
    return this;
  }

  /**
   * Updates only `CampaignDraft.seed` (when `worldMode === 'free_random'`).
   * Rejects seed mutation when locked in `official_standard` mode.
   * Guaranteed to perform ZERO world generation, ZERO session disposal, and ZERO save writes.
   */
  setSeed(seed) {
    if (typeof seed !== 'string' || !seed.trim()) {
      throw new Error('CampaignDraft.setSeed requires a non-empty seed string');
    }
    const clean = seed.trim();
    const hygiene = validateTextHygiene(clean, 'seed');
    if (!hygiene.ok) {
      throw new Error(hygiene.errors[0].message);
    }
    if (this.worldMode === 'official_standard') {
      if (clean === this.seed) return this.seed;
      throw new Error(
        `Official curated world "${this.officialPresetId}" locks worldSeed to "${this.seed}"; switch worldMode to "free_random" first`
      );
    }
    const previousSeed = this.seed;
    this.seed = clean;
    this._savedFreeSeed = clean;
    this._emitChange('world_seed_updated', { previousSeed, seed: this.seed });
    return this.seed;
  }

  regenerateSeed(entropyHint = '') {
    if (this.worldMode === 'official_standard') {
      throw new Error(
        `Official curated world "${this.officialPresetId}" locks worldSeed; switch worldMode to "free_random" first`
      );
    }
    const nextSeed = generateCampaignSeed(`${this.draftId}:${this._revision}:${entropyHint}`);
    return this.setSeed(nextSeed);
  }

  recommendUnseenSeed(seenSeedsOrWorlds = [], entropyHint = '') {
    if (this.worldMode === 'official_standard') {
      throw new Error(
        `Official curated world "${this.officialPresetId}" locks worldSeed; switch worldMode to "free_random" first`
      );
    }
    const nextSeed = generateRecommendedUnseenSeed(
      seenSeedsOrWorlds,
      `${this.draftId}:${this._revision}:${entropyHint}`
    );
    return this.setSeed(nextSeed);
  }

  updateWorldSettings(patch = {}) {
    if (!isPlainObject(patch)) {
      throw new TypeError('CampaignDraft.updateWorldSettings expects a plain object');
    }
    if (patch.worldMode !== undefined) {
      this.setWorldMode(
        patch.worldMode,
        patch.officialPresetId || patch.worldPresetId || DEFAULT_OFFICIAL_WORLD_PRESET_ID
      );
    }
    if (patch.difficultyId !== undefined) {
      this.setDifficulty(patch.difficultyId);
    }
    if (patch.worldPresetId !== undefined && patch.worldMode !== 'official_standard') {
      this.setWorldPreset(patch.worldPresetId);
    }
    if (patch.rarityPresetId !== undefined) {
      this.setRarityPreset(patch.rarityPresetId);
    }
    if (patch.seed !== undefined) {
      this.setSeed(patch.seed);
    }
    if (patch.generatorVersion !== undefined) {
      if (!Number.isInteger(patch.generatorVersion) || patch.generatorVersion < 1) {
        throw new Error('CampaignDraft.generatorVersion must be a positive integer');
      }
      if (this.worldMode === 'official_standard' && patch.generatorVersion !== this.generatorVersion) {
        throw new Error(
          `Official curated world "${this.officialPresetId}" locks generatorVersion to ${this.generatorVersion}`
        );
      }
      this.generatorVersion = patch.generatorVersion;
      this._savedFreeGeneratorVersion = patch.generatorVersion;
      this._emitChange('generator_version_updated', { generatorVersion: this.generatorVersion });
    }
    if (patch.rulesetId !== undefined) {
      if (typeof patch.rulesetId !== 'string' || !patch.rulesetId.trim()) {
        throw new Error('CampaignDraft.rulesetId must be a non-empty string');
      }
      this.rulesetId = patch.rulesetId.trim();
      this._emitChange('ruleset_updated', { rulesetId: this.rulesetId });
    }
    return this;
  }

  /* ------------------------------------------------------------------------
   * Multi-Homeland Birth Mode & Instant UI Preview (W6-B6)
   * ---------------------------------------------------------------------- */

  setBirthMode(birthMode, homelandId = null) {
    if (!isValidBirthMode(birthMode)) {
      throw new Error(
        `CampaignDraft.setBirthMode requires one of [${BIRTH_MODES.join(', ')}], received "${String(birthMode)}"`
      );
    }
    const cleanMode = birthMode.trim();
    let resolvedHomelandId = null;

    if (cleanMode === 'custom_homeland') {
      const candidateId =
        typeof homelandId === 'string' && homelandId.trim()
          ? homelandId.trim()
          : this.character.homelandId ||
            resolveRecommendedHomelandProfile({
              raceId: this.character.raceId,
              subraceId: this.character.subraceId,
              originId: this.character.originId,
              allegianceFactionId: this.character.allegianceFactionId,
            }).homelandId;

      if (!getHomelandById(candidateId)) {
        throw new Error(`Unknown custom homelandId "${candidateId}"`);
      }
      resolvedHomelandId = candidateId;
    }

    this.character = {
      ...this.character,
      birthMode: cleanMode,
      homelandId: resolvedHomelandId,
    };

    this._emitChange('birth_mode_updated', {
      birthMode: cleanMode,
      homelandId: resolvedHomelandId,
    });
    return this;
  }

  /**
   * Returns a sub-millisecond homeland & birth-mode preview for Creator UI Step 4
   * without building MacroWorldGraph unless `{ resolveExactCoordinates: true }` is passed.
   */
  getBirthplacePreview(options = {}) {
    return previewHomelandChoice({
      seed: this.seed,
      raceId: this.character.raceId,
      subraceId: this.character.subraceId,
      classId: this.character.classId,
      originId: this.character.originId,
      allegianceFactionId: this.character.allegianceFactionId,
      birthMode: this.character.birthMode || DEFAULT_BIRTH_MODE,
      homelandId: this.character.homelandId || null,
      resolveExactCoordinates: Boolean(options.resolveExactCoordinates),
    });
  }

  /* ------------------------------------------------------------------------
   * 4-Step Lossless Navigation & Step State Mutators
   * ---------------------------------------------------------------------- */

  goToStep(stepNumber) {
    if (!Number.isInteger(stepNumber) || stepNumber < CREATION_STEP_MIN || stepNumber > CREATION_STEP_MAX) {
      throw new RangeError(`Creation step must be an integer in [${CREATION_STEP_MIN}, ${CREATION_STEP_MAX}]`);
    }
    const previousStep = this._currentStep;
    this._currentStep = stepNumber;
    this._visitedSteps.add(stepNumber);
    this._emitChange('step_changed', { previousStep, currentStep: this._currentStep });
    return this._currentStep;
  }

  nextStep() {
    if (this._currentStep < CREATION_STEP_MAX) {
      return this.goToStep(this._currentStep + 1);
    }
    return this._currentStep;
  }

  prevStep() {
    if (this._currentStep > CREATION_STEP_MIN) {
      return this.goToStep(this._currentStep - 1);
    }
    return this._currentStep;
  }

  /**
   * Step 1: Race, Subrace, and Physical Body Profile (raceId, subraceId, bodyProfile).
   * Preserves all Step 2/3/4 customizations untouched.
   */
  updateStep1RaceAndBody(patch = {}) {
    if (!isPlainObject(patch)) {
      throw new TypeError('updateStep1RaceAndBody expects a plain object');
    }

    const nextRaceId = patch.raceId !== undefined ? String(patch.raceId).trim() : this.character.raceId;
    let nextSubraceId = this.character.subraceId;

    if (patch.subraceId !== undefined) {
      nextSubraceId = patch.subraceId ? String(patch.subraceId).trim() : null;
    } else if (patch.raceId !== undefined && patch.raceId !== this.character.raceId) {
      const raceObj = EXPANDED_PLAYABLE_RACES[nextRaceId];
      nextSubraceId = raceObj?.subraces?.[0]?.id ?? null;
    }

    const currentMorph = this.character.appearanceMorph;
    const requestedBuild = patch.bodyBuildId ?? patch.bodyBuild ?? currentMorph.bodyBuildId;
    const nextBuildId = toCanonicalBodyBuildId(requestedBuild, { strict: true }) || currentMorph.bodyBuildId;

    const nextHeightScale = patch.heightScale !== undefined
      ? Number(clampNumber(patch.heightScale, HEIGHT_SCALE_MIN, HEIGHT_SCALE_MAX).toFixed(4))
      : currentMorph.heightScale;

    let nextBodyProfile;
    if (isPlainObject(patch.bodyProfile)) {
      nextBodyProfile = {
        ...cloneJsonSafe(patch.bodyProfile),
        raceId: patch.bodyProfile.raceId ?? nextRaceId,
      };
    } else {
      nextBodyProfile = buildCanonicalBodyProfile({
        raceId: nextRaceId,
        bodyBuildId: nextBuildId,
        heightScale: nextHeightScale,
      });
    }

    const nextMorph = {
      ...cloneJsonSafe(currentMorph),
      bodyBuildId: nextBuildId,
      heightScale: nextHeightScale,
    };
    if (isPlainObject(patch.racialFeatures)) {
      nextMorph.racialFeatures = {
        ...(isPlainObject(nextMorph.racialFeatures) ? nextMorph.racialFeatures : {}),
        ...cloneJsonSafe(patch.racialFeatures),
      };
    }
    nextMorph.morphHash = computeAppearanceMorphHash({
      ...nextMorph,
      raceId: nextRaceId,
      subraceId: nextSubraceId,
    });

    this.character = {
      ...this.character,
      raceId: nextRaceId,
      subraceId: nextSubraceId,
      bodyProfile: nextBodyProfile,
      appearanceMorph: nextMorph,
    };

    this._emitChange('step1_race_body_updated', {
      raceId: nextRaceId,
      subraceId: nextSubraceId,
      bodyBuildId: nextBuildId,
      heightScale: nextHeightScale,
    });
    return this;
  }

  /**
   * Step 2: Facial Customization & Appearance Morph (appearanceMorph).
   * Preserves all Step 1/3/4 customizations untouched and syncs bodyProfile if height/build changed.
   */
  updateStep2Appearance(patch = {}) {
    if (!isPlainObject(patch)) {
      throw new TypeError('updateStep2Appearance expects a plain object');
    }

    const prevMorph = cloneJsonSafe(this.character.appearanceMorph);
    const mergedMorph = {
      ...prevMorph,
    };

    const stringKeys = [
      'faceShapeId',
      'hairstyleId',
      'hairColorId',
      'eyeStyleId',
      'facialMarkId',
      'skinToneId',
      'earType',
      'hornType',
      'snoutType',
      'beardType',
      'auraType',
    ];
    for (const key of stringKeys) {
      if (patch[key] !== undefined) {
        if (patch[key] === null || patch[key] === '') {
          delete mergedMorph[key];
        } else {
          mergedMorph[key] = String(patch[key]).trim();
        }
      }
    }

    if (patch.bodyBuildId !== undefined || patch.bodyBuild !== undefined) {
      const strictBuild = toCanonicalBodyBuildId(patch.bodyBuildId ?? patch.bodyBuild, { strict: true });
      mergedMorph.bodyBuildId = strictBuild || String(patch.bodyBuildId ?? patch.bodyBuild);
    }

    if (patch.heightScale !== undefined) {
      mergedMorph.heightScale = Number(patch.heightScale);
    }

    if (isPlainObject(patch.racialFeatures)) {
      mergedMorph.racialFeatures = {
        ...(isPlainObject(prevMorph.racialFeatures) ? prevMorph.racialFeatures : {}),
        ...cloneJsonSafe(patch.racialFeatures),
      };
    }

    mergedMorph.morphHash = computeAppearanceMorphHash({
      ...mergedMorph,
      raceId: this.character.raceId,
      subraceId: this.character.subraceId,
    });

    let nextBodyProfile = this.character.bodyProfile;
    const validBuild = toCanonicalBodyBuildId(mergedMorph.bodyBuildId, { strict: true });
    if (
      validBuild &&
      Number.isFinite(mergedMorph.heightScale) &&
      mergedMorph.heightScale >= HEIGHT_SCALE_MIN &&
      mergedMorph.heightScale <= HEIGHT_SCALE_MAX &&
      (patch.bodyBuildId !== undefined || patch.bodyBuild !== undefined || patch.heightScale !== undefined)
    ) {
      nextBodyProfile = buildCanonicalBodyProfile({
        raceId: this.character.raceId,
        bodyBuildId: validBuild,
        heightScale: mergedMorph.heightScale,
      });
    }

    this.character = {
      ...this.character,
      bodyProfile: nextBodyProfile,
      appearanceMorph: mergedMorph,
    };

    this._emitChange('step2_appearance_updated', { morphHash: mergedMorph.morphHash });
    return this;
  }

  /**
   * Step 3: Class, Subclass, Ability Scores, and Starting Skills.
   * Preserves all Step 1/2/4 customizations untouched.
   */
  updateStep3ClassAndAbilities(patch = {}) {
    if (!isPlainObject(patch)) {
      throw new TypeError('updateStep3ClassAndAbilities expects a plain object');
    }

    const nextClassId = patch.classId !== undefined ? String(patch.classId).trim() : this.character.classId;
    let nextSubclassId = this.character.subclassId;
    if (patch.subclassId !== undefined) {
      nextSubclassId = patch.subclassId ? String(patch.subclassId).trim() : null;
    } else if (patch.classId !== undefined && patch.classId !== this.character.classId) {
      nextSubclassId = EXPANDED_CLASSES[nextClassId]?.subclasses?.[0]?.id ?? null;
    }

    let nextAbilities = cloneJsonSafe(this.character.abilities);
    if (isPlainObject(patch.abilities)) {
      nextAbilities = {
        ...nextAbilities,
        ...cloneJsonSafe(patch.abilities),
      };
    }

    let nextSkills = Array.isArray(this.character.startingSkills)
      ? [...this.character.startingSkills]
      : [];
    if (Array.isArray(patch.startingSkills)) {
      nextSkills = Array.from(
        new Set(
          patch.startingSkills
            .filter((sk) => typeof sk === 'string' && sk.trim().length > 0)
            .map((sk) => sk.trim())
        )
      );
    }

    this.character = {
      ...this.character,
      classId: nextClassId,
      subclassId: nextSubclassId,
      abilities: nextAbilities,
      startingSkills: nextSkills,
    };

    this._emitChange('step3_class_abilities_updated', {
      classId: nextClassId,
      subclassId: nextSubclassId,
    });
    return this;
  }

  /**
   * Step 4: Origin Background, Homeland Birth Mode (`birthMode`, `homelandId`),
   * Starting Allegiance Faction, and Hero Name.
   * Preserves all Step 1/2/3 customizations untouched.
   */
  updateStep4OriginAndIdentity(patch = {}) {
    if (!isPlainObject(patch)) {
      throw new TypeError('updateStep4OriginAndIdentity expects a plain object');
    }

    const nextOriginId =
      patch.originId !== undefined ? String(patch.originId).trim() : this.character.originId;

    let nextFactionId = this.character.allegianceFactionId;
    if (patch.allegianceFactionId !== undefined || patch.factionId !== undefined) {
      const rawFaction = patch.allegianceFactionId ?? patch.factionId;
      nextFactionId = rawFaction ? String(rawFaction).trim() : null;
    }

    const nextName =
      patch.name !== undefined ? String(patch.name).trim() : this.character.name;

    let nextBirthMode = this.character.birthMode || DEFAULT_BIRTH_MODE;
    if (patch.birthMode !== undefined) {
      if (patch.birthMode === null || patch.birthMode === '') {
        nextBirthMode = DEFAULT_BIRTH_MODE;
      } else {
        const candidateMode = String(patch.birthMode).trim();
        if (!isValidBirthMode(candidateMode)) {
          throw new Error(
            `Invalid birthMode "${candidateMode}"; expected one of [${BIRTH_MODES.join(', ')}]`
          );
        }
        nextBirthMode = candidateMode;
      }
    }

    let nextHomelandId = this.character.homelandId ?? null;
    if (patch.homelandId !== undefined) {
      nextHomelandId =
        typeof patch.homelandId === 'string' && patch.homelandId.trim()
          ? patch.homelandId.trim()
          : null;
    }
    if (nextBirthMode !== 'custom_homeland') {
      nextHomelandId = null;
    } else if (!nextHomelandId) {
      nextHomelandId = resolveRecommendedHomelandProfile({
        raceId: this.character.raceId,
        subraceId: this.character.subraceId,
        originId: nextOriginId,
        allegianceFactionId: nextFactionId,
      }).homelandId;
    }

    this.character = {
      ...this.character,
      originId: nextOriginId,
      allegianceFactionId: nextFactionId,
      birthMode: nextBirthMode,
      homelandId: nextHomelandId,
      name: nextName,
    };

    this._emitChange('step4_origin_identity_updated', {
      originId: nextOriginId,
      allegianceFactionId: nextFactionId,
      birthMode: nextBirthMode,
      homelandId: nextHomelandId,
      name: nextName,
    });
    return this;
  }

  /**
   * Replaces or merges a canonical CharacterDraft into this CampaignDraft.
   */
  setCharacterDraft(characterDraft) {
    if (!isPlainObject(characterDraft)) {
      throw new TypeError('CampaignDraft.setCharacterDraft expects a plain CharacterDraft object');
    }
    const copy = cloneJsonSafe(characterDraft);
    const birthMode =
      copy.birthMode !== undefined ? normalizeBirthMode(copy.birthMode) : DEFAULT_BIRTH_MODE;
    const homelandId =
      birthMode === 'custom_homeland' && typeof copy.homelandId === 'string' && copy.homelandId.trim()
        ? copy.homelandId.trim()
        : null;
    this.character = {
      ...copy,
      birthMode,
      homelandId,
    };
    this._emitChange('character_draft_replaced', {});
    return this;
  }

  /**
   * Validates a single creation step (`1..4`) without mutating state.
   */
  validateStep(stepNumber = this._currentStep) {
    const errors = [];
    const c = this.character;

    if (stepNumber === 1) {
      if (typeof c.raceId !== 'string' || !c.raceId.trim()) {
        errors.push({ path: 'character.raceId', code: 'MISSING_RACE_ID', message: 'raceId is required' });
      } else if (!EXPANDED_PLAYABLE_RACES[c.raceId]) {
        errors.push({ path: 'character.raceId', code: 'UNKNOWN_RACE_ID', message: `Unknown raceId "${c.raceId}"` });
      }
      errors.push(...validateBodyProfile(c.bodyProfile, 'character.bodyProfile').errors);
    } else if (stepNumber === 2) {
      errors.push(...validateAppearanceMorph(c.appearanceMorph, 'character.appearanceMorph').errors);
    } else if (stepNumber === 3) {
      if (typeof c.classId !== 'string' || !c.classId.trim()) {
        errors.push({ path: 'character.classId', code: 'MISSING_CLASS_ID', message: 'classId is required' });
      } else if (!EXPANDED_CLASSES[c.classId]) {
        errors.push({ path: 'character.classId', code: 'UNKNOWN_CLASS_ID', message: `Unknown classId "${c.classId}"` });
      }
      if (!isPlainObject(c.abilities)) {
        errors.push({ path: 'character.abilities', code: 'MISSING_ABILITIES', message: 'abilities object is required' });
      } else {
        for (const ab of ABILITY_KEYS) {
          const score = c.abilities[ab];
          if (typeof score !== 'number' || !Number.isInteger(score) || score < 1 || score > 30) {
            errors.push({
              path: `character.abilities.${ab}`,
              code: 'INVALID_ABILITY_SCORE',
              message: `Ability ${ab} must be an integer in [1, 30]`,
            });
          }
        }
      }
    } else if (stepNumber === 4) {
      if (typeof c.originId !== 'string' || !c.originId.trim()) {
        errors.push({ path: 'character.originId', code: 'MISSING_ORIGIN_ID', message: 'originId is required' });
      } else if (!ORIGIN_BACKGROUNDS_8.some((o) => o.id === c.originId)) {
        errors.push({ path: 'character.originId', code: 'UNKNOWN_ORIGIN_ID', message: `Unknown originId "${c.originId}"` });
      }
      if (c.allegianceFactionId !== null && c.allegianceFactionId !== undefined) {
        if (!STARTING_ALLEGIANCE_FACTIONS_6.some((f) => f.id === c.allegianceFactionId)) {
          errors.push({
            path: 'character.allegianceFactionId',
            code: 'UNKNOWN_ALLEGIANCE_FACTION_ID',
            message: `Unknown allegianceFactionId "${c.allegianceFactionId}"`,
          });
        }
      }
      if (c.birthMode !== undefined && c.birthMode !== null && !isValidBirthMode(c.birthMode)) {
        errors.push({
          path: 'character.birthMode',
          code: 'INVALID_BIRTH_MODE',
          message: `Invalid birthMode "${String(c.birthMode)}"`,
        });
      }
      if (
        c.birthMode === 'custom_homeland' &&
        c.homelandId !== null &&
        c.homelandId !== undefined &&
        !getHomelandById(c.homelandId)
      ) {
        errors.push({
          path: 'character.homelandId',
          code: 'UNKNOWN_HOMELAND_ID',
          message: `Unknown homelandId "${String(c.homelandId)}"`,
        });
      }
      if (typeof c.name !== 'string' || !c.name.trim()) {
        errors.push({ path: 'character.name', code: 'MISSING_HERO_NAME', message: 'Character name is required' });
      } else {
        errors.push(...validateTextHygiene(c.name, 'character.name').errors);
      }
      if (this.characterSourceMode === 'use_existing_passport' && !this.selectedPassportId) {
        errors.push({
          path: 'selectedPassportId',
          code: 'MISSING_SELECTED_PASSPORT_ID',
          message: 'selectedPassportId is required when characterSourceMode is "use_existing_passport"',
        });
      }
    } else {
      throw new RangeError(`Creation step must be in [${CREATION_STEP_MIN}, ${CREATION_STEP_MAX}]`);
    }

    return {
      ok: errors.length === 0,
      step: stepNumber,
      errors,
    };
  }

  toCharacterDraft() {
    const characterCopy = cloneJsonSafe(this.character);
    return this._bindWorldContextToCharacterCopy(characterCopy);
  }

  getSnapshot() {
    const characterCopy = cloneJsonSafe(this.character);
    this._bindWorldContextToCharacterCopy(characterCopy);
    const snapshot = {
      draftId: this.draftId,
      profileId: this.profileId,
      characterSourceMode: this.characterSourceMode,
      selectedPassportId: this.selectedPassportId,
      travelGoldGp: this.travelGoldGp,
      worldMode: this.worldMode,
      officialPresetId: this.officialPresetId,
      rarityPresetId: this.rarityPresetId,
      hubTopologyVersion: this.hubTopologyVersion,
      rarityPlanVersion: this.rarityPlanVersion,
      difficultyId: this.difficultyId,
      worldPresetId: this.worldPresetId,
      seed: this.seed,
      generatorVersion: this.generatorVersion,
      character: characterCopy,
      rulesetId: this.rulesetId,
    };
    if (this.characterSourceMode === 'use_existing_passport') {
      registerDraftPassportContext(snapshot, {
        characterSourceMode: this.characterSourceMode,
        selectedPassportId: this.selectedPassportId,
        profileId: this.profileId,
        travelGoldGp: this.travelGoldGp,
        existingPassport: this._selectedPassportSnapshot,
      });
    }
    return snapshot;
  }

  toJSON() {
    return this.getSnapshot();
  }

  clone() {
    const snap = this.getSnapshot();
    const copy = new CampaignDraft({
      ...snap,
      availablePassports: Array.from(this._passportMapById.values()),
      existingPassport: this._selectedPassportSnapshot || undefined,
      currentStep: this._currentStep,
      advancedWorldSettingsOpen: this._advancedWorldSettingsOpen,
    });
    copy._savedFreeSeed = this._savedFreeSeed;
    copy._savedFreeGeneratorVersion = this._savedFreeGeneratorVersion;
    copy._savedFreeWorldPresetId = this._savedFreeWorldPresetId;
    copy._savedFreeRarityPresetId = this._savedFreeRarityPresetId;
    for (const s of this._visitedSteps) {
      copy._visitedSteps.add(s);
    }
    return copy;
  }
}

export function createCampaignDraft(options = {}) {
  return new CampaignDraft(options);
}

export { registerDraftWorldContext };

export default CampaignDraft;
