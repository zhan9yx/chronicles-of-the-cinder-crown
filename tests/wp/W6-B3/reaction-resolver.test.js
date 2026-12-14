/**
 * @file tests/wp/W6-B3/reaction-resolver.test.js
 * V20 Wave 6 (W6-B3): Unit & Integration Tests for Event-Driven ReactionResolver
 * and ExpandedGrimoireSpells Normalization / Copy & IP Sanitization.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  REACTION_TRIGGER_TYPES,
  REACTION_POLICIES,
  BUILTIN_REACTION_CATALOG,
  ReactionResolver,
  createReactionResolver,
  isReactionDefinition,
  normalizeReactionEntry,
  normalizeReactionCatalog,
  getActorKnownReactions,
  isValidReactionWindow,
  inspectAvailableSpellSlot,
} from '../../../src/combat/ReactionResolver.js';

import * as GrimoireModule from '../../../src/rules/expansions/ExpandedGrimoireSpells.js';
import { SPELLS_AND_ACTIONS } from '../../../src/rules/DnD5eCombatAndSpells.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import {
  validateTextHygiene,
  validateNoSmoothPrimitives,
} from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function makeActor(overrides = {}) {
  return {
    id: 'ally_wizard',
    name: '露妲',
    faction: 'party',
    hp: 32,
    maxHp: 32,
    tempHp: 0,
    ac: 15,
    acBonusTemp: 0,
    reaction: 1,
    proficiencyBonus: 3,
    spellcastingAbility: 'INT',
    abilities: { STR: 10, DEX: 14, CON: 14, INT: 18, WIS: 12, CHA: 10 },
    spellSlots: { 1: 2, 2: 2, 3: 1, 4: 0, 5: 1 },
    knownActions: [
      'shield_reaction',
      'counterspell',
      'hellish_rebuke',
      'feather_fall',
      'absorb_elements',
    ],
    meleeWeapon: {
      name: '青纹银短杖',
      damageDice: '1d6',
      ability: 'STR',
      damageType: 'Bludgeoning',
      range: 1.8,
    },
    conditions: [],
    position: { x: 0, y: 0, z: 0 },
    ...overrides,
  };
}

function makeEnemy(overrides = {}) {
  return {
    id: 'foe_cultist',
    name: '灰烬术士',
    faction: 'hostile',
    hp: 40,
    maxHp: 40,
    tempHp: 0,
    ac: 13,
    reaction: 1,
    abilities: { STR: 12, DEX: 12, CON: 12, INT: 16, WIS: 10, CHA: 14 },
    spellSlots: { 1: 2, 3: 2 },
    knownActions: [],
    conditions: [],
    position: { x: 8, y: 0, z: 0 },
    ...overrides,
  };
}

test('1. Unified reaction normalization recognizes both cost=reaction and actionCost=reaction across live catalogs', () => {
  // Legacy entries with ONLY actionCost: 'reaction' (e.g. DnD5eCombatAndSpells shield_reaction & hellish_rebuke)
  const onlyActionCost = {
    id: 'shield_reaction',
    name: '护盾术',
    level: 1,
    actionCost: 'reaction',
    acBonus: 5,
  };
  // Entries with ONLY cost: 'reaction'
  const onlyCost = {
    id: 'feather_fall',
    name: '羽落术',
    level: 1,
    cost: 'reaction',
    range: 18,
  };
  // Non-reaction standard action
  const standardAction = {
    id: 'fireball',
    name: '火球术',
    level: 3,
    cost: 'action',
    actionCost: 'action',
  };

  assert.equal(isReactionDefinition(onlyActionCost), true);
  assert.equal(isReactionDefinition(onlyCost), true);
  assert.equal(isReactionDefinition(standardAction), false);
  assert.equal(normalizeReactionEntry(standardAction), null);

  const normA = normalizeReactionEntry(onlyActionCost);
  const normB = normalizeReactionEntry(onlyCost);
  assert.equal(normA.cost, 'reaction');
  assert.equal(normA.actionCost, 'reaction');
  assert.equal(normA.reactionKind, 'shield');
  assert.deepEqual(normA.triggerTypes, [REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING]);

  assert.equal(normB.cost, 'reaction');
  assert.equal(normB.actionCost, 'reaction');
  assert.equal(normB.reactionKind, 'feather_fall');
  assert.deepEqual(normB.triggerTypes, [REACTION_TRIGGER_TYPES.FALL_IMMINENT]);

  // Live merged SPELLS_AND_ACTIONS catalog normalization
  const liveCatalog = normalizeReactionCatalog(SPELLS_AND_ACTIONS);
  for (const requiredId of [
    'shield_reaction',
    'hellish_rebuke',
    'counterspell',
    'feather_fall',
    'spell_silver_mirror_aegis',
    'opportunity_attack',
    'absorb_elements',
    'uncanny_dodge',
  ]) {
    assert.ok(liveCatalog[requiredId], `Missing normalized reaction "${requiredId}"`);
    assert.equal(liveCatalog[requiredId].cost, 'reaction');
    assert.equal(liveCatalog[requiredId].actionCost, 'reaction');
  }

  const actor = makeActor({
    knownActions: ['shield_reaction', 'hellish_rebuke', 'counterspell', 'fireball'],
  });
  const known = getActorKnownReactions(actor, liveCatalog);
  const knownIds = known.map((r) => r.id);
  assert.ok(knownIds.includes('shield_reaction'));
  assert.ok(knownIds.includes('hellish_rebuke'));
  assert.ok(knownIds.includes('counterspell'));
  assert.ok(knownIds.includes('opportunity_attack'));
  assert.ok(!knownIds.includes('fireball'));
});

test('2. Shield (shield / shield_reaction) triggers ONLY when attack_hit_pending is reversible or Magic Missile', () => {
  const wizard = makeActor({ ac: 15, spellSlots: { 1: 2 } });
  const enemy = makeEnemy();
  const resolver = createReactionResolver({
    catalog: SPELLS_AND_ACTIONS,
    actors: [wizard, enemy],
    getActors: () => [wizard, enemy],
  });

  // (a) Enemy has not rolled attack yet -> never blindly prompt!
  const blindPreTurn = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_1',
    turnId: 't_1',
    triggerEventId: 'evt_preturn_blind',
    defender: wizard,
    attacker: enemy,
  });
  assert.equal(blindPreTurn.triggered, false);

  // (b) Attack already misses (14 < AC 15) -> never waste Shield
  const alreadyMiss = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_1',
    turnId: 't_1',
    triggerEventId: 'evt_miss',
    defender: wizard,
    attacker: enemy,
    attackTotal: 14,
    naturalRoll: 9,
  });
  assert.equal(alreadyMiss.triggered, false);

  // (c) Natural 20 critical hit -> +5 AC cannot reverse a Nat 20 crit
  const nat20Crit = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_1',
    turnId: 't_1',
    triggerEventId: 'evt_nat20',
    defender: wizard,
    attacker: enemy,
    attackTotal: 18,
    naturalRoll: 20,
    isCrit: true,
  });
  assert.equal(nat20Crit.triggered, false);

  // (d) Overwhelming hit (attackTotal 21 >= 15 + 5) -> +5 AC is futile, do not prompt
  const futileHit = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_1',
    turnId: 't_1',
    triggerEventId: 'evt_futile_21',
    defender: wizard,
    attacker: enemy,
    attackTotal: 21,
    naturalRoll: 15,
  });
  assert.equal(futileHit.triggered, false);

  // (e) Reversible hit (attackTotal 18 vs AC 15 -> 18 < 20) -> opens standard ReactionWindow
  const attackState = { hit: true, blockedByShield: false };
  const validHit = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_1',
    turnId: 't_1',
    triggerEventId: 'evt_reversible_18',
    defender: wizard,
    attacker: enemy,
    attackTotal: 18,
    naturalRoll: 13,
    attackState,
  });

  assert.equal(validHit.triggered, true);
  assert.equal(validHit.status, 'awaiting_decision');
  assert.equal(isValidReactionWindow(validHit.window), true);
  assert.deepEqual(validHit.window.eligibleActions, ['shield_reaction']);
  assert.equal(validHit.window.policy, REACTION_POLICIES.ASK);
  assert.equal(wizard.reaction, 1);
  assert.equal(wizard.spellSlots[1], 2);

  const res = resolver.resolveWindow(validHit.window.resumeToken, { accepted: true });
  assert.equal(res.ok, true);
  assert.equal(res.accepted, true);
  assert.equal(res.hitReversed, true);
  assert.equal(res.finalHit, false);
  assert.equal(res.effectiveAC, 20);
  assert.equal(attackState.hit, false);
  assert.equal(attackState.blockedByShield, true);
  assert.equal(wizard.reaction, 0);
  assert.equal(wizard.spellSlots[1], 1);
  // Must NOT mutate permanent acBonusTemp
  assert.equal(wizard.acBonusTemp, 0);

  // Start of wizard's own turn resets reaction=1 and clears shielded_reaction
  resolver.onUnitTurnStart(wizard);
  assert.equal(wizard.reaction, 1);
  assert.equal(wizard.conditions.some((c) => c.id === 'shielded_reaction'), false);

  // (f) Magic Missile triggers Shield even without standard attack roll
  const mmTrigger = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_1',
    turnId: 't_2',
    triggerEventId: 'evt_magic_missile',
    defender: wizard,
    attacker: enemy,
    spellId: 'magic_missile',
    isMagicMissile: true,
  });
  assert.equal(mmTrigger.triggered, true);
  const mmRes = resolver.resolveWindow(mmTrigger.window.resumeToken, { accepted: true });
  assert.equal(mmRes.magicMissileNegated, true);
  assert.equal(wizard.reaction, 0);
  assert.equal(wizard.spellSlots[1], 0);
});

test('3. Counterspell triggers ONLY on spell_cast_declared in range and NEVER adds +5 AC', () => {
  const wizard = makeActor({
    ac: 14,
    acBonusTemp: 0,
    spellSlots: { 1: 2, 3: 1, 5: 1 },
    knownActions: ['counterspell', 'shield_reaction'],
  });
  const enemyCaster = makeEnemy({ position: { x: 12, y: 0, z: 0 } });
  const resolver = createReactionResolver({
    catalog: SPELLS_AND_ACTIONS,
    getActors: () => [wizard, enemyCaster],
  });

  // Out of 18m range -> rejected
  const outOfRange = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.SPELL_CAST_DECLARED,
    encounterId: 'enc_cs',
    turnId: 't_1',
    triggerEventId: 'evt_cs_far',
    caster: enemyCaster,
    spellId: 'fireball',
    spellLevel: 3,
    distanceM: 21.5,
  });
  assert.equal(outOfRange.triggered, false);

  // Within 18m range, Lv3 Fireball -> auto-countered with Lv3 slot, ZERO AC modification!
  const spellCastState = { countered: false, interrupted: false };
  const inRange = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.SPELL_CAST_DECLARED,
    encounterId: 'enc_cs',
    turnId: 't_1',
    triggerEventId: 'evt_cs_fireball',
    caster: enemyCaster,
    spellId: 'fireball',
    spellLevel: 3,
    spellCastState,
  });
  assert.equal(inRange.triggered, true);
  assert.deepEqual(inRange.window.eligibleActions, ['counterspell']);

  const csRes = resolver.resolveWindow(inRange.window.resumeToken, { accepted: true });
  assert.equal(csRes.ok, true);
  assert.equal(csRes.countered, true);
  assert.equal(csRes.autoCountered, true);
  assert.equal(csRes.enemySpellInterrupted, true);
  assert.equal(csRes.spellSlotConsumed, 3);
  assert.equal(csRes.acDelta, 0);
  assert.equal(wizard.acBonusTemp, 0);
  assert.equal(wizard.ac, 14);
  assert.equal(wizard.conditions.some((c) => c.id === 'shielded_reaction'), false);
  assert.equal(spellCastState.interrupted, true);
  assert.equal(wizard.reaction, 0);
  assert.equal(wizard.spellSlots[3], 0);

  // Next round: Lv3 slot vs Lv6 enemy spell uses spellcasting ability check (DC 16)
  resolver.onUnitTurnStart(wizard);
  wizard.spellSlots[3] = 1;
  const highSpell = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.SPELL_CAST_DECLARED,
    encounterId: 'enc_cs',
    turnId: 't_2',
    triggerEventId: 'evt_cs_lv6',
    caster: enemyCaster,
    spellId: 'chain_lightning',
    spellLevel: 6,
  });
  assert.equal(highSpell.triggered, true);
  // INT 18 => +4 mod; natural roll 13 + 4 = 17 >= DC 16 => countered!
  const checkRes = resolver.resolveWindow(highSpell.window.resumeToken, {
    accepted: true,
    slotLevel: 3,
    counterCheckRoll: 13,
  });
  assert.equal(checkRes.autoCountered, false);
  assert.equal(checkRes.countered, true);
  assert.equal(checkRes.counterCheck.dc, 16);
  assert.equal(checkRes.counterCheck.total, 17);
  assert.equal(checkRes.acDelta, 0);
});

test('4. Hellish Rebuke (damage_taken) and Opportunity Attack (leave_threat_reach) enforce exact conditions', () => {
  const warlock = makeActor({
    id: 'ally_warlock',
    name: '凯恩',
    isPactMagic: true,
    pactSlots: 2,
    pactSlotLevel: 2,
    spellSlots: { 2: 2 },
    knownActions: ['hellish_rebuke'],
    abilities: { STR: 16, DEX: 14, CON: 14, INT: 10, WIS: 10, CHA: 18 },
    spellcastingAbility: 'CHA',
  });
  const attacker = makeEnemy({ hp: 60, maxHp: 60, position: { x: 6, y: 0, z: 0 } });

  const deterministicRoller = {
    rollFormula: () => ({ total: 14, rolls: [7, 7] }),
    rollD20: ({ modifier = 0 }) => ({ natural: 5, total: 5 + modifier, isCrit: false, isFumble: false }),
  };

  const resolver = createReactionResolver({
    catalog: SPELLS_AND_ACTIONS,
    roller: deterministicRoller,
    getActors: () => [warlock, attacker],
  });

  // Zero damage taken -> does NOT trigger Hellish Rebuke
  const zeroDmg = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.DAMAGE_TAKEN,
    encounterId: 'enc_hr',
    turnId: 't_1',
    triggerEventId: 'evt_hr_zero',
    defender: warlock,
    attacker,
    damageAmount: 0,
  });
  assert.equal(zeroDmg.triggered, false);

  // Qualifying damage taken -> triggers Hellish Rebuke, consumes 1 Pact Slot (Lv2 upcast) + 1 reaction
  const hitTaken = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.DAMAGE_TAKEN,
    encounterId: 'enc_hr',
    turnId: 't_1',
    triggerEventId: 'evt_hr_valid',
    defender: warlock,
    attacker,
    damageAmount: 9,
  });
  assert.equal(hitTaken.triggered, true);
  const hrRes = resolver.resolveWindow(hitTaken.window.resumeToken, { accepted: true });
  assert.equal(hrRes.ok, true);
  assert.equal(hrRes.spellSlotConsumed, 2);
  assert.equal(warlock.pactSlots, 1);
  assert.equal(warlock.reaction, 0);
  assert.equal(hrRes.retaliationDamage, 28);
  assert.equal(attacker.hp, 60 - 28);

  // Refresh reaction for Opportunity Attack tests
  resolver.onUnitTurnStart(warlock);

  // Disengage movement -> NO Opportunity Attack
  const disengageMove = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.LEAVE_THREAT_REACH,
    encounterId: 'enc_hr',
    turnId: 't_2',
    triggerEventId: 'evt_oa_disengage',
    mover: attacker,
    fromDistanceM: 1.2,
    toDistanceM: 3.5,
    isDisengage: true,
  });
  assert.equal(disengageMove.triggered, false);

  // Forced knockback -> NO Opportunity Attack
  const forcedMove = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.LEAVE_THREAT_REACH,
    encounterId: 'enc_hr',
    turnId: 't_2',
    triggerEventId: 'evt_oa_forced',
    mover: attacker,
    fromDistanceM: 1.2,
    toDistanceM: 4.0,
    isForcedMovement: true,
  });
  assert.equal(forcedMove.triggered, false);

  // Leaving reach without Disengage -> triggers Opportunity Attack with ZERO spell slots spent
  const oaTrigger = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.LEAVE_THREAT_REACH,
    encounterId: 'enc_hr',
    turnId: 't_2',
    triggerEventId: 'evt_oa_valid',
    mover: attacker,
    fromDistanceM: 1.5,
    toDistanceM: 3.2,
    opportunityAttackRoll: 16,
  });
  assert.equal(oaTrigger.triggered, true);
  assert.deepEqual(oaTrigger.window.eligibleActions, ['opportunity_attack']);
  const oaRes = resolver.resolveWindow(oaTrigger.window.resumeToken, { accepted: true });
  assert.equal(oaRes.ok, true);
  assert.equal(oaRes.hit, true);
  assert.equal(oaRes.spellSlotConsumed, null);
  assert.equal(warlock.pactSlots, 1);
  assert.equal(warlock.reaction, 0);
  assert.ok(oaRes.damageDealt > 0);
});

test('5. Feather Fall, Absorb Elements, and Uncanny Dodge trigger accurately on their dedicated events', () => {
  const caster = makeActor({
    knownActions: ['feather_fall', 'absorb_elements'],
    spellSlots: { 1: 2 },
  });
  const rogue = makeActor({
    id: 'ally_rogue',
    name: '佩恩',
    spellSlots: {},
    knownActions: ['uncanny_dodge_passive'],
    position: { x: 3, y: 0, z: 0 },
  });
  const resolver = createReactionResolver({
    catalog: SPELLS_AND_ACTIONS,
    getActors: () => [caster, rogue],
  });

  // (a) Feather Fall on fall_imminent for ally within 18m
  const fallState = { fallDamage: 24, prone: true };
  const fallWin = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.FALL_IMMINENT,
    encounterId: 'enc_env',
    turnId: 't_1',
    triggerEventId: 'evt_fall_cliff',
    actor: caster,
    fallingUnit: rogue,
    fallHeightM: 8.5,
    pendingFallDamage: 24,
    fallState,
  });
  assert.equal(fallWin.triggered, true);
  const ffRes = resolver.resolveWindow(fallWin.window.resumeToken, { accepted: true });
  assert.equal(ffRes.fallDamageNegated, true);
  assert.equal(ffRes.finalFallDamage, 0);
  assert.equal(fallState.fallDamage, 0);
  assert.equal(fallState.prone, false);

  // Refresh caster reaction for Absorb Elements
  resolver.onUnitTurnStart(caster);

  // (b) Absorb Elements rejects Slashing damage, accepts Lightning damage
  const slashEv = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ELEMENTAL_DAMAGE_PENDING,
    encounterId: 'enc_env',
    turnId: 't_2',
    triggerEventId: 'evt_elem_slash',
    defender: caster,
    damageType: 'Slashing',
    damageAmount: 18,
  });
  assert.equal(slashEv.triggered, false);

  const lightningState = { finalDamage: 19 };
  const lightningEv = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ELEMENTAL_DAMAGE_PENDING,
    encounterId: 'enc_env',
    turnId: 't_2',
    triggerEventId: 'evt_elem_lightning',
    defender: caster,
    damageType: 'lightning',
    damageAmount: 19,
    damageState: lightningState,
  });
  assert.equal(lightningEv.triggered, true);
  const aeRes = resolver.resolveWindow(lightningEv.window.resumeToken, { accepted: true });
  assert.equal(aeRes.absorbedElement, 'Lightning');
  assert.equal(aeRes.finalDamage, 9);
  assert.equal(aeRes.damageReduced, 10);
  assert.equal(aeRes.bonusMeleeElementalDice, '1d6');
  assert.equal(lightningState.finalDamage, 9);

  // (c) Uncanny Dodge halves visible attack damage with zero spell slots, rejects invisible attacker
  const unseenHit = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_DAMAGE_HALVE,
    encounterId: 'enc_env',
    turnId: 't_2',
    triggerEventId: 'evt_ud_unseen',
    defender: rogue,
    damageAmount: 21,
    attackerVisible: false,
  });
  assert.equal(unseenHit.triggered, false);

  const rogueDmgState = { finalDamage: 21 };
  const seenHit = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_DAMAGE_HALVE,
    encounterId: 'enc_env',
    turnId: 't_2',
    triggerEventId: 'evt_ud_seen',
    defender: rogue,
    damageAmount: 21,
    attackerVisible: true,
    damageState: rogueDmgState,
  });
  assert.equal(seenHit.triggered, true);
  const udRes = resolver.resolveWindow(seenHit.window.resumeToken, { accepted: true });
  assert.equal(udRes.finalDamage, 10);
  assert.equal(udRes.damageReduced, 11);
  assert.equal(udRes.spellSlotConsumed, null);
  assert.equal(rogueDmgState.finalDamage, 10);
  assert.equal(rogue.reaction, 0);
});

test('6. Per-actor per-reaction policies (never / ask / auto) and decline retention work independently', () => {
  const wizard = makeActor({ ac: 15, spellSlots: { 1: 2, 3: 1 } });
  const enemy = makeEnemy();
  const resolver = createReactionResolver({
    catalog: SPELLS_AND_ACTIONS,
    getActors: () => [wizard, enemy],
  });

  // Policy = 'never' for shield_reaction -> skipped without prompt or cost
  resolver.setReactionPolicy(wizard.id, 'shield_reaction', REACTION_POLICIES.NEVER);
  resolver.setReactionPolicy(wizard.id, 'counterspell', REACTION_POLICIES.AUTO);

  const skippedShield = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_pol',
    turnId: 't_1',
    triggerEventId: 'evt_pol_shield',
    defender: wizard,
    attacker: enemy,
    attackTotal: 17,
    naturalRoll: 12,
  });
  assert.equal(skippedShield.triggered, false);
  assert.equal(skippedShield.status, 'skipped_by_policy');
  assert.equal(wizard.reaction, 1);

  // Switch shield_reaction to 'ask' and decline first attack -> preserves reaction for auto-counterspell later in same round!
  resolver.setReactionPolicy(wizard.id, 'shield_reaction', REACTION_POLICIES.ASK);
  const askShield = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_pol',
    turnId: 't_1',
    triggerEventId: 'evt_pol_shield_ask',
    defender: wizard,
    attacker: enemy,
    attackTotal: 17,
    naturalRoll: 12,
  });
  assert.equal(askShield.status, 'awaiting_decision');
  const declined = resolver.resolveWindow(askShield.window.resumeToken, { accepted: false });
  assert.equal(declined.accepted, false);
  assert.equal(declined.reactionSpent, 0);
  assert.equal(wizard.reaction, 1);
  assert.equal(wizard.spellSlots[1], 2);

  // Later in the same round, enemy casts a spell -> 'auto' policy on counterspell resolves immediately!
  const autoCounter = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.SPELL_CAST_DECLARED,
    encounterId: 'enc_pol',
    turnId: 't_1',
    triggerEventId: 'evt_pol_cs_auto',
    caster: enemy,
    spellId: 'hold_person',
    spellLevel: 2,
  });
  assert.equal(autoCounter.triggered, true);
  assert.equal(autoCounter.status, 'auto_resolved');
  assert.equal(autoCounter.window.policy, REACTION_POLICIES.AUTO);
  assert.equal(autoCounter.resolution.countered, true);
  assert.equal(wizard.reaction, 0);
  assert.equal(wizard.spellSlots[3], 0);
});

test('7. Single-deduction idempotency prevents double deduction under sequential, concurrent, and re-entrant calls', async () => {
  const wizard = makeActor({ ac: 15, reaction: 1, spellSlots: { 1: 2 } });
  const enemy = makeEnemy();
  let resolvedHookCount = 0;
  let resolverRef = null;

  const resolver = createReactionResolver({
    catalog: SPELLS_AND_ACTIONS,
    getActors: () => [wizard, enemy],
    onReactionResolved: (receipt) => {
      resolvedHookCount += 1;
      // Simulate buggy UI/rule-layer re-entrant callback trying to resolve the same token again!
      if (resolverRef) {
        resolverRef.resolveWindow(receipt.resumeToken, { accepted: true });
      }
    },
  });
  resolverRef = resolver;

  const evPayload = {
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_idem',
    turnId: 't_1',
    triggerEventId: 'evt_idem_1',
    defender: wizard,
    attacker: enemy,
    attackTotal: 18,
    naturalRoll: 12,
  };

  const win1 = resolver.evaluateTrigger(evPayload);
  assert.equal(win1.status, 'awaiting_decision');

  // Duplicate trigger notification before resolution returns the exact same pending window
  const winDupPending = resolver.evaluateTrigger(evPayload);
  assert.equal(winDupPending.idempotentReplay, true);
  assert.equal(winDupPending.window.resumeToken, win1.window.resumeToken);

  // 12 concurrent Promise.all calls + sequential calls with the same resumeToken
  const concurrentResults = await Promise.all(
    Array.from({ length: 12 }, () =>
      resolver.resolveWindowAsync(win1.window.resumeToken, { accepted: true })
    )
  );
  const seqReplay = resolver.resolveWindow(win1.window.resumeToken, { accepted: true });

  // Reaction and spell slot MUST be deducted strictly ONCE!
  assert.equal(wizard.reaction, 0);
  assert.equal(wizard.spellSlots[1], 1);
  assert.equal(resolvedHookCount, 1);

  const primaryReceipts = concurrentResults.filter((r) => r.idempotentReplay === false);
  const replayReceipts = concurrentResults.filter((r) => r.idempotentReplay === true);
  assert.equal(primaryReceipts.length, 1);
  assert.equal(replayReceipts.length, 11);
  assert.equal(seqReplay.idempotentReplay, true);

  // Duplicate trigger notification AFTER resolution returns already_resolved without spending remaining Lv1 slot
  const winDupAfter = resolver.evaluateTrigger(evPayload);
  assert.equal(winDupAfter.status, 'already_resolved');
  assert.equal(winDupAfter.idempotentReplay, true);
  assert.equal(wizard.spellSlots[1], 1);

  // Even if buggy external code overwrites wizard.reaction = 1 mid-round without turn start,
  // per-cycle single-reaction lock blocks spending a 2nd reaction in the same round!
  wizard.reaction = 1;
  const illegalSecondReactionSameCycle = resolver.evaluateTrigger({
    type: REACTION_TRIGGER_TYPES.ATTACK_HIT_PENDING,
    encounterId: 'enc_idem',
    turnId: 't_1',
    triggerEventId: 'evt_idem_2_same_round',
    defender: wizard,
    attacker: enemy,
    attackTotal: 17,
    naturalRoll: 11,
  });
  assert.equal(illegalSecondReactionSameCycle.triggered, false);
});

test('8. ExpandedGrimoireSpells preserves 100% exports/IDs, normalizes reaction costs, and passes strict Copy/IP & Hygiene gates', () => {
  const expectedExports = [
    'ALL_EXPANDED_GRIMOIRE_SPELLS',
    'ALL_EXPANDED_SPELL_LIST',
    'ELEMENTAL_SURFACE_COMBOS',
    'EXPANDED_PHB_SPELLS',
    'EXPANDED_SPELL_LIST',
    'EXPANDED_SPELL_SCROLLS',
    'FRIENDLY_PROTECTED_CRITTER_IDS_10',
    'GRIMOIRE_ICON_KEYS',
    'SURFACE_DEFINITIONS',
    'V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18',
    'V18_ISEKAI_AND_DUNGEON_ECOLOGY_SPELLS_18',
    'V19_EIGHT_VFX_POINT_LIGHT_PROFILES',
    'V19_EIGHT_VOXEL_VFX_SCHOOL_IDS',
    'V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9',
    'applyAdvancedSurfaceReactionAtPoint',
    'classifySpellOrActionV19VfxSchool',
    'default',
    'getExpandedSpellsForClass',
    'injectExpandedSpellsIntoCatalog',
    'resolveAdvancedSurfaceCombo',
    'resolveSpellV19VoxelVfxAndCameraProfile',
    'shouldProtectFriendlyEntityFromHarm',
  ];
  assert.deepEqual(Object.keys(GrimoireModule).sort(), expectedExports);
  assert.equal(Object.keys(GrimoireModule.EXPANDED_PHB_SPELLS).length, 84);
  assert.equal(GrimoireModule.ALL_EXPANDED_SPELL_LIST.length, 90);

  // Preserved persistent IDs with sanitized V20 display names
  const frostshell = GrimoireModule.ALL_EXPANDED_GRIMOIRE_SPELLS.armor_of_agathys;
  assert.ok(frostshell);
  assert.equal(frostshell.id, 'armor_of_agathys');
  assert.equal(frostshell.name, '冰壳术');
  assert.equal(frostshell.enName, 'Frostshell');

  const blacktide = GrimoireModule.ALL_EXPANDED_GRIMOIRE_SPELLS.hunger_of_hadar;
  assert.ok(blacktide);
  assert.equal(blacktide.id, 'hunger_of_hadar');
  assert.equal(blacktide.name, '黑潮');
  assert.equal(blacktide.enName, 'Blacktide');
  assert.equal(GrimoireModule.SURFACE_DEFINITIONS.hadar_void.id, 'hadar_void');
  assert.equal(GrimoireModule.SURFACE_DEFINITIONS.hadar_void.name, '黑潮暗域');

  const pylon = GrimoireModule.ALL_EXPANDED_GRIMOIRE_SPELLS.mithril_arc_conductor_pylon;
  assert.ok(pylon);
  assert.equal(pylon.id, 'mithril_arc_conductor_pylon');
  assert.equal(pylon.name, '青纹银电弧导雷塔');
  assert.equal(pylon.enName, 'Veinsilver Arc-Conductor Pylon');

  // Every reaction spell in ExpandedGrimoireSpells exposes both cost='reaction' and actionCost='reaction'
  const reactionSpells = GrimoireModule.ALL_EXPANDED_SPELL_LIST.filter((sp) =>
    isReactionDefinition(sp)
  );
  assert.ok(reactionSpells.length >= 3);
  for (const sp of reactionSpells) {
    assert.equal(sp.cost, 'reaction');
    assert.equal(sp.actionCost, 'reaction');
  }

  // Zero check-copy-and-ip errors or warnings, zero emojis, zero 带空格中圆点 spaced middle-dots
  for (const relPath of [
    'src/combat/ReactionResolver.js',
    'src/rules/expansions/ExpandedGrimoireSpells.js',
    'tests/wp/W6-B3/reaction-resolver.test.js',
    'docs/engineering/handoffs/W6-B3.md',
  ]) {
    const absPath = path.join(REPO_ROOT, relPath);
    const content = fs.readFileSync(absPath, 'utf8');
    const copyIssues = scanSourceForCopyAndIp(content, relPath);
    assert.deepEqual(copyIssues, [], `Expected 0 copy/IP issues in ${relPath}`);

    const hygiene = validateTextHygiene(content);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${relPath}: ${hygiene.errors.join('; ')}`);

    const smooth = validateNoSmoothPrimitives(content);
    assert.equal(smooth.ok, true, `Smooth primitive check failed in ${relPath}`);
  }
});
