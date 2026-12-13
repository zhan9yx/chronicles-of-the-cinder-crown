/**
 * @file tests/wp/WP-02-07/combat-quests-dialogue.test.js
 * Comprehensive unit & integration test suite for WP-02-07:
 *   1. CombatService & DnD5eCombatAndSpells unified meter budget + exact stop adjudication
 *   2. CombatActionResult budgets, spell slots, class resources, rollbacks, CommandBus idempotency
 *   3. QuestService closed-loop progression, 100x duplicate turn-in reward lock, save/restore
 *   4. DialogueSession pure command/event output, zero affinity exposure, and OTS camera solver
 *   5. Contract validators (validateCommandResult, validateDomainEvent, validateTextHygiene)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  validateCommandResult,
  validateDomainEvent,
  validateTextHygiene
} from '../../../src/contracts/validators.js';
import { CommandBus } from '../../../src/core/CommandBus.js';
import { EventBus } from '../../../src/core/EventBus.js';

import * as CombatRulesModule from '../../../src/rules/DnD5eCombatAndSpells.js';
import {
  createCharacter,
  addCondition,
  metersToTacticalFeet,
  metersToTacticalCells,
  tacticalFeetToMeters,
  tacticalCellsToMeters
} from '../../../src/rules/DnD5eCombatAndSpells.js';

import * as DialogueDirectorModule from '../../../src/systems/InteractiveNpcDialogueDirector.js';
import {
  InteractiveNpcDialogueDirector,
  computeDialogueOverShoulderCameraPose,
  DIALOGUE_TOPIC_CHIP_IDS
} from '../../../src/systems/InteractiveNpcDialogueDirector.js';

import { CombatService } from '../../../src/domain/combat/index.js';
import {
  QuestService,
  DialogueSession,
  assertZeroAffinityExposure
} from '../../../src/domain/quests/index.js';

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

const ORIGINAL_DIALOGUE_EXPORTS_13 = [
  'DIALOGUE_GIFT_CATALOG',
  'DIALOGUE_TOPIC_CHIP_IDS',
  'INTERACTIVE_OCCUPATION_DIALOGUE_PROFILES',
  'InteractiveNpcDialogueDirector',
  'PLAYER_FASHION_ATTIRE_TAGS',
  'SIX_DIALOGUE_TOPIC_CHIPS',
  'V19_FOURTEEN_SPECIALIST_ROLE_IDS',
  'composeContextAwareOpeningPerceptions',
  'computeDialogueOverShoulderCameraPose',
  'default',
  'describeEquippedFashionSocialImpression',
  'orientNpcAndPauseWorkForDialogue',
  'verifyUiPayloadZeroAffinityLeak'
];

test('WP-02-07 Hygiene & Export Gate: 100% original exports preserved, zero emoji, zero spaced middle dots', () => {
  for (const key of ORIGINAL_COMBAT_EXPORTS_87) {
    assert.ok(key in CombatRulesModule, `Missing original export "${key}" in DnD5eCombatAndSpells.js`);
  }
  for (const key of ORIGINAL_DIALOGUE_EXPORTS_13) {
    assert.ok(
      key in DialogueDirectorModule,
      `Missing original export "${key}" in InteractiveNpcDialogueDirector.js`
    );
  }

  assert.equal(CombatService.name, 'CombatService');
  assert.equal(QuestService.name, 'QuestService');
  assert.equal(DialogueSession.name, 'DialogueSession');

  const ownedFiles = [
    'src/rules/DnD5eCombatAndSpells.js',
    'src/systems/InteractiveNpcDialogueDirector.js',
    'src/domain/combat/CombatService.js',
    'src/domain/combat/index.js',
    'src/domain/quests/QuestService.js',
    'src/domain/quests/DialogueSession.js',
    'src/domain/quests/index.js',
    'tests/wp/WP-02-07/combat-quests-dialogue.test.js',
    'docs/engineering/handoffs/WP-02-07.md'
  ];

  for (const rel of ownedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene failed in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
  }
});

test('Unified Movement Budget Contract: moveRemainingMeters, legacy aliases, difficult terrain 2x, and feet/cell conversions stay 100% aligned', () => {
  const human = createCharacter({
    id: 'pc_fighter',
    name: '洛伦',
    raceId: 'human',
    classId: 'fighter',
    level: 3,
    position: { x: 0, y: 0, z: 0, floorId: 1 }
  });
  const dwarf = createCharacter({
    id: 'pc_dwarf',
    name: '托尔金',
    raceId: 'shield_dwarf',
    classId: 'cleric',
    level: 3,
    position: { x: 20, y: 0, z: 0 }
  });

  // Exact D&D 5e scale: 9.0m = 30ft = 6 cells; 7.5m = 25ft = 5 cells
  assert.equal(human.moveRemainingMeters, 9.0);
  assert.equal(human.moveRemaining, 9.0);
  assert.equal(human.remainingMovement, 9.0);
  assert.equal(human.moveBudget, 9.0);
  assert.equal(human.moveRemainingFeet, 30);
  assert.equal(human.moveRemainingCells, 6);
  assert.equal(human.floorId, 1);

  assert.equal(dwarf.moveRemainingMeters, 7.5);
  assert.equal(dwarf.moveRemainingFeet, 25);
  assert.equal(dwarf.moveRemainingCells, 5);
  assert.equal(metersToTacticalFeet(4.5), 15);
  assert.equal(tacticalFeetToMeters(15), 4.5);
  assert.equal(metersToTacticalCells(4.5), 3);
  assert.equal(tacticalCellsToMeters(3), 4.5);

  const service = new CombatService({
    seed: 'wp0207-budget-sync',
    enforceTurnOrder: false,
    isDifficultTerrainAt: (x, _z) => x < 0
  });
  service.startEncounter([human, dwarf]);

  // Normal terrain 5.0m move -> costs 5.0m, leaves 4.0m
  const moveRes = service.move({
    actorId: 'pc_fighter',
    targetPos: { x: 3.0, y: 0, z: 4.0 },
    floorId: 1
  });

  assert.equal(moveRes.ok, true);
  assert.equal(moveRes.movedMeters, 5.0);
  assert.equal(moveRes.moveCostMeters, 5.0);
  assert.equal(moveRes.difficultTerrain, false);
  assert.equal(moveRes.floorId, 1);
  assert.equal(moveRes.moveRemainingMeters, 4.0);

  // Every alias on the live unit and budget snapshot must match 4.0m
  assert.equal(human.moveRemainingMeters, 4.0);
  assert.equal(human.moveRemaining, 4.0);
  assert.equal(human.remainingMovement, 4.0);
  assert.equal(human.moveBudget, 4.0);
  assert.equal(service.getBudgetSnapshot('pc_fighter').moveRemainingMeters, 4.0);

  // Difficult terrain (x < 0): moving from (3, 0, 4) to (-1, 0, 4) = 4.0m distance, 8.0m 2x cost -> rejected (4.0m left)
  const diffFail = service.move({
    actorId: 'pc_fighter',
    targetPos: { x: -1.0, y: 0, z: 4.0 }
  });
  assert.equal(diffFail.ok, false);
  assert.equal(diffFail.code, 'INSUFFICIENT_MOVEMENT');
  assert.equal(diffFail.requiredMoveCostMeters, 8.0);
  assert.deepEqual(diffFail.position, { x: 3.0, y: 0, z: 4.0 });

  // Clamped move (clampToBudget: true) stops cleanly within remaining 4.0m budget
  const clampedRes = service.move({
    actorId: 'pc_fighter',
    targetPos: { x: 3.0, y: 0, z: 14.0 },
    clampToBudget: true
  });
  assert.equal(clampedRes.ok, true);
  assert.equal(clampedRes.movedMeters, 4.0);
  assert.equal(clampedRes.moveRemainingMeters, 0);
  assert.deepEqual(clampedRes.position, { x: 3.0, y: 0, z: 8.0 });

  for (const ev of moveRes.events) {
    assert.equal(validateDomainEvent(ev).ok, true);
  }
});

test('CombatService.move(): insufficient budget, obstacle block, elevation/incapacitated checks, and OA knockdown stop at exact authoritative coordinates', async () => {
  const eventBus = new EventBus({ sessionId: 'sess_combat_move', strictValidation: true });
  const commandBus = new CommandBus({ eventBus, sessionId: 'sess_combat_move' });

  const hero = createCharacter({
    id: 'hero_1',
    name: '艾莉娅',
    faction: 'party',
    raceId: 'human',
    classId: 'wizard',
    level: 2,
    position: { x: 0, y: 0, z: 0, floorId: 2 }
  });
  hero.abilities.DEX = 20;

  const sentinel = createCharacter({
    id: 'foe_sentinel',
    name: '黑曜重甲卫',
    faction: 'hostile',
    raceId: 'human',
    classId: 'fighter',
    level: 5,
    position: { x: 1.2, y: 0, z: 0, floorId: 2 }
  });
  sentinel.abilities.STR = 20;
  sentinel.abilities.DEX = 8;
  sentinel.meleeWeapon = {
    name: '黑曜战戟',
    damageDice: '3d10+8',
    ability: 'STR',
    attackBonus: 12,
    damageType: 'Slashing',
    range: 1.8
  };

  const service = new CombatService({
    seed: 'wp0207-move-stop-seed-1',
    commandBus,
    eventBus,
    sessionId: 'sess_combat_move',
    enforceTurnOrder: true,
    getFloorIdAt: (_x, _y, _z, fallback) => fallback
  });
  service.startEncounter([hero, sentinel]);

  if (service.engine.getActiveCombatant()?.id !== 'hero_1') {
    service.endTurn();
  }
  assert.equal(service.engine.getActiveCombatant()?.id, 'hero_1');

  // 1. Out-of-turn move by sentinel MUST fail with NOT_ACTORS_TURN and zero position change
  const wrongTurn = service.move({
    actorId: 'foe_sentinel',
    targetPos: { x: 5.0, y: 0, z: 0 }
  });
  assert.equal(wrongTurn.ok, false);
  assert.equal(wrongTurn.code, 'NOT_ACTORS_TURN');
  assert.deepEqual(wrongTurn.position, { x: 1.2, y: 0, z: 0 });
  assert.equal(wrongTurn.floorId, 2);
  assert.deepEqual(sentinel.position, { x: 1.2, y: 0, z: 0 });

  // 2. Elevation exceeded (> 1.3m) MUST fail with ELEVATION_EXCEEDED and zero position change
  const cliffFail = service.move({
    actorId: 'hero_1',
    targetPos: { x: -2.0, y: 2.5, z: 0 }
  });
  assert.equal(cliffFail.ok, false);
  assert.equal(cliffFail.code, 'ELEVATION_EXCEEDED');
  assert.deepEqual(cliffFail.position, { x: 0, y: 0, z: 0 });

  // 3. Insufficient movement (requesting 14.0m with 9.0m budget) MUST fail and keep actor at (0,0,0)
  const revBeforeFail = service.getRevision();
  const overBudget = service.move({
    actorId: 'hero_1',
    targetPos: { x: -14.0, y: 0, z: 0 }
  });
  assert.equal(overBudget.ok, false);
  assert.equal(overBudget.code, 'INSUFFICIENT_MOVEMENT');
  assert.equal(overBudget.moveRemainingMeters, 9.0);
  assert.ok(overBudget.requiredMoveCostMeters > 9.0);
  assert.deepEqual(overBudget.position, { x: 0, y: 0, z: 0 });
  assert.equal(overBudget.floorId, 2);
  assert.deepEqual(hero.position, { x: 0, y: 0, z: 0 });
  assert.equal(service.getRevision(), revBeforeFail);

  const failedCmdEnvelope = await service.submitMoveCommand({
    commandId: 'cmd_move_overbudget_1',
    actorId: 'hero_1',
    targetPos: { x: -14.0, y: 0, z: 0 }
  });
  assert.equal(failedCmdEnvelope.ok, false);
  assert.equal(failedCmdEnvelope.code, 'INSUFFICIENT_MOVEMENT');
  assert.equal(failedCmdEnvelope.events.length, 0);
  assert.equal(validateCommandResult(failedCmdEnvelope).ok, true);

  // 4. Blocked path (wall AABB & spatialWorld sweepCapsule) MUST fail with PATH_BLOCKED and keep actor at (0,0,0)
  const wallBox = [{ minX: -2.6, maxX: -2.0, minY: -1, maxY: 4, minZ: -4, maxZ: 4 }];
  const blockedMove = service.move({
    actorId: 'hero_1',
    targetPos: { x: -5.0, y: 0, z: 0 },
    wallColliders: wallBox
  });
  assert.equal(blockedMove.ok, false);
  assert.equal(blockedMove.code, 'PATH_BLOCKED');
  assert.deepEqual(blockedMove.position, { x: 0, y: 0, z: 0 });
  assert.equal(blockedMove.floorId, 2);
  assert.equal(blockedMove.moveRemainingMeters, 9.0);
  assert.deepEqual(hero.position, { x: 0, y: 0, z: 0 });

  const capsuleBlocked = service.move({
    actorId: 'hero_1',
    targetPos: { x: -4.0, y: 0, z: 0 },
    spatialWorld: {
      sweepCapsule() {
        return { toi: 0.42, startedPenetrating: false, floorId: 2 };
      }
    }
  });
  assert.equal(capsuleBlocked.ok, false);
  assert.equal(capsuleBlocked.code, 'PATH_BLOCKED');
  assert.deepEqual(hero.position, { x: 0, y: 0, z: 0 });

  // 5. Opportunity Attack knockdown: hero has 4 HP and tries to flee to (0, 0, 7.0) without Disengage
  hero.hp = 4;
  const fleeRes = service.move({
    commandId: 'cmd_move_oa_downed',
    actorId: 'hero_1',
    targetPos: { x: 0, y: 0, z: 7.0 }
  });

  assert.equal(fleeRes.ok, true);
  assert.equal(fleeRes.interruptedByDowned, true);
  assert.equal(fleeRes.opportunityCount, 1);
  assert.equal(fleeRes.opportunityResults.length, 1);
  assert.equal(fleeRes.opportunityResults[0].attackerId, 'foe_sentinel');
  assert.equal(fleeRes.opportunityResults[0].hit, true);
  assert.ok(fleeRes.opportunityResults[0].damage >= 4);
  assert.equal(typeof fleeRes.opportunityResults[0].damageType, 'string');

  // Authoritative stop coordinate MUST be intercepted at threat exit (z < 3.5), NEVER reaching target z = 7.0!
  assert.ok(
    fleeRes.position.z < 3.5,
    `Downed combatant must stop at OA threat boundary, got z=${fleeRes.position.z}`
  );
  assert.deepEqual(
    {
      x: Number(hero.position.x.toFixed(4)),
      y: Number(hero.position.y.toFixed(4)),
      z: Number(hero.position.z.toFixed(4))
    },
    fleeRes.position
  );
  assert.equal(fleeRes.floorId, 2);
  assert.equal(fleeRes.moveRemainingMeters, 0);
  assert.equal(hero.moveRemainingMeters, 0);
  assert.equal(hero.remainingMovement, 0);
  assert.equal(service.getBudgetSnapshot('hero_1').moveRemainingMeters, 0);

  // Subsequent move attempt while downed MUST fail with ACTOR_INCAPACITATED at exact downed coordinate
  const downedMoveAttempt = service.move({
    actorId: 'hero_1',
    targetPos: { x: 0, y: 0, z: 8.0 }
  });
  assert.equal(downedMoveAttempt.ok, false);
  assert.equal(downedMoveAttempt.code, 'ACTOR_INCAPACITATED');
  assert.deepEqual(downedMoveAttempt.position, fleeRes.position);
});

test('CombatService.resolveAction() & CommandBus: spell slots, class resources, immunities, rollbacks, and 50x commandId idempotency', async () => {
  const eventBus = new EventBus({ sessionId: 'sess_combat_action', strictValidation: true });
  const commandBus = new CommandBus({ eventBus, sessionId: 'sess_combat_action' });

  const wizard = createCharacter({
    id: 'pc_wiz',
    name: '塞拉斯',
    faction: 'party',
    raceId: 'high_elf',
    classId: 'wizard',
    level: 5,
    position: { x: 0, y: 0, z: 0 }
  });
  wizard.abilities.DEX = 18;

  const fighter = createCharacter({
    id: 'pc_ftr',
    name: '雷恩',
    faction: 'party',
    raceId: 'human',
    classId: 'fighter',
    level: 3,
    position: { x: 2.0, y: 0, z: 0 }
  });
  fighter.abilities.DEX = 14;

  const orc = createCharacter({
    id: 'enemy_orc_1',
    name: '赤牙掠袭者',
    faction: 'hostile',
    raceId: 'tiefling', // innate Fire resistance!
    classId: 'fighter',
    level: 3,
    position: { x: 8.0, y: 0, z: 0 }
  });
  orc.abilities.DEX = 8;
  orc.maxHp = 80;
  orc.hp = 80;

  const service = new CombatService({
    seed: 'wp0207-action-idempotency',
    commandBus,
    eventBus,
    sessionId: 'sess_combat_action',
    enforceTurnOrder: true
  });
  service.startEncounter([wizard, fighter, orc]);
  while (service.engine.getActiveCombatant()?.id !== 'pc_wiz') {
    service.endTurn();
  }

  const initialLv3Slots = wizard.spellSlots[3];
  assert.equal(initialLv3Slots, 2);

  let emittedCombatEvents = 0;
  eventBus.subscribeAll((ev) => {
    if (ev.category === 'combat') emittedCombatEvents += 1;
  }, 'test_spy');

  // 1. Unknown action & Out-of-range action MUST fail atomically without consuming spell slots or action
  const unknownRes = service.resolveAction({
    actorId: 'pc_wiz',
    actionId: 'non_existent_spell_xyz'
  });
  assert.equal(unknownRes.ok, false);
  assert.equal(unknownRes.code, 'UNKNOWN_ACTION');
  assert.equal(unknownRes.events.length, 0);

  const outOfRangeRes = service.resolveAction({
    actorId: 'pc_wiz',
    actionId: 'burning_hands',
    targetId: 'enemy_orc_1',
    targetPoint: { x: 40, y: 0, z: 0 }
  });
  assert.equal(outOfRangeRes.ok, false);
  assert.equal(outOfRangeRes.code, 'TARGET_OUT_OF_RANGE');
  assert.equal(outOfRangeRes.events.length, 0);
  assert.equal(outOfRangeRes.budgetAfter.actionsRemaining, 1);
  assert.equal(wizard.spellSlots[1], 4);
  assert.equal(emittedCombatEvents, 0);

  // 2. Line-of-sight blocked action MUST fail with NO_LINE_OF_SIGHT and zero slot deduction
  const noLosRes = service.resolveAction({
    actorId: 'pc_wiz',
    actionId: 'magic_missile',
    targetId: 'enemy_orc_1',
    hasLineOfSightFn: () => false
  });
  assert.equal(noLosRes.ok, false);
  assert.equal(noLosRes.code, 'NO_LINE_OF_SIGHT');
  assert.equal(noLosRes.events.length, 0);
  assert.equal(wizard.spellSlots[1], 4);
  assert.equal(wizard.action, 1);

  // 3. Submit Lv.3 Fireball via CommandBus 50 times with IDENTICAL commandId (concurrent + sequential)
  const fireballCommand = {
    contractVersion: CONTRACT_VERSION,
    commandId: 'cmd_cast_fireball_unique_001',
    actorId: 'pc_wiz',
    sessionId: 'sess_combat_action',
    expectedRevision: commandBus.getRevision(),
    type: 'combat/resolve-action',
    payload: {
      actorId: 'pc_wiz',
      actionId: 'fireball',
      targetPoint: { x: 8.0, y: 0, z: 0 }
    }
  };

  const concurrentResults = await Promise.all(
    Array.from({ length: 25 }, () => commandBus.submit(fireballCommand))
  );
  for (let i = 0; i < 25; i += 1) {
    const seqRes = await commandBus.submit(fireballCommand);
    concurrentResults.push(seqRes);
  }
  const directReplay = service.resolveAction(fireballCommand);

  const hpAfterFirstCast = orc.hp;
  assert.ok(hpAfterFirstCast < 80, 'Fireball must deal damage once');
  assert.equal(wizard.spellSlots[3], initialLv3Slots - 1, 'Lv.3 spell slot deducted strictly ONCE');
  assert.equal(wizard.action, 0, 'Standard action deducted strictly ONCE');

  for (const cmdRes of concurrentResults) {
    assert.equal(validateCommandResult(cmdRes).ok, true);
    assert.equal(cmdRes.ok, true);
    assert.equal(cmdRes.data.consumedSpellSlotLevel, 3);
    assert.equal(cmdRes.data.actionCost, 'action');
    assert.equal(cmdRes.data.budgetAfter.actionsRemaining, 0);
    assert.ok(cmdRes.data.damageRolls.length >= 1);
    assert.equal(cmdRes.data.damageRolls[0].damageType, 'Fire');
    assert.equal(cmdRes.data.damageRolls[0].resisted, true);
    assert.ok(cmdRes.data.savingThrows.length >= 1);
    assert.equal(cmdRes.data.savingThrows[0].targetId, 'enemy_orc_1');
    assert.equal(cmdRes.data.savingThrows[0].ability, 'DEX');
  }
  assert.equal(directReplay.committedRevision, concurrentResults[0].committedRevision);
  assert.equal(orc.hp, hpAfterFirstCast, 'Zero secondary HP deduction on duplicate commandId');

  // 4. Attempting a second action with a NEW commandId when actionsRemaining === 0 fails cleanly
  const noActionCmdRes = await commandBus.submit({
    contractVersion: CONTRACT_VERSION,
    commandId: 'cmd_cast_fireball_002',
    actorId: 'pc_wiz',
    sessionId: 'sess_combat_action',
    expectedRevision: commandBus.getRevision(),
    type: 'combat/resolve-action',
    payload: {
      actorId: 'pc_wiz',
      actionId: 'fireball',
      targetPoint: { x: 8.0, y: 0, z: 0 }
    }
  });
  assert.equal(validateCommandResult(noActionCmdRes).ok, true);
  assert.equal(noActionCmdRes.ok, false);
  assert.equal(noActionCmdRes.code, 'ACTION_UNAVAILABLE');
  assert.equal(noActionCmdRes.events.length, 0);
  assert.equal(wizard.spellSlots[3], initialLv3Slots - 1, 'Failed action must not deduct spell slot');

  // 5. Advance to Fighter turn and verify bonus action + classResource (Second Wind) deduction
  while (service.engine.getActiveCombatant()?.id !== 'pc_ftr') {
    service.endTurn();
  }
  fighter.hp = Math.max(1, fighter.maxHp - 8);
  const swRes = service.resolveAction({
    actorId: 'pc_ftr',
    actionId: 'act_second_wind'
  });
  assert.equal(swRes.ok, true);
  assert.equal(swRes.actionCost, 'bonus');
  assert.ok(swRes.totalHealing > 0);
  assert.equal(swRes.consumedResourceKey, 'secondWindCharges');
  assert.equal(swRes.consumedResourceAmount, 1);
  assert.equal(swRes.budgetAfter.bonusActionsRemaining, 0);

  eventBus.dispose();
  commandBus.dispose();
  service.dispose();
});

test('QuestService Closed Loop: accept -> combat/pickup/reach/talk progression -> 100x idempotent reward lock -> serialize/restore', async () => {
  const eventBus = new EventBus({ sessionId: 'sess_quest_loop', strictValidation: true });
  const commandBus = new CommandBus({ eventBus, sessionId: 'sess_quest_loop' });

  let rewardDispatchCalls = 0;
  let totalDispatchedGoldGp = 0;
  let totalDispatchedItems = 0;

  const questDef = {
    id: 'quest_ironthorn_ledger_purge',
    title: '清剿铁荆棘私铸暗哨',
    turnInNpcId: 'npc_warden_haldor',
    rewards: {
      goldGp: 120,
      xp: 350,
      items: [{ id: 'seal_silverwatch_commendation', quantity: 1 }],
      worldFlags: ['ironthorn_outpost_purged']
    },
    stages: [
      {
        id: 'stage_1_clear_and_recover',
        title: '击溃私铸护卫并夺回冷铁账册',
        nextStageId: 'stage_2_report_to_keep',
        objectives: [
          {
            id: 'obj_slay_smugglers',
            type: 'kill',
            targetId: 'smuggler_guard',
            requiredCount: 2,
            description: '击败私铸护卫'
          },
          {
            id: 'obj_pickup_ledger',
            type: 'pickup',
            targetId: 'item_coldiron_secret_ledger',
            requiredCount: 1,
            description: '拾取冷铁密账'
          }
        ]
      },
      {
        id: 'stage_2_report_to_keep',
        title: '抵达白银军塞并向哈尔多军曹复命',
        nextStageId: null,
        objectives: [
          {
            id: 'obj_reach_keep',
            type: 'reach',
            targetId: 'zone_silverwatch_keep',
            requiredCount: 1,
            description: '抵达白银守望军塞'
          },
          {
            id: 'obj_talk_warden',
            type: 'talk',
            targetId: 'npc_warden_haldor',
            requiredCount: 1,
            description: '与哈尔多军曹交谈呈交账册'
          }
        ]
      }
    ]
  };

  const questService = new QuestService({
    quests: [questDef],
    commandBus,
    eventBus,
    sessionId: 'sess_quest_loop',
    onDispatchRewardSettlement: (settlement) => {
      rewardDispatchCalls += 1;
      totalDispatchedGoldGp += settlement.rewards.goldGp;
      totalDispatchedItems += settlement.rewards.items.reduce((acc, it) => acc + it.quantity, 0);
    }
  });

  let rewardClaimedEventsOnBus = 0;
  eventBus.subscribe('quest/reward_claimed', () => {
    rewardClaimedEventsOnBus += 1;
  }, 'quest_test_spy');

  // 1. Accept quest via CommandBus
  const acceptRes = await commandBus.submit({
    contractVersion: CONTRACT_VERSION,
    commandId: 'cmd_q_accept_1',
    actorId: 'player',
    sessionId: 'sess_quest_loop',
    expectedRevision: 0,
    type: 'quest/accept',
    payload: { questId: 'quest_ironthorn_ledger_purge' }
  });
  assert.equal(validateCommandResult(acceptRes).ok, true);
  assert.equal(acceptRes.ok, true);
  assert.equal(questService.getQuestState('quest_ironthorn_ledger_purge').status, 'ACTIVE');

  // Premature turn-in MUST fail with OBJECTIVES_INCOMPLETE
  const prematureRes = questService.turnInAndClaimReward({
    commandId: 'cmd_q_premature',
    questId: 'quest_ironthorn_ledger_purge',
    npcId: 'npc_warden_haldor'
  });
  assert.equal(validateCommandResult(prematureRes).ok, true);
  assert.equal(prematureRes.ok, false);
  assert.equal(prematureRes.code, 'OBJECTIVES_INCOMPLETE');
  assert.equal(prematureRes.events.length, 0);

  // 2. Kill #1 comes live from CombatService defeating an enemy on the shared EventBus!
  const paladin = createCharacter({
    id: 'pc_paladin',
    name: '凯厄斯',
    faction: 'party',
    classId: 'fighter',
    level: 6,
    position: { x: 0, y: 0, z: 0 }
  });
  paladin.abilities.STR = 20;
  paladin.meleeWeapon.attackBonus = 15;
  paladin.meleeWeapon.damageDice = '4d10+10';

  const smuggler1 = createCharacter({
    id: 'smuggler_unit_1',
    name: '私铸护卫甲',
    faction: 'hostile',
    classId: 'rogue',
    level: 1,
    position: { x: 1.5, y: 0, z: 0 }
  });
  smuggler1.archetypeId = 'smuggler_guard';
  smuggler1.hp = 5;

  const combatService = new CombatService({
    seed: 'wp0207-quest-combat-kill',
    eventBus,
    sessionId: 'sess_quest_loop',
    enforceTurnOrder: false
  });
  combatService.startEncounter([paladin, smuggler1]);
  const lethalStrike = combatService.resolveAction({
    actorId: 'pc_paladin',
    actionId: 'basic_melee',
    targetId: 'smuggler_unit_1'
  });
  assert.equal(lethalStrike.ok, true);
  assert.equal(smuggler1.hp, 0);

  let qState = questService.getQuestState('quest_ironthorn_ledger_purge');
  assert.equal(
    qState.objectivesByStage.stage_1_clear_and_recover.obj_slay_smugglers.currentCount,
    1
  );

  // Mid-progress snapshot round-trip test
  const midSnapshot = questService.serialize();
  const restoredMidService = new QuestService({ quests: [questDef], sessionId: 'sess_restored_mid' });
  restoredMidService.restore(midSnapshot);
  assert.equal(
    restoredMidService.getQuestState('quest_ironthorn_ledger_purge').objectivesByStage
      .stage_1_clear_and_recover.obj_slay_smugglers.currentCount,
    1
  );

  // Kill #2 + duplicate eventId check + Pickup ledger -> advances to stage_2_report_to_keep!
  const kill2Evt = {
    eventId: 'evt_kill_smuggler_2',
    type: 'combat/unit_defeated',
    payload: { archetypeId: 'smuggler_guard' }
  };
  questService.applyEvent(kill2Evt);
  questService.applyEvent(kill2Evt);

  const pickupRes = questService.applyEvent({
    eventId: 'evt_pickup_ledger_1',
    type: 'inventory/item_added',
    payload: { itemId: 'item_coldiron_secret_ledger', quantity: 1 }
  });
  assert.equal(validateCommandResult(pickupRes).ok, true);
  assert.equal(pickupRes.data.stageTransitions.length, 1);
  assert.equal(pickupRes.data.stageTransitions[0].toStageId, 'stage_2_report_to_keep');

  // Stage 2: Reach keep + Talk to Warden Haldor -> status becomes READY_TO_TURN_IN
  questService.applyEvent({
    eventId: 'evt_reach_keep',
    type: 'spatial/entered_zone',
    payload: { zoneId: 'zone_silverwatch_keep' }
  });
  const talkRes = questService.applyEvent({
    eventId: 'evt_talk_warden',
    type: 'dialogue/choice_selected',
    payload: { npcId: 'npc_warden_haldor', choiceId: 'hand_over_ledger' }
  });
  assert.equal(validateCommandResult(talkRes).ok, true);
  qState = questService.getQuestState('quest_ironthorn_ledger_purge');
  assert.equal(qState.status, 'READY_TO_TURN_IN');

  // 3. Submit turnInAndClaimReward 100 times (50 same commandId + 50 distinct commandIds)
  const firstClaimCmd = {
    contractVersion: CONTRACT_VERSION,
    commandId: 'cmd_turnin_ledger_001',
    actorId: 'player',
    sessionId: 'sess_quest_loop',
    expectedRevision: commandBus.getRevision(),
    type: 'quest/turn-in',
    payload: {
      questId: 'quest_ironthorn_ledger_purge',
      npcId: 'npc_warden_haldor'
    }
  };

  for (let i = 0; i < 50; i += 1) {
    const sameIdRes = await commandBus.submit(firstClaimCmd);
    assert.equal(validateCommandResult(sameIdRes).ok, true);
    assert.equal(sameIdRes.ok, true);
    assert.equal(sameIdRes.data.rewards.goldGp, 120);
  }

  for (let i = 2; i <= 51; i += 1) {
    const distinctIdRes = await commandBus.submit({
      contractVersion: CONTRACT_VERSION,
      commandId: `cmd_turnin_ledger_retry_${i}`,
      actorId: 'player',
      sessionId: 'sess_quest_loop',
      expectedRevision: commandBus.getRevision(),
      type: 'quest/turn-in',
      payload: {
        questId: 'quest_ironthorn_ledger_purge',
        npcId: 'npc_warden_haldor'
      }
    });
    assert.equal(validateCommandResult(distinctIdRes).ok, true);
    assert.equal(distinctIdRes.ok, false);
    assert.equal(distinctIdRes.code, 'REWARD_ALREADY_CLAIMED');
    assert.equal(distinctIdRes.events.length, 0);
  }

  // Strictly 1 reward dispatch across all 100 turn-in attempts!
  assert.equal(rewardDispatchCalls, 1);
  assert.equal(totalDispatchedGoldGp, 120);
  assert.equal(totalDispatchedItems, 1);
  assert.equal(rewardClaimedEventsOnBus, 1);
  assert.equal(questService.getRewardGrantCount('quest_ironthorn_ledger_purge'), 1);
  assert.equal(questService.getQuestState('quest_ironthorn_ledger_purge').status, 'COMPLETED');
  assert.equal(questService.getWorldFlags().ironthorn_outpost_purged, true);

  // 4. Serialize & Restore into a brand-new QuestService instance and verify post-load duplicate turn-in is STILL blocked!
  const finalSavedSnapshot = questService.serialize();
  assert.equal(validateTextHygiene(finalSavedSnapshot, 'questSaveSnapshot').ok, true);

  let postRestoreGrants = 0;
  const reloadedQuestService = new QuestService({
    quests: [questDef],
    sessionId: 'sess_reloaded',
    onDispatchRewardSettlement: () => {
      postRestoreGrants += 1;
    }
  });
  reloadedQuestService.restore(finalSavedSnapshot);

  assert.equal(reloadedQuestService.getQuestState('quest_ironthorn_ledger_purge').status, 'COMPLETED');
  assert.equal(
    reloadedQuestService.hasClaimedReward('quest_ironthorn_ledger_purge', 'stage_2_report_to_keep'),
    true
  );

  const postLoadClaimAttempt = reloadedQuestService.turnInAndClaimReward({
    commandId: 'cmd_turnin_after_reload',
    questId: 'quest_ironthorn_ledger_purge',
    npcId: 'npc_warden_haldor'
  });
  assert.equal(validateCommandResult(postLoadClaimAttempt).ok, true);
  assert.equal(postLoadClaimAttempt.ok, false);
  assert.equal(postLoadClaimAttempt.code, 'REWARD_ALREADY_CLAIMED');
  assert.equal(postLoadClaimAttempt.events.length, 0);
  assert.equal(postRestoreGrants, 0);

  combatService.dispose();
  questService.dispose();
  reloadedQuestService.dispose();
  eventBus.dispose();
  commandBus.dispose();
});

test('DialogueSession & OTS Camera Solver: pure commands/events, zero affinity numbers, 36-angle corner sweep, and anti-axis-jump continuity', () => {
  const eventBus = new EventBus({ sessionId: 'sess_dialogue', strictValidation: true });

  const playerFixture = {
    id: 'player_hero',
    goldGp: 250,
    inventory: [{ id: 'fresh_flower_bouquet', quantity: 2 }],
    position: { x: 0, y: 0, z: 2.0 }
  };
  const npcFixture = {
    npcId: 'npc_blacksmith_garrick',
    nameZh: '铁匠加里克',
    titleZh: '炉火铁匠',
    position: { x: 0, y: 0, z: 0 }
  };

  const rightWallCorner = [
    { minX: 0.22, maxX: 2.5, minY: -0.5, maxY: 3.6, minZ: 0.35, maxZ: 3.6 }
  ];

  const session = new DialogueSession({
    sessionId: 'sess_dialogue',
    actorId: 'player_hero',
    eventBus,
    wallColliders: rightWallCorner
  });

  const startOut = session.start({
    npc: npcFixture,
    player: playerFixture,
    nodes: [
      {
        id: 'node_greeting',
        spokenLineZh: '炉火正旺，旅人想打制兵刃还是接下矿道委托？',
        choices: [
          {
            id: 'opt_accept_mine_quest',
            label: '我愿前往北坡废矿清查异响。',
            nextNodeId: 'node_followup',
            effects: {
              acceptQuestId: 'quest_north_mine_echo',
              setWorldFlags: ['spoke_to_garrick_about_mine'],
              relationshipDeedTag: 'volunteered_for_town_defense'
            }
          },
          {
            id: 'opt_open_forge_shop',
            label: '我想看看炉前现成的冷锻兵甲。',
            nextNodeId: 'node_greeting',
            effects: {
              openShopId: 'blacksmith_forge_counter',
              serviceNameZh: '加里克铁匠铺'
            }
          }
        ]
      },
      {
        id: 'node_followup',
        spokenLineZh: '多谢援手，矿道口风急，带上火把小心行事。',
        choices: [
          {
            id: 'opt_farewell',
            label: '我这就动身。',
            endsDialogue: true,
            responseLineZh: '一路顺风，凯旋后我替你温酒。'
          }
        ]
      }
    ]
  });

  assert.equal(startOut.ok, true);
  assert.notEqual(startOut.cameraPose.framingPreset, 'right_shoulder');

  const archetypesGenerated = new Set(startOut.cameraPose.candidateScores.map((c) => c.archetype));
  assert.ok(archetypesGenerated.has('right_shoulder'));
  assert.ok(archetypesGenerated.has('left_shoulder'));
  assert.ok(archetypesGenerated.has('front_lateral'));
  assert.ok(archetypesGenerated.has('elevated_overlook'));

  const rightCand = startOut.cameraPose.candidateScores.find((c) => c.sideTag === 'right_shoulder');
  assert.equal(rightCand.eliminated, true);

  const selectedCand = startOut.cameraPose.candidateScores.find(
    (c) => c.sideTag === startOut.cameraPose.framingPreset
  );
  assert.ok(selectedCand);
  assert.equal(selectedCand.eliminated, false);
  assert.ok(selectedCand.npcFaceVisibility >= 0.75);

  const expectedWeighted = Number(
    (
      selectedCand.npcFaceVisibility * 0.45 +
      selectedCand.playerFaceVisibility * 0.15 +
      selectedCand.compositionQuality * 0.2 +
      selectedCand.cameraClearance * 0.15 +
      selectedCand.continuity * 0.05
    ).toFixed(4)
  );
  assert.equal(selectedCand.score, expectedWeighted);

  const shopChoiceOut = session.choose('opt_open_forge_shop');
  assert.equal(shopChoiceOut.ok, true);
  assert.equal(shopChoiceOut.commands.length, 1);
  assert.equal(shopChoiceOut.commands[0].type, 'shop/open');
  assert.equal(shopChoiceOut.cameraPose.framingPreset, startOut.cameraPose.framingPreset);

  const questChoiceOut = session.choose('opt_accept_mine_quest');
  assert.equal(questChoiceOut.ok, true);
  assert.ok(
    questChoiceOut.commands.some(
      (c) => c.type === 'quest/accept' && c.payload.questId === 'quest_north_mine_echo'
    )
  );
  const relEvent = questChoiceOut.events.find((e) => e.type === 'relationship/deed_recorded');
  assert.ok(relEvent);
  assert.equal(relEvent.payload.deedTag, 'volunteered_for_town_defense');
  assert.equal(assertZeroAffinityExposure(questChoiceOut), true);

  // Verify player goldGp & inventory array were NEVER directly mutated
  assert.equal(playerFixture.goldGp, 250);
  assert.deepEqual(playerFixture.inventory, [{ id: 'fresh_flower_bouquet', quantity: 2 }]);

  // 360-degree (36 angles) wall-corner & sloped-terrain sweep: zero wall penetration on chosen cameraPosition!
  const cornerWall = { minX: 1.35, maxX: 4.0, minY: -2.0, maxY: 5.0, minZ: -4.0, maxZ: 4.0 };
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const pPos = { x: Math.cos(rad) * 1.1, y: 0, z: Math.sin(rad) * 1.1 };
    const nPos = { x: 0, y: 0, z: 0 };
    const pose = computeDialogueOverShoulderCameraPose(pPos, nPos, {
      wallColliders: [cornerWall],
      sampleTerrainHeightFn: (x, _z) => (x < -2.0 ? 0.45 : 0)
    });
    const cam = pose.cameraPosition;
    const insideWall =
      cam.x >= cornerWall.minX &&
      cam.x <= cornerWall.maxX &&
      cam.y >= cornerWall.minY &&
      cam.y <= cornerWall.maxY &&
      cam.z >= cornerWall.minZ &&
      cam.z <= cornerWall.maxZ;
    assert.equal(insideWall, false, `Camera penetrated wall at angle ${deg} deg: ${JSON.stringify(cam)}`);
  }

  // Test spatialWorld injection directly on InteractiveNpcDialogueDirector
  const mockSpatialWorld = {
    raycast(origin, dir, maxDist) {
      const endX = origin.x + dir.x * maxDist;
      if (origin.x > 0.2 || endX > 0.2) {
        return { hit: true, distance: 0.25 };
      }
      return null;
    },
    hasLineOfSight(from, _to) {
      return from.x <= 0.2;
    },
    querySupport(q) {
      return { surfaceY: 0, floorId: q.currentFloorId || 0 };
    }
  };

  const director = new InteractiveNpcDialogueDirector({
    seed: 'wp0207-director-spatial',
    spatialWorld: mockSpatialWorld
  });
  const dirSession = new DialogueSession({
    sessionId: 'sess_dialogue',
    director,
    eventBus
  });
  const dirStart = dirSession.start({
    npcId: 'npc_florist',
    playerPosition: { x: 0, y: 0, z: 2.0 },
    npcPosition: { x: 0, y: 0, z: 0 }
  });
  assert.equal(dirStart.ok, true);
  assert.ok(dirStart.cameraPose.framingPreset.includes('left'));

  const dirGift = dirSession.choose(DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING, {
    giftId: 'fresh_flower_bouquet'
  });
  assert.equal(dirGift.ok, true);
  assert.ok(dirGift.commands.some((c) => c.type === 'inventory/consume-gift-item'));
  assert.equal(assertZeroAffinityExposure(dirGift.uiView), true);

  assert.throws(() => assertZeroAffinityExposure({ spokenLineZh: '加里克对你的好感度 +15 (75%)' }));
  assert.throws(() => assertZeroAffinityExposure({ affinityScore: 80 }));

  session.dispose();
  dirSession.dispose();
  assert.equal(session.state, 'DISPOSED');
  assert.equal(dirSession.state, 'DISPOSED');
  assert.equal(eventBus.getSubscriberCount(), 0);
  eventBus.dispose();
});
