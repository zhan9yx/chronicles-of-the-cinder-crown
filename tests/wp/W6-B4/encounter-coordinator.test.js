/**
 * @file tests/wp/W6-B4/encounter-coordinator.test.js
 * Automated verification suite for Wave 6 W6-B4 (ASTRA P0-4 & src/combat barrel):
 *   1. Exploration default click on hostile or neutral units returns INSPECT_AND_PREVIEW
 *      with enterCombat === false (zero accidental combat entry or initiative roll).
 *   2. Out-of-range melee/ranged opening declarations (e.g. 18m away declaring 1.5m melee slash)
 *      return OUT_OF_RANGE with moveShortfallM & suggestedApproachPoint and enterCombat === false.
 *   3. Line-of-Sight wall occlusion returns LOS_BLOCKED with enterCombat === false.
 *   4. Non-hostile actions (inspect/talk/parley) and depleted spell slots do not enter combat.
 *   5. Valid range + LoS explicit opening declaration executes all 7 steps in strict order:
 *      stealth vs passivePerception surprise check -> initiative roll & encounter creation ->
 *      opening action settlement & Round-1 action budget deduction (zero double-dipping whether
 *      initiator wins first turn or strikes as prelude before higher-initiative enemy) ->
 *      structured CombatEvent[] & localized hygiene-clean audit log.
 *   6. Complete 7-submodule export integrity verification on src/combat/index.js.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import * as CombatBarrel from '../../../src/combat/index.js';
import {
  EncounterCoordinator,
  createEncounterCoordinator,
  ENCOUNTER_DECLARATION_STATUSES,
  ENCOUNTER_REASON_CODES,
  ENCOUNTER_OPENING_STEPS_7,
  CombatPresentationDirector,
  COMBAT_EVENT_TYPES,
} from '../../../src/combat/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createHero(overrides = {}) {
  return {
    id: 'hero_kael',
    nameZh: '凯尔',
    faction: 'party',
    isPlayer: true,
    level: 4,
    hp: 34,
    maxHp: 34,
    ac: 16,
    dexMod: 3,
    initiativeBonus: 3,
    stealthBonus: 6,
    speedMeters: 9.0,
    position: { x: 0, y: 0, z: 0 },
    equippedWeapon: { id: 'iron_longsword', nameZh: '精铁长剑', reachM: 1.5 },
    knownActions: ['basic_melee', 'basic_ranged', 'fire_bolt'],
    ...overrides,
  };
}

function createBandit(overrides = {}) {
  return {
    id: 'enemy_bandit_01',
    nameZh: '荒原劫匪哨兵',
    faction: 'enemy',
    isHostile: true,
    level: 3,
    hp: 22,
    maxHp: 22,
    ac: 13,
    dexMod: 1,
    initiativeBonus: 1,
    passivePerception: 12,
    position: { x: 14, y: 0, z: 0 },
    ...overrides,
  };
}

describe('W6-B4 | 1. Default Exploration Click = Focus Inspect & Range Preview (Zero Accidental Combat)', () => {
  it('inspects hostile and neutral units on ordinary click with enterCombat === false and zero combatStarter calls', () => {
    let starterCalls = 0;
    const coordinator = createEncounterCoordinator({
      combatStarter: () => {
        starterCalls += 1;
        return {};
      },
    });

    const hero = createHero({
      equippedWeapon: { id: 'hunting_shortbow', nameZh: '猎用短弓', rangeNormalM: 18, rangeLongM: 48 },
    });
    const bandit = createBandit({ position: { x: 12, y: 0, z: 0 } });
    const banditBuddy = createBandit({ id: 'enemy_bandit_02', position: { x: 16, y: 0, z: 3 } });

    const res = coordinator.handleExplorationUnitClick({
      actor: hero,
      target: bandit,
      nearbyUnits: [hero, bandit, banditBuddy],
      explicitAttackIntent: false,
    });

    assert.equal(res.ok, true);
    assert.equal(res.mode, 'INSPECT_AND_PREVIEW');
    assert.equal(res.enterCombat, false);
    assert.equal(starterCalls, 0);
    assert.equal(coordinator.isEncounterActive(), false);
    assert.equal(res.targetId, 'enemy_bandit_01');
    assert.equal(res.attitude, 'hostile');
    assert.equal(res.distanceM, 12);
    assert.equal(res.effectiveRangeRingM, 18);
    assert.equal(res.inRange, true);
    assert.equal(res.hasLineOfSight, true);
    assert.equal(res.threatSummary.nearbyReinforcementCount, 1);
    assert.equal(Array.isArray(res.suggestedOpeningActions), true);
    assert.equal(res.suggestedOpeningActions.length >= 2, true);

    // Neutral NPC click also inspects cleanly with social action suggestions
    const merchant = {
      id: 'npc_merchant_01',
      nameZh: '盐道行商',
      faction: 'neutral',
      attitude: 'neutral',
      hp: 16,
      maxHp: 16,
      ac: 11,
      position: { x: 2.5, y: 0, z: 0 },
    };
    const neutralRes = coordinator.handleExplorationUnitClick({
      actor: hero,
      target: merchant,
    });
    assert.equal(neutralRes.mode, 'INSPECT_AND_PREVIEW');
    assert.equal(neutralRes.enterCombat, false);
    assert.equal(neutralRes.attitude, 'neutral');
    assert.equal(
      neutralRes.suggestedOpeningActions.some((a) => a.actionId === 'talk' && a.willStartCombat === false),
      true
    );
    assert.equal(starterCalls, 0);
  });
});

describe('W6-B4 | 2. Out-of-Range & Non-Hostile Pre-Checks Block Premature Turn-Based Entry', () => {
  it('rejects 18m melee slash (reachM = 1.5m) with OUT_OF_RANGE, moveShortfallM, suggestedApproachPoint, and enterCombat === false', () => {
    let starterCalls = 0;
    const coordinator = new EncounterCoordinator({
      combatStarter: () => {
        starterCalls += 1;
      },
    });

    const hero = createHero({
      position: { x: 0, y: 0, z: 0 },
      equippedWeapon: { id: 'iron_longsword', nameZh: '精铁长剑', reachM: 1.5 },
    });
    const distantEnemy = createBandit({ position: { x: 18, y: 0, z: 0 } });

    const outRes = coordinator.declareOpeningAction({
      actor: hero,
      actionId: 'basic_melee',
      target: distantEnemy,
      rangeOverrides: { reachM: 1.5 },
      allowApproachPreview: true,
    });

    assert.equal(outRes.ok, false);
    assert.equal(outRes.status, ENCOUNTER_DECLARATION_STATUSES.OUT_OF_RANGE);
    assert.equal(outRes.enterCombat, false);
    assert.equal(outRes.reasonCode, ENCOUNTER_REASON_CODES.TARGET_OUT_OF_RANGE);
    assert.equal(outRes.distanceM, 18);
    assert.equal(outRes.maxRangeM, 1.5);
    assert.equal(outRes.moveShortfallM, 16.5);
    assert.equal(outRes.suggestedApproachPoint.x < 18 && outRes.suggestedApproachPoint.x > 16, true);
    assert.equal(Boolean(outRes.approachMovePreview), true);
    assert.equal(starterCalls, 0);
    assert.equal(coordinator.isEncounterActive(), false);
    assert.deepEqual(outRes.pipelineTrace, [
      '1_action_normalization',
      '2_effective_range_check',
    ]);
  });

  it('handles non-hostile actions and depleted spell slots without rolling initiative or entering combat', () => {
    let starterCalls = 0;
    const coordinator = new EncounterCoordinator({
      combatStarter: () => {
        starterCalls += 1;
      },
    });
    const hero = createHero({ spellSlots: { 1: 0, 2: 0, 3: 0 } });
    const enemy = createBandit({ position: { x: 2.0, y: 0, z: 0 } });

    const inspectDecl = coordinator.declareOpeningAction({
      actor: hero,
      actionId: 'act_inspect_creature',
      target: enemy,
    });
    assert.equal(inspectDecl.status, ENCOUNTER_DECLARATION_STATUSES.NON_HOSTILE_INTERACTION);
    assert.equal(inspectDecl.enterCombat, false);
    assert.equal(starterCalls, 0);

    const noSlotDecl = coordinator.declareOpeningAction({
      actor: hero,
      actionId: 'chromatic_orb',
      target: enemy,
    });
    assert.equal(noSlotDecl.status, ENCOUNTER_DECLARATION_STATUSES.RESOURCE_UNAVAILABLE);
    assert.equal(noSlotDecl.enterCombat, false);
    assert.equal(noSlotDecl.reasonCode, ENCOUNTER_REASON_CODES.INSUFFICIENT_ACTION_RESOURCE);
    assert.equal(starterCalls, 0);
  });
});

describe('W6-B4 | 3. Line-of-Sight Wall / Obstacle Occlusion Gate', () => {
  it('returns LOS_BLOCKED and enterCombat === false when wall obstacle or losChecker blocks sightline', () => {
    let starterCalls = 0;
    const coordinator = new EncounterCoordinator({
      combatStarter: () => {
        starterCalls += 1;
      },
    });

    const hero = createHero({ position: { x: 0, y: 0, z: 0 } });
    const enemyBehindWall = createBandit({ position: { x: 10, y: 0, z: 0 } });
    const stoneWallObstacle = {
      id: 'stone_wall_east_01',
      kind: 'wall',
      minX: 4.5,
      maxX: 5.5,
      minY: 0,
      maxY: 4.0,
      minZ: -6.0,
      maxZ: 6.0,
    };

    const blockedByAabb = coordinator.declareOpeningAction({
      actor: hero,
      actionId: 'fire_bolt',
      target: enemyBehindWall,
      obstacles: [stoneWallObstacle],
    });

    assert.equal(blockedByAabb.ok, false);
    assert.equal(blockedByAabb.status, ENCOUNTER_DECLARATION_STATUSES.LOS_BLOCKED);
    assert.equal(blockedByAabb.enterCombat, false);
    assert.equal(blockedByAabb.reasonCode, ENCOUNTER_REASON_CODES.LINE_OF_SIGHT_BLOCKED);
    assert.equal(blockedByAabb.blockerId, 'stone_wall_east_01');
    assert.equal(starterCalls, 0);
    assert.deepEqual(blockedByAabb.pipelineTrace, [
      '1_action_normalization',
      '2_effective_range_check',
      '3_line_of_sight_check',
    ]);

    // Also test injected losChecker callback returning false
    const blockedByCallback = coordinator.declareOpeningAction({
      actor: hero,
      actionId: 'basic_ranged',
      target: enemyBehindWall,
      losChecker: () => ({ hasLineOfSight: false, blockerId: 'pillar_cover_02' }),
    });
    assert.equal(blockedByCallback.status, ENCOUNTER_DECLARATION_STATUSES.LOS_BLOCKED);
    assert.equal(blockedByCallback.enterCombat, false);
    assert.equal(blockedByCallback.blockerId, 'pillar_cover_02');
    assert.equal(starterCalls, 0);
  });
});

describe('W6-B4 | 4. Full 7-Step Stealth Ambush, Initiative, Opening Action Deduction & Anti-Double-Dip', () => {
  it('executes all 7 steps in strict order when initiator wins first turn, applying surprise and deducting Round-1 action budget', () => {
    const starterPayloads = [];
    const presentationDirector = new CombatPresentationDirector();
    const coordinator = new EncounterCoordinator({
      presentationDirector,
      combatStarter: (payload) => {
        starterPayloads.push(payload);
        return { encounterId: 'enc_ambush_01' };
      },
      openingActionExecutor: ({ actor, target, actionDef, surprisedUnitIds }) => ({
        executed: true,
        hit: true,
        critical: surprisedUnitIds.includes(target.id),
        totalDamage: 14,
        damageType: actionDef.damageType || 'Fire',
        attackerId: actor.id,
      }),
    });

    const hero = createHero({
      isStealthed: true,
      fixedInitiative: 19,
      position: { x: 0, y: 0, z: 0 },
    });
    const sentryLow = createBandit({
      id: 'bandit_unaware',
      passivePerception: 12,
      fixedInitiative: 11,
      position: { x: 14, y: 0, z: 0 },
    });
    const captainKeen = createBandit({
      id: 'bandit_captain',
      nameZh: '劫匪头目',
      passivePerception: 18,
      fixedInitiative: 15,
      position: { x: 15, y: 0, z: 2 },
    });

    const result = coordinator.declareOpeningAction({
      actor: hero,
      actionId: 'fire_bolt',
      target: sentryLow,
      nearbyUnits: [hero, sentryLow, captainKeen],
      isStealthOpening: true,
      stealthTotal: 16,
      worldRevision: 7,
    });

    assert.equal(result.ok, true);
    assert.equal(result.status, ENCOUNTER_DECLARATION_STATUSES.ENCOUNTER_STARTED);
    assert.equal(result.enterCombat, true);
    assert.deepEqual(result.pipelineTrace, ENCOUNTER_OPENING_STEPS_7);
    assert.equal(starterPayloads.length, 1);
    assert.equal(result.encounterId, 'enc_ambush_01');

    // Stealth 16 >= 12 (sentry surprised) and 16 < 18 (captain not surprised)
    assert.deepEqual(result.surprisedUnitIds, ['bandit_unaware']);
    assert.equal(sentryLow.surprised, true);
    assert.equal(Boolean(captainKeen.surprised), false);

    // Initiator rolled 19 -> won first turn
    assert.deepEqual(result.turnOrder, ['hero_kael', 'bandit_captain', 'bandit_unaware']);
    assert.equal(result.activeCombatantId, 'hero_kael');
    assert.equal(result.openingActionEnvelope.initiatorWonFirstTurn, true);
    assert.equal(result.openingActionEnvelope.settlementTiming, 'IMMEDIATE_ON_FIRST_TURN');

    // Round-1 main action is ALREADY deducted; cannot double-dip a second main action in Round 1!
    assert.equal(result.initiatorRound1Budget.actionRemaining, 0);
    assert.equal(result.initiatorRound1Budget.bonusRemaining, 1);
    const secondMainAction = coordinator.tryConsumeTurnAction('hero_kael', 'action', 1);
    assert.equal(secondMainAction.allowed, false);
    assert.equal(
      secondMainAction.reasonCode,
      ENCOUNTER_REASON_CODES.OPENING_ACTION_ALREADY_CONSUMED_BUDGET
    );

    // Bonus action is still available in Round 1, and Round 2 restores full main action
    const bonusAttempt = coordinator.tryConsumeTurnAction('hero_kael', 'bonus', 1);
    assert.equal(bonusAttempt.allowed, true);
    const round2MainAction = coordinator.tryConsumeTurnAction('hero_kael', 'action', 2);
    assert.equal(round2MainAction.allowed, true);

    // Surprised enemy cannot spend actions in Round 1
    const surprisedEnemyAttempt = coordinator.tryConsumeTurnAction('bandit_unaware', 'action', 1);
    assert.equal(surprisedEnemyAttempt.allowed, false);

    // Structured events & presentation plans emitted cleanly
    assert.equal(result.events.length, 3);
    assert.equal(result.events[0].type, COMBAT_EVENT_TYPES.ACTION_DECLARED);
    assert.equal(result.events[1].type, COMBAT_EVENT_TYPES.CONDITION_APPLIED);
    assert.equal(result.events[2].type, COMBAT_EVENT_TYPES.DAMAGE_APPLIED);
    assert.equal(result.presentationPlans.length, 3);

    // Copy hygiene on message & audit summary
    assert.equal(validateTextHygiene(result.message).errors.length, 0);
    assert.equal(/【[a-z0-9_]+】|（[a-z0-9_]+）/.test(result.message), false);
  });

  it('pre-consumes Round-1 main action when initiator loses initiative (prelude strike without double-dip)', () => {
    const coordinator = new EncounterCoordinator();
    const hero = createHero({
      fixedInitiative: 8,
      spellSlots: { 1: 2 },
      position: { x: 0, y: 0, z: 0 },
    });
    const fastAssassin = createBandit({
      id: 'enemy_fast_scout',
      nameZh: '迅捷斥候',
      fixedInitiative: 21,
      passivePerception: 17,
      position: { x: 12, y: 0, z: 0 },
    });

    const res = coordinator.declareOpeningAction({
      actor: hero,
      actionId: 'chromatic_orb',
      target: fastAssassin,
      nearbyUnits: [hero, fastAssassin],
    });

    assert.equal(res.ok, true);
    assert.equal(res.enterCombat, true);
    assert.equal(res.activeCombatantId, 'enemy_fast_scout');
    assert.equal(res.openingActionEnvelope.initiatorWonFirstTurn, false);
    assert.equal(
      res.openingActionEnvelope.settlementTiming,
      'PRELUDE_STRIKE_ROUND1_BUDGET_CONSUMED'
    );

    // Level-1 spell slot was deducted exactly once (2 -> 1) and Round-1 main action is pre-consumed (0 remaining)
    assert.equal(hero.spellSlots[1], 1);
    assert.equal(res.initiatorRound1Budget.actionRemaining, 0);
    const illegalSecondAttack = coordinator.tryConsumeTurnAction('hero_kael', 'action', 1);
    assert.equal(illegalSecondAttack.allowed, false);
    assert.equal(
      illegalSecondAttack.reasonCode,
      ENCOUNTER_REASON_CODES.OPENING_ACTION_ALREADY_CONSUMED_BUDGET
    );
  });
});

describe('W6-B4 | 5. src/combat/index.js 7-Submodule Barrel Export Completeness & Hygiene', () => {
  it('exports all 7 core combat classes, factory functions, and canonical constants from src/combat/index.js', () => {
    const requiredClassesAndFactories = [
      // 1. TurnProgressionCoordinator
      'TurnProgressionCoordinator',
      'createTurnProgressionCoordinator',
      'TURN_PHASES',
      'TURN_ADVANCE_CODES',
      'formatCanonicalTurnId',
      // 2. CombatActionRegistry
      'CombatActionRegistry',
      'createCombatActionRegistry',
      'defaultCombatActionRegistry',
      'ACTION_CATEGORIES',
      'ACTION_COSTS',
      'TARGETING_KINDS',
      'TARGETING_SHAPES',
      // 3. CombatTargetResolver
      'CombatTargetResolver',
      'createCombatTargetResolver',
      'TARGET_RESOLUTION_CODES',
      'resolveTargetSelection',
      'validateTarget',
      // 4. ReactionResolver
      'ReactionResolver',
      'createReactionResolver',
      'REACTION_TRIGGER_TYPES',
      'REACTION_POLICIES',
      'BUILTIN_REACTION_CATALOG',
      // 5. EncounterCoordinator
      'EncounterCoordinator',
      'createEncounterCoordinator',
      'ENCOUNTER_DECLARATION_STATUSES',
      'ENCOUNTER_REASON_CODES',
      'ENCOUNTER_OPENING_STEPS_7',
      // 6. TacticalPathPreview
      'TacticalPathPreview',
      'createTacticalPathPreview',
      'previewMove',
      'commitPreviewedMove',
      'evaluateElevationAdvantage',
      'evaluateCoverModifier',
      // 7. CombatPresentationDirector
      'CombatPresentationDirector',
      'createCombatPresentationDirector',
      'COMBAT_EVENT_TYPES',
      'PRESENTATION_SPEED_MODES',
      'STRIKE_TIMELINE_PROFILES',
      'CAMERA_LEVELS',
    ];

    for (const symbol of requiredClassesAndFactories) {
      assert.notEqual(
        CombatBarrel[symbol],
        undefined,
        `Missing required export "${symbol}" in src/combat/index.js`
      );
    }

    // Smoke-instantiate all 7 module factories from the barrel
    assert.ok(CombatBarrel.createTurnProgressionCoordinator() instanceof CombatBarrel.TurnProgressionCoordinator);
    assert.ok(CombatBarrel.createCombatActionRegistry() instanceof CombatBarrel.CombatActionRegistry);
    assert.ok(CombatBarrel.createCombatTargetResolver() instanceof CombatBarrel.CombatTargetResolver);
    assert.ok(CombatBarrel.createReactionResolver() instanceof CombatBarrel.ReactionResolver);
    assert.ok(CombatBarrel.createEncounterCoordinator() instanceof CombatBarrel.EncounterCoordinator);
    assert.ok(CombatBarrel.createTacticalPathPreview() instanceof CombatBarrel.TacticalPathPreview);
    assert.ok(CombatBarrel.createCombatPresentationDirector() instanceof CombatBarrel.CombatPresentationDirector);
  });

  it('passes zero-emoji and zero-spaced-middle-dot text hygiene across all W6-B4 deliverables', () => {
    const files = [
      'src/combat/EncounterCoordinator.js',
      'src/combat/index.js',
      'tests/wp/W6-B4/encounter-coordinator.test.js',
      'docs/engineering/handoffs/W6-B4.md',
    ];

    for (const rel of files) {
      const abs = path.join(REPO_ROOT, rel);
      if (!fs.existsSync(abs)) continue;
      const content = fs.readFileSync(abs, 'utf8');
      const res = validateTextHygiene(content);
      assert.equal(
        res.errors.length,
        0,
        `Text hygiene violation in ${rel}: ${JSON.stringify(res.errors)}`
      );
    }
  });
});
