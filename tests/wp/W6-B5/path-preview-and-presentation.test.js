/**
 * @file tests/wp/W6-B5/path-preview-and-presentation.test.js
 * W6-B5 Verification Suite:
 * - P0-5 TacticalPathPreview: 100% hover/click/AI path cost parity (maxNodes=440, 0 dy*0.5 drift),
 *   difficult terrain (2x), opportunity threat exit points, hazard intersections, stale revision
 *   auto-revalidation, OA-interrupted path truncation, and unified 1.8m high-ground preview.
 * - P0-6 CombatPresentationDirector & CombatAndSkillVFX3D bridge: truthful enemy spell/ranged/move
 *   cues (zero fake lunge_slash), 0ms artificial dead wait across 8 consecutive enemies, local-only
 *   hitstop timelines, boss signature first-play vs abridgement, distinct miss reasons, L0/L1/L2
 *   safe-zone camera restraint, and eventId elemental-chain idempotency lock.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_TACTICAL_PATH_MAX_NODES,
  HIGH_GROUND_THRESHOLD_M,
  TacticalPathPreview,
  commitPreviewedMove,
  createTacticalPathPreview,
  evaluateElevationAdvantage,
  evaluateTacticalAttackPreview,
  previewMove,
  truncatePathToResolvedPosition,
} from '../../../src/combat/TacticalPathPreview.js';

import {
  CAMERA_LEVELS,
  COMBAT_EVENT_TYPES,
  CombatPresentationDirector,
  MAX_ELEMENTAL_CHAIN_DEPTH,
  STRIKE_TIMELINE_PROFILES,
  coalesceDamagePopups,
  createCombatPresentationDirector,
} from '../../../src/combat/CombatPresentationDirector.js';

import * as VfxModule from '../../../src/systems/CombatAndSkillVFX3D.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

test('W6-B5-1: Hover, Click & AI share identical maxNodes=440 and exact rule movement cost (zero dy*0.5 drift) + 1.8m high-ground unification', () => {
  const recordedMaxNodes = [];
  const mockNavGrid = {
    findPath(from, to, opts = {}) {
      recordedMaxNodes.push(opts.maxNodes);
      // Multi-waypoint path ascending a 1.1m low stone terrace (walkable <= 1.3m without climb action)
      return [
        { x: from.x, y: from.y, z: from.z },
        { x: 3.0, y: 0.6, z: 0.0 },
        { x: to.x, y: 1.1, z: to.z },
      ];
    },
  };

  const surfaceEvaluator = {
    getElevationAt(x, _z, fallbackY = 0) {
      if (x >= 5.5) return 1.1;
      if (x >= 2.5) return 0.6;
      return fallbackY;
    },
    isDifficultTerrain() {
      return false;
    },
  };

  const coordinator = createTacticalPathPreview({
    pathfinder: mockNavGrid,
    surfaceEvaluator,
    initialRevision: 7,
  });

  // 1) Hover preview
  const hoverPreview = coordinator.previewMove({
    actorId: 'hero_1',
    origin: { x: 0, y: 0, z: 0 },
    destination: { x: 6.0, y: 1.1, z: 0 },
    remainingMovementM: 9.0,
  });

  // 2) Click preview & AI preview on same spatial state
  const clickPreview = coordinator.previewMove({
    actorId: 'hero_1',
    origin: { x: 0, y: 0, z: 0 },
    destination: { x: 6.0, y: 1.1, z: 0 },
    remainingMovementM: 9.0,
  });
  const aiPreview = previewMove({
    actorId: 'hero_1',
    origin: { x: 0, y: 0, z: 0 },
    destination: { x: 6.0, y: 1.1, z: 0 },
    remainingMovementM: 9.0,
    revision: 7,
    pathfinder: mockNavGrid,
    surfaceEvaluator,
  });

  assert.deepEqual(recordedMaxNodes, [
    DEFAULT_TACTICAL_PATH_MAX_NODES,
    DEFAULT_TACTICAL_PATH_MAX_NODES,
    DEFAULT_TACTICAL_PATH_MAX_NODES,
  ]);
  assert.equal(DEFAULT_TACTICAL_PATH_MAX_NODES, 440);

  // Exact horizontal rule distance = 6.0m (NOT legacy sqrt(6^2 + (1.1*0.5)^2) = 6.025m!)
  assert.equal(hoverPreview.valid, true);
  assert.equal(hoverPreview.requiredMovement, 6.0);
  assert.equal(hoverPreview.remainingAfterMove, 3.0);
  assert.equal(clickPreview.requiredMovement, hoverPreview.requiredMovement);
  assert.equal(aiPreview.requiredMovement, hoverPreview.requiredMovement);
  assert.deepEqual(clickPreview.reachableEnd, hoverPreview.reachableEnd);
  assert.equal(Object.isFrozen(hoverPreview), true);

  // Unwalkable vertical cliff (> 1.3m) rejected consistently with ELEVATION_EXCEEDED
  const cliffPreview = previewMove({
    actorId: 'hero_1',
    origin: { x: 0, y: 0, z: 0 },
    destination: { x: 3.0, y: 1.75, z: 0 },
    remainingMovementM: 9.0,
    revision: 7,
  });
  assert.equal(cliffPreview.valid, false);
  assert.equal(cliffPreview.failureReason, 'ELEVATION_EXCEEDED');

  // Unified 1.8m High Ground threshold (fixes HUD 2.0m vs Rule 1.8m split)
  assert.equal(HIGH_GROUND_THRESHOLD_M, 1.8);
  const at185 = evaluateElevationAdvantage({ x: 0, y: 1.85, z: 0 }, { x: 0, y: 0, z: 5 }, { isRanged: true });
  assert.equal(at185.state, 'high_ground');
  assert.equal(at185.hitBonus, 2);
  assert.equal(at185.critBonusPct, 8);

  const at175 = evaluateElevationAdvantage({ x: 0, y: 1.75, z: 0 }, { x: 0, y: 0, z: 5 }, { isRanged: true });
  assert.equal(at175.state, 'level');
  assert.equal(at175.hitBonus, 0);

  const atkPreview = evaluateTacticalAttackPreview({
    attackerPos: { x: 0, y: 1.9, z: 0 },
    defenderPos: { x: 0, y: 0, z: 8 },
    isRanged: true,
    abilityModifier: 3,
    proficiencyBonus: 2,
    targetAc: 14,
    coverType: 'half',
    damageFormula: '1d8',
  });
  // Attack mod = 3 + 2 + 2(high ground) = +7 vs Effective AC = 14 + 2(half cover) = 16 -> need 9+ on d20 -> 60%
  assert.equal(atkPreview.hitChancePct, 60);
  assert.equal(atkPreview.expectedDamage.minDamage, 4);
  assert.equal(atkPreview.expectedDamage.maxDamage, 11);
  assert.equal(atkPreview.modifierTags.length, 2);
});

test('W6-B5-2: Difficult terrain (2x), opportunity threat exit points, hazard intersections, stale revision revalidation & OA-interrupted path truncation', async () => {
  let mudActive = false;
  let wallBlocked = false;

  const surfaceEvaluator = {
    getElevationAt: () => 0,
    isDifficultTerrain: (x) => mudActive && x >= 2.0 && x <= 6.0,
    isPathBlocked: () => wallBlocked,
  };

  const threatActors = [
    {
      id: 'orc_sentinel',
      name: '赤牙哨卫',
      faction: 'hostile',
      hp: 32,
      reactionsRemaining: 1,
      reachM: 1.8,
      position: { x: 1.0, y: 0, z: 0.0 },
    },
    {
      id: 'stunned_orc',
      name: '震慑兽人',
      faction: 'hostile',
      hp: 20,
      reactionsRemaining: 1,
      conditions: ['stagger_break'],
      position: { x: 1.2, y: 0, z: 0.2 },
    },
  ];

  const hazards = [
    {
      id: 'hazard_grease_01',
      surfaceType: 'grease',
      x: 4.5,
      z: 0.0,
      radius: 1.5,
      difficultTerrain: true,
      savingThrowAbility: 'DEX',
      dc: 13,
    },
  ];

  const coordinator = new TacticalPathPreview({
    surfaceEvaluator,
    initialRevision: 10,
  });

  // Preview moving from (0,0,0) -> (8,0,0):
  // - Leaves orc_sentinel's 1.8m threat circle at x = 1.0 + 1.8 = 2.8!
  // - Crosses grease circle [3.0 .. 6.0] (3.0m difficult terrain @ 2x)
  const preview = coordinator.previewMove({
    actorId: 'rogue_1',
    actorFaction: 'party',
    origin: { x: 0, y: 0, z: 0 },
    destination: { x: 8, y: 0, z: 0 },
    remainingMovementM: 12.0,
    pathfinder: () => [
      { x: 0, y: 0, z: 0 },
      { x: 3, y: 0, z: 0 },
      { x: 6, y: 0, z: 0 },
      { x: 8, y: 0, z: 0 },
    ],
    threatActors,
    hazards,
  });

  assert.equal(preview.valid, true);
  // Segment [0->3]=3m (1x) + [3->6]=3m*2=6m (grease 2x) + [6->8]=2m (1x) = 11.0m
  assert.equal(preview.requiredMovement, 11.0);
  assert.equal(preview.difficultSegments.length, 1);
  assert.equal(preview.difficultSegments[0].costM, 6.0);

  // Only live non-incapacitated orc_sentinel triggers OA at x = 2.8
  assert.equal(preview.opportunityThreats.length, 1);
  assert.equal(preview.opportunityThreats[0].attackerId, 'orc_sentinel');
  assert.equal(preview.opportunityThreats[0].triggerPoint.x, 2.8);

  // Grease hazard intersection accurately captured across [3.0 .. 6.0]
  assert.ok(preview.hazardIntersections.length >= 1);
  assert.equal(preview.hazardIntersections[0].surfaceType, 'grease');
  assert.equal(preview.hazardIntersections[0].savingThrowAbility, 'DEX');
  assert.equal(preview.hazardIntersections[0].dc, 13);

  // Case A: Opportunity attack downs/roots the mover at x = 2.8 during commit -> path MUST truncate at (2.8, 0, 0)!
  const interruptedCommit = await coordinator.commitMove({
    preview,
    executeRuleMove: () => ({
      ok: true,
      actorId: 'rogue_1',
      fromPos: { x: 0, y: 0, z: 0 },
      position: { x: 2.8, y: 0, z: 0 },
      floorId: 0,
      movedMeters: 2.8,
      moveCostMeters: 2.8,
      difficultTerrain: false,
      moveRemainingMeters: 0,
      interruptedByDowned: true,
      opportunityCount: 1,
      opportunityResults: [{ attackerId: 'orc_sentinel', attackerName: '赤牙哨卫', hit: true, damage: 14 }],
      committedRevision: 11,
    }),
  });

  assert.equal(interruptedCommit.ok, true);
  assert.equal(interruptedCommit.interrupted, true);
  assert.deepEqual(interruptedCommit.finalPosition, { x: 2.8, y: 0, z: 0 });
  assert.deepEqual(
    interruptedCommit.animatedPath[interruptedCommit.animatedPath.length - 1],
    { x: 2.8, y: 0, z: 0 }
  );
  assert.equal(
    interruptedCommit.animatedPath.some((pt) => pt.x > 2.801),
    false,
    'Presentation trajectory must NEVER overshoot the rule-adjudicated OA interruption point'
  );

  // Case B: Battlefield revision changes (wall collapses / blocks path) before click commit -> auto-revalidates and rejects!
  wallBlocked = true;
  coordinator.bumpRevision(); // revision 10 -> 11
  let ruleCalledOnBlocked = false;
  const staleCommit = await coordinator.commitMove({
    preview,
    executeRuleMove: () => {
      ruleCalledOnBlocked = true;
      return { ok: true };
    },
  });
  assert.equal(staleCommit.ok, false);
  assert.equal(staleCommit.revalidated, true);
  assert.equal(staleCommit.code, 'PATH_BLOCKED');
  assert.equal(ruleCalledOnBlocked, false);

  // Direct polyline truncation helper check on multi-bend corner path
  const cornerTruncated = truncatePathToResolvedPosition(
    [
      { x: 0, y: 0, z: 0 },
      { x: 4, y: 0, z: 0 },
      { x: 4, y: 0, z: 5 },
    ],
    { x: 4, y: 0, z: 2.2 }
  );
  assert.deepEqual(cornerTruncated, [
    { x: 0, y: 0, z: 0 },
    { x: 4, y: 0, z: 0 },
    { x: 4, y: 0, z: 2.2 },
  ]);
});

test('W6-B5-3: Enemy spells (Grease/Fireball), ranged bow/crossbow & pure movement emit truthful poses/VFX/audio (zero fake lunge_slash) and bridge cleanly to CombatAndSkillVFXDirector3D', () => {
  const director = createCombatPresentationDirector();
  const vfx3d = new VfxModule.CombatAndSkillVFXDirector3D({ maxParticles: 128, maxVoxelParticles: 128 });

  // 1) Enemy casts Grease spell
  const greaseEvents = director.buildHostileTurnEvents({
    encounterId: 'enc_mine_01',
    turnId: 'turn_goblin_alchemist_1',
    actorId: 'goblin_alchemist',
    actionId: 'grease',
    actionCategory: 'spell',
    spellSchool: 'conjuration_ground',
    fromPos: { x: 2, y: 0, z: 2 },
    targetPos: { x: 6, y: 0, z: 5 },
    hit: true,
  });
  const greasePlan = director.planEvent(greaseEvents[0]);
  assert.notEqual(greasePlan.animationCue.actorPose, 'lunge_slash');
  assert.equal(greasePlan.animationCue.actorPose, 'cast_conjure_ground');
  assert.equal(greasePlan.vfxCue.vfxSchoolId, 'nature_sylvan');
  assert.equal(greasePlan.vfxCue.vfxCue, 'grease_slick_conjure');
  assert.notEqual(greasePlan.audioCue.cue, 'sword');

  const greaseVfxPlayback = VfxModule.playCombatPresentationCue3D(vfx3d, greasePlan);
  assert.equal(greaseVfxPlayback.ok, true);
  assert.equal(greaseVfxPlayback.vfxKind, 'spell_school');
  assert.equal(greaseVfxPlayback.schoolId, 'nature_sylvan');

  // 2) Enemy casts Fireball
  const fireballEvents = director.buildHostileTurnEvents({
    encounterId: 'enc_mine_01',
    turnId: 'turn_cult_mage_1',
    actorId: 'cult_mage',
    actionId: 'fireball',
    actionCategory: 'spell',
    damageType: 'fire',
    totalDamage: 24,
    fromPos: { x: 0, y: 0, z: 0 },
    targetPos: { x: 8, y: 0, z: 6 },
    hit: true,
  });
  const fireballPlan = director.planEvent(fireballEvents[0]);
  assert.equal(fireballPlan.animationCue.actorPose, 'cast_evocation_hurl');
  assert.equal(fireballPlan.vfxCue.vfxSchoolId, 'fire_cinder');
  const fireVfxPlayback = vfx3d.playPresentationCue(fireballPlan);
  assert.equal(fireVfxPlayback.vfxKind, 'spell_school');
  assert.equal(fireVfxPlayback.schoolId, 'fire_cinder');

  // 3) Enemy shoots ranged bow
  const archerEvents = director.buildHostileTurnEvents({
    encounterId: 'enc_mine_01',
    turnId: 'turn_skeleton_archer_1',
    actorId: 'skeleton_archer',
    actionId: 'shortbow_shot',
    actionCategory: 'ranged_attack',
    weaponFamily: 'shortbow',
    damageType: 'piercing',
    fromPos: { x: 1, y: 1.8, z: 1 },
    targetPos: { x: 9, y: 0, z: 4 },
    hit: true,
    totalDamage: 7,
  });
  const archerPlan = director.planEvent(archerEvents[0]);
  assert.equal(archerPlan.animationCue.actorPose, 'shoot_bow_release');
  assert.equal(archerPlan.vfxCue.vfxVariant, 'ranged_arrow');
  assert.equal(archerPlan.audioCue.cue, 'bow_string_release');
  const arrowVfxPlayback = vfx3d.playPresentationCue(archerPlan);
  assert.equal(arrowVfxPlayback.vfxKind, 'ranged_projectile');
  assert.equal(arrowVfxPlayback.variant, 'ranged_arrow');

  // 4) Enemy executes pure movement (no attack at all!)
  const moveOnlyEvents = director.buildHostileTurnEvents({
    encounterId: 'enc_mine_01',
    turnId: 'turn_orc_flanker_1',
    actorId: 'orc_flanker',
    moved: true,
    fromPos: { x: 10, y: 0, z: 10 },
    toPos: { x: 6, y: 0, z: 8 },
    animatedPath: [
      { x: 10, y: 0, z: 10 },
      { x: 6, y: 0, z: 8 },
    ],
  });
  assert.equal(moveOnlyEvents.length, 2); // movementResolved + turnEnded
  const movePlan = director.planEvent(moveOnlyEvents[0]);
  assert.equal(movePlan.animationCue.actorPose, 'locomotion_tactical_move');
  assert.equal(movePlan.vfxCue.vfxCue, 'footstep_dust');
  assert.equal(movePlan.audioCue.cue, 'footstep_move');
  const moveVfxPlayback = vfx3d.playPresentationCue(movePlan);
  assert.equal(moveVfxPlayback.vfxKind, 'movement_footstep_dust');
  assert.equal(moveVfxPlayback.spawnedActors, 0);

  vfx3d.dispose();
});

test('W6-B5-4: 8 consecutive enemies have 0ms artificial 480ms dead wait, L0 safe-zone 0 camera cuts, distinct miss feedback, local-only hitstop & boss signature abridgement', () => {
  const director = createCombatPresentationDirector({
    preferences: {
      presentationSpeedMode: 'standard',
    },
  });

  // Build 8 consecutive regular enemy actions inside the screen safe zone
  const batchEvents = [];
  let seq = 1;
  for (let i = 1; i <= 8; i += 1) {
    const isMover = i <= 4;
    batchEvents.push({
      eventId: `enc8_enemy_${i}_evt`,
      encounterId: 'enc_eight_foes',
      turnId: `turn_e${i}`,
      sequence: seq++,
      type: isMover ? COMBAT_EVENT_TYPES.MOVEMENT_RESOLVED : COMBAT_EVENT_TYPES.HIT_CONFIRMED,
      sourceId: `enemy_${i}`,
      targetId: isMover ? undefined : 'hero_tank',
      actionId: isMover ? 'move' : i % 2 === 0 ? 'crossbow_shot' : 'scimitar_slash',
      actorFaction: 'hostile',
      result: {
        ok: true,
        isEnemy: true,
        hit: true,
        totalDamage: isMover ? 0 : 6,
        fromPos: { x: i, y: 0, z: 0 },
        position: { x: i, y: 0, z: 3 },
      },
      presentation: {
        isEnemy: true,
        actionCategory: isMover ? 'movement' : i % 2 === 0 ? 'ranged_attack' : 'melee_attack',
        weaponFamily: isMover ? undefined : i % 2 === 0 ? 'crossbow' : 'scimitar',
        inSafeViewportZone: true,
        actorViewportPoint: { x: 0.45, y: 0.52 },
      },
    });
  }

  const batchSchedule = director.planBatch(batchEvents);
  assert.equal(batchSchedule.totalArtificialDeadWaitMs, 0);
  // 8 enemies in standard mode (1.5x enemy speed + overlapped moves) finish far below legacy 3840ms dead-wait alone!
  assert.ok(
    batchSchedule.totalScheduleDurationMs < 2200,
    `Expected 8 regular enemies to schedule in < 2200ms without 8x480ms dead waits, got ${batchSchedule.totalScheduleDurationMs}ms`
  );
  // L0 safe-zone camera rule: ZERO forced camera cuts or yaw changes across all 8 regular enemy actions!
  assert.equal(batchSchedule.forcedCameraCutsCount, 0);
  for (const p of batchSchedule.plans) {
    assert.equal(p.preActionDeadWaitMs, 0);
    assert.equal(p.cameraDirective.level, CAMERA_LEVELS.L0);
    assert.equal(p.cameraDirective.moveCamera, false);
    assert.equal(p.cameraDirective.changeYaw, false);
  }

  // Local-only hitstop freezes attacker & target briefly without blocking bystander / main loop
  assert.equal(STRIKE_TIMELINE_PROFILES.normal_melee.windupMs, 135);
  assert.equal(STRIKE_TIMELINE_PROFILES.normal_melee.hitstopMs, 40);
  assert.equal(STRIKE_TIMELINE_PROFILES.normal_melee.totalDurationMs, 420);
  assert.equal(director.localHitstop.isEntityInHitstop('hero_tank'), true);
  assert.equal(director.localHitstop.stepEntity('uninvolved_bystander', 0.016), 0.016);
  assert.equal(director.localHitstop.stepEntity('hero_tank', 0.010), 0);
  assert.ok(director.localHitstop.stepEntity('hero_tank', 0.050) > 0);

  // Boss signature skill: 1st play in encounter is 1.0-1.5s full sequence; 2nd play auto-abridges!
  const bossDirector = createCombatPresentationDirector({
    preferences: { presentationSpeedMode: 'immersive' },
  });
  const firstBossPlan = bossDirector.planEvent({
    eventId: 'boss_sig_play_1',
    encounterId: 'enc_cinder_boss',
    turnId: 't1',
    sequence: 1,
    type: COMBAT_EVENT_TYPES.HIT_CONFIRMED,
    sourceId: 'archpriest_boss',
    targetId: 'hero_1',
    actionId: 'cinder_cataclysm_slam',
    result: { hit: true, totalDamage: 38 },
    presentation: { isBossSignature: true, actionCategory: 'spell', damageType: 'fire' },
  });
  assert.equal(firstBossPlan.timeline.abridged, false);
  assert.ok(firstBossPlan.totalDurationMs >= 1000 && firstBossPlan.totalDurationMs <= 1500);

  const secondBossPlan = bossDirector.planEvent({
    eventId: 'boss_sig_play_2',
    encounterId: 'enc_cinder_boss',
    turnId: 't3',
    sequence: 2,
    type: COMBAT_EVENT_TYPES.HIT_CONFIRMED,
    sourceId: 'archpriest_boss',
    targetId: 'hero_1',
    actionId: 'cinder_cataclysm_slam',
    result: { hit: true, totalDamage: 36 },
    presentation: { isBossSignature: true, actionCategory: 'spell', damageType: 'fire' },
  });
  assert.equal(secondBossPlan.timeline.abridged, true);
  assert.ok(secondBossPlan.totalDurationMs < 750);

  // Distinct miss / mitigation reasons (all 6 distinguishable!)
  const missReasons = ['dodge', 'cover_blocked', 'shield_blocked', 'save_succeeded', 'immune', 'miss'];
  const observedTags = new Set();
  for (const reason of missReasons) {
    const mp = bossDirector.planEvent({
      eventId: `miss_evt_${reason}`,
      encounterId: 'enc_cinder_boss',
      turnId: 't4',
      sequence: 10,
      type: COMBAT_EVENT_TYPES.MISS_RESOLVED,
      sourceId: 'enemy_1',
      targetId: 'hero_1',
      result: { hit: false, missReason: reason },
    });
    observedTags.add(mp.missProfile.popupTagZh);
  }
  assert.equal(observedTags.size, 6);

  // Periodic DoT damage coalescing & priority tags
  const popups = coalesceDamagePopups(
    [
      { targetId: 'e1', damageType: 'fire', amount: 4, isPeriodic: true },
      { targetId: 'e1', damageType: 'fire', amount: 5, isPeriodic: true },
      { targetId: 'e1', damageType: 'slashing', amount: 22, critical: true, formula: '2d8+6' },
      { targetId: 'e2', damageType: 'fire', amount: 0, immune: true, formula: '8d6' },
    ],
    { primaryTargetId: 'e1' }
  );
  assert.equal(popups.length, 3);
  assert.equal(popups[0].amount, 22);
  assert.deepEqual(popups[0].shortTags, ['暴击']);
  assert.equal(popups[0].showDetailedFormula, true);
  const secondaryPopup = popups.find((p) => p.targetId === 'e2');
  assert.deepEqual(secondaryPopup.shortTags, ['免疫']);
  assert.equal(secondaryPopup.showDetailedFormula, false);
  const mergedDot = popups.find((p) => p.isPeriodic);
  assert.equal(mergedDot.amount, 9);
  assert.equal(mergedDot.mergedTicks, 2);
});

test('W6-B5-5: L2 round cap, manual camera yield, preference toggles, eventId elemental-chain idempotency & strict copy/hygiene gate', () => {
  const director = createCombatPresentationDirector({
    maxCinematicCutsPerRound: 1,
  });

  // 1st L2 boss phase transition in round 1 allowed; 2nd non-story L2 in same round downgraded to L0
  const l2First = director.planEvent({
    eventId: 'evt_boss_phase_1',
    encounterId: 'enc_1',
    turnId: 't1',
    sequence: 1,
    type: COMBAT_EVENT_TYPES.CONDITION_APPLIED,
    sourceId: 'boss_1',
    presentation: { isBossPhaseTransition: true, inSafeViewportZone: true },
  });
  assert.equal(l2First.cameraDirective.level, CAMERA_LEVELS.L2);

  const l2SecondSameRound = director.planEvent({
    eventId: 'evt_boss_phase_2',
    encounterId: 'enc_1',
    turnId: 't1',
    sequence: 2,
    type: COMBAT_EVENT_TYPES.CONDITION_APPLIED,
    sourceId: 'boss_1',
    presentation: { isBossPhaseTransition: true, inSafeViewportZone: true },
  });
  assert.equal(l2SecondSameRound.cameraDirective.level, CAMERA_LEVELS.L0);
  assert.equal(l2SecondSameRound.cameraDirective.moveCamera, false);

  // Manual player camera input immediately yields active camera cue and blocks L1 cuts
  director.startNewRound(2);
  const yieldState = director.notifyPlayerCameraInput();
  assert.equal(yieldState.cameraYieldedToPlayer, true);
  assert.equal(yieldState.activeCameraCue, null);

  const critWhilePlayerRotating = director.planEvent({
    eventId: 'evt_crit_override',
    encounterId: 'enc_1',
    turnId: 't2',
    sequence: 3,
    type: COMBAT_EVENT_TYPES.HIT_CONFIRMED,
    sourceId: 'hero_1',
    targetId: 'boss_1',
    result: { hit: true, critical: true, totalDamage: 30 },
    presentation: { inSafeViewportZone: true },
  });
  assert.equal(critWhilePlayerRotating.cameraDirective.level, CAMERA_LEVELS.L0);
  assert.equal(critWhilePlayerRotating.cameraDirective.moveCamera, false);

  // Preferences: disableCameraShake, disableCinematicCamera, fastEnemyTurns
  director.clearPlayerCameraOverride();
  director.updatePreferences({
    disableCameraShake: true,
    disableCinematicCamera: true,
    fastEnemyTurns: true,
  });
  const fastNoShakePlan = director.planEvent({
    eventId: 'evt_fast_enemy_crit',
    encounterId: 'enc_1',
    turnId: 't3',
    sequence: 4,
    type: COMBAT_EVENT_TYPES.HIT_CONFIRMED,
    sourceId: 'enemy_elite',
    targetId: 'hero_1',
    actorFaction: 'hostile',
    result: { isEnemy: true, hit: true, critical: true, totalDamage: 18 },
    presentation: { isEnemy: true, inSafeViewportZone: true },
  });
  assert.equal(fastNoShakePlan.timeline.shakeAmplitudeM, 0);
  assert.equal(fastNoShakePlan.timeline.speedMultiplier, 2.5);
  assert.equal(fastNoShakePlan.cameraDirective.level, CAMERA_LEVELS.L0);

  // eventId deduplication & elemental chain single-settlement lock (max depth = 3)
  const surfacePlan1 = director.planEvent({
    eventId: 'evt_ignite_grease_01',
    encounterId: 'enc_1',
    turnId: 't4',
    sequence: 5,
    type: COMBAT_EVENT_TYPES.SURFACE_CHANGED,
    sourceId: 'hero_mage',
    presentation: { isElementalChain: true, chainSourceEventId: 'chain_root_99', chainDepth: 1 },
  });
  assert.equal(surfacePlan1.duplicateSkipped, false);
  assert.equal(surfacePlan1.elementalChainAllowed, true);

  // External duplicate trigger with same eventId or chainSourceEventId is strictly blocked!
  const duplicateEventPlan = director.planEvent({
    eventId: 'evt_ignite_grease_01',
    encounterId: 'enc_1',
    turnId: 't4',
    sequence: 5,
    type: COMBAT_EVENT_TYPES.SURFACE_CHANGED,
    sourceId: 'hero_mage',
  });
  assert.equal(duplicateEventPlan.duplicateSkipped, true);
  assert.equal(duplicateEventPlan.elementalChainAllowed, false);

  const duplicateChainLock = director.tryAcquireElementalChainLock('chain_root_99', 1);
  assert.equal(duplicateChainLock.acquired, false);
  assert.equal(duplicateChainLock.reason, 'DUPLICATE_EVENT_ID');

  const depthExceededLock = director.tryAcquireElementalChainLock('chain_depth_4', MAX_ELEMENTAL_CHAIN_DEPTH + 1);
  assert.equal(depthExceededLock.acquired, false);
  assert.equal(depthExceededLock.reason, 'MAX_CHAIN_DEPTH_EXCEEDED');

  // Verify all 11 standard event types are supported
  const all11Types = [
    'actionDeclared',
    'movementResolved',
    'reactionRequested',
    'attackRolled',
    'hitConfirmed',
    'missResolved',
    'damageApplied',
    'conditionApplied',
    'surfaceChanged',
    'actorDefeated',
    'turnEnded',
  ];
  for (const tName of all11Types) {
    const p = director.planEvent({
      eventId: `evt_type_check_${tName}`,
      encounterId: 'enc_types',
      turnId: 't_types',
      sequence: 1,
      type: tName,
      sourceId: 'actor_a',
    });
    assert.equal(p.type, tName);
  }

  // Verify strict copy/IP hygiene & 0 emoji / 0 spaced middle-dot + 100% preserved CombatAndSkillVFX3D exports
  const baselineVfxExports = [
    'BACTRIAN_PACK_CAMEL_BATTLE_SUPPORT',
    'COMBAT_VFX_PATTERN_KINDS',
    'CombatAndSkillVFX3D',
    'CombatAndSkillVFXDirector3D',
    'EIGHT_VFX_SCHOOLS_SPEC',
    'EIGHT_VFX_SCHOOL_IDS',
    'EIGHT_VFX_SCHOOL_LIGHT_CALIBRATION_V19',
    'HOSTILE_UNIT_TACTICAL_SKILLS_25',
    'HOSTILE_UNIT_TACTICAL_SKILLS_LIST',
    'ISEKAI_AND_CULINARY_VFX_CATALOG_8',
    'ISEKAI_AND_CULINARY_VFX_LIST',
    'ISEKAI_AND_CULINARY_VFX_SPECS_8',
    'PooledSpellPointLightRig3D',
    'SPELL_LIGHT_ENCLOSURE_PROFILES_V19',
    'UTILITY_ITEM_COMBAT_SKILLS_32',
    'UTILITY_ITEM_COMBAT_SKILLS_LIST',
    'consumeCamelFreeActionLargePotion',
    'default',
    'evaluateBactrianCamelRoundStartSupport',
    'resolveEightSchoolVfxId',
    'resolveHostileUnitTacticalSkill',
    'resolveIsekaiOrCulinaryVfxKind',
    'resolveTacticalCounterInteraction',
    'resolveUtilityItemCombatSkill',
    'sanitizeSpellLightChromaColor',
    'spawnIsekaiAndCulinaryVfx3D',
    'playCombatPresentationCue3D',
    'playCombatPresentationBatch3D',
  ];
  for (const sym of baselineVfxExports) {
    assert.ok(sym in VfxModule, `CombatAndSkillVFX3D missing export: ${sym}`);
  }

  const ownedFiles = [
    'src/combat/TacticalPathPreview.js',
    'src/combat/CombatPresentationDirector.js',
    'src/systems/CombatAndSkillVFX3D.js',
    'tests/wp/W6-B5/path-preview-and-presentation.test.js',
  ];
  const emojiRe = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/u;
  for (const rel of ownedFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(emojiRe.test(content), false, `${rel} must contain 0 Unicode Emoji`);
    assert.equal(content.includes(' \u00b7 '), false, `${rel} must contain 0 spaced middle-dots`);
    if (rel.startsWith('src/')) {
      const issues = scanSourceForCopyAndIp(content, rel);
      assert.deepEqual(issues, [], `${rel} must have 0 copy/IP issues`);
    }
  }
});
