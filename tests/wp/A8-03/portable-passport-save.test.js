/**
 * @file tests/wp/A8-03/portable-passport-save.test.js
 * A8-03 Multi-Character Profile Roster, Lossless V1-V20 Dual-Slice Migration,
 * Atomic Dual-Slice Transactions (with Crash/Rollback), & Cross-World Travel Receipts.
 *
 * Run with: node --test tests/wp/A8-03/*.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CANONICAL_SAVE_SCHEMA_VERSION,
  OFFICIAL_STANDARD_PRESETS,
  WORLD_MODES,
  ProfileRosterStore,
  SaveMigrationRegistry,
  SaveSlotManager,
  composeLegacyCompatibleEnvelope,
  createMemoryIndexedDbFactory,
  createProfileRosterStore,
  createSaveMigrationRegistry,
  createSaveSlotManager,
  migrateSaveToDualSlice,
  splitLegacyEnvelopeToDualSlice,
  verifySaveEnvelopeIntegrity,
  buildPortablePassportKey,
  buildPortableWorldKey,
} from '../../../src/save/index.js';
import { validateSaveEnvelope } from '../../../src/contracts/validators.js';
import {
  BROKEN_SAVE_ENVELOPE_FIXTURES,
  LEGACY_SAVE_FIXTURES,
  VALID_SAVE_ENVELOPE_FIXTURES,
} from '../../fixtures/save-fixtures.js';

/* ============================================================================
 * Test Helpers
 * ========================================================================== */

function createFaultableMockLocalStorage() {
  const map = new Map();
  let failOnWriteKeyMatch = null;
  let failErrorToThrow = null;

  return {
    get length() {
      return map.size;
    },
    key(idx) {
      return Array.from(map.keys())[idx] ?? null;
    },
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      if (failOnWriteKeyMatch && String(k).includes(failOnWriteKeyMatch)) {
        const err =
          failErrorToThrow ||
          Object.assign(new Error('Simulated localStorage quota exceeded on 2nd slice'), {
            name: 'QuotaExceededError',
            code: 22,
          });
        failOnWriteKeyMatch = null;
        failErrorToThrow = null;
        throw err;
      }
      map.set(String(k), String(v));
    },
    removeItem(k) {
      map.delete(String(k));
    },
    clear() {
      map.clear();
    },
    _failNextWriteMatching(substr, err = null) {
      failOnWriteKeyMatch = substr;
      failErrorToThrow = err;
    },
    _map: map,
  };
}

function makeRichV19LegacySaveWithCustomExtensions() {
  return {
    version: 19,
    schemaVersion: 19,
    seed: 'CINDER-A803-V19-RICH',
    worldSeed: 'CINDER-A803-V19-RICH',
    dayCount: 23,
    playTimeSeconds: 9840,
    gold: 1240,
    mithrilOre: 11,
    hero: {
      id: 'hero_0',
      name: '伊芙·银桦',
      raceId: 'elf',
      subraceId: 'high_elf',
      classId: 'ranger',
      subclassId: 'gloom_stalker',
      level: 7,
      xp: 23500,
      hp: 51,
      maxHp: 58,
      tempHp: 0,
      ac: 16,
      poise: 52,
      maxPoise: 52,
      abilities: { STR: 12, DEX: 18, CON: 14, INT: 12, WIS: 15, CHA: 11 },
      feats: ['sharpshooter'],
      knownActions: ['hunters_mark', 'shadow_step'],
      equipped: { mainHand: 'wpn_ash_longbow', offHand: null, armor: 'arm_woodland_cloak' },
      position: { x: 42.5, y: 4.0, z: -18.25 },
    },
    party: [
      {
        id: 'hero_0',
        name: '伊芙·银桦',
        raceId: 'elf',
        classId: 'ranger',
        level: 7,
        hp: 51,
        maxHp: 58,
        abilities: { STR: 12, DEX: 18, CON: 14, INT: 12, WIS: 15, CHA: 11 },
        position: { x: 42.5, y: 4.0, z: -18.25 },
      },
      {
        id: 'comp_ron',
        name: '罗恩·铁砧',
        raceId: 'dwarf',
        classId: 'fighter',
        level: 7,
        hp: 64,
        maxHp: 64,
        abilities: { STR: 18, DEX: 12, CON: 16, INT: 10, WIS: 12, CHA: 10 },
        position: { x: 44.0, y: 4.0, z: -17.5 },
      },
    ],
    inventory: [
      { id: 'item_healing_potion', quantity: 5 },
      { id: 'item_whitebirch_cloak', quantity: 1 },
      { id: 'item_healing_potion', quantity: 2 },
    ],
    equipped: { mainHand: 'wpn_ash_longbow', offHand: null, armor: 'arm_woodland_cloak' },
    v19AppearanceSpec: {
      raceId: 'elf',
      subraceId: 'high_elf',
      faceShapeId: 'face_07_noble_oval',
      hairstyleId: 'hair_04_elven_cascade',
      hairColorId: 'hair_col_08_moon_silver',
      eyeStyleId: 'eye_06_violet_star',
      facialMarkId: 'mark_03_beauty_mole',
      skinToneId: 'skin_08_moon_alabaster',
      bodyBuild: 'slender',
      heightScale: 1.06,
      originId: 'origin_woodland_scout',
      allegianceFactionId: 'faction_starfall_observatory',
      fidelityMarker: 'APPEARANCE_A803_OK',
    },
    v19WardrobeState: {
      version: 'V19-R7-01',
      uidCounter: 12,
      ownedGarments: [
        {
          uid: 'fash_a803_cloak',
          garmentId: 'cloak_common_herbalist_bamboo_creel',
          slot: 'cloak_backpiece',
          primaryDyeId: 'dye_woad_indigo',
          accentDyeId: 'dye_forest_moss',
        },
      ],
      dyeInventory: { dye_woad_indigo: 4, dye_madder_crimson: 0 },
      equippedByActor: {
        player: {
          headwear_hat: null,
          face_accessory: null,
          upper_outfit: null,
          lower_outfit: null,
          footwear_shoes: null,
          cloak_backpiece: 'fash_a803_cloak',
          waist_ornament: null,
        },
      },
      outfitLookbookPresets: [],
      completedMilestones: ['ms_first_dual_dye'],
      fidelityMarker: 'WARDROBE_A803_OK',
    },
    v19MaritimeState: {
      ownedVesselIds: ['coastal_wooden_skiff', 'twin_mast_armed_caravel'],
      discoveredIslandIds: [
        'island_01_cliff_lighthouse_islet',
        'island_07_mist_elven_astrolabe_ruins',
      ],
      navigationWindBonus: 0.12,
      sailingMode: 'anchored_offshore',
      activeRental: null,
      activeVessel: {
        instanceId: 'vessel_a803_caravel',
        archetypeId: 'twin_mast_armed_caravel',
        mooredHarborId: null,
        anchoredIslandId: 'island_07_mist_elven_astrolabe_ruins',
        isAnchored: true,
        x: -118.2,
        y: 3.5,
        z: 840.0,
        headingYaw: 0.85,
        hullHp: 220,
        freshWaterUnits: 14,
        lemonRationUnits: 9,
        steamCoalUnits: 0,
        cargoItems: [{ itemId: 'maritime_brine_gilded_spice_chest', quantity: 2 }],
        fishCatchItems: [],
        distanceSailedM: 6420.5,
      },
      fidelityMarker: 'MARITIME_A803_OK',
    },
    v19LeasedPremisesState: {
      schemaVersion: 19,
      leasedPremisesCount: 1,
      leases: [
        {
          premisesId: 'prem_whitebirch_hearth_tavern',
          contract: {
            premisesId: 'prem_whitebirch_hearth_tavern',
            active: true,
            customSignboardTitleZh: '白桦炉火旅店',
            weeklyRentGp: 90,
            securityDepositGp: 180,
            remainingPaidDays: 21,
            totalDaysOperated: 14,
            strongboxPendingGoldGp: 380,
            ledgerHistory: [{ day: 14, netGp: 112 }],
          },
          placements: [
            {
              placementId: 'place_bar_01',
              archetypeId: 'oak_dining_table',
              gridX: 1.5,
              gridZ: 2.0,
              rotationDeg: 0,
              stockedMerchandise: [],
            },
          ],
          staffState: {
            staff: [
              {
                staffId: 'staff_marta',
                npcId: 'npc_tailor_marta',
                nameZh: '玛塔',
                roleId: 'tavern_chef',
                dailyWageGp: 10,
                active: true,
              },
            ],
            unlockedSpecialties: [{ itemId: 'spec_birch_mead' }],
          },
        },
      ],
      fidelityMarker: 'LEASE_A803_OK',
    },
    companionPetsState: {
      pets: [{ id: 'pet_white_ear_deer_01', speciesId: 'white_ear_deer', nicknameZh: '白耳鹿·茸影' }],
      activePets: ['pet_white_ear_deer_01'],
    },
    fishingCookingState: {
      caughtSpeciesIds: ['fish_silver_trout'],
      knownRecipeIds: ['recipe_birch_mead', 'recipe_venison_stew'],
      ingredients: { fish_silver_trout: 3 },
    },
    learnedOverskills: ['overskill_tailor_double_lining'],
    worldFlags: {
      metTailorMarta: true,
      tutorialCompleted: false,
      secretRuinCleared: 0,
      affinityScore: 99, // forbidden plain-text affinity must be scrubbed!
    },
    extensions: {
      tier0Services: { economyRevision: 12, questLockCount: 3 },
      wave5Extensions: { hybridClothSimEnabled: true, lodLevel: 0 },
      customThirdPartyMod: {
        modId: 'mod_hearth_chronicle',
        enabled: false,
        bookmarkCount: 0,
        tags: [],
        nested: { note: '', marker: 'UNRECOGNIZED_EXT_INTACT' },
      },
    },
  };
}

