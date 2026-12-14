/**
 * @file tests/wp/W6-B2/action-registry-and-target-resolver.test.js
 * Verification suite for V20 Wave 6 W6-B2 (P0-2):
 * - `CombatActionRegistry` (213+ normalized frozen `CombatActionDefinition` records)
 * - `CombatTargetResolver` (viewport click/hover target resolution & AoE enumeration)
 * - `UnifiedRulesAndNarrativeBridge.js` export preservation & zero external IP leaks.
 *
 * Strict Hygiene: zero Unicode Emoji, zero spaced middle-dots, zero external IP terms.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  ACTION_CATEGORIES,
  ACTION_COSTS,
  TARGETING_KINDS,
  TARGETING_SHAPES,
  CombatActionRegistry,
  defaultCombatActionRegistry,
  getAction,
  listByCategory,
  listReactions,
  listConcentrationActions,
  validateActionDefinition,
  validateCatalog,
} from '../../../src/combat/CombatActionRegistry.js';

import {
  TARGET_RESOLUTION_CODES,
  CombatTargetResolver,
  resolveTargetSelection,
  validateTarget,
  enumerateAreaAffectedCombatants,
} from '../../../src/combat/CombatTargetResolver.js';

import * as Bridge from '../../../src/rules/UnifiedRulesAndNarrativeBridge.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

function makeUnit({
  id,
  name,
  faction = 'party',
  x = 0,
  y = 0,
  z = 0,
  hp = 28,
  maxHp = 28,
  moveRemainingMeters = 9.0,
  isDowned = false,
  isDead = false,
} = {}) {
  return {
    id,
    name,
    faction,
    hp,
    maxHp,
    moveRemainingMeters,
    isDowned,
    isDead,
    position: { x, y, z },
  };
}

function wrapWorldEntity(unit, kind = null) {
  const resolvedKind = kind || (unit.faction === 'party' ? 'party' : 'enemy');
  return {
    id: unit.id,
    kind: resolvedKind,
    unit,
    mesh: {
      position: { ...unit.position },
    },
  };
}

test('W6-B2-1: CombatActionRegistry normalizes 100% of 213+ actions & spells into frozen schema-compliant definitions', () => {
  const rawKeys = Object.keys(Bridge.ALL_SPELLS_AND_ACTIONS);
  assert.ok(rawKeys.length >= 213, `Expected >= 213 raw catalog entries, got ${rawKeys.length}`);

  const report = validateCatalog();
  assert.equal(report.ok, true, `Catalog validation failed: ${report.errors.join('; ')}`);
  assert.ok(report.totalCount >= 213);
  assert.equal(report.errors.length, 0);

  // Every raw action ID in ALL_SPELLS_AND_ACTIONS is present and frozen
  for (const id of rawKeys) {
    const def = getAction(id);
    assert.ok(def, `Missing normalized action for "${id}"`);
    const check = validateActionDefinition(def);
    assert.equal(check.ok, true, `Invalid definition "${id}": ${check.errors.join(', ')}`);
    assert.equal(Object.isFrozen(def), true);
    assert.equal(Object.isFrozen(def.targeting), true);
    assert.equal(Object.isFrozen(def.effects), true);
  }

  // Unifies both `cost === 'reaction'` and `actionCost === 'reaction'` (all 9 raw + extended reaction)
  const reactions = listReactions();
  assert.ok(reactions.length >= 9, `Expected >= 9 reactions, got ${reactions.length}`);
  for (const rId of [
    'counterspell',
    'feather_fall',
    'shield_reaction',
    'hellish_rebuke',
    'stones_endurance',
    'cutting_words',
    'warding_flare',
    'iron_wok_parry_riposte',
  ]) {
    const rDef = getAction(rId);
    assert.ok(rDef, `Expected reaction "${rId}" to exist`);
    assert.equal(rDef.cost, 'reaction', `Expected "${rId}" cost to normalize to "reaction"`);
  }

  // Concentration count matches 45 audited entries
  const conc = listConcentrationActions();
  assert.ok(conc.length >= 45, `Expected >= 45 concentration actions, got ${conc.length}`);

  // All 7 categories, 4 costs, 7 targeting kinds, and 4 shapes are represented
  const grouped = listByCategory();
  for (const cat of ACTION_CATEGORIES) {
    assert.ok(Array.isArray(grouped[cat]));
    assert.ok(grouped[cat].length > 0, `Category "${cat}" should have >= 1 entry`);
    assert.deepEqual(listByCategory(cat), grouped[cat]);
  }
  for (const cost of ACTION_COSTS) {
    assert.ok(report.costCounts[cost] > 0, `Cost "${cost}" should have >= 1 entry`);
  }
  for (const kind of TARGETING_KINDS) {
    assert.ok(
      report.targetingKindCounts[kind] > 0,
      `Targeting kind "${kind}" should have >= 1 entry`
    );
  }
  for (const shape of TARGETING_SHAPES) {
    assert.ok(report.shapeCounts[shape] > 0, `Targeting shape "${shape}" should have >= 1 entry`);
  }
});

test('W6-B2-2: P0-2 flagship actions normalize accurately without runtime display-name guessing', () => {
  const jump = getAction('act_jump');
  assert.equal(jump.category, 'common_action');
  assert.equal(jump.cost, 'bonus');
  assert.equal(jump.movementCostM, 3);
  assert.equal(jump.maxVerticalStepM, 2.2);
  assert.equal(jump.targeting.kind, 'ground');
  assert.equal(jump.targeting.shape, 'single');
  assert.equal(jump.targeting.rangeM, 4.5);

  const healingWord = getAction('healing_word');
  assert.equal(healingWord.category, 'leveled_spell');
  assert.equal(healingWord.cost, 'bonus');
  assert.equal(healingWord.healDice, '1d4');
  assert.equal(healingWord.targeting.kind, 'ally');
  assert.equal(healingWord.targeting.shape, 'single');
  assert.equal(healingWord.targeting.rangeM, 18);
  assert.equal(healingWord.targeting.allowDowned, true);

  const cureWounds = getAction('cure_wounds');
  assert.equal(cureWounds.cost, 'action');
  assert.equal(cureWounds.healDice, '1d8');
  assert.equal(cureWounds.targeting.kind, 'ally');
  assert.equal(cureWounds.targeting.shape, 'single');
  assert.equal(cureWounds.targeting.rangeM, 1.8);
  assert.equal(cureWounds.targeting.allowDowned, true);

  const revivify = getAction('revivify');
  assert.equal(revivify.targeting.kind, 'ally');
  assert.equal(revivify.targeting.allowDowned, true);
  assert.equal(revivify.targeting.allowSelf, false);
  assert.equal(revivify.allowDead, true);

  const haste = getAction('haste');
  assert.equal(haste.targeting.kind, 'ally');
  assert.equal(haste.targeting.shape, 'single');
  assert.equal(haste.targeting.allowDowned, false);
  assert.equal(haste.concentration, true);

  const fireball = getAction('fireball');
  assert.equal(fireball.targeting.kind, 'ground');
  assert.equal(fireball.targeting.shape, 'circle');
  assert.equal(fireball.targeting.rangeM, 24);
  assert.equal(fireball.targeting.radiusM, 4.5);

  const coneOfCold = getAction('cone_of_cold');
  assert.equal(coneOfCold.targeting.shape, 'cone');
  assert.equal(coneOfCold.targeting.radiusM, 9);

  const lightningBolt = getAction('lightning_bolt');
  assert.equal(lightningBolt.targeting.shape, 'line');
  assert.equal(lightningBolt.targeting.lineLengthM, 24);
  assert.equal(lightningBolt.targeting.lineWidthM, 1.5);

  for (const selfActionId of ['act_dash', 'act_disengage', 'act_hide']) {
    const def = getAction(selfActionId);
    assert.equal(def.category, 'common_action');
    assert.equal(def.targeting.kind, 'self');
  }

  const shove = getAction('act_shove');
  assert.equal(shove.category, 'common_action');
  assert.equal(shove.cost, 'bonus');
  assert.equal(shove.targeting.kind, 'enemy');

  // Verify renaming a localized nameZh never alters normalized targeting semantics
  const customReg = new CombatActionRegistry({
    includeExtendedActions: false,
    catalog: {
      custom_renamed_heal: {
        id: 'custom_renamed_heal',
        name: '随便改名的神秘技能',
        enName: 'Arbitrary Title',
        category: 'spell',
        level: 1,
        actionCost: 'bonus',
        range: 12,
        targetType: 'ally',
        attackType: 'heal',
        healDice: '1d6',
      },
    },
  });
  const customDef = customReg.getAction('custom_renamed_heal');
  assert.equal(customDef.targeting.kind, 'ally');
  assert.equal(customDef.healDice, '1d6');
  assert.equal(customDef.targeting.allowDowned, true);
});

test('W6-B2-3: Ground & surface targeting (act_jump, misty_step, web) validates range, movement budget, elevation & standability', () => {
  const actor = makeUnit({
    id: 'kallen',
    name: '凯伦',
    faction: 'party',
    x: 0,
    y: 0,
    z: 0,
    moveRemainingMeters: 6.0,
  });
  const enemy = makeUnit({
    id: 'goblin_1',
    name: '灰岭劫掠兵',
    faction: 'enemy',
    x: 2.0,
    y: 0,
    z: 0,
  });

  // 1) Valid jump onto open ground within 4.5m and <= 2.2m elevation
  const validJump = resolveTargetSelection({
    actionId: 'act_jump',
    actor,
    hitEntity: null,
    hitPoint: { x: 0, y: 1.6, z: 3.8 },
    combatants: [actor, enemy],
  });
  assert.equal(validJump.ok, true);
  assert.equal(validJump.valid, true);
  assert.equal(validJump.keepAiming, false);
  assert.equal(validJump.movementCostM, 3);
  assert.deepEqual(validJump.targetPoint, { x: 0, y: 1.6, z: 3.8 });
  assert.equal(validJump.promptZh.includes('敌对目标'), false);

  // 2) Jump out of 4.5m range -> TARGET_OUT_OF_RANGE, keepAiming: true
  const farJump = resolveTargetSelection({
    actionId: 'act_jump',
    actor,
    hitPoint: { x: 0, y: 0, z: 6.2 },
  });
  assert.equal(farJump.ok, false);
  assert.equal(farJump.keepAiming, true);
  assert.equal(farJump.reasonCode, TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE);

  // 3) Jump onto > 2.2m cliff ledge -> ELEVATION_EXCEEDED
  const highJump = resolveTargetSelection({
    actionId: 'act_jump',
    actor,
    hitPoint: { x: 0, y: 3.4, z: 2.5 },
  });
  assert.equal(highJump.ok, false);
  assert.equal(highJump.reasonCode, TARGET_RESOLUTION_CODES.ELEVATION_EXCEEDED);

  // 4) Misty step onto +4.8m high balcony within 12m SUCCEEDS (teleport ignores jump step height)
  const mistyHigh = resolveTargetSelection({
    actionId: 'misty_step',
    actor,
    hitPoint: { x: 0, y: 4.8, z: 9.5 },
  });
  assert.equal(mistyHigh.ok, true);
  assert.deepEqual(mistyHigh.targetPoint, { x: 0, y: 4.8, z: 9.5 });

  // 5) Insufficient remaining movement (< 3.0m) blocks act_jump
  const tiredActor = makeUnit({
    id: 'kallen_tired',
    name: '凯伦',
    x: 0,
    y: 0,
    z: 0,
    moveRemainingMeters: 1.5,
  });
  const tiredJump = resolveTargetSelection({
    actionId: 'act_jump',
    actor: tiredActor,
    hitPoint: { x: 0, y: 0, z: 2.5 },
  });
  assert.equal(tiredJump.ok, false);
  assert.equal(tiredJump.reasonCode, TARGET_RESOLUTION_CODES.INSUFFICIENT_MOVEMENT);

  // 6) Unstandable chasm rejected via terrainSampler, occupied spot rejected via DESTINATION_OCCUPIED
  const chasmJump = resolveTargetSelection({
    actionId: 'act_jump',
    actor,
    hitPoint: { x: -2.0, y: -8.0, z: 2.0 },
    terrainSampler: {
      isStandable: (x) => x > -1.0,
    },
  });
  assert.equal(chasmJump.ok, false);
  assert.equal(chasmJump.reasonCode, TARGET_RESOLUTION_CODES.UNSTANDABLE_TERRAIN);

  const occupiedJump = resolveTargetSelection({
    actionId: 'act_jump',
    actor,
    hitPoint: { x: 2.0, y: 0, z: 0 },
    combatants: [actor, enemy],
  });
  assert.equal(occupiedJump.ok, false);
  assert.equal(occupiedJump.reasonCode, TARGET_RESOLUTION_CODES.DESTINATION_OCCUPIED);

  // 7) Surface creation spell (`web`, radius 4.0m) resolves ground point, affected units, and friendly-fire overlap
  const distantEnemy = makeUnit({ id: 'goblin_2', name: '远端劫掠兵', faction: 'enemy', x: 8.0, y: 0, z: 0 });
  const webClean = resolveTargetSelection({
    actionId: 'web',
    actor,
    hitPoint: { x: 8.0, y: 0, z: 0 },
    combatants: [actor, enemy, distantEnemy],
  });
  assert.equal(webClean.ok, true);
  assert.equal(webClean.targetKind, 'surface');
  assert.deepEqual(webClean.affectedTargetIds, ['goblin_2']);
  assert.deepEqual(webClean.friendlyFireIds, []);

  const webClose = resolveTargetSelection({
    actionId: 'web',
    actor,
    hitPoint: { x: 2.0, y: 0, z: 0 },
    combatants: [actor, enemy],
  });
  assert.equal(webClose.ok, true);
  assert.deepEqual(webClose.affectedTargetIds, ['kallen', 'goblin_1']);
  assert.deepEqual(webClose.friendlyFireIds, ['kallen']);
});

test('W6-B2-4: Ally targeting (healing_word, cure_wounds, haste, revivify) hits allies cleanly, never self-casts on ground click, and handles downed/dead states', () => {
  const cleric = makeUnit({ id: 'serina', name: '瑟琳娜', faction: 'party', x: 0, y: 0, z: 0 });
  const fighter = makeUnit({
    id: 'kallen',
    name: '凯伦',
    faction: 'party',
    x: 1.4,
    y: 0,
    z: 0,
    hp: 12,
  });
  const downedRogue = makeUnit({
    id: 'penn',
    name: '佩恩',
    faction: 'party',
    x: 6.0,
    y: 0,
    z: 0,
    hp: 0,
    isDowned: true,
  });
  const fallenMage = makeUnit({
    id: 'ruda',
    name: '露妲',
    faction: 'party',
    x: 4.0,
    y: 0,
    z: 0,
    hp: 0,
    isDead: true,
  });
  const enemy = makeUnit({ id: 'orc_1', name: '铁棘战卒', faction: 'enemy', x: 3.0, y: 0, z: 0 });

  // 1) healing_word & cure_wounds clicking teammate succeed (previously failed with "需指定一名敌对目标"!)
  const hwOnFighter = resolveTargetSelection({
    actionId: 'healing_word',
    actor: cleric,
    hitEntity: wrapWorldEntity(fighter),
    hitPoint: fighter.position,
  });
  assert.equal(hwOnFighter.ok, true);
  assert.equal(hwOnFighter.primaryTargetId, 'kallen');

  const cwOnFighter = resolveTargetSelection({
    actionId: 'cure_wounds',
    actor: cleric,
    hitEntity: wrapWorldEntity(fighter),
    hitPoint: fighter.position,
  });
  assert.equal(cwOnFighter.ok, true);
  assert.equal(cwOnFighter.primaryTargetId, 'kallen');

  // 2) haste clicking teammate succeeds; haste clicking EMPTY GROUND strictly keeps aiming and NEVER silently self-casts!
  const hasteOnFighter = resolveTargetSelection({
    actionId: 'haste',
    actor: cleric,
    hitEntity: wrapWorldEntity(fighter),
    hitPoint: fighter.position,
  });
  assert.equal(hasteOnFighter.ok, true);
  assert.equal(hasteOnFighter.primaryTargetId, 'kallen');

  const hasteOnGround = resolveTargetSelection({
    actionId: 'haste',
    actor: cleric,
    hitEntity: null,
    hitPoint: { x: 3.0, y: 0, z: 4.0 },
  });
  assert.equal(hasteOnGround.ok, false);
  assert.equal(hasteOnGround.valid, false);
  assert.equal(hasteOnGround.keepAiming, true);
  assert.equal(hasteOnGround.reasonCode, TARGET_RESOLUTION_CODES.TARGET_ALLY_REQUIRED);
  assert.equal(hasteOnGround.primaryTarget, null);
  assert.equal(hasteOnGround.promptZh, '请选择一名队友');

  // Same strict non-self-cast check when healing_word or cure_wounds clicks empty ground or an enemy
  for (const actId of ['healing_word', 'cure_wounds', 'sanctuary']) {
    const missGround = resolveTargetSelection({
      actionId: actId,
      actor: cleric,
      hitEntity: null,
      hitPoint: { x: 2, y: 0, z: 2 },
    });
    assert.equal(missGround.ok, false);
    assert.equal(missGround.keepAiming, true);
    assert.equal(missGround.reasonCode, TARGET_RESOLUTION_CODES.TARGET_ALLY_REQUIRED);
    assert.equal(missGround.promptZh, '请选择一名队友');

    const clickEnemy = resolveTargetSelection({
      actionId: actId,
      actor: cleric,
      hitEntity: wrapWorldEntity(enemy),
      hitPoint: enemy.position,
    });
    assert.equal(clickEnemy.ok, false);
    assert.equal(clickEnemy.keepAiming, true);
    assert.equal(clickEnemy.reasonCode, TARGET_RESOLUTION_CODES.TARGET_ALLY_REQUIRED);
  }

  // Explicitly clicking self avatar is permitted when allowSelf=true (haste, healing_word), but rejected when allowSelf=false (bardic_inspiration, revivify)
  const hasteExplicitSelf = resolveTargetSelection({
    actionId: 'haste',
    actor: cleric,
    hitEntity: wrapWorldEntity(cleric),
    hitPoint: cleric.position,
  });
  assert.equal(hasteExplicitSelf.ok, true);
  assert.equal(hasteExplicitSelf.primaryTargetId, 'serina');

  const inspirationSelf = resolveTargetSelection({
    actionId: 'bardic_inspiration',
    actor: cleric,
    hitEntity: wrapWorldEntity(cleric),
  });
  assert.equal(inspirationSelf.ok, false);
  assert.equal(inspirationSelf.reasonCode, TARGET_RESOLUTION_CODES.TARGET_SELF_NOT_ALLOWED);

  // 3) Downed & dead ally triage: healing_word revives 0-HP downed ally, haste rejects downed ally, revivify revives dead ally
  const hwOnDowned = resolveTargetSelection({
    actionId: 'healing_word',
    actor: cleric,
    hitEntity: downedRogue,
  });
  assert.equal(hwOnDowned.ok, true);
  assert.equal(hwOnDowned.primaryTargetId, 'penn');

  const hasteOnDowned = resolveTargetSelection({
    actionId: 'haste',
    actor: cleric,
    hitEntity: downedRogue,
  });
  assert.equal(hasteOnDowned.ok, false);
  assert.equal(hasteOnDowned.reasonCode, TARGET_RESOLUTION_CODES.TARGET_DOWNED_NOT_ALLOWED);

  const hwOnDead = resolveTargetSelection({
    actionId: 'healing_word',
    actor: cleric,
    hitEntity: fallenMage,
  });
  assert.equal(hwOnDead.ok, false);
  assert.equal(hwOnDead.reasonCode, TARGET_RESOLUTION_CODES.TARGET_DEAD);

  const revivifyOnDead = resolveTargetSelection({
    actionId: 'revivify',
    actor: cleric,
    hitEntity: fallenMage,
  });
  assert.equal(revivifyOnDead.ok, true);
  assert.equal(revivifyOnDead.primaryTargetId, 'ruda');
});

test('W6-B2-5: Circle, Cone, and Line AoE enumeration, friendly-fire warning, range & LOS blocking', () => {
  const wizard = makeUnit({ id: 'wizard', name: '奥伦', faction: 'party', x: 0, y: 0, z: 0 });
  const vanguardAlly = makeUnit({
    id: 'kallen',
    name: '凯伦',
    faction: 'party',
    x: 0.5,
    y: 0,
    z: 10.0,
  });
  const enemyA = makeUnit({ id: 'e_a', name: '敌兵甲', faction: 'enemy', x: 0, y: 0, z: 12.0 });
  const enemyB = makeUnit({ id: 'e_b', name: '敌兵乙', faction: 'enemy', x: 2.0, y: 0, z: 11.5 });
  const enemyFar = makeUnit({ id: 'e_far', name: '远处弓手', faction: 'enemy', x: 18.0, y: 0, z: 0 });
  const allUnits = [wizard, vanguardAlly, enemyA, enemyB, enemyFar];

  const resolver = new CombatTargetResolver();

  // 1) Fireball (circle radius 4.5m at (0, 0, 11.5)) -> hits enemyA, enemyB, AND flags vanguardAlly in friendlyFireIds!
  const fbRes = resolver.resolveTargetSelection({
    actionId: 'fireball',
    actor: wizard,
    hitPoint: { x: 0, y: 0, z: 11.5 },
    combatants: allUnits,
  });
  assert.equal(fbRes.ok, true);
  assert.equal(fbRes.targetShape, 'circle');
  assert.deepEqual([...fbRes.affectedTargetIds].sort(), ['e_a', 'e_b', 'kallen']);
  assert.deepEqual(fbRes.friendlyFireIds, ['kallen']);
  assert.equal(fbRes.hasFriendlyFireWarning, true);

  // 2) Cone of Cold (9m 60-deg cone aimed along +Z) -> hits targets within 9m cone, excludes caster & 12m/lateral units
  const nearConeEnemy = makeUnit({ id: 'e_cone', name: '近敌', faction: 'enemy', x: 1.2, y: 0, z: 6.5 });
  const flankEnemy = makeUnit({ id: 'e_flank', name: '侧敌', faction: 'enemy', x: 6.0, y: 0, z: 1.0 });
  const coneRes = resolver.resolveTargetSelection({
    actionId: 'cone_of_cold',
    actor: wizard,
    hitPoint: { x: 0, y: 0, z: 8.0 },
    combatants: [wizard, nearConeEnemy, flankEnemy, enemyA],
  });
  assert.equal(coneRes.ok, true);
  assert.equal(coneRes.targetShape, 'cone');
  assert.deepEqual(coneRes.affectedTargetIds, ['e_cone']);

  // 3) Lightning Bolt (24m x 1.5m line aimed along +Z) -> hits vanguardAlly (x=0.5 <= 0.75+footR) & enemyA (x=0, z=12), misses enemyB (x=2.0)
  const lineRes = resolver.resolveTargetSelection({
    actionId: 'lightning_bolt',
    actor: wizard,
    hitPoint: { x: 0, y: 0, z: 20.0 },
    combatants: allUnits,
  });
  assert.equal(lineRes.ok, true);
  assert.equal(lineRes.targetShape, 'line');
  assert.deepEqual([...lineRes.affectedTargetIds].sort(), ['e_a', 'kallen']);
  assert.deepEqual(lineRes.friendlyFireIds, ['kallen']);

  // 4) Range & LOS rejection on single-target enemy attack
  const outOfRangeMelee = validateTarget({
    actionId: 'basic_melee',
    actor: wizard,
    targetUnit: enemyA,
  });
  assert.equal(outOfRangeMelee.ok, false);
  assert.equal(outOfRangeMelee.reasonCode, TARGET_RESOLUTION_CODES.TARGET_OUT_OF_RANGE);

  const losBlockedSpell = validateTarget({
    actionId: 'fire_bolt',
    actor: wizard,
    targetUnit: enemyA,
    losChecker: () => false,
  });
  assert.equal(losBlockedSpell.ok, false);
  assert.equal(losBlockedSpell.reasonCode, TARGET_RESOLUTION_CODES.NO_LINE_OF_SIGHT);

  // 5) enumerateAreaAffectedCombatants standalone check on ally-only AoE (`bless`) excludes enemies
  const blessArea = enumerateAreaAffectedCombatants({
    actionDef: getAction('bless'),
    originPoint: wizard.position,
    aimPoint: { x: 0.2, y: 0, z: 10.5 },
    actor: wizard,
    combatants: allUnits,
  });
  assert.deepEqual(blessArea.affectedTargetIds, ['kallen']);
  assert.deepEqual(blessArea.friendlyFireIds, []);
});

test('W6-B2-6: UnifiedRulesAndNarrativeBridge export preservation, bridge helpers, zero emoji/spaced-dot & strict IP gate 0 errors', () => {
  // Bridge helpers work identically to direct registry queries
  assert.equal(Bridge.getCombatActionRegistry(), defaultCombatActionRegistry);
  assert.equal(Bridge.getNormalizedCombatAction('act_jump').targeting.kind, 'ground');
  assert.ok(Bridge.listNormalizedReactionActions().length >= 9);
  assert.equal(Bridge.validateNormalizedCombatActionCatalog().ok, true);
  assert.ok(Array.isArray(Bridge.listNormalizedCombatActionsByCategory('cantrip')));

  // Core legacy exports remain intact
  for (const sym of [
    'ALL_SPELLS_AND_ACTIONS',
    'ALL_ITEMS_CATALOG',
    'ALL_FEATS_CATALOG',
    'ALL_QUEST_CHAINS',
    'bootstrapAllRulesAndCatalogs',
    'createFullHeroCharacter',
    'getCreatorCatalogForUI',
    'executeUnifiedIsekaiAction',
    'UnifiedQuestAndWorldNarrativeHub',
  ]) {
    assert.ok(sym in Bridge, `Expected export "${sym}" to remain preserved on Bridge`);
  }

  const repoRoot = process.cwd();
  const auditedFiles = [
    'src/combat/CombatActionRegistry.js',
    'src/combat/CombatTargetResolver.js',
    'src/rules/UnifiedRulesAndNarrativeBridge.js',
    'tests/wp/W6-B2/action-registry-and-target-resolver.test.js',
  ];
  const handoffRel = 'docs/engineering/handoffs/W6-B2.md';
  if (fs.existsSync(path.join(repoRoot, handoffRel))) {
    auditedFiles.push(handoffRel);
  }

  const emojiRe = /\p{Extended_Pictographic}/u;
  const spacedDotRe = /\s\u00b7|\u00b7\s/;

  for (const rel of auditedFiles) {
    const content = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
    assert.equal(emojiRe.test(content), false, `Forbidden Unicode Emoji in ${rel}`);
    assert.equal(spacedDotRe.test(content), false, `Forbidden spaced middle-dot in ${rel}`);

    if (rel.endsWith('.js')) {
      const issues = scanSourceForCopyAndIp(content, rel);
      const errors = issues.filter((i) => i.severity === 'error');
      assert.equal(
        errors.length,
        0,
        `check-copy-and-ip error(s) in ${rel}: ${JSON.stringify(errors)}`
      );
    }
  }
});
