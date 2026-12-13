/**
 * @file tests/wp/WP-02-04/lifecycle-and-char-creation.test.js
 * Comprehensive automated unit test suite for WP-02-04:
 * - GameLifecycle (15-state RPG state machine, monotonic transitionId, AbortController idempotency,
 *   zero-tick TITLE_SCREEN/CHARACTER_CREATION, zero new-game fallback on Continue/Load failure)
 * - CampaignDraft (4-step character creation lossless back/forward navigation & isolated world seed)
 * - CampaignFactory & CharacterFactory (adaptLegacyCreatorSubmission, origin_border_hunter fidelity,
 *   explicit validation failure with zero silent fallback to monastery_scribe or level 3)
 * - CharacterCreationAndFaceMorph3D (100% alignment with CharacterRecord contract & legacy export parity)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  validateAppearanceMorph,
  validateBodyProfile,
  validateCharacterRecord,
  validateSaveEnvelope,
  validateTextHygiene,
  validateWorldSession,
} from '../../../src/contracts/validators.js';
import {
  CampaignDraft,
  createCampaignDraft,
} from '../../../src/app/CampaignDraft.js';
import {
  CampaignFactory,
  CampaignValidationError,
  CharacterFactory,
  adaptLegacyCreatorSubmission,
  createInitialSaveEnvelope,
} from '../../../src/app/CampaignFactory.js';
import {
  CANONICAL_TRANSITION_GRAPH,
  GameLifecycle,
  LIFECYCLE_STATE_IDS,
  LifecycleOperationError,
} from '../../../src/app/GameLifecycle.js';
import ccDefaultExport, {
  BODY_BUILDS_3,
  CharacterCreationRuleBuilder,
  CharacterCreationStudioController,
  CharacterFaceAndBodyMorphSculptor3D,
  EYE_STYLES_AND_COLORS_12,
  FACE_JAW_SHAPES_12,
  FACIAL_MARKS_AND_BEARDS_12,
  HAIR_COLORS_16,
  HAIRSTYLES_20,
  ORIGIN_BACKGROUNDS_8,
  SKIN_TONES_10,
  STARTING_ALLEGIANCE_FACTIONS_6,
} from '../../../src/systems/CharacterCreationAndFaceMorph3D.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildHudNestedSubmissionSample(overrides = {}) {
  const sculptor = new CharacterFaceAndBodyMorphSculptor3D();
  const builder = new CharacterCreationRuleBuilder({
    characterName: overrides.characterName ?? '林猎阿灰',
    raceId: overrides.raceId ?? 'elf',
    subraceId: overrides.subraceId ?? 'wood_elf',
    classId: overrides.classId ?? 'ranger',
    subclassId: overrides.subclassId ?? 'hunter',
    originId: overrides.originId ?? 'origin_border_hunter',
    factionId: overrides.factionId ?? 'faction_verdant_bough_pact',
  });

  // Apply custom point-buy adjustments in Step 3
  builder.baseAbilities = overrides.baseAbilities ?? {
    STR: 12,
    DEX: 15,
    CON: 14,
    INT: 10,
    WIS: 13,
    CHA: 8,
  };

  const normMorph = sculptor.normalizeMorphSpec({
    raceId: builder.raceId,
    subraceId: builder.subraceId,
    originId: builder.originId,
    factionId: builder.factionId,
    faceShapeId: 'face_05_high_cheek_ranger',
    hairstyleId: 'hair_04_elven_cascade',
    hairColorId: 'hair_col_08_moon_silver',
    eyeStyleId: 'eye_03_forest_jade',
    facialMarkId: 'mark_04_brow_scar',
    skinToneId: 'skin_08_moon_alabaster',
    bodyBuild: 'sturdy',
    heightScale: 1.07,
    racialFeatures: {
      elfEarAngle: 0.92,
      beastEarTuft: 0,
      tailFluffiness: 0,
      dwarfBeardRings: 0,
      hornCrownStyle: 0,
    },
    ...(overrides.morphPatch || {}),
  });

  const record = builder.buildFinalCharacterRecord(normMorph);

  // Replicate exact DiegeticHudController.js:15751-15769 submission structure,
  // including legacy creatorForm.originId = record.raceId collision!
  return {
    heroName: record.name,
    originId: record.raceId,
    subraceId: record.subraceId || '',
    classId: record.classId,
    raceId: record.raceId,
    backgroundOriginId: record.originId,
    allegianceFactionId: record.allegianceFactionId,
    characterRecord: record,
  };
}

test('T(02-04)-1: origin_border_hunter & HUD nested characterRecord submission preserves 100% origin, abilities, morph sliders, spawnWorldPos, and goldGp', () => {
  const hudPayload = buildHudNestedSubmissionSample();
  assert.equal(hudPayload.originId, 'elf', 'Precondition: legacy HUD top-level originId mirrors raceId');
  assert.equal(hudPayload.backgroundOriginId, 'origin_border_hunter');

  const draft = adaptLegacyCreatorSubmission(hudPayload);

  // Verify adapted CharacterDraft has zero legacy alias leakage
  assert.equal('backgroundOriginId' in draft, false);
  assert.equal('characterRecord' in draft, false);
  assert.equal('gold' in draft, false);
  assert.equal('balance' in draft, false);
  assert.equal('money' in draft, false);
  assert.equal('v19AppearanceSpec' in draft, false);
  assert.equal(draft.originId, 'origin_border_hunter');

  const character = CharacterFactory.create(draft);
  const validation = validateCharacterRecord(character);
  assert.equal(validation.ok, true, `Validation errors: ${JSON.stringify(validation.errors)}`);
  assert.equal(validateBodyProfile(character.bodyProfile).ok, true);
  assert.equal(validateAppearanceMorph(character.appearanceMorph).ok, true);

  // Core fidelity assertions (never monastery_scribe, never level 3)
  assert.equal(character.level, 1);
  assert.equal(character.name, '林猎阿灰');
  assert.equal(character.raceId, 'elf');
  assert.equal(character.subraceId, 'wood_elf');
  assert.equal(character.classId, 'ranger');
  assert.equal(character.subclassId, 'hunter');
  assert.equal(character.originId, 'origin_border_hunter');
  assert.equal(character.allegianceFactionId, 'faction_verdant_bough_pact');

  // Wood Elf bonuses (+2 DEX, +1 WIS) applied to {12, 15, 14, 10, 13, 8} -> {12, 17, 14, 10, 14, 8}
  assert.deepEqual(character.abilities, {
    STR: 12,
    DEX: 17,
    CON: 14,
    INT: 10,
    WIS: 14,
    CHA: 8,
  });

  // AppearanceMorph & slider fidelity ('sturdy' -> canonical 'broad', heightScale 1.07, elfEarAngle 0.92)
  assert.equal(character.appearanceMorph.faceShapeId, 'face_05_high_cheek_ranger');
  assert.equal(character.appearanceMorph.hairstyleId, 'hair_04_elven_cascade');
  assert.equal(character.appearanceMorph.hairColorId, 'hair_col_08_moon_silver');
  assert.equal(character.appearanceMorph.eyeStyleId, 'eye_03_forest_jade');
  assert.equal(character.appearanceMorph.facialMarkId, 'mark_04_brow_scar');
  assert.equal(character.appearanceMorph.skinToneId, 'skin_08_moon_alabaster');
  assert.equal(character.appearanceMorph.bodyBuildId, 'broad');
  assert.equal(character.appearanceMorph.heightScale, 1.07);
  assert.equal(character.appearanceMorph.racialFeatures.elfEarAngle, 0.92);
  assert.equal(character.appearanceMorph.earType, 'elven_pointed_0.92');
  assert.equal(typeof character.appearanceMorph.morphHash, 'string');
  assert.equal(character.appearanceMorph.morphHash.length, 16);

  // BodyProfile meter proportions & footPlaneY === 0
  assert.equal(character.bodyProfile.raceId, 'elf');
  assert.equal(character.bodyProfile.footPlaneY, 0);
  assert.equal(character.bodyProfile.stature > 1.8, true);

  // Faction spawnWorldPos & origin_border_hunter goldGp (22 GP) & hunting starter kit
  assert.deepEqual(character.spawnWorldPos, { x: -420, y: 8.2, z: -260 });
  assert.equal(character.goldGp, 22);
  assert.equal(Array.isArray(character.inventory), true);
  assert.equal(
    character.inventory.some((item) => item.id === 'garment_coarse_linen_hunting_tunic'),
    true
  );
  assert.equal(
    character.inventory.some((item) => item.id === 'tool_skinning_knife'),
    true
  );
  assert.equal(character.equipped.ranged, 'wpn_yew_hunting_shortbow');

  // Forbidden parallel currency & legacy origin fields must NEVER exist on CharacterRecord
  for (const forbidden of ['gold', 'balance', 'money', 'backgroundOriginId', 'v19AppearanceSpec']) {
    assert.equal(forbidden in character, false, `Forbidden field "${forbidden}" leaked onto CharacterRecord`);
  }

  // CampaignFactory produces a 100% validateSaveEnvelope-passing initial save
  const campaign = CampaignFactory.create({
    seed: 'CINDER-8848-VERDANT',
    difficultyId: 'tactical',
    generatorVersion: 2,
    character: draft,
  });
  assert.equal(campaign.character.originId, 'origin_border_hunter');
  assert.equal(campaign.character.level, 1);
  const envValidation = validateSaveEnvelope(campaign.initialSaveEnvelope);
  assert.equal(envValidation.ok, true, `Envelope errors: ${JSON.stringify(envValidation.errors)}`);
});

test('T(02-04)-2: zero-gold (0 GP) and empty inventory ([]) are preserved losslessly without truthy fallback', () => {
  const hudPayload = buildHudNestedSubmissionSample();
  hudPayload.characterRecord.goldGp = 0;
  hudPayload.characterRecord.inventory = [];
  hudPayload.characterRecord.spawnWorldPos = { x: 0, y: 0, z: 0 };

  const draft = adaptLegacyCreatorSubmission(hudPayload);
  const character = CharacterFactory.create(draft);

  assert.equal(validateCharacterRecord(character).ok, true);
  assert.equal(character.goldGp, 0);
  assert.deepEqual(character.inventory, []);
  assert.deepEqual(character.spawnWorldPos, { x: 0, y: 0, z: 0 });
});

test('T(02-04)-3: missing or invalid required fields fail explicitly with zero silent fallback to monastery_scribe or level 3', () => {
  const basePayload = buildHudNestedSubmissionSample();
  const validDraft = adaptLegacyCreatorSubmission(basePayload);

  // 1. Missing originId -> explicit error, NEVER monastery_scribe
  assert.throws(
    () => CharacterFactory.create({ ...validDraft, originId: '' }),
    (err) =>
      err instanceof CampaignValidationError &&
      err.errors.some((e) => e.code === 'MISSING_ORIGIN_ID')
  );

  // 2. Legacy monastery_scribe or raceId 'elf' leaked into originId -> explicit UNKNOWN_ORIGIN_ID
  for (const badOrigin of ['monastery_scribe', 'elf', 'unknown_origin']) {
    const res = CharacterFactory.tryCreate({ ...validDraft, originId: badOrigin });
    assert.equal(res.ok, false);
    assert.equal(res.errors.some((e) => e.code === 'UNKNOWN_ORIGIN_ID'), true);
  }

  // 3. Legacy flat payload missing backgroundOriginId where originId was raceId ('elf') -> explicit failure
  const brokenLegacy = {
    heroName: '失落旅人',
    raceId: 'elf',
    originId: 'elf',
    classId: 'ranger',
    abilities: validDraft.abilities,
    appearanceMorph: validDraft.appearanceMorph,
  };
  const adaptedBroken = adaptLegacyCreatorSubmission(brokenLegacy);
  assert.throws(
    () => CharacterFactory.create(adaptedBroken),
    (err) =>
      err instanceof CampaignValidationError &&
      err.errors.some((e) => e.code === 'UNKNOWN_ORIGIN_ID')
  );

  // 4. Missing hero name
  assert.throws(
    () => CharacterFactory.create({ ...validDraft, name: '   ' }),
    (err) =>
      err instanceof CampaignValidationError &&
      err.errors.some((e) => e.code === 'MISSING_HERO_NAME')
  );

  // 5. Missing or incomplete abilities
  assert.throws(
    () => CharacterFactory.create({ ...validDraft, abilities: { STR: 15, DEX: 14 } }),
    (err) =>
      err instanceof CampaignValidationError &&
      err.errors.some((e) => e.code === 'INVALID_ABILITY_SCORE')
  );

  // 6. Invalid heightScale outside [0.88, 1.14] or non-zero footPlaneY
  assert.throws(
    () =>
      CharacterFactory.create({
        ...validDraft,
        appearanceMorph: { ...validDraft.appearanceMorph, heightScale: 1.25 },
      }),
    (err) =>
      err instanceof CampaignValidationError &&
      err.errors.some((e) => e.code === 'HEIGHT_SCALE_OUT_OF_RANGE')
  );

  assert.throws(
    () =>
      CharacterFactory.create({
        ...validDraft,
        bodyProfile: { ...validDraft.bodyProfile, footPlaneY: 0.12 },
      }),
    (err) =>
      err instanceof CampaignValidationError &&
      err.errors.some((e) => e.code === 'NON_ZERO_FOOT_PLANE')
  );

  // 7. Unadapted legacy aliases passed directly to CharacterFactory.create are rejected
  assert.throws(
    () =>
      CharacterFactory.create({
        ...validDraft,
        backgroundOriginId: 'origin_border_hunter',
        gold: 99,
      }),
    (err) =>
      err instanceof CampaignValidationError &&
      err.errors.some((e) => e.code === 'LEGACY_FIELD_LEAK') &&
      err.errors.some((e) => e.code === 'FORBIDDEN_PARALLEL_CURRENCY_FIELD')
  );
});

test('T(02-04)-4: 4-Step CampaignDraft preserves 100% of fields across repeated prevStep/nextStep/goToStep and seed changes never build worlds', () => {
  let worldBuildCount = 0;
  let saveWriteCount = 0;

  const lifecycle = new GameLifecycle({
    initialState: 'TITLE_SCREEN',
    sessionFactory: async () => {
      worldBuildCount += 1;
      throw new Error('sessionFactory MUST NOT be invoked while editing CampaignDraft or seed');
    },
    saveManager: {
      async save() {
        saveWriteCount += 1;
        throw new Error('saveManager.save MUST NOT be invoked while editing CampaignDraft');
      },
      async load() {
        return { ok: false, code: 'SLOT_NOT_FOUND', recoverable: true, message: 'empty' };
      },
      async listSummaries() {
        return [];
      },
      async getMostRecentValidSummary() {
        return null;
      },
      verifyIntegrity() {
        return {
          validJson: true,
          hasChecksum: true,
          checksumVerified: true,
          crc32Verified: true,
          tamperDetected: false,
          expectedChecksum: null,
          providedChecksum: null,
        };
      },
    },
  });

  const draft = createCampaignDraft({
    difficultyId: 'balanced',
    worldPresetId: 'standard_continent',
    seed: 'CINDER-1001-INITIAL',
  });

  assert.equal(draft.currentStep, 1);
  assert.equal(draft.advancedWorldSettingsOpen, false);

  // Collapsible advanced world settings: change & regenerate seed multiple times
  draft.toggleAdvancedWorldSettings(true);
  assert.equal(draft.advancedWorldSettingsOpen, true);
  draft.setSeed('CINDER-2049-CUSTOM');
  assert.equal(draft.seed, 'CINDER-2049-CUSTOM');
  const regenSeed = draft.regenerateSeed('test_entropy');
  assert.equal(draft.seed, regenSeed);
  draft.setSeed('CINDER-7777-LOCKED');
  draft.setDifficulty('tactical');

  // Verify zero world generation or save writes occurred
  assert.equal(worldBuildCount, 0);
  assert.equal(saveWriteCount, 0);
  assert.equal(lifecycle.activeSession, null);

  // Step 1: Race & Body
  draft.updateStep1RaceAndBody({
    raceId: 'beastkin_silverwolf_vanguard',
    bodyBuildId: 'slender',
    heightScale: 1.09,
    racialFeatures: { beastEarTuft: 0.94, tailFluffiness: 0.86 },
  });
  assert.equal(draft.validateStep(1).ok, true);

  // Advance to Step 2: Facial & Appearance Morph
  assert.equal(draft.nextStep(), 2);
  draft.updateStep2Appearance({
    faceShapeId: 'face_12_fierce_vanguard',
    hairstyleId: 'hair_14_wild_wolf_shag',
    hairColorId: 'hair_col_09_wolf_ash',
    eyeStyleId: 'eye_02_amber_gold',
    facialMarkId: 'mark_10_steppe_war_paint',
    skinToneId: 'skin_04_sunlit_bronze',
  });
  const step2Hash = draft.character.appearanceMorph.morphHash;
  assert.equal(draft.validateStep(2).ok, true);

  // Advance to Step 3: Class & Point-Buy Abilities
  assert.equal(draft.nextStep(), 3);
  const customAbilities = { STR: 14, DEX: 16, CON: 14, INT: 10, WIS: 12, CHA: 8 };
  draft.updateStep3ClassAndAbilities({
    classId: 'rogue',
    subclassId: 'thief',
    abilities: customAbilities,
    startingSkills: ['stealth', 'perception', 'sleight_of_hand'],
  });
  assert.equal(draft.validateStep(3).ok, true);

  // Advance to Step 4: Origin, Allegiance Faction & Hero Name
  assert.equal(draft.nextStep(), 4);
  draft.updateStep4OriginAndIdentity({
    originId: 'origin_border_hunter',
    allegianceFactionId: 'faction_chile_steppe_khanate',
    name: '苍狼阿澈',
  });
  assert.equal(draft.validateStep(4).ok, true);

  // Repeatedly step backward and forward: 4 -> 3 -> 2 -> 1 -> 3 -> 1 -> 4
  assert.equal(draft.prevStep(), 3);
  assert.equal(draft.prevStep(), 2);
  assert.equal(draft.prevStep(), 1);
  assert.equal(draft.prevStep(), 1); // Clamped at Step 1
  assert.equal(draft.goToStep(3), 3);
  assert.equal(draft.goToStep(1), 1);
  assert.equal(draft.nextStep(), 2);
  assert.equal(draft.nextStep(), 3);
  assert.equal(draft.nextStep(), 4);
  assert.equal(draft.nextStep(), 4); // Clamped at Step 4

  // Assert 100% lossless preservation of every single field across all 4 steps + world settings
  const snap = draft.getSnapshot();
  assert.equal(snap.seed, 'CINDER-7777-LOCKED');
  assert.equal(snap.difficultyId, 'tactical');
  assert.equal(snap.character.raceId, 'beastkin_silverwolf_vanguard');
  assert.equal(snap.character.bodyProfile.raceId, 'beastkin_silverwolf_vanguard');
  assert.equal(snap.character.bodyProfile.footPlaneY, 0);
  assert.equal(snap.character.appearanceMorph.bodyBuildId, 'slender');
  assert.equal(snap.character.appearanceMorph.heightScale, 1.09);
  assert.equal(snap.character.appearanceMorph.faceShapeId, 'face_12_fierce_vanguard');
  assert.equal(snap.character.appearanceMorph.hairstyleId, 'hair_14_wild_wolf_shag');
  assert.equal(snap.character.appearanceMorph.hairColorId, 'hair_col_09_wolf_ash');
  assert.equal(snap.character.appearanceMorph.eyeStyleId, 'eye_02_amber_gold');
  assert.equal(snap.character.appearanceMorph.facialMarkId, 'mark_10_steppe_war_paint');
  assert.equal(snap.character.appearanceMorph.skinToneId, 'skin_04_sunlit_bronze');
  assert.equal(snap.character.appearanceMorph.racialFeatures.beastEarTuft, 0.94);
  assert.equal(snap.character.appearanceMorph.morphHash, step2Hash);
  assert.equal(snap.character.classId, 'rogue');
  assert.equal(snap.character.subclassId, 'thief');
  assert.deepEqual(snap.character.abilities, customAbilities);
  assert.deepEqual(snap.character.startingSkills, ['stealth', 'perception', 'sleight_of_hand']);
  assert.equal(snap.character.originId, 'origin_border_hunter');
  assert.equal(snap.character.allegianceFactionId, 'faction_chile_steppe_khanate');
  assert.equal(snap.character.name, '苍狼阿澈');

  assert.equal(worldBuildCount, 0);
  assert.equal(saveWriteCount, 0);
});

test('T(02-04)-5: CharacterCreationAndFaceMorph3D outputs contract-valid CharacterRecords across origins/builds while keeping all legacy exports', () => {
  // Verify 100% legacy symbol export preservation
  assert.equal(Array.isArray(FACE_JAW_SHAPES_12) && FACE_JAW_SHAPES_12.length === 12, true);
  assert.equal(Array.isArray(HAIRSTYLES_20) && HAIRSTYLES_20.length === 20, true);
  assert.equal(Array.isArray(HAIR_COLORS_16) && HAIR_COLORS_16.length === 16, true);
  assert.equal(Array.isArray(EYE_STYLES_AND_COLORS_12) && EYE_STYLES_AND_COLORS_12.length === 12, true);
  assert.equal(Array.isArray(FACIAL_MARKS_AND_BEARDS_12) && FACIAL_MARKS_AND_BEARDS_12.length === 12, true);
  assert.equal(Array.isArray(SKIN_TONES_10) && SKIN_TONES_10.length === 10, true);
  assert.deepEqual(
    BODY_BUILDS_3.map((b) => b.id),
    ['slender', 'balanced', 'sturdy']
  );
  assert.equal(ORIGIN_BACKGROUNDS_8.length, 8);
  assert.equal(STARTING_ALLEGIANCE_FACTIONS_6.length, 6);
  assert.equal(typeof ccDefaultExport.createCharacterTurntableStudioRig3D, 'function');

  const studio = new CharacterCreationStudioController({
    characterName: '炉锤索林',
    raceId: 'dwarf',
    classId: 'paladin',
    originId: 'origin_smith_apprentice',
    factionId: 'faction_bronze_anvil_court',
  });
  studio.setBodyStature({ bodyBuild: 'sturdy', heightScale: 0.94, racialFeatures: { dwarfBeardRings: 3 } });

  const draftFromStudio = studio.toCharacterDraft();
  assert.equal(draftFromStudio.appearanceMorph.bodyBuildId, 'broad');
  assert.equal(CharacterFactory.validateDraft(draftFromStudio).ok, true);

  const finalSheet = studio.finalizeCharacterSheet();
  const recCheck = validateCharacterRecord(finalSheet);
  assert.equal(recCheck.ok, true, `Studio record errors: ${JSON.stringify(recCheck.errors)}`);
  assert.equal(finalSheet.level, 1);
  assert.equal(finalSheet.originId, 'origin_smith_apprentice');
  assert.equal(finalSheet.goldGp, 24);
  assert.deepEqual(finalSheet.spawnWorldPos, { x: 460, y: 18.0, z: -390 });
  assert.equal(finalSheet.appearanceMorph.bodyBuildId, 'broad');
});

test('T(02-04)-6: GameLifecycle enforces 15-state graph, activeSession === null & 0 ticks in TITLE_SCREEN/CHARACTER_CREATION, and deterministic teardown', async () => {
  assert.equal(LIFECYCLE_STATE_IDS.length, 15);
  for (const stateId of LIFECYCLE_STATE_IDS) {
    assert.equal(Array.isArray(CANONICAL_TRANSITION_GRAPH[stateId]), true);
  }

  let teardownCalls = 0;
  const visitedStates = [];
  const lifecycle = new GameLifecycle({
    teardownHandler: async (session) => {
      teardownCalls += 1;
      await session.dispose();
    },
  });

  const unsub = lifecycle.onStateChange((next, prev) => {
    visitedStates.push(`${prev}->${next}`);
  });

  // BOOT_PRELOAD -> TITLE_SCREEN
  assert.equal(lifecycle.currentState, 'BOOT_PRELOAD');
  assert.equal(lifecycle.activeSession, null);
  assert.equal(lifecycle.tickSimulation(0.016), false);

  const tTitle = await lifecycle.transitionTo('TITLE_SCREEN');
  assert.equal(tTitle.ok, true);
  assert.equal(lifecycle.currentState, 'TITLE_SCREEN');
  assert.equal(lifecycle.activeSession, null);
  assert.equal(lifecycle.tickSimulation(0.016), false);

  // Illegal direct jump TITLE_SCREEN -> IN_GAME must be blocked
  const illegalJump = await lifecycle.transitionTo('IN_GAME');
  assert.equal(illegalJump.ok, false);
  assert.equal(illegalJump.code, 'INVALID_STATE_TRANSITION');
  assert.equal(lifecycle.currentState, 'TITLE_SCREEN');

  // TITLE_SCREEN -> NEW_CAMPAIGN_SETUP -> CHARACTER_CREATION
  assert.equal((await lifecycle.transitionTo('NEW_CAMPAIGN_SETUP')).ok, true);
  assert.equal(lifecycle.activeSession, null);
  assert.equal(lifecycle.tickSimulation(0.016), false);

  assert.equal((await lifecycle.transitionTo('CHARACTER_CREATION')).ok, true);
  assert.equal(lifecycle.activeSession, null);
  assert.equal(lifecycle.tickSimulation(0.016), false);
  assert.equal(lifecycle.simulationTickCount, 0);

  // Launch campaign from CHARACTER_CREATION
  const draft = new CampaignDraft({
    seed: 'CINDER-5050-LIFECYCLE',
    difficultyId: 'balanced',
  });
  draft.updateStep4OriginAndIdentity({
    originId: 'origin_border_hunter',
    allegianceFactionId: 'faction_dawncrown_realm',
    name: '星冠艾林',
  });

  const launchRes = await lifecycle.startNewCampaign(draft);
  assert.equal(launchRes.ok, true);
  assert.equal(validateWorldSession(launchRes.session).ok, true);
  assert.equal(launchRes.saveResult.ok, true);
  assert.equal(lifecycle.currentState, 'IN_GAME');
  assert.equal(lifecycle.activeSession, launchRes.session);
  assert.equal(
    lifecycle.activeSession.actors.getPlayerRecord().originId,
    'origin_border_hunter'
  );

  // Simulation ticks ONLY run in IN_GAME / INTRO_TUTORIAL
  assert.equal(lifecycle.tickSimulation(0.016), true);
  assert.equal(lifecycle.simulationTickCount, 1);

  // IN_GAME -> PAUSE_MENU -> SETTINGS -> PAUSE_MENU -> SAVE_BROWSER -> PAUSE_MENU -> IN_GAME
  assert.equal((await lifecycle.transitionTo('PAUSE_MENU')).ok, true);
  assert.equal(lifecycle.tickSimulation(0.016), false);
  assert.equal(lifecycle.simulationTickCount, 1);

  assert.equal((await lifecycle.transitionTo('SETTINGS')).ok, true);
  assert.equal((await lifecycle.transitionTo('PAUSE_MENU')).ok, true);
  assert.equal((await lifecycle.transitionTo('SAVE_BROWSER')).ok, true);
  assert.equal((await lifecycle.transitionTo('PAUSE_MENU')).ok, true);
  assert.equal((await lifecycle.transitionTo('IN_GAME')).ok, true);
  assert.equal(lifecycle.tickSimulation(0.016), true);
  assert.equal(lifecycle.simulationTickCount, 2);

  // Return to Title runs SESSION_TEARDOWN, disposes WorldSession, and resets activeSession = null
  const backRes = await lifecycle.returnToTitle();
  assert.equal(backRes.ok, true);
  assert.equal(lifecycle.currentState, 'TITLE_SCREEN');
  assert.equal(lifecycle.activeSession, null);
  assert.equal(teardownCalls, 1);
  assert.equal(launchRes.session.state, 'DISPOSED');
  assert.equal(lifecycle.tickSimulation(0.016), false);

  // Verify INTRO_TUTORIAL and SESSION_TEARDOWN were traversed in the recorded transition trace
  assert.equal(visitedStates.includes('WORLD_LOADING->INTRO_TUTORIAL'), true);
  assert.equal(visitedStates.includes('INTRO_TUTORIAL->IN_GAME'), true);
  assert.equal(visitedStates.includes('IN_GAME->SESSION_TEARDOWN'), true);
  assert.equal(visitedStates.includes('SESSION_TEARDOWN->TITLE_SCREEN'), true);

  unsub();
  await lifecycle.dispose();
  assert.equal(lifecycle.currentState, 'EXIT');
});

test('T(02-04)-7: rapid double-click / 5x concurrent startNewCampaign & delayed double-click during slow save only create 1 campaign and 1 initial save', async () => {
  let saveCalls = 0;
  let sessionCreateCalls = 0;
  const savedEnvelopes = [];

  const createTestLifecycle = () =>
    new GameLifecycle({
      initialState: 'TITLE_SCREEN',
      saveManager: {
        async save(envelope) {
          saveCalls += 1;
          await delay(25);
          savedEnvelopes.push(envelope);
          return {
            ok: true,
            slotId: envelope.slotId,
            campaignId: envelope.campaignId,
            revision: envelope.revision,
            checksum: envelope.checksum,
            storageBackend: 'memory',
          };
        },
        async load() {
          return { ok: false, code: 'SLOT_NOT_FOUND', recoverable: true, message: 'none' };
        },
        async listSummaries() {
          return [];
        },
        async getMostRecentValidSummary() {
          return null;
        },
        verifyIntegrity() {
          return {
            validJson: true,
            hasChecksum: true,
            checksumVerified: true,
            crc32Verified: true,
            tamperDetected: false,
            expectedChecksum: null,
            providedChecksum: null,
          };
        },
      },
      sessionFactory: async ({ campaign }) => {
        sessionCreateCalls += 1;
        await delay(15);
        const defaultLifecycle = new GameLifecycle();
        return defaultLifecycle._sessionFactory({ campaign });
      },
    });

  // Part A: 5x rapid synchronous clicks on "New Game"
  const lifecycleA = createTestLifecycle();
  const draft = new CampaignDraft({ seed: 'CINDER-DOUBLE-CLICK' });
  draft.updateStep4OriginAndIdentity({ originId: 'origin_border_hunter', name: '幂等猎人' });

  const fiveClicks = await Promise.all([
    lifecycleA.startNewCampaign(draft),
    lifecycleA.startNewCampaign(draft),
    lifecycleA.startNewCampaign(draft),
    lifecycleA.startNewCampaign(draft),
    lifecycleA.startNewCampaign(draft),
  ]);

  const succeededA = fiveClicks.filter((r) => r.ok === true);
  const abortedA = fiveClicks.filter((r) => r.ok === false && r.aborted === true);

  assert.equal(succeededA.length, 1, 'Exactly 1 of 5 rapid clicks must succeed');
  assert.equal(abortedA.length, 4, '4 superseded clicks must return { ok: false, aborted: true }');
  assert.equal(saveCalls, 1, 'Strictly 1 initial save must be written');
  assert.equal(sessionCreateCalls, 1, 'Strictly 1 WorldSession must be created');

  // Verify strictly monotonic transitionIds across all 5 clicks
  const txNums = fiveClicks.map((r) => Number(String(r.transitionId).replace('tx_', '')));
  for (let i = 1; i < txNums.length; i += 1) {
    assert.equal(txNums[i] > txNums[i - 1], true, 'transitionId must increase monotonically');
  }

  await lifecycleA.dispose();

  // Part B: Delayed second click arriving 10ms LATER while initial save I/O (25ms) is already in-flight
  saveCalls = 0;
  sessionCreateCalls = 0;
  const lifecycleB = createTestLifecycle();

  const firstClickPromise = lifecycleB.startNewCampaign(draft);
  await delay(10);
  const delayedSecondClickPromise = lifecycleB.startNewCampaign(draft);

  const [res1, res2] = await Promise.all([firstClickPromise, delayedSecondClickPromise]);
  const allB = [res1, res2];
  assert.equal(allB.filter((r) => r.ok === true).length, 1);
  assert.equal(allB.filter((r) => r.ok === false && r.aborted === true).length, 1);
  assert.equal(saveCalls, 1, 'Delayed double-click during slow save must NOT write a second save');
  assert.equal(sessionCreateCalls, 1, 'Delayed double-click during slow save must NOT build a second session');

  await lifecycleB.dispose();
});

test('T(02-04)-8: mid-load Return to Title and concurrent transitionTo immediately abort superseded async transitions', async () => {
  let abortedSignalObserved = false;
  let disposedPartialSession = false;

  const lifecycle = new GameLifecycle({
    initialState: 'TITLE_SCREEN',
    saveManager: {
      async save() {
        return { ok: true, slotId: 'slot_1', revision: 1, checksum: '1234567890abcdef' };
      },
      async load(slotId) {
        await delay(35);
        const draft = new CampaignDraft({ seed: 'CINDER-LOAD-CANCEL' });
        const campaign = CampaignFactory.create(draft.getSnapshot(), { slotId });
        return { ok: true, envelope: campaign.initialSaveEnvelope };
      },
      async listSummaries() {
        return [];
      },
      async getMostRecentValidSummary() {
        return null;
      },
      verifyIntegrity() {
        return {
          validJson: true,
          hasChecksum: true,
          checksumVerified: true,
          crc32Verified: true,
          tamperDetected: false,
          expectedChecksum: null,
          providedChecksum: null,
        };
      },
    },
    sessionFactory: async ({ envelope, signal }) => {
      if (signal.aborted) abortedSignalObserved = true;
      signal.addEventListener('abort', () => {
        abortedSignalObserved = true;
      });
      await delay(30);
      const helper = new GameLifecycle();
      const s = await helper._sessionFactory({ envelope });
      const origDispose = s.dispose.bind(s);
      s.dispose = async () => {
        disposedPartialSession = true;
        return origDispose();
      };
      return s;
    },
  });

  // Start loading a save slot, then click "Return to Title" 12ms later mid-load
  const loadPromise = lifecycle.loadCampaignFromSlot('slot_1');
  await delay(12);
  const cancelRes = await lifecycle.returnToTitle();
  const loadRes = await loadPromise;

  assert.equal(cancelRes.ok, true);
  assert.equal(loadRes.ok, false);
  assert.equal(loadRes.aborted, true);
  assert.equal(lifecycle.currentState, 'TITLE_SCREEN');
  assert.equal(lifecycle.activeSession, null);
  assert.equal(disposedPartialSession, false, 'Aborted load beforeWORLD_LOADING must never even call sessionFactory');

  // Also test slow custom LifecycleState.enter() preempted by another transition
  lifecycle.registerState({
    id: 'NEW_CAMPAIGN_SETUP',
    async enter(ctx) {
      ctx.signal.addEventListener('abort', () => {
        abortedSignalObserved = true;
      });
      await delay(40);
    },
    async exit() {},
    canTransitionTo(next) {
      return CANONICAL_TRANSITION_GRAPH.NEW_CAMPAIGN_SETUP.includes(next);
    },
  });

  const slowEnterPromise = lifecycle.transitionTo('NEW_CAMPAIGN_SETUP');
  await delay(10);
  const stayAtTitleRes = await lifecycle.transitionTo('TITLE_SCREEN');
  const slowEnterRes = await slowEnterPromise;

  assert.equal(stayAtTitleRes.ok, true);
  assert.equal(slowEnterRes.ok, false);
  assert.equal(slowEnterRes.aborted, true);
  assert.equal(abortedSignalObserved, true);
  assert.equal(lifecycle.currentState, 'TITLE_SCREEN');
});

test('T(02-04)-9: Continue Game and Load Save failures NEVER auto-fallback to starting a new campaign', async () => {
  let sessionFactoryCalls = 0;
  let saveCalls = 0;
  const stateHistory = [];

  let mockSummary = null;
  let mockLoadResult = {
    ok: false,
    code: 'SLOT_NOT_FOUND',
    recoverable: true,
    message: 'Slot missing',
  };

  const lifecycle = new GameLifecycle({
    initialState: 'TITLE_SCREEN',
    saveManager: {
      async save() {
        saveCalls += 1;
        return { ok: true, slotId: 'unexpected', revision: 1, checksum: 'abcdef1234567890' };
      },
      async load() {
        return mockLoadResult;
      },
      async listSummaries() {
        return mockSummary ? [mockSummary] : [];
      },
      async getMostRecentValidSummary() {
        return mockSummary;
      },
      verifyIntegrity(envelope) {
        const tampered = envelope?.checksum === 'deadbeefdeadbeef';
        return {
          validJson: true,
          hasChecksum: true,
          checksumVerified: !tampered,
          crc32Verified: !tampered,
          tamperDetected: tampered,
          expectedChecksum: '0000000000000000',
          providedChecksum: envelope?.checksum || null,
        };
      },
    },
    sessionFactory: async () => {
      sessionFactoryCalls += 1;
      throw new Error('sessionFactory must NEVER run when save validation fails');
    },
  });

  lifecycle.onStateChange((next) => {
    stateHistory.push(next);
  });

  // Case 1: Continue Game when NO save exists -> returns SLOT_NOT_FOUND, stays on TITLE_SCREEN
  const resEmpty = await lifecycle.continueCampaign();
  assert.equal(resEmpty.ok, false);
  assert.equal(resEmpty.code, 'SLOT_NOT_FOUND');
  assert.equal(lifecycle.currentState, 'TITLE_SCREEN');
  assert.equal(lifecycle.activeSession, null);

  // Case 2: Continue Game when most recent save has CORRUPTED_JSON -> returns CORRUPTED_JSON, stays on TITLE_SCREEN
  mockSummary = { slotId: 'slot_corrupt', exists: true, corrupted: false, campaignId: 'camp_1' };
  mockLoadResult = {
    ok: false,
    code: 'CORRUPTED_JSON',
    recoverable: false,
    message: 'Unexpected token in JSON',
  };
  const resCorrupt = await lifecycle.continueCampaign();
  assert.equal(resCorrupt.ok, false);
  assert.equal(resCorrupt.code, 'CORRUPTED_JSON');
  assert.equal(lifecycle.currentState, 'TITLE_SCREEN');
  assert.equal(lifecycle.activeSession, null);

  // Case 3: Load Save from SAVE_BROWSER with tampered checksum -> returns CHECKSUM_MISMATCH, stays on SAVE_BROWSER
  await lifecycle.transitionTo('SAVE_BROWSER');
  const validDraft = new CampaignDraft({ seed: 'CINDER-TAMPER-TEST' });
  const baseEnvelope = CampaignFactory.create(validDraft.getSnapshot()).initialSaveEnvelope;
  const tamperedEnvelope = { ...baseEnvelope, checksum: 'deadbeefdeadbeef' };
  mockLoadResult = { ok: true, envelope: tamperedEnvelope };

  const resTampered = await lifecycle.loadCampaignFromSlot('slot_tampered');
  assert.equal(resTampered.ok, false);
  assert.equal(resTampered.code, 'CHECKSUM_MISMATCH');
  assert.equal(lifecycle.currentState, 'SAVE_BROWSER');
  assert.equal(lifecycle.activeSession, null);

  // Case 4: Load SaveEnvelope with future unrecognized schemaVersion (99) -> rejected read-only (FUTURE_SCHEMA_VERSION)
  await lifecycle.transitionTo('TITLE_SCREEN');
  const futureEnvelope = createInitialSaveEnvelope({
    campaignId: 'camp_future',
    slotId: 'slot_future',
    seed: 'CINDER-FUTURE',
    regionId: 'mill_gorge_outpost',
    regionName: '碎石峡谷与圣冠城郊',
    character: baseEnvelope.character,
  });
  futureEnvelope.schemaVersion = 99;

  await assert.rejects(
    () => lifecycle.loadCampaignFromEnvelope(futureEnvelope),
    (err) => err instanceof LifecycleOperationError && err.code === 'FUTURE_SCHEMA_VERSION'
  );
  assert.equal(lifecycle.currentState, 'TITLE_SCREEN');
  assert.equal(lifecycle.activeSession, null);

  // Verify ZERO new-game states, ZERO session builds, and ZERO save writes ever occurred!
  assert.equal(sessionFactoryCalls, 0);
  assert.equal(saveCalls, 0);
  for (const forbiddenNewGameState of [
    'NEW_CAMPAIGN_SETUP',
    'CHARACTER_CREATION',
    'CAMPAIGN_CONFIRMATION',
    'CREATE_SAVE_TRANSACTION',
    'IN_GAME',
  ]) {
    assert.equal(
      stateHistory.includes(forbiddenNewGameState),
      false,
      `Failed Continue/Load MUST NEVER enter "${forbiddenNewGameState}"`
    );
  }
});

test('T(02-04)-10: strict text hygiene across all WP-02-04 files (0 Unicode emoji, 0 spaced middle-dots)', () => {
  const wpFiles = [
    'src/app/GameLifecycle.js',
    'src/app/CampaignDraft.js',
    'src/app/CampaignFactory.js',
    'src/systems/CharacterCreationAndFaceMorph3D.js',
    'tests/wp/WP-02-04/lifecycle-and-char-creation.test.js',
    'docs/engineering/handoffs/WP-02-04.md',
  ];

  for (const rel of wpFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    const res = validateTextHygiene(content, rel);
    assert.equal(res.ok, true, `Hygiene violation in ${rel}: ${JSON.stringify(res.errors)}`);
    assert.equal(
      /\s\u00b7|\u00b7\s/.test(content),
      false,
      `Spaced middle-dot found in ${rel}`
    );
  }
});