/* ============================================================================
 * 1. Multi-Character Profile Roster: 3 Characters, 2 Worlds, Shared Codex & Heirloom Stash
 * ========================================================================== */

test('1 profile owns 3 independent characters + 2 worlds (free_random & official_standard), switches cleanly, shares DiscoveryCodex, and safely transfers heirloom items', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const roster = createProfileRosterStore({ idbFactory });

  // Create player profile (and verify getOrCreateDefaultProfile idempotency)
  const def1 = await roster.getOrCreateDefaultProfile({ displayName: '灰湾领主' });
  assert.equal(def1.ok, true);
  assert.equal(def1.created, true);
  const def2 = await roster.getOrCreateDefaultProfile();
  assert.equal(def2.ok, true);
  assert.equal(def2.created, false);
  assert.equal(def2.profile.profileId, def1.profile.profileId);

  const profRes = await roster.createProfile({
    profileId: 'prof_multi_hero_owner',
    displayName: '星烬行者',
  });
  assert.equal(profRes.ok, true);
  const profileId = profRes.profile.profileId;

  // Create 3 distinct characters under the SAME profile
  const charA = await roster.createCharacterPassport(profileId, {
    name: '伊芙·银桦',
    raceId: 'elf',
    subraceId: 'high_elf',
    classId: 'ranger',
    originId: 'origin_woodland_scout',
    skills: ['skill_forest_tracking', 'skill_double_stitch'],
    recipes: ['recipe_whitebirch_cloak', 'recipe_amber_mead'],
    blueprints: ['bp_riverside_tavern_lv2'],
    titles: ['title_royal_tailor'],
    pets: [{ instanceId: 'pet_white_ear_deer_7f3a', speciesId: 'white_ear_deer', nameZh: '白耳鹿' }],
    inventory: [
      {
        id: 'cloak_double_layer_travel',
        instanceId: 'inst_cloak_eve_001',
        quantity: 1,
        provenanceStamp: {
          version: 1,
          instanceId: 'inst_cloak_eve_001',
          definitionId: 'cloak_double_layer_travel',
          originWorldId: 'world_eve_home',
          originWorldName: '灰湾大陆·7F3A',
          originSeedDigest: '7F3A',
          generatorVersion: 2,
          sourceEncounterId: 'enc_retired_tailor_marta',
          sourceQuestNameKey: 'quest.tailor.marta',
          sourceLocationKey: 'loc.whitebirch.outskirts',
          firstOwnerPassportId: 'pass_eve_first',
          firstOwnerDisplayName: '伊芙·银桦',
          acquiredGameDay: 42,
          acquiredWorldTime: 3628800,
          trustDomain: 'personal',
          receiptId: 'rcpt_cloak_001',
        },
      },
      {
        id: 'charm_soulbound_oath',
        instanceId: 'inst_soulbound_001',
        quantity: 1,
        soulbound: true,
      },
    ],
    claimBox: [{ claimId: 'claim_starter_01', itemId: 'item_welcome_lantern', quantity: 1 }],
  });
  const charB = await roster.createCharacterPassport(profileId, {
    name: '罗恩·赤砧',
    raceId: 'dwarf',
    classId: 'fighter',
    originId: 'origin_smith_apprentice',
    skills: ['skill_forge_temper'],
    titles: ['title_master_smith'],
    inventory: [{ id: 'wpn_iron_hammer', quantity: 1 }],
  });
  const charC = await roster.createCharacterPassport(profileId, {
    name: '赛琳·雾帆',
    raceId: 'human',
    classId: 'bard',
    originId: 'origin_south_sea_sailor',
    skills: ['skill_sea_shanty'],
    titles: ['title_old_captain'],
  });

  assert.equal(charA.ok, true);
  assert.equal(charB.ok, true);
  assert.equal(charC.ok, true);

  // Verify 3 strictly distinct passportIds and distinct private hiddenFortune vectors!
  const idSet = new Set([
    charA.passport.passportId,
    charB.passport.passportId,
    charC.passport.passportId,
  ]);
  assert.equal(idSet.size, 3);
  assert.equal(charA.passport.hiddenFortune.seedVector.length, 4);
  assert.equal(charA.passport.hiddenFortune.sealed, true);
  assert.notDeepEqual(
    charA.passport.hiddenFortune.seedVector,
    charB.passport.hiddenFortune.seedVector
  );
  assert.notDeepEqual(
    charB.passport.hiddenFortune.seedVector,
    charC.passport.hiddenFortune.seedVector
  );

  // Updating character MUST NEVER flatten or discard private hiddenFortune!
  const origFortuneA = structuredClone(charA.passport.hiddenFortune);
  const updA = await roster.updateCharacterPassport(charA.passport.passportId, {
    progression: { level: 9, experience: 48000 },
    hiddenFortune: null, // malicious/accidental flatten attempt must be ignored!
  });
  assert.equal(updA.ok, true);
  assert.equal(updA.passport.progression.level, 9);
  assert.deepEqual(updA.passport.hiddenFortune, origFortuneA);

  // Create 2 distinct worlds: 1 free_random + 1 official_standard (presetId: 'standard_01')
  const worldFree = await roster.createWorldInstance(profileId, {
    worldMode: WORLD_MODES.FREE_RANDOM,
    worldName: '灰湾自由疆域',
    worldSeed: 'CINDER-FREE-7F3A',
    territoryPlots: [{ plotId: 'plot_eve_tavern', origin: { x: 10, y: 0, z: 20 } }],
    deepwellProgress: { deepestFloorReached: 12 },
    worldRarityState: { budgetLedger: { T1: 8, T2: 4, T3: 2, T4: 1 } },
    rarityTuningOverrides: { t3DiscoveryWeight: 1.15 },
  });
  const worldStd = await roster.createWorldInstance(profileId, {
    worldMode: WORLD_MODES.OFFICIAL_STANDARD,
    presetId: 'standard_01',
    rarityTuningOverrides: { seasonMode: 'solo_practice' },
  });

  assert.equal(worldFree.ok, true);
  assert.equal(worldStd.ok, true);
  assert.notEqual(worldFree.worldInstance.worldId, worldStd.worldInstance.worldId);
  assert.equal(worldFree.worldInstance.worldMode, 'free_random');
  assert.equal(worldFree.worldInstance.worldSeed, 'CINDER-FREE-7F3A');
  assert.equal(worldFree.worldInstance.deepwellProgress.deepestFloorReached, 12);
  assert.equal(worldFree.worldInstance.rarityTuningOverrides.t3DiscoveryWeight, 1.15);

  assert.equal(worldStd.worldInstance.worldMode, 'official_standard');
  assert.equal(worldStd.worldInstance.presetId, 'standard_01');
  assert.equal(worldStd.worldInstance.worldSeed, OFFICIAL_STANDARD_PRESETS.standard_01.worldSeed);
  assert.equal(worldStd.worldInstance.generation.rulesetHash, OFFICIAL_STANDARD_PRESETS.standard_01.rulesetHash);

  // List roster & worlds
  const listedChars = await roster.listCharacterPassports(profileId);
  const listedWorlds = await roster.listWorldInstances(profileId);
  assert.equal(listedChars.ok, true);
  assert.equal(listedChars.passports.length, 3);
  assert.equal(listedWorlds.ok, true);
  assert.equal(listedWorlds.worlds.length, 2);

  // Any of the user's characters can bind/visit any of their own worlds AND switch characters cleanly
  const bindAFree = await roster.bindCharacterToWorld(
    charA.passport.passportId,
    worldFree.worldInstance.worldId,
    { position: { x: 12, y: 2, z: -5 }, setAsHomeWorld: true }
  );
  assert.equal(bindAFree.ok, true);
  assert.equal(bindAFree.passport.homeWorldId, worldFree.worldInstance.worldId);

  // Character A visits own World B (official_standard) while preserving World A as homeWorldId!
  const bindAStd = await roster.bindCharacterToWorld(
    charA.passport.passportId,
    worldStd.worldInstance.worldId,
    { position: { x: 0, y: 0, z: 0 } }
  );
  assert.equal(bindAStd.ok, true);
  assert.equal(bindAStd.passport.homeWorldId, worldFree.worldInstance.worldId);
  assert.equal(bindAStd.passport.activeWorldId, worldStd.worldInstance.worldId);

  // Character B binds to World B (official_standard) -> both A & B have independent WorldMemberships in World B
  const bindBStd = await roster.bindCharacterToWorld(
    charB.passport.passportId,
    worldStd.worldInstance.worldId,
    { position: { x: 88, y: 3, z: 14 } }
  );
  assert.equal(bindBStd.ok, true);
  assert.ok(bindBStd.worldInstance.memberships[charA.passport.passportId]);
  assert.ok(bindBStd.worldInstance.memberships[charB.passport.passportId]);

  // Switch active character cleanly to Character C
  const swC = await roster.setActiveCharacterPassport(profileId, charC.passport.passportId);
  assert.equal(swC.ok, true);
  assert.equal(swC.profile.activePassportId, charC.passport.passportId);

  // Shared Account DiscoveryCodex across characters and worlds
  const disc1 = await roster.recordDiscovery(profileId, {
    discoveryId: 'enc_retired_tailor_marta',
    category: 'rare_encounter',
    titleZh: '退隐裁缝玛塔的双层披风手艺',
    rarityTier: 3,
    discoveredByPassportId: charA.passport.passportId,
    originWorldId: worldFree.worldInstance.worldId,
    originWorldSeedDigest: '7F3A',
    provenanceStamp: charA.passport.possessions.inventory[0].provenanceStamp,
  });
  assert.equal(disc1.ok, true);
  assert.equal(disc1.isNewDiscovery, true);
  assert.equal(disc1.codex.totalDiscoveries, 1);

  // Character B discovers the same encounter in official_standard world -> shared codex updates idempotently without re-flagging isNewDiscovery!
  const disc2 = await roster.recordDiscovery(profileId, {
    discoveryId: 'enc_retired_tailor_marta',
    category: 'rare_encounter',
    discoveredByPassportId: charB.passport.passportId,
    originWorldId: worldStd.worldInstance.worldId,
  });
  assert.equal(disc2.ok, true);
  assert.equal(disc2.isNewDiscovery, false);
  assert.equal(disc2.entry.occurrenceCount, 2);
  assert.equal(disc2.entry.firstDiscoveredByPassportId, charA.passport.passportId);
  assert.deepEqual(disc2.entry.discoveringPassportIds, [
    charA.passport.passportId,
    charB.passport.passportId,
  ]);
  assert.deepEqual(disc2.entry.discoveredInWorldIds, [
    worldFree.worldInstance.worldId,
    worldStd.worldInstance.worldId,
  ]);

  const codexRead = await roster.getDiscoveryCodex(profileId);
  assert.equal(codexRead.ok, true);
  assert.equal(codexRead.codex.totalDiscoveries, 1);
  assert.ok(codexRead.codex.provenanceRegistry['inst_cloak_eve_001']);

  // Safe Heirloom Transfer: approved provenance cloak transfers from Character A -> Character B with ZERO duplication!
  const xferOk = await roster.transferHeirloomItem(
    profileId,
    charA.passport.passportId,
    charB.passport.passportId,
    'inst_cloak_eve_001'
  );
  assert.equal(xferOk.ok, true);
  assert.equal(
    xferOk.fromPassport.possessions.inventory.some((i) => i.instanceId === 'inst_cloak_eve_001'),
    false
  );
  const receivedCloak = xferOk.toPassport.possessions.inventory.find(
    (i) => i.instanceId === 'inst_cloak_eve_001'
  );
  assert.ok(receivedCloak);
  // Original provenance firstOwnerPassportId MUST remain immutable!
  assert.equal(receivedCloak.provenanceStamp.firstOwnerPassportId, 'pass_eve_first');
  assert.equal(receivedCloak.custodyHistory.length, 2);
  assert.equal(xferOk.stash.items.length, 0);
  assert.equal(xferOk.stash.transferLog.length, 2);

  // Soulbound item MUST be rejected from heirloom transfer!
  const xferBlocked = await roster.transferHeirloomItem(
    profileId,
    charA.passport.passportId,
    charB.passport.passportId,
    'inst_soulbound_001'
  );
  assert.equal(xferBlocked.ok, false);
  assert.equal(xferBlocked.code, 'ITEM_NOT_HEIRLOOM_ELIGIBLE');

  // Archive Character C softly without deleting data
  const archC = await roster.archiveCharacterPassport(charC.passport.passportId);
  assert.equal(archC.ok, true);
  assert.equal(archC.passport.archived, true);
  assert.equal((await roster.listCharacterPassports(profileId)).passports.length, 2);
  assert.equal(
    (await roster.listCharacterPassports(profileId, { includeArchived: true })).passports.length,
    3
  );
  assert.notEqual(archC.profile.activePassportId, charC.passport.passportId);

  roster.close();
});

