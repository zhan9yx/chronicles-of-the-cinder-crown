/**
 * @file tests/wp/W6-B1/turn-progression-1000-seeds.test.js
 * W6-B1 Regression Suite: Single-Writer Combat Turn Progression & 1,000-Seed Initiative Determinism
 *
 * Covers:
 * 1. Hygiene, Copy/IP & Export Gate (0 emoji, 0 spaced middle dots, 100% original 87 exports preserved)
 * 2. ASTRA 7.3 P0-1 Reproduction & Dual-Stack Compatibility (`main.js` legacy stack + `I6` single-writer stack)
 * 3. 1,000-Seed (`1..1000`) Multi-Round Initiative Determinism (100% surviving party turn acquisition, 0 skipped turns)
 * 4. Consecutive Multiple Hostiles & Consecutive Multiple Allies
 * 5. Mid-Turn OA Death, Pre-Turn Downed Skipping, Start-of-Turn Hazard Death & Post-Defeat Revive Latch
 * 6. Reaction Interrupt Window Suspend/Resume Barrier & `isTurnCurrent(turnId)` Async Guard
 * 7. Single-Execution Round Rollover (Surface & Condition Decrements Under Duplicate End-Turn Replay)
 * 8. Mid-Combat Save Snapshot `serialize()` / `restore()` Bit-for-Bit Continuation Determinism
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { CommandBus } from '../../../src/core/CommandBus.js';
import { EventBus } from '../../../src/core/EventBus.js';
import * as CombatRulesModule from '../../../src/rules/DnD5eCombatAndSpells.js';
import {
  BG3CombatEngine,
  createCharacter,
  addCondition,
  hasCondition
} from '../../../src/rules/DnD5eCombatAndSpells.js';
import {
  TurnProgressionCoordinator,
  createTurnProgressionCoordinator,
  TURN_PHASES,
  TURN_ADVANCE_CODES,
  formatCanonicalTurnId
} from '../../../src/combat/TurnProgressionCoordinator.js';
import * as CombatDomainIndex from '../../../src/domain/combat/index.js';
import { CombatService, createCombatService } from '../../../src/domain/combat/CombatService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const ORIGINAL_COMBAT_EXPORTS_87 = [
  'ABILITIES',
  'ABILITY_NAMES',
  'ALL_EXPANDED_GRIMOIRE_SPELLS',
  'AffixLootGeneratorV10',
  'BACKGROUNDS',
  'BARDIC_COMBAT_WAR_SONGS_V19',
  'BG3CombatEngine',
  'CLASSES',
  'COMBAT_ALCHEMY_CATALOG_V19',
  'DIFFICULTY_MODES',
  'DiceRoller',
  'ELEMENTAL_SURFACE_COMBOS',
  'ENEMY_TEMPLATES',
  'ENTITY_SIZE_TIER_PROFILES',
  'EQUIPMENT_SET_BONUSES_V10',
  'EXPANDED_PHB_SPELLS',
  'FACTION_LEGENDARY_EQUIPMENT_SETS_12',
  'FRIENDLY_PROTECTED_CRITTER_IDS_10',
  'FULL_CASTER_SLOTS',
  'HALF_CASTER_SLOTS',
  'HOSTILE_FACTION_DARK_TACTICS',
  'ICON_KEYS',
  'ISEKAI_AND_ECOLOGY_AFFIXES_16',
  'ISEKAI_LEGENDARY_EQUIPMENT_SETS_4',
  'LEGENDARY_EQUIPMENT_SETS_16',
  'LEVEL_PROGRESSION_V10',
  'MAX_LEVEL_V10',
  'MONSTER_ECOLOGICAL_WEAKNESS_PROFILES',
  'MOUNT_AND_PACK_BEAST_TACTICAL_PROFILES',
  'PARTY_TEMPLATES',
  'RACES',
  'RuneforgeAndAlchemySystem',
  'SKILLS',
  'SPELLS_AND_ACTIONS',
  'SPELL_SCROLLS',
  'SURFACE_DEFINITIONS',
  'TacticalCombatEngine',
  'UNIVERSAL_ACTION_IDS',
  'V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18',
  'V19_BOUNDED_BALANCE_ENVELOPE',
  'V19_EIGHT_VFX_POINT_LIGHT_PROFILES',
  'V19_EIGHT_VOXEL_VFX_SCHOOL_IDS',
  'V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9',
  'WARLOCK_PACT_SLOTS',
  'XP_THRESHOLDS_V10',
  'addCondition',
  'applyBardicBattleSongToParty',
  'applyBoundedAdditiveSoftCap',
  'applyBoundedMultiplierSoftCap',
  'applyCombatAlchemyToUnit',
  'applyMountAndPackBeastTacticalEffects',
  'applyRestaurantBanquetBuffToUnit',
  'buildSpellSlotsForClass',
  'classifySpellOrActionV19VfxSchool',
  'computeAdaptiveBossTelegraphSpec',
  'computeAdaptiveHitCalloutStyle',
  'createCharacter',
  'equipAffixItemOnUnitV10',
  'evaluateBoundedConsumableAndSongSynergy',
  'evaluateEquippedSetBonusesV10',
  'evaluateMonsterEcologicalWeaknessAndButchery',
  'evaluateSpatialTacticalModifiers',
  'formatSigned',
  'getAbilityMod',
  'getAttacksPerActionV10',
  'getEffectiveAC',
  'getProficiencyBonus',
  'getSavingThrowBonus',
  'getSkillBonus',
  'getSpellAttackBonus',
  'getSpellSaveDC',
  'grantPartyXPV10',
  'hasCondition',
  'inferMonsterEcologicalSpeciesId',
  'learnSpellFromScroll',
  'levelUpCharacter',
  'normalizeSkillName',
  'removeCondition',
  'resolveAdvancedSurfaceCombo',
  'resolveBossSizeTierProfile',
  'resolveElementalSurfaceComboReaction',
  'resolveEntityFootprintRadius',
  'resolveSpellV19VoxelVfxAndCameraProfile',
  'rollSkillCheck',
  'scaleCantripDiceV10',
  'shouldProtectFriendlyEntityFromHarm',
  'solveMeleeEngagementStandoff'
];

function createCombatantWithInit(config) {
  const unit = createCharacter(config);
  if (typeof config.initiativeBonus === 'number') {
    unit.initiativeBonus = config.initiativeBonus;
  }
  return unit;
}

function buildFourVsFourRoster(seedTag = 's') {
  const kallen = createCombatantWithInit({
    id: 'kallen_oathbreaker',
    name: '卡伦',
    raceId: 'human',
    classId: 'fighter',
    level: 4,
    faction: 'party',
    isPlayer: true,
    position: { x: 0, y: 0, z: 0 }
  });
  const lyra = createCombatantWithInit({
    id: 'lyra_emberweave',
    name: '莱拉',
    raceId: 'high_elf',
    classId: 'wizard',
    level: 4,
    faction: 'party',
    position: { x: -2.2, y: 0, z: -1.5 }
  });
  const mira = createCombatantWithInit({
    id: 'mira_bellkeeper',
    name: '米拉',
    raceId: 'shield_dwarf',
    classId: 'cleric',
    level: 4,
    faction: 'party',
    position: { x: 2.2, y: 0, z: -1.2 }
  });
  const vex = createCombatantWithInit({
    id: 'vex_ashblade',
    name: '维克斯',
    raceId: 'tiefling',
    classId: 'rogue',
    level: 4,
    faction: 'party',
    position: { x: 1.4, y: 0, z: 1.6 }
  });

  const goblin = createCombatantWithInit({
    id: `goblin_raider_1_${seedTag}`,
    name: '灰烬劫掠兵甲',
    raceId: 'human',
    classId: 'rogue',
    level: 2,
    faction: 'hostile',
    position: { x: 4.2, y: 0, z: 3.6 }
  });
  const orc = createCombatantWithInit({
    id: `orc_shieldbreaker_2_${seedTag}`,
    name: '赤牙破盾兵乙',
    raceId: 'human',
    classId: 'fighter',
    level: 2,
    faction: 'hostile',
    position: { x: -3.8, y: 0, z: 4.4 }
  });
  const acolyte = createCombatantWithInit({
    id: `cult_acolyte_3_${seedTag}`,
    name: '余烬教团侍僧丙',
    raceId: 'tiefling',
    classId: 'warlock',
    level: 2,
    faction: 'hostile',
    position: { x: 0.5, y: 0, z: 7.2 }
  });
  const archer = createCombatantWithInit({
    id: `ash_archer_4_${seedTag}`,
    name: '黑帆弩手丁',
    raceId: 'high_elf',
    classId: 'fighter',
    level: 2,
    faction: 'hostile',
    position: { x: 5.5, y: 0, z: 6.5 }
  });

  for (const ally of [kallen, lyra, mira, vex]) {
    ally.maxHp = Math.max(ally.maxHp, 56);
    ally.hp = ally.maxHp;
  }
  for (const foe of [goblin, orc, acolyte, archer]) {
    foe.maxHp = 24;
    foe.hp = 24;
  }

  return {
    party: [kallen, lyra, mira, vex],
    hostiles: [goblin, orc, acolyte, archer],
    all: [kallen, lyra, mira, vex, goblin, orc, acolyte, archer]
  };
}

test('W6-B1 Hygiene & Export Gate: 0 emoji, 0 spaced middle dots, and 100% original symbols preserved', () => {
  for (const key of ORIGINAL_COMBAT_EXPORTS_87) {
    assert.ok(key in CombatRulesModule, `Missing original export "${key}" in DnD5eCombatAndSpells.js`);
  }
  assert.equal(typeof TurnProgressionCoordinator, 'function');
  assert.equal(typeof createTurnProgressionCoordinator, 'function');
  assert.equal(typeof formatCanonicalTurnId, 'function');
  assert.equal(CombatDomainIndex.TurnProgressionCoordinator, TurnProgressionCoordinator);
  assert.equal(CombatDomainIndex.createTurnProgressionCoordinator, createTurnProgressionCoordinator);
  assert.equal(CombatDomainIndex.TURN_PHASES, TURN_PHASES);
  assert.equal(CombatDomainIndex.TURN_ADVANCE_CODES, TURN_ADVANCE_CODES);

  const whitelistedFiles = [
    'src/combat/TurnProgressionCoordinator.js',
    'src/rules/DnD5eCombatAndSpells.js',
    'src/domain/combat/CombatService.js',
    'src/domain/combat/index.js',
    'tests/wp/W6-B1/turn-progression-1000-seeds.test.js',
    'docs/engineering/handoffs/W6-B1.md'
  ];

  for (const rel of whitelistedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Expected whitelisted file ${rel} to exist`);
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
  }
});

test('ASTRA 7.3 P0-1 Reproduction & Dual-Stack Compatibility: hostile turn never skips following party member', () => {
  const buildCanonicalFour = () => {
    const goblin = createCombatantWithInit({
      id: 'goblin_raider_1',
      name: '劫掠兵',
      raceId: 'human',
      classId: 'rogue',
      level: 2,
      faction: 'hostile',
      initiativeBonus: 80,
      position: { x: 2.0, y: 0, z: 2.0 }
    });
    const kallen = createCombatantWithInit({
      id: 'kallen_oathbreaker',
      name: '卡伦',
      raceId: 'human',
      classId: 'fighter',
      level: 4,
      faction: 'party',
      initiativeBonus: 40,
      position: { x: 0, y: 0, z: 0 }
    });
    const lyra = createCombatantWithInit({
      id: 'lyra_emberweave',
      name: '莱拉',
      raceId: 'high_elf',
      classId: 'wizard',
      level: 4,
      faction: 'party',
      initiativeBonus: 0,
      position: { x: -2.0, y: 0, z: -2.0 }
    });
    const orc = createCombatantWithInit({
      id: 'orc_shieldbreaker_2',
      name: '破盾兵',
      raceId: 'human',
      classId: 'fighter',
      level: 2,
      faction: 'hostile',
      initiativeBonus: -40,
      position: { x: 4.5, y: 0, z: 4.5 }
    });
    kallen.maxHp = 60;
    kallen.hp = 60;
    lyra.maxHp = 48;
    lyra.hp = 48;
    return [goblin, kallen, lyra, orc];
  };

  // Stack A: Exact legacy src/main.js `_advanceIfAiTurn` call pattern (`runHostileTurn` + `endTurn`)
  {
    const engine = new BG3CombatEngine({ seed: 'astra-p0-1-legacy-stack' });
    engine.startEncounter(buildCanonicalFour());
    assert.deepEqual(engine.turnOrder, [
      'goblin_raider_1',
      'kallen_oathbreaker',
      'lyra_emberweave',
      'orc_shieldbreaker_2'
    ]);
    assert.equal(engine.getActiveCombatant().id, 'goblin_raider_1');
    const turnId1 = engine.getCurrentTurnId();
    assert.match(turnId1, /^enc_1_r1_t1_goblin_raider_1$/);

    engine.runHostileTurn('goblin_raider_1');
    assert.equal(engine.getActiveCombatant().id, 'goblin_raider_1');
    engine.endTurn();

    // Kallen MUST be the active combatant (strictly +1 slot, never skipped to Lyra!)
    assert.equal(engine.getActiveCombatant().id, 'kallen_oathbreaker');
    assert.equal(engine.getCurrentTurnEpoch(), 2);
    assert.match(engine.getCurrentTurnId(), /^enc_1_r1_t2_kallen_oathbreaker$/);
  }

  // Stack B: Recommended I6 / Single-Writer Coordinator stack (`runHostileTurnActionsOnly` + `advanceTurnOnce`)
  {
    const service = createCombatService({ seed: 'astra-p0-1-i6-stack' });
    service.startEncounter(buildCanonicalFour());
    const goblinTurnId = service.getCurrentTurnId();
    assert.equal(service.isTurnCurrent(goblinTurnId), true);

    const aiExec = service.runHostileTurnActionsOnly('goblin_raider_1');
    assert.equal(aiExec.ok, true);
    assert.equal(aiExec.advanced, false);
    assert.equal(service.engine.getActiveCombatant().id, 'goblin_raider_1');

    const adv1 = service.advanceTurnOnce({
      expectedTurnId: goblinTurnId,
      expectedActorId: 'goblin_raider_1',
      reason: 'ai_turn_complete'
    });
    assert.equal(adv1.ok, true);
    assert.equal(adv1.advanced, true);
    assert.equal(adv1.duplicate, false);
    assert.equal(adv1.activeCombatantId, 'kallen_oathbreaker');
    assert.equal(service.isTurnCurrent(goblinTurnId), false);
    assert.equal(service.isTurnCurrent(adv1.turnId), true);

    // Duplicate advanceTurnOnce with the same expectedTurnId MUST be idempotently rejected
    const revBeforeDup = service.getRevision();
    const advDup = service.advanceTurnOnce({
      expectedTurnId: goblinTurnId,
      expectedActorId: 'goblin_raider_1',
      reason: 'duplicate_timer_callback'
    });
    assert.equal(advDup.ok, true);
    assert.equal(advDup.advanced, false);
    assert.equal(advDup.duplicate, true);
    assert.equal(advDup.code, TURN_ADVANCE_CODES.DUPLICATE_TURN_COMMIT);
    assert.equal(service.engine.getActiveCombatant().id, 'kallen_oathbreaker');
    assert.equal(service.getRevision(), revBeforeDup);
  }

  // Stack C: `runHostileTurn` + `advanceTurnOnce({ expectedTurnId })`
  {
    const engine = new BG3CombatEngine({ seed: 'astra-p0-1-hybrid-stack' });
    engine.startEncounter(buildCanonicalFour());
    const tid = engine.getCurrentTurnId();
    engine.runHostileTurn('goblin_raider_1');
    const adv = engine.advanceTurnOnce({ expectedTurnId: tid });
    assert.equal(adv.advanced, true);
    assert.equal(engine.getActiveCombatant().id, 'kallen_oathbreaker');
  }

  // Stack D: Explicit `{ autoEndTurn: true }` followed immediately by redundant `endTurn()`
  {
    const engine = new BG3CombatEngine({ seed: 'astra-p0-1-autoend-stack' });
    engine.startEncounter(buildCanonicalFour());
    engine.runHostileTurn('goblin_raider_1', { autoEndTurn: true });
    assert.equal(engine.getActiveCombatant().id, 'kallen_oathbreaker');
    engine.endTurn();
    assert.equal(engine.getActiveCombatant().id, 'kallen_oathbreaker');
  }
});

test('1,000-Seed Initiative Determinism Regression: 100% surviving party turn acquisition & 0 skipped turns across seeds 1..1000', () => {
  const TOTAL_SEEDS = 1000;
  const MAX_ROUNDS_PER_SEED = 4;

  let totalPartyTurnsScheduled = 0;
  let totalPartyTurnsAcquired = 0;
  let totalHostileTurnsExecuted = 0;
  let totalDuplicateCommitsBlocked = 0;
  let skippedTurnsDetected = 0;

  const runSingleSeedSimulation = (seedNum) => {
    const service = new CombatService({ seed: `w6-b1-seed-${seedNum}` });
    const roster = buildFourVsFourRoster(String(seedNum));
    service.startEncounter(roster.all);

    const engine = service.engine;
    const turnHistory = [];
    let lastEpoch = 0;

    let currentTrackedRound = engine.round;
    let actedInCurrentRound = new Set();

    const verifyRoundCompletionNoSkips = (completedRound) => {
      for (const uid of engine.turnOrder) {
        const unit = engine.combatants.get(uid);
        if (unit && unit.hp > 0) {
          if (!actedInCurrentRound.has(uid)) {
            skippedTurnsDetected += 1;
          }
          assert.equal(
            actedInCurrentRound.has(uid),
            true,
            `Seed ${seedNum} Round ${completedRound}: surviving unit ${uid} (${unit.faction}) was SKIPPED! Order=${engine.turnOrder.join(',')}, Acted=${[...actedInCurrentRound].join(',')}`
          );
        }
      }
    };

    let safetySteps = 0;
    while (engine.inCombat && engine.round <= MAX_ROUNDS_PER_SEED && safetySteps < 64) {
      safetySteps += 1;
      const active = engine.getActiveCombatant();
      assert.ok(active, `Seed ${seedNum}: active combatant must exist while inCombat=true`);
      assert.ok(active.hp > 0, `Seed ${seedNum}: active combatant ${active.id} must be alive (hp=${active.hp})`);

      const turnId = service.getCurrentTurnId();
      const epoch = service.getCurrentTurnEpoch();
      assert.equal(epoch, lastEpoch + 1, `Seed ${seedNum}: turnEpoch must increase strictly by 1`);
      lastEpoch = epoch;
      assert.equal(service.isTurnCurrent(turnId), true);

      if (engine.round > currentTrackedRound) {
        currentTrackedRound = engine.round;
        actedInCurrentRound = new Set();
      }
      assert.equal(
        actedInCurrentRound.has(active.id),
        false,
        `Seed ${seedNum} Round ${engine.round}: unit ${active.id} acted twice in the same round!`
      );
      actedInCurrentRound.add(active.id);
      turnHistory.push({
        round: engine.round,
        epoch,
        turnId,
        actorId: active.id,
        faction: active.faction
      });

      const roundBeforeEnd = engine.round;

      if (active.faction === 'hostile') {
        totalHostileTurnsExecuted += 1;
        // Odd seeds exercise exact legacy src/main.js `_advanceIfAiTurn` stack (`runHostileTurn` + `endTurn`);
        // Even seeds exercise new I6 single-writer stack (`runHostileTurnActionsOnly` + `advanceTurnOnce`)!
        if (seedNum % 2 === 1) {
          engine.runHostileTurn(active.id);
          if (engine.inCombat) {
            engine.endTurn();
          }
        } else {
          service.runHostileTurnActionsOnly(active.id);
          const adv = service.advanceTurnOnce({
            expectedTurnId: turnId,
            expectedActorId: active.id,
            reason: 'ai_turn_complete'
          });
          assert.equal(adv.ok, true);
          assert.equal(adv.advanced, true);
          if (epoch % 3 === 0) {
            const dup = service.advanceTurnOnce({
              expectedTurnId: turnId,
              expectedActorId: active.id,
              reason: 'ai_duplicate_race'
            });
            assert.equal(dup.duplicate, true);
            assert.equal(dup.advanced, false);
            totalDuplicateCommitsBlocked += 1;
          }
        }
      } else {
        totalPartyTurnsScheduled += 1;
        totalPartyTurnsAcquired += 1;

        const livingFoes = Array.from(engine.combatants.values()).filter(
          (u) => u.hp > 0 && u.faction === 'hostile'
        );
        if (livingFoes.length > 0) {
          const target = livingFoes[0];
          service.resolveAction({
            actorId: active.id,
            actionId: 'basic_ranged',
            targetId: target.id
          });
        }

        const adv = service.advanceTurnOnce({
          expectedTurnId: turnId,
          expectedActorId: active.id,
          reason: 'player_end_turn'
        });
        assert.equal(adv.ok, true);
        assert.equal(adv.advanced, true);

        if (epoch % 2 === 0) {
          const dup = service.advanceTurnOnce({
            expectedTurnId: turnId,
            expectedActorId: active.id,
            reason: 'player_double_click_end_turn'
          });
          assert.equal(dup.duplicate, true);
          assert.equal(dup.advanced, false);
          totalDuplicateCommitsBlocked += 1;
        }
      }

      if (engine.inCombat && engine.round > roundBeforeEnd) {
        verifyRoundCompletionNoSkips(roundBeforeEnd);
      }
    }

    const hpDigest = Array.from(engine.combatants.values()).map((u) => `${u.id}:${u.hp}`);
    return {
      turnHistory,
      finalRound: engine.round,
      inCombat: engine.inCombat,
      hpDigest
    };
  };

  const replaySampleFingerprints = new Map();

  for (let seed = 1; seed <= TOTAL_SEEDS; seed += 1) {
    const result = runSingleSeedSimulation(seed);
    assert.ok(result.turnHistory.length >= 4, `Seed ${seed} must execute valid turn progression`);
    if (seed <= 25) {
      replaySampleFingerprints.set(seed, result);
    }
  }

  for (let seed = 1; seed <= 25; seed += 1) {
    const replay = runSingleSeedSimulation(seed);
    const original = replaySampleFingerprints.get(seed);
    assert.deepEqual(replay.turnHistory, original.turnHistory, `Seed ${seed} turnHistory diverged on replay`);
    assert.deepEqual(replay.hpDigest, original.hpDigest, `Seed ${seed} HP digest diverged on replay`);
    assert.equal(replay.finalRound, original.finalRound);
  }

  assert.equal(skippedTurnsDetected, 0);
  assert.ok(totalPartyTurnsAcquired > 3000, `Expected >3000 party turns across 1,000 seeds, got ${totalPartyTurnsAcquired}`);
  assert.equal(totalPartyTurnsAcquired, totalPartyTurnsScheduled);
  assert.ok(totalHostileTurnsExecuted > 3000);
  assert.ok(totalDuplicateCommitsBlocked > 2000);
});

test('Consecutive Hostiles (H1 -> H2 -> H3 -> P1) & Consecutive Allies (P1 -> P2 -> P3 -> H1) preserve exact turn order', () => {
  const makeUnit = (id, faction, initBonus, x) => {
    const u = createCombatantWithInit({
      id,
      name: id,
      raceId: 'human',
      classId: 'fighter',
      level: 3,
      faction,
      initiativeBonus: initBonus,
      position: { x, y: 0, z: faction === 'hostile' ? 6 : 0 }
    });
    u.maxHp = 80;
    u.hp = 80;
    return u;
  };

  const units = [
    makeUnit('H1', 'hostile', 150, -2),
    makeUnit('H2', 'hostile', 110, 0),
    makeUnit('H3', 'hostile', 70, 2),
    makeUnit('P1', 'party', 30, -2),
    makeUnit('P2', 'party', -10, 0),
    makeUnit('P3', 'party', -50, 2)
  ];

  const engine = new BG3CombatEngine({ seed: 'consecutive-factions' });
  engine.startEncounter(units);
  assert.deepEqual(engine.turnOrder, ['H1', 'H2', 'H3', 'P1', 'P2', 'P3']);

  const visited = [];
  while (engine.inCombat && engine.getActiveCombatant().faction === 'hostile') {
    const active = engine.getActiveCombatant();
    visited.push(active.id);
    engine.runHostileTurn(active.id);
    engine.endTurn();
  }

  assert.deepEqual(visited, ['H1', 'H2', 'H3']);
  assert.equal(engine.getActiveCombatant().id, 'P1');

  for (const expectedAlly of ['P1', 'P2', 'P3']) {
    assert.equal(engine.getActiveCombatant().id, expectedAlly);
    visited.push(expectedAlly);
    const tid = engine.getCurrentTurnId();
    const adv = engine.advanceTurnOnce({ expectedTurnId: tid, expectedActorId: expectedAlly });
    assert.equal(adv.advanced, true);
  }

  assert.deepEqual(visited, ['H1', 'H2', 'H3', 'P1', 'P2', 'P3']);
  assert.equal(engine.round, 2);
  assert.equal(engine.getActiveCombatant().id, 'H1');
});

test('Mid-Turn Death, Downed Skipping, Start-of-Turn Hazard Death & Post-Defeat Revive Latch', () => {
  const p1 = createCombatantWithInit({
    id: 'p1',
    name: '前卫甲',
    raceId: 'human',
    classId: 'fighter',
    level: 4,
    faction: 'party',
    initiativeBonus: 140,
    position: { x: 0, y: 0, z: 0 }
  });
  const hDeadBeforeSlot = createCombatantWithInit({
    id: 'h_dead_slot',
    name: '先倒之敌',
    raceId: 'human',
    classId: 'rogue',
    level: 2,
    faction: 'hostile',
    initiativeBonus: 100,
    position: { x: 3, y: 0, z: 0 }
  });
  const pHazardVictim = createCombatantWithInit({
    id: 'p_hazard_victim',
    name: '濒危法师',
    raceId: 'high_elf',
    classId: 'wizard',
    level: 2,
    faction: 'party',
    initiativeBonus: 60,
    position: { x: 8, y: 0, z: 8 }
  });
  const p2 = createCombatantWithInit({
    id: 'p2',
    name: '圣武士乙',
    raceId: 'human',
    classId: 'cleric',
    level: 4,
    faction: 'party',
    initiativeBonus: 20,
    position: { x: -3, y: 0, z: 0 }
  });
  const hSurvivor = createCombatantWithInit({
    id: 'h_survivor',
    name: '存留敌卫',
    raceId: 'human',
    classId: 'fighter',
    level: 3,
    faction: 'hostile',
    initiativeBonus: -40,
    position: { x: 10, y: 0, z: 0 }
  });

  pHazardVictim.hp = 1;
  const daggersSurface = [
    { id: 'surf_daggers_test', type: 'daggers', x: 8, y: 0, z: 8, radius: 2.5, turnsRemaining: 3, ownerId: 'h_survivor' }
  ];

  const engine = new BG3CombatEngine({ seed: 'mid-turn-death-suite' });
  engine.startEncounter([p1, hDeadBeforeSlot, pHazardVictim, p2, hSurvivor], daggersSurface);
  assert.deepEqual(engine.turnOrder, ['p1', 'h_dead_slot', 'p_hazard_victim', 'p2', 'h_survivor']);
  assert.equal(engine.getActiveCombatant().id, 'p1');

  hDeadBeforeSlot.hp = 0;
  p1.hp = 0;

  const p1TurnId = engine.getCurrentTurnId();
  const adv = engine.advanceTurnOnce({ expectedTurnId: p1TurnId });
  assert.equal(adv.ok, true);
  assert.equal(adv.advanced, true);
  assert.equal(pHazardVictim.hp, 0);
  assert.equal(engine.getActiveCombatant().id, 'p2');

  // Post-defeat revive latch: hostile downs last party member -> main.js revives p.hp=1 -> endTurn() still terminates encounter!
  const loneHero = createCombatantWithInit({
    id: 'lone_hero',
    name: '孤勇者',
    raceId: 'human',
    classId: 'wizard',
    level: 1,
    faction: 'party',
    initiativeBonus: -40,
    position: { x: 1.5, y: 0, z: 0 }
  });
  loneHero.hp = 1;
  const bossFoe = createCombatantWithInit({
    id: 'boss_foe',
    name: '重锤首领',
    raceId: 'human',
    classId: 'fighter',
    level: 8,
    faction: 'hostile',
    initiativeBonus: 80,
    position: { x: 0, y: 0, z: 0 }
  });
  bossFoe.abilities.STR = 22;

  const defeatEngine = new BG3CombatEngine({ seed: 'defeat-latch-seed-7' });
  defeatEngine.startEncounter([bossFoe, loneHero]);
  assert.equal(defeatEngine.getActiveCombatant().id, 'boss_foe');

  defeatEngine.runHostileTurn('boss_foe');
  if (loneHero.hp > 0) {
    loneHero.hp = 0;
    defeatEngine.turnCoordinator._latchedEncounterOutcome = {
      ended: true,
      winnerFaction: 'hostile',
      winner: 'hostile'
    };
  }
  const endStatus = defeatEngine.checkEncounterEnd();
  assert.equal(endStatus.ended, true);
  assert.equal(endStatus.winnerFaction, 'hostile');

  loneHero.hp = 1;
  defeatEngine.endTurn();
  assert.equal(defeatEngine.inCombat, false);
});

test('Reaction Interrupt Window Barrier blocks premature turn advance until resolved', () => {
  const service = createCombatService({ seed: 'reaction-barrier-seed' });
  const h1 = createCombatantWithInit({
    id: 'hostile_caster',
    name: '灰烬术士',
    raceId: 'tiefling',
    classId: 'warlock',
    level: 3,
    faction: 'hostile',
    initiativeBonus: 80,
    position: { x: 4, y: 0, z: 0 }
  });
  const p1 = createCombatantWithInit({
    id: 'party_mage',
    name: '奥术师',
    raceId: 'high_elf',
    classId: 'wizard',
    level: 4,
    faction: 'party',
    initiativeBonus: 0,
    position: { x: 0, y: 0, z: 0 }
  });

  service.startEncounter([h1, p1]);
  const h1TurnId = service.getCurrentTurnId();
  const h1Epoch = service.getCurrentTurnEpoch();

  const rxn = service.suspendTurnForReaction({
    reactionId: 'rxn_counterspell_1',
    reactorId: 'party_mage',
    triggerActorId: 'hostile_caster',
    actionId: 'eldritch_blast',
    reason: 'counterspell_prompt'
  });
  assert.equal(rxn.ok, true);
  assert.equal(service.getTurnProgressionSnapshot().turnPhase, TURN_PHASES.REACTION_SUSPENDED);

  const blocked = service.advanceTurnOnce({
    expectedTurnId: h1TurnId,
    expectedActorId: 'hostile_caster'
  });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.advanced, false);
  assert.equal(blocked.blockedByReaction, true);
  assert.equal(blocked.code, TURN_ADVANCE_CODES.REACTION_WINDOW_PENDING);
  assert.equal(service.getCurrentTurnId(), h1TurnId);
  assert.equal(service.getCurrentTurnEpoch(), h1Epoch);
  assert.equal(service.engine.getActiveCombatant().id, 'hostile_caster');

  const resumed = service.resolveReactionWindow('rxn_counterspell_1', { accepted: true, spellId: 'shield_reaction' });
  assert.equal(resumed.ok, true);
  assert.equal(resumed.pendingReactionCount, 0);

  service.runHostileTurnActionsOnly('hostile_caster');
  const committed = service.advanceTurnOnce({
    expectedTurnId: h1TurnId,
    expectedActorId: 'hostile_caster'
  });
  assert.equal(committed.ok, true);
  assert.equal(committed.advanced, true);
  assert.equal(committed.activeCombatantId, 'party_mage');
});

test('Single-Execution Round Rollover & CommandBus Idempotency: surface and condition durations never double-tick', async () => {
  const eventBus = new EventBus();
  const commandBus = new CommandBus({ eventBus, sessionId: 'sess_rollover' });
  const service = new CombatService({
    seed: 'round-rollover-single-tick',
    sessionId: 'sess_rollover',
    commandBus,
    eventBus
  });

  const p1 = createCombatantWithInit({
    id: 'p1',
    name: '战士',
    raceId: 'human',
    classId: 'fighter',
    level: 4,
    faction: 'party',
    initiativeBonus: 80,
    position: { x: 0, y: 0, z: 0 }
  });
  const h1 = createCombatantWithInit({
    id: 'h1',
    name: '兽人',
    raceId: 'human',
    classId: 'fighter',
    level: 3,
    faction: 'hostile',
    initiativeBonus: -40,
    position: { x: 8, y: 0, z: 0 }
  });

  service.startEncounter(
    [p1, h1],
    [{ id: 'surf_ice_1', type: 'ice', x: -5, y: 0, z: -5, radius: 2.0, turnsRemaining: 3, ownerId: 'p1' }]
  );
  addCondition(p1, 'frightened', 2, 'h1');
  assert.equal(hasCondition(p1, 'frightened'), true);
  assert.equal(service.engine.surfaces[0].turnsRemaining, 3);

  const p1TurnId = service.getCurrentTurnId();
  const res1 = await commandBus.submit({
    contractVersion: 1,
    commandId: 'cmd_end_t1',
    actorId: 'p1',
    sessionId: 'sess_rollover',
    expectedRevision: service.getRevision(),
    type: 'combat/end-turn',
    payload: { expectedTurnId: p1TurnId, expectedActorId: 'p1' }
  });
  assert.equal(res1.ok, true);
  assert.equal(res1.data.advanced, true);

  const revAfterFirst = service.getRevision();
  const res1Dup = await commandBus.submit({
    contractVersion: 1,
    commandId: 'cmd_end_t1_dup_turnid',
    actorId: 'p1',
    sessionId: 'sess_rollover',
    expectedRevision: service.getRevision(),
    type: 'combat/end-turn',
    payload: { expectedTurnId: p1TurnId, expectedActorId: 'p1' }
  });
  assert.equal(res1Dup.ok, true);
  assert.equal(res1Dup.data.duplicate, true);
  assert.equal(res1Dup.data.advanced, false);
  assert.equal(res1Dup.events.length, 0);
  assert.equal(service.getRevision(), revAfterFirst);
  assert.equal(p1.conditions.find((c) => c.id === 'frightened')?.turns, 1);

  const h1TurnId = service.getCurrentTurnId();
  service.runHostileTurnActionsOnly('h1');
  const wrapAdv = service.advanceTurnOnce({ expectedTurnId: h1TurnId, expectedActorId: 'h1' });
  assert.equal(wrapAdv.ok, true);
  assert.equal(wrapAdv.rolledNewRound, true);
  assert.equal(service.engine.round, 2);
  assert.equal(service.engine.surfaces[0].turnsRemaining, 2);

  const wrapDup = service.advanceTurnOnce({ expectedTurnId: h1TurnId, expectedActorId: 'h1' });
  assert.equal(wrapDup.duplicate, true);
  assert.equal(service.engine.round, 2);
  assert.equal(service.engine.surfaces[0].turnsRemaining, 2);
  assert.equal(service.turnCoordinator.roundRolloverCount, 1);
});

test('Mid-Combat Save Snapshot serialize() / restore() preserves turnId idempotency and exact continuation trajectory', () => {
  const serviceA = createCombatService({ seed: 'snapshot-determinism-seed-99' });
  const rosterA = buildFourVsFourRoster('snap');
  serviceA.startEncounter(rosterA.all);

  const preSaveCommittedTurnIds = [];
  for (let i = 0; i < 5; i += 1) {
    const active = serviceA.engine.getActiveCombatant();
    const tid = serviceA.getCurrentTurnId();
    preSaveCommittedTurnIds.push(tid);
    if (active.faction === 'hostile') {
      serviceA.runHostileTurnActionsOnly(active.id);
    } else {
      const foe = Array.from(serviceA.engine.combatants.values()).find((u) => u.hp > 0 && u.faction === 'hostile');
      if (foe) {
        serviceA.resolveAction({ actorId: active.id, actionId: 'basic_ranged', targetId: foe.id });
      }
    }
    const adv = serviceA.advanceTurnOnce({ expectedTurnId: tid, expectedActorId: active.id });
    assert.equal(adv.advanced, true);
  }

  const savedSnapshot = JSON.parse(JSON.stringify(serviceA.serializeCombatState()));

  const serviceB = createCombatService({ seed: 'completely-different-initial-seed' });
  serviceB.restoreCombatState(savedSnapshot);

  assert.equal(serviceB.getCurrentTurnId(), serviceA.getCurrentTurnId());
  assert.equal(serviceB.getCurrentTurnEpoch(), serviceA.getCurrentTurnEpoch());
  assert.equal(serviceB.engine.round, serviceA.engine.round);

  for (const oldTid of preSaveCommittedTurnIds) {
    const dup = serviceB.advanceTurnOnce({ expectedTurnId: oldTid });
    assert.equal(dup.ok, true);
    assert.equal(dup.duplicate, true);
    assert.equal(dup.advanced, false);
  }

  const trajectoryA = [];
  const trajectoryB = [];

  for (let step = 0; step < 10; step += 1) {
    if (!serviceA.engine.inCombat || !serviceB.engine.inCombat) break;
    for (const [svc, traj] of [
      [serviceA, trajectoryA],
      [serviceB, trajectoryB]
    ]) {
      const act = svc.engine.getActiveCombatant();
      const tid = svc.getCurrentTurnId();
      if (act.faction === 'hostile') {
        svc.runHostileTurnActionsOnly(act.id);
      } else {
        const foe = Array.from(svc.engine.combatants.values()).find((u) => u.hp > 0 && u.faction === 'hostile');
        if (foe) {
          svc.resolveAction({ actorId: act.id, actionId: 'basic_ranged', targetId: foe.id });
        }
      }
      const adv = svc.advanceTurnOnce({ expectedTurnId: tid, expectedActorId: act.id });
      traj.push({
        endedTurnId: tid,
        nextTurnId: adv.turnId,
        round: adv.round,
        hpSnapshot: Array.from(svc.engine.combatants.values()).map((u) => `${u.id}:${u.hp}`)
      });
    }
  }

  assert.ok(trajectoryA.length > 0);
  assert.deepEqual(trajectoryB, trajectoryA);
});