/* ============================================================================
 * 2. Lossless V1-V20 Dual-Slice Split + Round-Trip Compose + Idempotency
 * ========================================================================== */

test('splitLegacyEnvelopeToDualSlice and composeLegacyCompatibleEnvelope preserve 4/4 V19 markers, 0/false/[]/null edges, unrecognized extensions, and strict idempotency across V1-V20', async () => {
  // 2A. Rich V19 save with 4/4 markers + custom unrecognized extensions + forbidden affinity key
  const richV19 = makeRichV19LegacySaveWithCustomExtensions();
  const snapshotBefore = JSON.stringify(richV19);

  const split1 = splitLegacyEnvelopeToDualSlice(richV19, {
    campaignId: 'camp_eve_v19',
    slotId: 'slot_1',
  });
  assert.equal(split1.ok, true, `Split failed: ${split1.message}`);
  assert.equal(JSON.stringify(richV19), snapshotBefore, 'Original payload MUST NOT be mutated');
  assert.equal(split1.migrationReport.legacyWorldGeneratorPreserved, true);
  assert.equal(split1.migrationReport.seasonCertificationGranted, false);
  assert.equal(split1.passport.trustDomain, 'personal');

  // Verify deterministic unique instanceIds for duplicate item IDs (`item_healing_potion` x2)
  const invIds = split1.passport.possessions.inventory.map((i) => i.instanceId);
  assert.equal(new Set(invIds).size, 3);
  assert.equal(split1.migrationReport.assignedInstanceCount, 3);

  // Verify 4/4 V19 markers preserved in split slices
  assert.equal(split1.passport.identity.appearance.fidelityMarker, 'APPEARANCE_A803_OK');
  assert.equal(split1.passport.possessions.wardrobe.fidelityMarker, 'WARDROBE_A803_OK');
  assert.equal(split1.passport.possessions.wardrobe.dyeInventory.dye_madder_crimson, 0);
  assert.equal(split1.worldInstance.systems.maritime.fidelityMarker, 'MARITIME_A803_OK');
  assert.equal(split1.worldInstance.systems.maritime.activeVessel.steamCoalUnits, 0);
  assert.equal(split1.worldInstance.systems.leasedPremises.fidelityMarker, 'LEASE_A803_OK');

  // Verify unrecognized extensions.* namespaces preserved intact (no P0-1 blank overwrite!)
  assert.deepEqual(split1.worldInstance.extensions.customThirdPartyMod, {
    modId: 'mod_hearth_chronicle',
    enabled: false,
    bookmarkCount: 0,
    tags: [],
    nested: { note: '', marker: 'UNRECOGNIZED_EXT_INTACT' },
  });
  assert.deepEqual(split1.worldInstance.extensions.tier0Services, {
    economyRevision: 12,
    questLockCount: 3,
  });
  assert.deepEqual(split1.worldInstance.extensions.wave5Extensions, {
    hybridClothSimEnabled: true,
    lodLevel: 0,
  });

  // Forbidden affinity key MUST be scrubbed!
  assert.equal(
    Object.prototype.hasOwnProperty.call(split1.worldInstance.worldFlags, 'affinityScore'),
    false
  );
  assert.equal(split1.worldInstance.worldFlags.tutorialCompleted, false);
  assert.equal(split1.worldInstance.worldFlags.secretRuinCleared, 0);

  // Re-compose to canonical V20 SaveEnvelope for legacy runtime readers
  const recomposed = composeLegacyCompatibleEnvelope(split1.passport, split1.worldInstance);
  assert.equal(validateSaveEnvelope(recomposed).ok, true);
  assert.equal(verifySaveEnvelopeIntegrity(recomposed).checksumVerified, true);
  assert.equal(recomposed.schemaVersion, CANONICAL_SAVE_SCHEMA_VERSION);
  assert.equal(recomposed.dualSliceVersion, 1);
  assert.equal(recomposed.profileId, split1.passport.profileId);
  assert.equal(recomposed.passportRef.id, split1.passport.passportId);
  assert.equal(recomposed.worldInstanceRef.id, split1.worldInstance.worldId);
  assert.ok(recomposed.worldInstanceRef.id.startsWith('world_'));
  assert.equal(recomposed.character.appearanceMorph.fidelityMarker, 'APPEARANCE_A803_OK');
  assert.equal(recomposed.systems.wardrobe.fidelityMarker, 'WARDROBE_A803_OK');
  assert.equal(recomposed.systems.maritime.fidelityMarker, 'MARITIME_A803_OK');
  assert.equal(recomposed.systems.leasedPremises.fidelityMarker, 'LEASE_A803_OK');
  assert.equal(recomposed.systems.companions.pets[0].id, 'pet_white_ear_deer_01');
  assert.equal(recomposed.party.length, 1);
  assert.equal(recomposed.party[0].id, 'comp_ron');
  assert.deepEqual(recomposed.extensions.customThirdPartyMod, {
    modId: 'mod_hearth_chronicle',
    enabled: false,
    bookmarkCount: 0,
    tags: [],
    nested: { note: '', marker: 'UNRECOGNIZED_EXT_INTACT' },
  });

  // Strict Idempotency: re-splitting the recomposed envelope preserves EVERY assigned ID & hiddenFortune verbatim!
  const split2 = splitLegacyEnvelopeToDualSlice(recomposed);
  assert.equal(split2.ok, true);
  assert.equal(split2.migrationReport.idempotentReuse, true);
  assert.equal(split2.passport.profileId, split1.passport.profileId);
  assert.equal(split2.passport.passportId, split1.passport.passportId);
  assert.equal(split2.worldInstance.worldId, split1.worldInstance.worldId);
  assert.deepEqual(
    split2.passport.possessions.inventory.map((i) => i.instanceId),
    invIds
  );
  assert.equal(split2.migrationReport.assignedInstanceCount, 0);
  assert.equal(split2.migrationReport.reusedInstanceCount, 3);
  assert.deepEqual(split2.passport.hiddenFortune, split1.passport.hiddenFortune);

  // 2B. Edge case 0 / false / [] / null / '' round-trip fidelity
  const zeroEdgeV19 = {
    version: 19,
    schemaVersion: 19,
    seed: 'CINDER-A803-ZERO-EDGE',
    dayCount: 0,
    playTimeSeconds: 0,
    gold: 0,
    mithrilOre: 0,
    hero: {
      id: 'hero_zero',
      name: '零值校验者',
      raceId: 'human',
      classId: 'fighter',
      level: 1,
      xp: 0,
      hp: 0,
      maxHp: 20,
      tempHp: 0,
      poise: 0,
      maxPoise: 40,
      ac: 0,
      isAlive: false,
      isDead: true,
      isDowned: true,
      abilities: { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 },
      equipped: { mainHand: null, offHand: null, ranged: null, armor: null },
      position: { x: 0, y: 0, z: 0 },
    },
    inventory: [],
    equipped: { mainHand: null, offHand: null, ranged: null, armor: null },
    visitedLocations: [],
    defeatedEnemyIds: [],
    lootedChestIds: [],
    worldFlags: { tutorialCompleted: false, kills: 0, note: '' },
    extensions: { customZero: { flag: false, count: 0, list: [], empty: '' } },
  };
  const zeroSplit = splitLegacyEnvelopeToDualSlice(zeroEdgeV19, { campaignId: 'camp_zero_a803' });
  assert.equal(zeroSplit.ok, true);
  const zeroComposed = composeLegacyCompatibleEnvelope(zeroSplit.passport, zeroSplit.worldInstance);
  assert.equal(validateSaveEnvelope(zeroComposed).ok, true);
  assert.equal(zeroComposed.character.goldGp, 0);
  assert.equal(zeroComposed.character.hp, 0);
  assert.equal(zeroComposed.character.xp, 0);
  assert.equal(zeroComposed.character.isAlive, false);
  assert.equal(zeroComposed.character.isDead, true);
  assert.deepEqual(zeroComposed.character.inventory, []);
  assert.deepEqual(zeroComposed.character.equipped, {
    mainHand: null,
    offHand: null,
    ranged: null,
    armor: null,
  });
  assert.equal(zeroComposed.world.worldDeltas.worldFlags.tutorialCompleted, false);
  assert.equal(zeroComposed.world.worldDeltas.worldFlags.kills, 0);
  assert.equal(zeroComposed.world.worldDeltas.worldFlags.note, '');
  assert.deepEqual(zeroComposed.extensions.customZero, {
    flag: false,
    count: 0,
    list: [],
    empty: '',
  });

  // 2C. All V1..V19 synthetic saves + all repo LEGACY_SAVE_FIXTURES + V19/V20 envelopes split & compose cleanly!
  for (let ver = 1; ver <= 19; ver += 1) {
    const raw = {
      version: ver,
      schemaVersion: ver,
      seed: `A803-SYNTH-V${ver}`,
      gold: 50,
      hero: {
        id: 'hero_0',
        name: '纪元行者',
        raceId: 'human',
        classId: 'fighter',
        level: 2,
        hp: 16,
        maxHp: 16,
        abilities: { STR: 14, DEX: 12, CON: 14, INT: 10, WIS: 10, CHA: 10 },
      },
      inventory: [{ id: 'wpn_iron_sword', quantity: 1 }],
    };
    const res = migrateSaveToDualSlice(raw, { campaignId: `camp_a803_v${ver}` });
    assert.equal(res.ok, true, `V${ver} dual-slice migration failed: ${res.message}`);
    const envBack = composeLegacyCompatibleEnvelope(res.passport, res.worldInstance);
    assert.equal(validateSaveEnvelope(envBack).ok, true, `V${ver} composed envelope invalid`);
  }

  for (const [fixtureKey, descriptor] of Object.entries(LEGACY_SAVE_FIXTURES)) {
    const res = splitLegacyEnvelopeToDualSlice(descriptor.createPayload(), {
      campaignId: `camp_fix_${fixtureKey}`,
    });
    assert.equal(res.ok, true, `Fixture ${fixtureKey} split failed: ${res.message}`);
    const envBack = composeLegacyCompatibleEnvelope(res.passport, res.worldInstance);
    assert.equal(validateSaveEnvelope(envBack).ok, true, `Fixture ${fixtureKey} compose invalid`);
  }

  const v20Fixture = VALID_SAVE_ENVELOPE_FIXTURES.v20Standard.createEnvelope();
  const v20Split = splitLegacyEnvelopeToDualSlice(v20Fixture);
  assert.equal(v20Split.ok, true);
  assert.equal(
    validateSaveEnvelope(composeLegacyCompatibleEnvelope(v20Split.passport, v20Split.worldInstance)).ok,
    true
  );

  // 2D. Future schema (> 20) rejected read-only!
  const futureRes = splitLegacyEnvelopeToDualSlice(
    BROKEN_SAVE_ENVELOPE_FIXTURES.futureSchemaV99.createEnvelope()
  );
  assert.equal(futureRes.ok, false);
  assert.equal(futureRes.code, 'FUTURE_SCHEMA_VERSION');
  assert.equal(futureRes.readOnlyProtected, true);

  // 2E. Additive dual-slice hooks on SaveMigrationRegistry
  const customReg = createSaveMigrationRegistry({ includeBuiltins: true });
  customReg.registerDualSliceHook('tag_codex_origin', (bundle) => ({
    ...bundle,
    passport: {
      ...bundle.passport,
      extensions: { ...bundle.passport.extensions, dualHookApplied: true },
    },
  }));
  const hookedRes = customReg.migrateToDualSlice(richV19, { campaignId: 'camp_hooked' });
  assert.equal(hookedRes.ok, true);
  assert.deepEqual(hookedRes.appliedDualSliceHooks, ['tag_codex_origin']);
  assert.equal(hookedRes.passport.extensions.dualHookApplied, true);
});

/* ============================================================================
 * 3. Atomic Dual-Slice Transactions & Crash/Rollback Verification
 * ========================================================================== */

test('saveDualSliceTransaction commits atomically, rolls back cleanly on 2nd-slice crash (IDB abort + localStorage quota + manifest fail), and recovers from .bak pair on external corruption', async () => {
  // 3A. IndexedDB backend: commit rev 1 -> inject real mid-flight IDB abort on 2nd slice -> rollback recovers clean rev 1 pair!
  const idbFactory = createMemoryIndexedDbFactory();
  const saveManager = createSaveSlotManager({ idbFactory });
  const roster = createProfileRosterStore({ saveSlotManager: saveManager });

  const prof = await roster.createProfile({ profileId: 'prof_atomic', displayName: '事务测试者' });
  const charRes = await roster.createCharacterPassport(prof.profile.profileId, {
    passportId: 'pass_atomic_hero',
    name: '艾尔文·星烬',
    raceId: 'elf',
    classId: 'wizard',
    level: 4,
    travelGoldGp: 250,
    inventory: [{ id: 'wpn_starlight_staff', instanceId: 'inst_staff_01', quantity: 1 }],
  });
  const worldRes = await roster.createWorldInstance(prof.profile.profileId, {
    worldId: 'world_atomic_home',
    worldMode: WORLD_MODES.FREE_RANDOM,
    worldSeed: 'CINDER-ATOMIC-01',
    worldFlags: { tavernOpened: true, dayMilestone: 1 },
  });

  const slotKey = 'slot_atomic_main';
  const commit1 = await saveManager.saveDualSliceTransaction({
    profileId: prof.profile.profileId,
    passport: {
      ...charRes.passport,
      progression: { ...charRes.passport.progression, level: 5 },
      possessions: { ...charRes.passport.possessions, travelGoldGp: 500 },
    },
    worldInstance: {
      ...worldRes.worldInstance,
      worldFlags: { tavernOpened: true, dayMilestone: 5 },
    },
    slotKey,
    backup: true,
    transactionId: 'tx_dual_001',
  });
  assert.equal(commit1.ok, true, `Commit 1 failed: ${commit1.message}`);
  assert.equal(commit1.readbackVerified, true);
  assert.equal(commit1.storageBackend, 'indexeddb');

  // Idempotent transactionId replay returns cached commit cleanly
  const commit1Replay = await saveManager.saveDualSliceTransaction({
    profileId: prof.profile.profileId,
    passport: commit1.passport,
    worldInstance: commit1.worldInstance,
    slotKey,
    transactionId: 'tx_dual_001',
  });
  assert.equal(commit1Replay.ok, true);
  assert.equal(commit1Replay.idempotentReplay, true);
  assert.equal(commit1Replay.commitId, commit1.commitId);

  // Inject REAL mid-flight IndexedDB abort RIGHT BEFORE slice 2 (`worldInstance`) after slice 1 (`passport`) was ALREADY written!
  const crashedCommit = await saveManager.saveDualSliceTransaction({
    profileId: prof.profile.profileId,
    passport: {
      ...commit1.passport,
      progression: { ...commit1.passport.progression, level: 99 },
      possessions: { ...commit1.passport.possessions, travelGoldGp: 99999 },
    },
    worldInstance: {
      ...commit1.worldInstance,
      worldFlags: { tavernOpened: true, dayMilestone: 99 },
    },
    slotKey,
    backup: true,
    beforeSliceWrite: (sliceName) => {
      if (sliceName === 'worldInstance') {
        idbFactory._abortNextReadwriteMidFlight(true);
      }
    },
  });
  assert.equal(crashedCommit.ok, false);
  assert.equal(crashedCommit.failedSlice, 'worldInstance');
  assert.equal(crashedCommit.rolledBack, true);
  assert.equal(crashedCommit.rollbackVerified, true);
  assert.equal(crashedCommit.restoredCommitId, commit1.commitId);

  // Verify BOTH slices rolled back cleanly to commit 1 (zero partial corruption: passport MUST NOT be level 99!)
  const afterCrash = await saveManager.loadDualSliceTransaction({ slotKey });
  assert.equal(afterCrash.ok, true);
  assert.equal(afterCrash.recoveredFromBackup, false);
  assert.equal(afterCrash.passport.revision, commit1.passportRevision);
  assert.equal(afterCrash.passport.progression.level, 5);
  assert.equal(afterCrash.passport.possessions.travelGoldGp, 500);
  assert.equal(afterCrash.worldInstance.revision, commit1.worldRevision);
  assert.equal(afterCrash.worldInstance.worldFlags.dayMilestone, 5);
  assert.deepEqual(afterCrash.passport.hiddenFortune, charRes.passport.hiddenFortune);

  // Also test manifest-stage failure rollback
  const manifestFail = await saveManager.saveDualSliceTransaction({
    profileId: prof.profile.profileId,
    passport: {
      ...commit1.passport,
      progression: { ...commit1.passport.progression, level: 12 },
    },
    worldInstance: {
      ...commit1.worldInstance,
      worldFlags: { tavernOpened: true, dayMilestone: 12 },
    },
    slotKey,
    backup: true,
    failOnSlice: 'manifest',
  });
  assert.equal(manifestFail.ok, false);
  assert.equal(manifestFail.failedSlice, 'manifest');
  assert.equal(manifestFail.rolledBack, true);
  assert.equal(manifestFail.rollbackVerified, true);

  const afterManifestFail = await saveManager.loadDualSliceTransaction({ slotKey });
  assert.equal(afterManifestFail.ok, true);
  assert.equal(afterManifestFail.passport.progression.level, 5);
  assert.equal(afterManifestFail.worldInstance.worldFlags.dayMilestone, 5);

  // Commit 2 succeeds cleanly (rotates commit 1 into pre-write pair `.bak`), then simulate external corruption of passport primary -> recovers consistent commit 1 pair!
  const commit2 = await saveManager.saveDualSliceTransaction({
    profileId: prof.profile.profileId,
    passport: {
      ...commit1.passport,
      progression: { ...commit1.passport.progression, level: 8 },
    },
    worldInstance: {
      ...commit1.worldInstance,
      worldFlags: { tavernOpened: true, dayMilestone: 8 },
    },
    slotKey,
    backup: true,
  });
  assert.equal(commit2.ok, true);
  assert.equal(commit2.backupWritten, true);

  // Externally corrupt primary passport record in IndexedDB
  const passStorageKey = buildPortablePassportKey('pass_atomic_hero');
  idbFactory._corruptPrimaryRaw('cinder_crown_saves_v20', passStorageKey, '{corrupted_mid_powerloss');

  const recoveredPair = await saveManager.loadDualSliceTransaction({ slotKey });
  assert.equal(recoveredPair.ok, true);
  assert.equal(recoveredPair.recoveredFromBackup, true);
  assert.equal(recoveredPair.passport.progression.level, 5);
  assert.equal(recoveredPair.worldInstance.worldFlags.dayMilestone, 5);

  // Verify portable records do NOT pollute legacy campaign summaries!
  assert.deepEqual(await saveManager.listCampaignIds(), []);

  // 3B. localStorage backend: QuotaExceededError on 2nd slice triggers full rollback of slice 1!
  const mockLs = createFaultableMockLocalStorage();
  const lsManager = createSaveSlotManager({ useIndexedDb: false, localStorage: mockLs });
  const lsCommit1 = await lsManager.saveDualSliceTransaction({
    profileId: 'prof_ls',
    passport: { ...charRes.passport, passportId: 'pass_ls_1', progression: { level: 3 } },
    worldInstance: { ...worldRes.worldInstance, worldId: 'world_ls_1', worldFlags: { phase: 1 } },
    slotKey: 'slot_ls_atomic',
    backup: true,
  });
  assert.equal(lsCommit1.ok, true);

  mockLs._failNextWriteMatching(buildPortableWorldKey('world_ls_1'));
  const lsCrash = await lsManager.saveDualSliceTransaction({
    profileId: 'prof_ls',
    passport: { ...lsCommit1.passport, progression: { level: 77 } },
    worldInstance: { ...lsCommit1.worldInstance, worldFlags: { phase: 77 } },
    slotKey: 'slot_ls_atomic',
    backup: true,
  });
  assert.equal(lsCrash.ok, false);
  assert.equal(lsCrash.code, 'STORAGE_QUOTA_EXCEEDED');
  assert.equal(lsCrash.failedSlice, 'worldInstance');
  assert.equal(lsCrash.rolledBack, true);
  assert.equal(lsCrash.rollbackVerified, true);

  const lsLoaded = await lsManager.loadDualSliceTransaction({ slotKey: 'slot_ls_atomic' });
  assert.equal(lsLoaded.ok, true);
  assert.equal(lsLoaded.passport.progression.level, 3);
  assert.equal(lsLoaded.worldInstance.worldFlags.phase, 1);

  saveManager.close();
});

/* ============================================================================
 * 4. Cross-World Travel Departure & Strictly Idempotent Return Reconciliation
 * ========================================================================== */

test('cross-world travel departure & idempotent return keeps rare provenance item + skill + claimBox, prevents duplicate grants on replay, preserves hiddenFortune, and leaves homeWorldInstance 100% untouched', async () => {
  const idbFactory = createMemoryIndexedDbFactory();
  const saveManager = createSaveSlotManager({ idbFactory });
  const roster = createProfileRosterStore({ saveSlotManager: saveManager });

  const prof = await roster.createProfile({ profileId: 'prof_traveler', displayName: '跨界旅人' });
  const charRes = await roster.createCharacterPassport(prof.profile.profileId, {
    passportId: 'pass_eve_traveler',
    name: '伊芙·银桦',
    raceId: 'elf',
    classId: 'ranger',
    level: 6,
    experience: 14000,
    travelGoldGp: 120,
    skills: ['skill_double_stitch'],
    recipes: ['recipe_birch_cloak'],
    inventory: [{ id: 'cloak_birch_custom', instanceId: 'inst_eve_cloak_01', quantity: 1 }],
  });
  const homeWorldRes = await roster.createWorldInstance(prof.profile.profileId, {
    worldId: 'world_eve_home_tavern',
    worldMode: WORLD_MODES.FREE_RANDOM,
    worldName: '灰湾大陆·7F3A',
    worldSeed: 'CINDER-EVE-HOME-7F3A',
    regionId: 'region_whitebirch_outskirts',
    territoryPlots: [
      {
        plotId: 'plot_eve_tavern',
        signboardTitleZh: '白桦炉火酒馆',
        origin: { x: 42.5, y: 4.0, z: -18.25 },
      },
    ],
    worldFlags: { tavernActive: true, deerPenBuilt: true },
  });
  const bindRes = await roster.bindCharacterToWorld(
    charRes.passport.passportId,
    homeWorldRes.worldInstance.worldId,
    { position: { x: 42.5, y: 4.0, z: -18.25 }, regionId: 'region_whitebirch_outskirts', setAsHomeWorld: true }
  );
  assert.equal(bindRes.ok, true);

  const homeWorldBeforeRaw = (
    await saveManager.readPortableRecord(buildPortableWorldKey('world_eve_home_tavern'))
  ).value;
  const originalFortune = structuredClone(bindRes.passport.hiddenFortune);

  // 1. Depart for friend's world
  const friendWorldDescriptor = {
    worldId: 'world_friend_ron_9b2c',
    worldName: '铁脉赤砧·好友秘境',
    worldSeed: 'CINDER-FRIEND-RON-9B2C',
    generatorVersion: 2,
    hubTopologyVersion: 1,
    trustMode: 'friends',
    transferPolicy: { mode: 'level_sync', maxLevelCap: 10 },
  };
  const dep = await saveManager.recordTravelDeparture({
    passportId: 'pass_eve_traveler',
    homeWorldId: 'world_eve_home_tavern',
    targetRoomId: 'room_ron_deepwell_party',
    targetWorldDescriptor: friendWorldDescriptor,
  });
  assert.equal(dep.ok, true, `Departure failed: ${dep.message}`);
  assert.equal(dep.receipt.status, 'departed');
  assert.deepEqual(dep.homeReturnPosition, { x: 42.5, y: 4.0, z: -18.25 });
  assert.equal(dep.homeRegionId, 'region_whitebirch_outskirts');
  assert.ok(dep.preTravelPassportHash && dep.preTravelPassportHash.length >= 8);
  assert.equal(dep.passport.travelState.status, 'traveling');

  // 2. Character gains rare provenance ring + new crystal skill + recipe + gold + overflow claimBox item in friend's world!
  const rareFriendRing = {
    id: 'ring_deepwell_echo_band',
    instanceId: 'inst_ring_ron_deepwell_001',
    quantity: 1,
    provenanceStamp: {
      version: 1,
      instanceId: 'inst_ring_ron_deepwell_001',
      definitionId: 'ring_deepwell_echo_band',
      originWorldId: 'world_friend_ron_9b2c',
      originWorldName: '铁脉赤砧·好友秘境',
      originSeedDigest: '9B2C',
      generatorVersion: 2,
      sourceEncounterId: 'enc_deepwell_sunken_forge',
      sourceQuestNameKey: 'quest.deepwell.sunken_forge',
      sourceLocationKey: 'loc.deepwell.floor_18',
      firstOwnerPassportId: 'pass_eve_traveler',
      firstOwnerDisplayName: '伊芙·银桦',
      acquiredGameDay: 61,
      acquiredWorldTime: 5270400,
      trustDomain: 'friends',
      receiptId: dep.receiptId,
    },
  };
  const returnPayload = {
    receiptId: dep.receiptId,
    passportId: 'pass_eve_traveler',
    // Simulate a remote payload that omitted hiddenFortune (must NOT erase private hiddenFortune!)
    updatedPassport: {
      progression: { level: 7 },
    },
    earnedGrants: {
      goldGp: 350,
      xp: 4500,
      items: [rareFriendRing],
      skills: ['skill_crystal_echo_step'],
      recipes: ['recipe_deepwell_mushroom_broth'],
      titles: ['title_deepwell_pathfinder'],
    },
    claimBoxAdditions: [
      {
        claimId: 'claim_overflow_relic_01',
        itemId: 'relic_whispering_compass',
        instanceId: 'inst_compass_overflow_01',
        quantity: 1,
      },
    ],
  };

  // Commit return #1 (real reconciliation)
  const ret1 = await saveManager.commitTravelReturn(returnPayload);
  assert.equal(ret1.ok, true, `Travel return failed: ${ret1.message}`);
  assert.equal(ret1.idempotentReplay, false);
  assert.equal(ret1.homeWorldUntouched, true);
  assert.deepEqual(ret1.homeReturnPosition, { x: 42.5, y: 4.0, z: -18.25 });
  assert.equal(ret1.passport.travelState.status, 'at_home');
  assert.equal(ret1.passport.activeWorldId, 'world_eve_home_tavern');
  assert.equal(ret1.passport.progression.level, 7);
  assert.equal(ret1.passport.progression.experience, 18500);
  assert.equal(ret1.passport.possessions.travelGoldGp, 470);
  assert.equal(ret1.passport.possessions.inventory.length, 2);
  assert.ok(
    ret1.passport.possessions.inventory.some(
      (it) =>
        it.instanceId === 'inst_ring_ron_deepwell_001' &&
        it.provenanceStamp?.originWorldId === 'world_friend_ron_9b2c'
    )
  );
  assert.ok(ret1.passport.progression.learnedSkillIds.includes('skill_crystal_echo_step'));
  assert.ok(ret1.passport.progression.recipeIds.includes('recipe_deepwell_mushroom_broth'));
  assert.ok(ret1.passport.possessions.titleIds.includes('title_deepwell_pathfinder'));
  assert.equal(ret1.passport.possessions.claimBox.length, 1);
  // Private hiddenFortune MUST survive travel return intact!
  assert.deepEqual(ret1.passport.hiddenFortune, originalFortune);

  // Home world MUST be 100% byte-identical and untouched!
  const homeWorldAfterRaw = (
    await saveManager.readPortableRecord(buildPortableWorldKey('world_eve_home_tavern'))
  ).value;
  assert.equal(homeWorldAfterRaw, homeWorldBeforeRaw);

  // Commit return #2 & #3 (duplicate reconnect/retry replay with SAME receiptId!) -> ZERO duplication!
  const [retReplayA, retReplayB] = await Promise.all([
    saveManager.commitTravelReturn(returnPayload),
    saveManager.commitTravelReturn(returnPayload),
  ]);
  assert.equal(retReplayA.ok, true);
  assert.equal(retReplayA.idempotentReplay, true);
  assert.equal(retReplayA.appliedGrantsCount, 0);
  assert.equal(retReplayA.addedClaimBoxCount, 0);
  assert.equal(retReplayA.homeWorldUntouched, true);

  assert.equal(retReplayB.ok, true);
  assert.equal(retReplayB.idempotentReplay, true);
  assert.equal(retReplayB.appliedGrantsCount, 0);

  // Re-read passport via ProfileRosterStore (verifying unified storage layer!) -> zero duplication!
  const finalPassport = await roster.getCharacterPassport('pass_eve_traveler');
  assert.equal(finalPassport.ok, true);
  assert.equal(finalPassport.passport.possessions.travelGoldGp, 470);
  assert.equal(finalPassport.passport.progression.experience, 18500);
  assert.equal(finalPassport.passport.possessions.inventory.length, 2);
  assert.equal(finalPassport.passport.possessions.claimBox.length, 1);
  assert.equal(
    finalPassport.passport.progression.learnedSkillIds.filter((s) => s === 'skill_crystal_echo_step')
      .length,
    1
  );
  assert.deepEqual(finalPassport.passport.hiddenFortune, originalFortune);

  // Receipt audit inspection works cleanly
  const receiptCheck = await saveManager.getTravelReceipt(dep.receiptId);
  assert.equal(receiptCheck.ok, true);
  assert.equal(receiptCheck.receipt.status, 'returned');
  const receiptList = await saveManager.listTravelReceipts('pass_eve_traveler');
  assert.equal(receiptList.ok, true);
  assert.equal(receiptList.receipts.length, 1);

  saveManager.close();
});

/* ============================================================================
 * 5. Pluggable Storage Backends (Tauri IPC, Memory, No-Storage Guard) & Adoption
 * ========================================================================== */

test('ProfileRosterStore works across Tauri IPC and memory adapters, fails loudly on missing storage, and adopts migrated legacy dual-slice saves', async () => {
  // 5A. Tauri IPC adapter
  const nativeStore = new Map();
  const mockTauri = async (cmd, args) => {
    const key = `${args.campaignId}/${args.slotName}`;
    if (cmd === 'save_campaign_scoped_slot') {
      nativeStore.set(key, args.payloadJson);
      return { ok: true, path: `/saves/${key}.json` };
    }
    if (cmd === 'load_campaign_scoped_slot') {
      if (!nativeStore.has(key)) return null;
      return { payloadJson: nativeStore.get(key), recoveredFromBackup: false };
    }
    if (cmd === 'delete_campaign_scoped_slot') {
      nativeStore.delete(key);
      return { ok: true };
    }
    return null;
  };

  const tauriRoster = createProfileRosterStore({ tauriInvoke: mockTauri });
  const tp = await tauriRoster.createProfile({ profileId: 'prof_tauri', displayName: '桌面端旅人' });
  assert.equal(tp.ok, true);
  assert.equal(tp.storageBackend, 'tauri_steam_cloud');
  const tc = await tauriRoster.createCharacterPassport('prof_tauri', { name: '霜关哨兵', raceId: 'human' });
  assert.equal(tc.ok, true);
  assert.equal((await tauriRoster.getCharacterPassport(tc.passport.passportId)).ok, true);

  // 5B. Explicit no-storage fault guard returns STORAGE_UNAVAILABLE (never false ok:true!)
  const disabledRoster = new ProfileRosterStore({
    idbFactory: null,
    localStorage: null,
    allowMemoryFallback: false,
  });
  const failCreate = await disabledRoster.createProfile({ profileId: 'prof_fail' });
  assert.equal(failCreate.ok, false);
  assert.equal(failCreate.code, 'STORAGE_UNAVAILABLE');

  // 5C. Adopting a migrated legacy V19 save directly into ProfileRosterStore (memory adapter)
  const memRoster = createProfileRosterStore({ allowMemoryFallback: true });
  const split = splitLegacyEnvelopeToDualSlice(makeRichV19LegacySaveWithCustomExtensions(), {
    campaignId: 'camp_adopt_legacy',
  });
  assert.equal(split.ok, true);
  const adopted = await memRoster.adoptMigratedDualSlice(split, {
    profileId: 'prof_adopted_legacy',
    displayName: '旧档继承者',
  });
  assert.equal(adopted.ok, true);
  assert.equal(adopted.profile.passportIds.includes(split.passport.passportId), true);
  assert.equal(adopted.profile.worldIds.includes(split.worldInstance.worldId), true);
  const codex = await memRoster.getDiscoveryCodex('prof_adopted_legacy');
  assert.equal(codex.ok, true);
  assert.ok(codex.codex.totalDiscoveries >= 2);
});
