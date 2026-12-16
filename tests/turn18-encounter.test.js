import test from 'node:test';
import assert from 'node:assert/strict';
import {
  combatEffects,
  combatRows,
  contactFromHit,
  createConditionProjection,
  encounterConditions,
  selectCombatTarget,
} from '../src/combat/effects/EncounterConditions.js';
import { compileEffectPlan } from '../src/combat/effects/EffectPlan.js';
import { advanceEffects } from '../src/combat/effects/EffectTiming.js';
import { compileSkills } from '../src/combat/hybrid/HybridSkillCatalog.js';
import { createEncounterCatalog } from '../src/combat/hybrid/EncounterSkills.js';
import { LiveEncounter } from '../src/app/LiveEncounter.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { HostRaidEncounter } from '../src/network/HostRaidEncounter.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import {
  BG3CombatEngine,
  FRIENDLY_PROTECTED_CRITTER_IDS_10,
  addCondition,
  createCharacter,
  resolveElementalSurfaceComboReaction,
} from '../src/rules/DnD5eCombatAndSpells.js';
import {
  GUILD_RANK_BONUSES_V10,
  applyGuildRankToUnitV10,
  evaluateUnitV10CombatModifiers,
} from '../src/rules/CombatMathAndAffixLootV10.js';
import { readFrame, subject, subjectKey } from '../src/domain/world/WorldContext.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { contactEffects, resolveContacts } from '../src/domain/world/ContactRules.js';
import { lookupSurface } from '../src/rules/expansions/SurfaceRules.js';
import { WorldClock } from '../src/time/index.js';

const origin = { x: 0, y: 0, z: 0 };
const compiledCombat = compileStatuses(combatEffects);
const compiledContacts = compileStatuses(contactEffects);
const json = (value) => JSON.parse(JSON.stringify(value));

function makeClock(sec = 0) {
  const clock = new WorldClock();
  if (sec > 0) clock.advanceBy(sec, 'combat');
  return clock;
}

function makeFrame(clock, worldId = 'world_t18j', authority = 'solo', patch = {}) {
  const frame = readFrame({
    worldId,
    authority,
    clock,
    tick: 1,
    simMs: 0,
    round: 1,
    paused: false,
    ...patch,
  });
  assert.notEqual(frame.ok, false);
  return frame;
}

function makeUnit(id, faction, overrides = {}) {
  const unit = createCharacter({
    id,
    name: id,
    classId: overrides.classId ?? 'wizard',
    level: overrides.level ?? 5,
    faction,
    position: { ...origin, ...(overrides.position ?? {}) },
  });
  Object.assign(unit, overrides);
  if (overrides.abilities) {
    unit.abilities = { ...unit.abilities, ...overrides.abilities };
  }
  return unit;
}

function findSeedForSpell(actionId, wantHit, targetBaseAC = 10) {
  for (let i = 1; i <= 400; i += 1) {
    const seed = `t18j_${actionId}_${wantHit ? 'hit' : 'miss'}_${i}`;
    const combat = new CombatService({ sessionId: 'probe', seed, enforceTurnOrder: false });
    const caster = makeUnit('caster', 'party', { classId: 'wizard', level: 5, position: { x: 0, y: 0, z: 0 } });
    const target = makeUnit('target', 'hostile', {
      classId: 'fighter',
      level: 5,
      baseAC: targetBaseAC,
      hp: 80,
      maxHp: 80,
      position: { x: 4, y: 0, z: 0 },
    });
    target.autoUseShieldReaction = false;
    combat.startEncounter([caster, target]);
    const res = combat.resolveAction({
      commandId: 'probe_cmd',
      actorId: 'caster',
      actionId,
      targetIds: ['target'],
      enforceTurnOrder: false,
    });
    combat.dispose();
    if (res.ok && res.hit === wantHit && (wantHit ? res.totalDamage > 0 : res.totalDamage === 0)) {
      return seed;
    }
  }
  throw new Error(`Could not find seed for ${actionId} wantHit=${wantHit}`);
}

const FIRE_HIT_SEED = findSeedForSpell('fire_bolt', true, 10);
const FIRE_MISS_SEED = findSeedForSpell('fire_bolt', false, 24);
const FROST_HIT_SEED = findSeedForSpell('ray_of_frost', true, 10);

function makeLiveHarness(t, { mode = 'TURN_BASED', seed = FIRE_HIT_SEED, worldPorts = {}, targetPatch = {}, casterPatch = {}, surfaces = [] } = {}) {
  const combatService = new CombatService({ sessionId: 'sess_live', seed, enforceTurnOrder: false });
  const caster = makeUnit('hero', 'party', {
    classId: 'wizard',
    level: 5,
    initiativeBonus: 40,
    position: { x: 0, y: 0, z: 0 },
    ...casterPatch,
  });
  const target = makeUnit('foe', 'hostile', {
    classId: 'fighter',
    level: 5,
    baseAC: 10,
    hp: 80,
    maxHp: 80,
    initiativeBonus: -20,
    autoUseShieldReaction: false,
    position: { x: 4, y: 0, z: 0 },
    ...targetPatch,
  });
  const clock = makeClock(120);
  const game = {
    seed,
    activeWorldId: 'world_t18j',
    party: [caster],
    combatService,
    combat: combatService.engine,
    worldEntities: [],
    worldClock: clock,
    worldPorts,
  };
  combatService.startEncounter([caster, target], surfaces);
  const world = new UnifiedWorldRuntime(game);
  world.mode = mode;
  world.begin();
  world.syncImpact = () => {};
  const battle = world.battle;
  assert.ok(battle instanceof LiveEncounter);
  battle.nextDecision = 999999;
  t.after(() => {
    world.dispose();
    combatService.dispose();
    clock.dispose();
  });
  return { battle, world, game, combatService, caster, target, clock };
}

function makeSyntheticReceipt(patch = {}) {
  const actorId = patch.actorId ?? 'hero';
  const actionId = patch.actionId ?? 'fire_bolt';
  const targetIds = patch.targetIds ?? ['foe'];
  const totalDamage = patch.totalDamage ?? 9;
  const hit = patch.hit !== undefined ? patch.hit : true;
  const commandId = patch.commandId ?? 'cmd_1';
  const sessionId = patch.sessionId ?? 'sess_1';
  const revision = patch.committedRevision ?? 1;
  const payload = { actorId, actionId, targetIds, totalDamage, hit };
  const base = {
    ok: true,
    actorId,
    actionId,
    targetIds,
    totalDamage,
    hit,
    skillId: patch.skillId ?? 'ember',
    committedRevision: revision,
    damageRolls: patch.damageRolls ?? [{ targetId: targetIds[0], damageType: 'Fire', appliedTotal: totalDamage, immune: false }],
    appliedConditions: patch.appliedConditions ?? [],
    events: [
      {
        eventId: `evt_${commandId}`,
        type: 'combat/action_resolved',
        sessionId,
        causedByCommandId: commandId,
        actorId,
        revision,
        payload,
      },
    ],
  };
  return { ...base, ...patch };
}

test('encounterConditions compiles real registered rules and rejects invalid catalogs', () => {
  const coreCatalog = compileSkills();
  const fullCatalog = createEncounterCatalog();

  const coreRules = encounterConditions(coreCatalog);
  assert.ok(Array.isArray(coreRules) && Object.isFrozen(coreRules));
  assert.ok(coreRules.length >= 3);
  assert.ok(coreRules.every((r) => Object.isFrozen(r) && Object.isFrozen(r.duration)));
  assert.ok(coreRules.some((r) => r.skillId === 'ember' && r.effectId === 'burning'));
  assert.ok(coreRules.some((r) => r.skillId === 'rime' && r.effectId === 'slowed_frost'));
  assert.ok(coreRules.some((r) => r.skillId === 'sunder' && r.effectId === 'sundered_armor'));
  // opening shares basic_melee with sunder and must not inherit sundered_armor.
  assert.equal(coreRules.some((r) => r.skillId === 'opening'), false);

  const compiledCore = compileEffectPlan(coreRules, (id) => coreCatalog.get(id));
  assert.equal(typeof compiledCore.resolve, 'function');

  const fullRules = encounterConditions(fullCatalog);
  assert.ok(fullRules.length >= coreRules.length);
  const compiledFull = compileEffectPlan(fullRules, (id) => fullCatalog.get(id));
  assert.equal(typeof compiledFull.resolve, 'function');

  assert.deepEqual(encounterConditions(new Map()), []);
  // Mismatched actionId entry must be ignored.
  const tampered = new Map([['ember', { skillId: 'ember', actionId: 'basic_melee' }]]);
  assert.deepEqual(encounterConditions(tampered), []);

  for (const bad of [null, undefined, {}, [], 'catalog', 42]) {
    assert.deepEqual(encounterConditions(bad), { ok: false, reason: 'invalid_catalog' });
  }
});

test('same registered hit skill triggers once in TURN_BASED and REALTIME with equivalent duration after switch', (t) => {
  // TURN_BASED -> REALTIME -> TURN_BASED
  const tbChanges = [];
  const tb = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    worldPorts: { onConditions: (rows) => tbChanges.push(...rows) },
  });
  const hpBeforeTb = tb.target.hp;
  assert.ok(tb.battle.submit({ commandId: 'ember_tb', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  tb.battle.tick(134);
  assert.equal(tbChanges.length, 0);
  tb.battle.tick(1);
  assert.ok(tb.target.hp < hpBeforeTb);
  assert.equal(tb.combatService.getRevision(), 1);
  assert.equal(tbChanges.length, 1);
  assert.equal(tbChanges[0].conditionId, 'burning');
  assert.equal(tbChanges[0].operation, 'added');
  assert.equal(tbChanges[0].durationRounds, 2);
  assert.equal(tb.battle.conditionState.active[0].remaining, 2);

  // Finish recovery, switch to REALTIME: 2 rounds === 12000 ms.
  tb.battle.tick(300);
  assert.equal(tb.battle.clock.setMode('REALTIME', true).ok, true);
  tb.battle.tick(0);
  assert.equal(tb.battle.conditionState.mode, 'REALTIME');
  assert.equal(tb.battle.conditionState.active[0].remaining, 12000);

  // Advance 6000 ms -> 6000 ms left -> switch back to TURN_BASED -> 1 round left.
  tb.battle.tick(6000);
  assert.equal(tb.battle.conditionState.active[0].remaining, 6000);
  assert.equal(tb.battle.clock.setMode('TURN_BASED', true).ok, true);
  tb.battle.tick(0);
  assert.equal(tb.battle.conditionState.mode, 'TURN_BASED');
  assert.equal(tb.battle.conditionState.active[0].remaining, 1);

  // REALTIME -> TURN_BASED
  const rtChanges = [];
  const rt = makeLiveHarness(t, {
    mode: 'REALTIME',
    worldPorts: { onConditions: (rows) => rtChanges.push(...rows) },
  });
  const hpBeforeRt = rt.target.hp;
  assert.ok(rt.battle.submit({ commandId: 'ember_rt', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  rt.battle.tick(135);
  assert.ok(rt.target.hp < hpBeforeRt);
  assert.equal(rt.combatService.getRevision(), 1);
  assert.equal(rtChanges.length, 1);
  assert.equal(rtChanges[0].conditionId, 'burning');
  assert.equal(rtChanges[0].remainingMs, 12000);
  assert.equal(rt.battle.clock.setMode('TURN_BASED', true).ok, true);
  rt.battle.tick(0);
  assert.equal(rt.battle.conditionState.active[0].remaining, 2);
});

test('explicit external rules take precedence and existing condition deltas exclude default duplicates', (t) => {
  // 1. Default rule on rime is suppressed because ray_of_frost already emits slowed_frost delta.
  const defaultFrostChanges = [];
  const frost = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    seed: FROST_HIT_SEED,
    casterPatch: { equippedIds: ['rime_rune'] },
    worldPorts: { onConditions: (rows) => defaultFrostChanges.push(...rows) },
  });
  assert.ok(frost.battle.submit({ commandId: 'rime_def', actorId: 'hero', skillId: 'rime', targetIds: ['foe'] }).ok);
  frost.battle.tick(135);
  assert.equal(defaultFrostChanges.length, 0);
  assert.ok(frost.target.conditions.some((c) => c.id === 'slowed_frost'));
  const frostRows = combatRows(frost.target, frost.battle.conditionState, makeFrame(frost.clock));
  assert.equal(frostRows.filter((r) => r.effectId === 'combat.slowed_frost').length, 1);

  // 2. Default rule on ember hitting target on grease surface is suppressed because combo adds burning delta.
  const greaseChanges = [];
  const grease = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    surfaces: [{ id: 's_grease', type: 'grease', x: 4, y: 0, z: 0, radius: 2, turnsRemaining: 3 }],
    worldPorts: { onConditions: (rows) => greaseChanges.push(...rows) },
  });
  assert.ok(grease.battle.submit({ commandId: 'ember_grease', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  grease.battle.tick(135);
  assert.ok(grease.target.conditions.some((c) => c.id === 'burning'));
  assert.equal(greaseChanges.length, 0);

  // 3. Explicit external rule overrides default rule (different amount/duration, no conflict with fire_bolt).
  const overrideChanges = [];
  const overrideRule = {
    skillId: 'ember',
    effectId: 'burning',
    kind: 'condition',
    amount: 5,
    stackPolicy: 'refresh',
    maxStacks: 1,
    duration: { unit: 'round', value: 5 },
  };
  const override = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    worldPorts: {
      conditionRules: [overrideRule],
      onConditions: (rows) => overrideChanges.push(...rows),
    },
  });
  assert.ok(override.battle.submit({ commandId: 'ember_ov', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  override.battle.tick(135);
  assert.equal(overrideChanges.length, 1);
  assert.equal(overrideChanges[0].durationRounds, 5);
  assert.equal(overrideChanges[0].amount, 5);

  // 4. Explicit external rule on rime still emits (legacy contract), and combatRows deduplicates to 1 row.
  const explicitFrostChanges = [];
  const explicitFrost = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    seed: FROST_HIT_SEED,
    casterPatch: { equippedIds: ['rime_rune'] },
    worldPorts: {
      conditionRules: [{
        skillId: 'rime',
        effectId: 'slowed_frost',
        kind: 'condition',
        amount: 3,
        stackPolicy: 'refresh',
        maxStacks: 1,
        duration: { unit: 'simMs', value: 6000 },
      }],
      onConditions: (rows) => {
        explicitFrostChanges.push(...rows);
        throw new Error('ui overlay down');
      },
    },
  });
  assert.ok(explicitFrost.battle.submit({ commandId: 'rime_exp', actorId: 'hero', skillId: 'rime', targetIds: ['foe'] }).ok);
  explicitFrost.battle.tick(135);
  assert.equal(explicitFrostChanges.length, 1);
  assert.equal(explicitFrost.battle.lastConditionError, 'ui overlay down');
  const dedupRows = combatRows(explicitFrost.target, explicitFrost.battle.conditionState, makeFrame(explicitFrost.clock));
  assert.equal(dedupRows.filter((r) => r.effectId === 'combat.slowed_frost').length, 1);

  // 5. Explicit empty array opts out of default rules.
  const emptyChanges = [];
  const optOut = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    worldPorts: { conditionRules: [], onConditions: (rows) => emptyChanges.push(...rows) },
  });
  assert.ok(optOut.battle.submit({ commandId: 'ember_off', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  optOut.battle.tick(135);
  assert.equal(emptyChanges.length, 0);
});

test('cancelled, missed, and immune actions produce no conditions and no contact facts', (t) => {
  // Cancelled during windup via contact loss.
  const cancelChanges = [];
  const cancelFacts = [];
  const cancel = makeLiveHarness(t, {
    mode: 'REALTIME',
    worldPorts: {
      onConditions: (rows) => cancelChanges.push(...rows),
      onFact: (fact) => cancelFacts.push(fact),
    },
  });
  cancel.battle.pipeline.contact = () => ({ touching: false });
  const hpCancel = cancel.target.hp;
  assert.ok(cancel.battle.submit({ commandId: 'ember_cancel', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  cancel.battle.tick(135);
  assert.equal(cancel.target.hp, hpCancel);
  assert.equal(cancel.combatService.getRevision(), 0);
  assert.equal(cancelChanges.length, 0);
  assert.equal(cancelFacts.length, 0);
  assert.equal(cancel.battle.conditionState, null);

  // Miss.
  const missChanges = [];
  const missFacts = [];
  const miss = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    seed: FIRE_MISS_SEED,
    targetPatch: { baseAC: 24 },
    worldPorts: {
      onConditions: (rows) => missChanges.push(...rows),
      onFact: (fact) => missFacts.push(fact),
    },
  });
  assert.ok(miss.battle.submit({ commandId: 'ember_miss', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  miss.battle.tick(135);
  assert.equal(missChanges.length, 0);
  assert.equal(missFacts.length, 0);

  // Damage immune (Fire).
  const immChanges = [];
  const immFacts = [];
  const imm = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    targetPatch: { immunities: ['Fire'] },
    worldPorts: {
      onConditions: (rows) => immChanges.push(...rows),
      onFact: (fact) => immFacts.push(fact),
    },
  });
  const hpImm = imm.target.hp;
  assert.ok(imm.battle.submit({ commandId: 'ember_imm', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  imm.battle.tick(135);
  assert.equal(imm.target.hp, hpImm);
  assert.equal(immChanges.length, 0);
  assert.equal(immFacts.length, 0);

  // Condition immune (burning), still takes fire damage -> no burning condition, contact.heat still emitted.
  const condImmChanges = [];
  const condImmFacts = [];
  const condImm = makeLiveHarness(t, {
    mode: 'TURN_BASED',
    targetPatch: { immunities: ['burning'] },
    worldPorts: {
      onConditions: (rows) => condImmChanges.push(...rows),
      onFact: (fact) => condImmFacts.push(fact),
    },
  });
  assert.ok(condImm.battle.submit({ commandId: 'ember_cimm', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  condImm.battle.tick(135);
  assert.equal(condImmChanges.length, 0);
  assert.equal(condImmFacts.length, 1);
  assert.equal(condImmFacts[0].type, 'contact.heat');

  // Mixed-damage hit where Fire roll is immune returns null contact.
  const mixedReceipt = makeSyntheticReceipt({
    actionId: 'fire_bolt',
    totalDamage: 5,
    damageRolls: [
      { targetId: 'foe', damageType: 'Fire', appliedTotal: 0, immune: true },
      { targetId: 'foe', damageType: 'Slashing', appliedTotal: 5, immune: false },
    ],
  });
  assert.equal(contactFromHit(mixedReceipt, { worldId: 'world_t18j', gameSec: 10 }), null);

  // Non-whitelisted physical hit returns null contact.
  const meleeReceipt = makeSyntheticReceipt({
    actionId: 'basic_melee',
    skillId: 'opening',
    totalDamage: 7,
    damageRolls: [{ targetId: 'foe', damageType: 'Slashing', appliedTotal: 7, immune: false }],
  });
  assert.equal(contactFromHit(meleeReceipt, { worldId: 'world_t18j', gameSec: 10 }), null);
});

test('combatRows projects guild rank and elixir sources as read-only rows without double-adding in CombatMath', () => {
  const clock = makeClock(500);
  const frame = makeFrame(clock);
  const statFields = [
    'attackBonus',
    'damageBonus',
    'spellAttackBonus',
    'spellDcBonus',
    'saveBonus',
    'acBonus',
    'moveSpeedBonus',
    'poiseDamageBonus',
  ];

  // Parity for all 6 guild ranks against GUILD_RANK_BONUSES_V10.
  for (const rankId of Object.keys(GUILD_RANK_BONUSES_V10)) {
    const unit = makeUnit(`u_${rankId}`, 'party', { classId: 'fighter', level: 10 });
    applyGuildRankToUnitV10(unit, rankId);
    const rows = combatRows(unit, null, frame);
    assert.ok(Array.isArray(rows) && Object.isFrozen(rows));
    assert.ok(Array.isArray(compiledCombat.validate(rows)));
    const guildRow = rows.find((r) => r.effectId === `combat.guild.${rankId}`);
    assert.ok(guildRow);
    assert.equal(guildRow.expiresAt, null);
    assert.equal(guildRow.sourceKey, subjectKey({ worldId: frame.worldId, kind: 'guild', id: rankId }));

    const baseSubj = subject({
      worldId: frame.worldId,
      kind: 'actor',
      id: unit.id,
      tags: [],
      values: Object.fromEntries(statFields.map((f) => [f, 0])),
    });
    const queried = compiledCombat.query(baseSubj, rows, frame);
    const legacy = evaluateUnitV10CombatModifiers(unit);
    const deduped = evaluateUnitV10CombatModifiers(unit, { statusRows: rows, targetKey: baseSubj.key });
    assert.deepEqual(deduped.excludedSources, ['guild']);
    assert.equal(deduped.guild.active, false);
    for (const field of statFields) {
      assert.equal(
        Number((deduped.totals[field] + queried.values[field]).toFixed(2)),
        Number(legacy.totals[field].toFixed(2)),
        `rank=${rankId} field=${field}`
      );
    }
  }

  // Guild + elixir combined projection and zero double-add.
  const mage = makeUnit('mage', 'party', { classId: 'wizard', level: 10 });
  applyGuildRankToUnitV10(mage, 'iron');
  mage.activeElixirBuff = {
    id: 'elixir_of_arcane_acuity',
    name: 'Acuity',
    spellDcBonus: 2,
    spellAttackBonus: 2,
    turnsLeft: 999,
  };
  const mageKey = subjectKey({ worldId: frame.worldId, kind: 'actor', id: 'mage' });
  const rows = combatRows(mage, null, frame);
  assert.ok(rows.some((r) => r.effectId === 'combat.guild.iron'));
  assert.ok(rows.some((r) => r.effectId === 'combat.elixir.elixir_of_arcane_acuity'));

  const mageSubj = subject({
    worldId: frame.worldId,
    kind: 'actor',
    id: 'mage',
    tags: [],
    values: { attackBonus: 0, damageBonus: 0, spellAttackBonus: 0, spellDcBonus: 0 },
  });
  const queried = compiledCombat.query(mageSubj, rows, frame);
  const legacy = evaluateUnitV10CombatModifiers(mage);
  const deduped = evaluateUnitV10CombatModifiers(mage, { statusRows: rows, targetKey: mageKey });
  assert.deepEqual(deduped.excludedSources, ['elixir', 'guild']);
  assert.equal(deduped.totals.spellDcBonus + queried.values.spellDcBonus, legacy.totals.spellDcBonus);
  assert.equal(deduped.totals.spellAttackBonus + queried.values.spellAttackBonus, legacy.totals.spellAttackBonus);
  assert.equal(deduped.totals.attackBonus + queried.values.attackBonus, legacy.totals.attackBonus);
  assert.equal(deduped.totals.damageBonus + queried.values.damageBonus, legacy.totals.damageBonus);

  // Another unit's targetKey must not exclude mage's guild/elixir.
  const otherKey = subjectKey({ worldId: frame.worldId, kind: 'actor', id: 'other' });
  const untouched = evaluateUnitV10CombatModifiers(mage, { statusRows: rows, targetKey: otherKey });
  assert.equal(untouched.totals.spellDcBonus, legacy.totals.spellDcBonus);

  // Expired conditions, expired elixirs, and unknown legacy flags are ignored safely.
  mage.conditions = [
    { id: 'slowed_frost', turns: 0, sourceId: 'foe' },
    { id: 'unmapped_custom_flag', turns: 2, sourceId: 'foe' },
    { id: 'sundered_armor', turns: 2, sourceId: 'foe' },
  ];
  mage.activeElixirBuff.turnsLeft = 0;
  const filteredRows = combatRows(mage, null, frame);
  assert.equal(filteredRows.some((r) => r.effectId === 'combat.slowed_frost'), false);
  assert.equal(filteredRows.some((r) => r.effectId === 'combat.elixir.elixir_of_arcane_acuity'), false);
  assert.equal(filteredRows.some((r) => r.effectId === 'combat.sundered_armor'), true);
  assert.ok(Array.isArray(compiledCombat.validate(filteredRows)));

  // Invalid inputs return frozen { ok: false, reason }.
  assert.deepEqual(combatRows(null, null, frame), { ok: false, reason: 'invalid_unit' });
  assert.deepEqual(combatRows({ id: '' }, null, frame), { ok: false, reason: 'invalid_unit' });
  assert.deepEqual(combatRows(mage, { schemaVersion: 2, active: [] }, frame), {
    ok: false,
    reason: 'invalid_condition_state',
  });
  assert.deepEqual(combatRows(mage, null, { gameSec: 0 }), { ok: false, reason: 'invalid_frame' });
  clock.dispose();
});

test('intelligence and conditions govern target selection across hostile turn plan; empty, hidden and allies excluded', () => {
  const engine = new BG3CombatEngine({ seed: 'ai_plan_1' });
  const lowInt = makeUnit('raider_low', 'hostile', {
    classId: 'fighter',
    abilities: { INT: 4 },
    position: { x: 0, y: 0, z: 0 },
  });
  const highInt = makeUnit('raider_high', 'hostile', {
    classId: 'fighter',
    abilities: { INT: 16 },
    position: { x: 0, y: 0, z: 0 },
  });
  const tank = makeUnit('tank', 'party', {
    classId: 'fighter',
    role: 'TANK',
    baseAC: 18,
    hp: 50,
    maxHp: 50,
    position: { x: 2, y: 0, z: 0 },
  });
  const caster = makeUnit('caster', 'party', {
    classId: 'wizard',
    baseAC: 12,
    hp: 30,
    maxHp: 30,
    concentratingOn: { spellId: 'bless', targetIds: ['tank'] },
    position: { x: 10, y: 0, z: 0 },
  });
  engine.startEncounter([lowInt, highInt, tank, caster]);

  const lowPlan = engine._computeHostileTurnPlan('raider_low');
  const highPlan = engine._computeHostileTurnPlan('raider_high');
  assert.equal(lowPlan.noop, false);
  assert.equal(highPlan.noop, false);
  assert.equal(lowPlan.primaryTargetId, 'tank');
  assert.equal(highPlan.primaryTargetId, 'caster');
  assert.ok(highPlan.reasons.includes('strategic_priority'));

  // Hidden caster must never be picked even at INT 20.
  highInt.abilities.INT = 20;
  caster.hidden = true;
  assert.equal(engine._computeHostileTurnPlan('raider_high').primaryTargetId, 'tank');

  // All targets hidden -> noop NO_VALID_TARGETS.
  tank.hidden = true;
  assert.deepEqual(engine._computeHostileTurnPlan('raider_high'), {
    noop: true,
    reason: 'NO_VALID_TARGETS',
    primaryTargetId: null,
    candidateCount: 0,
  });
  tank.hidden = false;
  caster.hidden = false;

  // Protected friendly critter is never targeted; party actor is rejected as NOT_HOSTILE_FACTION.
  assert.equal(engine._computeHostileTurnPlan('tank').reason, 'NOT_HOSTILE_FACTION');
  const soloEngine = new BG3CombatEngine({ seed: 'ai_plan_2' });
  const foe = makeUnit('foe', 'hostile', { position: { x: 0, y: 0, z: 0 } });
  const foeAlly = makeUnit('foe_ally', 'hostile', { position: { x: 1, y: 0, z: 0 } });
  const critter = makeUnit('critter', 'party', {
    speciesId: FRIENDLY_PROTECTED_CRITTER_IDS_10[0],
    isFriendlyCritter: true,
    protectedFriendlyEntity: true,
    position: { x: 1, y: 0, z: 0 },
  });
  soloEngine.startEncounter([foe, foeAlly, critter]);
  assert.equal(soloEngine._computeHostileTurnPlan('foe').reason, 'NO_VALID_TARGETS');

  // Condition (burning via EffectTiming state OR sundered_armor on unit.conditions) shifts target selection.
  const condEngine = new BG3CombatEngine({ seed: 'ai_plan_cond' });
  const scout = makeUnit('scout', 'hostile', {
    classId: 'fighter',
    abilities: { INT: 10 },
    position: { x: 0, y: 0, z: 0 },
  });
  const fighterA = makeUnit('fighter_a', 'party', {
    classId: 'fighter',
    baseAC: 16,
    hp: 40,
    maxHp: 40,
    position: { x: 2, y: 0, z: 0 },
  });
  const fighterB = makeUnit('fighter_b', 'party', {
    classId: 'fighter',
    baseAC: 16,
    hp: 40,
    maxHp: 40,
    position: { x: 4, y: 0, z: 0 },
  });
  condEngine.startEncounter([scout, fighterA, fighterB]);
  assert.equal(condEngine._computeHostileTurnPlan('scout').primaryTargetId, 'fighter_a');

  const projected = advanceEffects(
    null,
    { mode: 'TURN_BASED', simMs: 0, round: 1, paused: false },
    [{
      sessionId: 's',
      commandId: 'c1',
      targetId: 'fighter_b',
      skillId: 'ember',
      effectId: 'burning',
      kind: 'condition',
      amount: 1,
      stackPolicy: 'refresh',
      maxStacks: 1,
      duration: { unit: 'round', value: 2 },
    }]
  ).state;
  const withProjected = condEngine._computeHostileTurnPlan('scout', { conditionState: projected });
  assert.equal(withProjected.primaryTargetId, 'fighter_b');
  assert.ok(withProjected.reasons.includes('tactical_weakness'));

  // Same for authoritative unit.conditions (sundered_armor).
  addCondition(fighterB, 'sundered_armor', 2, 'scout');
  assert.equal(condEngine._computeHostileTurnPlan('scout').primaryTargetId, 'fighter_b');

  // Empty candidates & tie-break roll propagation.
  assert.equal(selectCombatTarget({ actor: scout, targets: [] }), null);
  const tiedA = makeUnit('a', 'party', { classId: 'fighter', baseAC: 15, hp: 40, maxHp: 40, position: { x: 3, y: 0, z: 0 } });
  const tiedB = makeUnit('b', 'party', { classId: 'fighter', baseAC: 15, hp: 40, maxHp: 40, position: { x: 3, y: 0, z: 0 } });
  const rollCalls = [];
  const pickSecond = selectCombatTarget({
    actor: scout,
    targets: [tiedA, tiedB],
    roll: (purpose, ordinal) => {
      rollCalls.push([purpose, ordinal]);
      return 0.9;
    },
  });
  assert.equal(pickSecond.targetId, 'b');
  assert.equal(rollCalls.length, 1);
  assert.equal(rollCalls[0][0], 'decision_tie');
  const redacted = selectCombatTarget({
    actor: scout,
    targets: [tiedA, tiedB],
    roll: () => ({ ok: false, reason: 'redacted_stream' }),
  });
  assert.deepEqual(redacted, { ok: false, reason: 'redacted_stream' });
});

test('LiveEncounter realtime target selection uses intelligence and projected conditions', (t) => {
  const combatService = new CombatService({ sessionId: 'sess_rt_ai', seed: FIRE_HIT_SEED, enforceTurnOrder: false });
  const tank = makeUnit('tank', 'party', {
    classId: 'fighter',
    role: 'TANK',
    baseAC: 18,
    hp: 60,
    maxHp: 60,
    position: { x: 2, y: 0, z: 0 },
  });
  const caster = makeUnit('caster', 'party', {
    classId: 'wizard',
    baseAC: 12,
    hp: 30,
    maxHp: 30,
    concentratingOn: { spellId: 'bless', targetIds: ['tank'] },
    position: { x: 10, y: 0, z: 0 },
  });
  const enemy = makeUnit('orc', 'hostile', {
    classId: 'fighter',
    abilities: { INT: 4 },
    position: { x: 0, y: 0, z: 0 },
  });
  const clock = makeClock(60);
  const game = {
    seed: 'rt_ai',
    activeWorldId: 'world_t18j',
    party: [tank, caster],
    combatService,
    combat: combatService.engine,
    worldEntities: [],
    worldClock: clock,
    worldPorts: {},
  };
  combatService.startEncounter([tank, caster, enemy]);
  const world = new UnifiedWorldRuntime(game);
  world.mode = 'REALTIME';
  world.begin();
  world.syncImpact = () => {};
  const battle = world.battle;
  t.after(() => {
    world.dispose();
    combatService.dispose();
    clock.dispose();
  });

  const chosenLow = [];
  battle.advanceNpc = (actor, target) => {
    if (actor?.actorId === 'orc') chosenLow.push(target?.actorId ?? null);
  };
  battle.tick(100);
  assert.equal(chosenLow[0], 'tank');

  enemy.abilities.INT = 16;
  const chosenHigh = [];
  battle.advanceNpc = (actor, target) => {
    if (actor?.actorId === 'orc') chosenHigh.push(target?.actorId ?? null);
  };
  battle.tick(100);
  assert.equal(chosenHigh[0], 'caster');
});

test('combat surface reactions delegate to shared lookupSurface including ignition and extinguishing', () => {
  const engine = new BG3CombatEngine({ seed: 'surf_1' });
  engine.addSurface({ id: 'oil_1', type: 'oil', x: 0, y: 0, z: 0, radius: 2, turnsRemaining: 4 });
  const expectedIgnite = lookupSurface({ surface: 'oil', trigger: 'Fire', context: 'combat' });
  assert.equal(expectedIgnite.next, 'oil_inferno');

  const ignited = resolveElementalSurfaceComboReaction(engine, origin, 'Fire', null, 1.5);
  assert.equal(ignited.length, 1);
  assert.equal(ignited[0].resultSurface, expectedIgnite.next);
  assert.equal(engine.surfaces[0].type, 'oil_inferno');

  const expectedExtinguish = lookupSurface({ surface: 'oil_inferno', trigger: 'Water', context: 'combat' });
  assert.equal(expectedExtinguish.remove, true);
  const extinguished = resolveElementalSurfaceComboReaction(engine, origin, 'Water', null, 1.5);
  assert.equal(extinguished.length, 1);
  assert.equal(extinguished[0].removed, true);
  assert.equal(engine.surfaces.length, 0);
});

test('contactFromHit produces canonical worldFact consumable by resolveContacts and rejects invalid inputs', () => {
  const clock = makeClock(300);
  const frame = makeFrame(clock, 'world_t18j', 'host');
  const woodKey = subjectKey({ worldId: 'world_t18j', kind: 'cell', id: '["v1","main","0:0","1:2"]' });
  const waterKey = subjectKey({ worldId: 'world_t18j', kind: 'cell', id: '["v1","main","0:0","2:2"]' });

  const fireReceipt = makeSyntheticReceipt({ actionId: 'fire_bolt', skillId: 'ember', totalDamage: 10 });
  const heatFact = contactFromHit(fireReceipt, { frame, targetKey: woodKey });
  assert.notEqual(heatFact.ok, false);
  assert.equal(heatFact.type, 'contact.heat');
  assert.equal(heatFact.actorId, 'hero');
  assert.equal(heatFact.targetKey, woodKey);
  assert.equal(heatFact.gameSec, 300);
  assert.ok(Object.isFrozen(heatFact) && Object.isFrozen(heatFact.payload));

  // Same receipt produces identical eventId.
  assert.equal(contactFromHit(fireReceipt, { frame, targetKey: woodKey }).eventId, heatFact.eventId);

  const dryWood = subject({
    worldId: 'world_t18j',
    kind: 'cell',
    id: '["v1","main","0:0","1:2"]',
    tags: ['dry_wood', 'flammable'],
    values: { flammability: 1 },
  });
  const env = () => ({ ambientC: 20, rain01: 0, shelter01: 0, wind: { x: 0, z: 0 }, heatC: 0 });
  const resolved = resolveContacts({
    fact: heatFact,
    frame,
    subjects: [dryWood],
    neighbors: () => [],
    environment: env,
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(resolved.edits.length, 1);
  assert.equal(resolved.edits[0].effectId, 'surface.burning');
  const reduced = compiledContacts.reduce([], [...resolved.edits], frame);
  assert.equal(reduced.ok, true);
  assert.equal(reduced.rows.length, 1);

  // Wet wood blocks ignition while keeping valid contact fact.
  const wetWood = subject({
    worldId: 'world_t18j',
    kind: 'cell',
    id: '["v1","main","0:0","1:2"]',
    tags: ['dry_wood', 'flammable', 'wet'],
    values: { flammability: 1 },
  });
  const wetResolved = resolveContacts({
    fact: heatFact,
    frame,
    subjects: [wetWood],
    neighbors: () => [],
    environment: env,
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(wetResolved.edits.length, 0);
  assert.equal(wetResolved.cues.some((c) => c.type === 'contact.blocked' && c.reason === 'wet'), true);

  // Cold hit triggers slippery_ice proposal on water cell.
  const coldReceipt = makeSyntheticReceipt({
    actionId: 'ray_of_frost',
    skillId: 'rime',
    totalDamage: 6,
    damageRolls: [{ targetId: 'foe', damageType: 'Cold', appliedTotal: 6, immune: false }],
  });
  const coldFact = contactFromHit(coldReceipt, { frame, targetKey: waterKey });
  assert.equal(coldFact.type, 'contact.cold');
  const waterCell = subject({
    worldId: 'world_t18j',
    kind: 'cell',
    id: '["v1","main","0:0","2:2"]',
    tags: ['water'],
    values: {},
  });
  const coldResolved = resolveContacts({
    fact: coldFact,
    frame,
    subjects: [waterCell],
    neighbors: () => [],
    environment: env,
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(coldResolved.cues.some((c) => c.type === 'surface.proposal' && c.nextSurface === 'slippery_ice'), true);

  // Rejections.
  const guestFrame = makeFrame(clock, 'world_t18j', 'guest');
  assert.deepEqual(contactFromHit(fireReceipt, { frame: guestFrame }), { ok: false, reason: 'guest_authority' });
  const otherWorldKey = subjectKey({ worldId: 'world_other', kind: 'actor', id: 'foe' });
  assert.deepEqual(contactFromHit(fireReceipt, { frame, targetKey: otherWorldKey }), {
    ok: false,
    reason: 'cross_world_identity',
  });
  assert.deepEqual(contactFromHit(fireReceipt, { frame, extra: 1 }), { ok: false, reason: 'unknown_field' });
  const evilCtx = { worldId: 'world_t18j', gameSec: 1 };
  Object.defineProperty(evilCtx, 'ordinal', {
    enumerable: true,
    get() { throw new Error('must not invoke'); },
  });
  assert.deepEqual(contactFromHit(fireReceipt, evilCtx), { ok: false, reason: 'accessor_property' });
  const badReceipt = { ...makeSyntheticReceipt(), committedRevision: 99 };
  assert.deepEqual(contactFromHit(badReceipt, { frame }), { ok: false, reason: 'invalid_receipt' });
  const emptyEvents = { ...makeSyntheticReceipt(), events: [] };
  assert.deepEqual(contactFromHit(emptyEvents, { frame }), { ok: false, reason: 'invalid_receipt' });
  clock.dispose();
});

test('HostRaidEncounter shares createConditionProjection, emits onFact once, and keeps snapshot owner shape', (t) => {
  const clock = makeClock(420);
  const combat = new CombatService({ sessionId: 'room_1', seed: FIRE_HIT_SEED, enforceTurnOrder: false });
  const hero = makeUnit('hero', 'party', {
    classId: 'wizard',
    level: 5,
    initiativeBonus: 40,
    position: { x: 0, y: 0, z: 0 },
  });
  const foe = makeUnit('foe', 'hostile', {
    classId: 'fighter',
    level: 5,
    baseAC: 10,
    hp: 80,
    maxHp: 80,
    initiativeBonus: -20,
    autoUseShieldReaction: false,
    position: { x: 4, y: 0, z: 0 },
  });

  const cellKey = subjectKey({ worldId: 'world_host', kind: 'cell', id: '["v1","main","0:0","4:0"]' });
  const facts = [];
  const condChanges = [];
  const raid = new HostRaidEncounter(
    combat,
    'enc_1',
    'hero',
    [{ actorId: 'hero', peerId: 'peer_1' }],
    [],
    1,
    {
      worldId: 'world_host',
      clock,
      onFact: (f) => facts.push(f),
      onConditions: (c) => condChanges.push(...c),
      resolveContactTarget: () => cellKey,
    }
  );
  t.after(() => {
    raid.dispose();
    combat.dispose();
    clock.dispose();
  });

  assert.equal(raid.start([hero], [foe]), true);
  const res = raid.action({ commandId: 'host_cmd_1', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] });
  assert.equal(res.ok, true);
  assert.equal(condChanges.length, 1);
  assert.equal(condChanges[0].conditionId, 'burning');
  assert.equal(facts.length, 1);
  assert.equal(facts[0].type, 'contact.heat');
  assert.equal(facts[0].targetKey, cellKey);
  assert.equal(facts[0].gameSec, 420);

  // Snapshot preserves exact original owner shape { seats, timelines }.
  const snap = raid.snapshot();
  assert.deepEqual(Object.keys(snap).sort(), ['seats', 'timelines']);
  assert.equal(snap.timelines.length, 1);

  // Replaying same commandId or re-projecting receipt must not emit duplicates.
  const replay = raid.action({ commandId: 'host_cmd_1', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] });
  assert.equal(replay.ok, false);
  raid.projection.project({
    entries: [{ receipt: res, timeline: snap.timelines[0] }],
    mode: raid.battle.mode,
    simMs: raid.battle.clock.simMs,
    round: combat.engine.round,
    paused: false,
  });
  assert.equal(condChanges.length, 1);
  assert.equal(facts.length, 1);

  // Guest authority suppresses onFact.
  const guestFacts = [];
  const guestProj = createConditionProjection({
    catalog: createEncounterCatalog(),
    worldId: 'world_host',
    authority: 'guest',
    clock,
    onFact: (f) => guestFacts.push(f),
  });
  guestProj.project({
    entries: [{ receipt: res, timeline: snap.timelines[0] }],
    mode: 'TURN_BASED',
    simMs: 420,
    round: 1,
    paused: false,
  });
  assert.equal(guestFacts.length, 0);
  guestProj.dispose();
});

test('HostRaidEncounter advanceBots respects intelligence, hides unseen targets, and ticks projected conditions', (t) => {
  const combat = new CombatService({ sessionId: 'room_bot', seed: FIRE_HIT_SEED, enforceTurnOrder: false });
  const tank = makeUnit('tank', 'party', {
    classId: 'fighter',
    role: 'TANK',
    baseAC: 18,
    hp: 60,
    maxHp: 60,
    initiativeBonus: -10,
    position: { x: 2, y: 0, z: 0 },
  });
  const caster = makeUnit('caster', 'party', {
    classId: 'wizard',
    baseAC: 12,
    hp: 40,
    maxHp: 40,
    concentratingOn: { spellId: 'bless', targetIds: ['tank'] },
    initiativeBonus: -20,
    position: { x: 10, y: 0, z: 0 },
  });
  const bot = makeUnit('bot_foe', 'hostile', {
    classId: 'fighter',
    abilities: { INT: 16 },
    initiativeBonus: 40,
    position: { x: 0, y: 0, z: 0 },
  });
  // Legacy 6-arg constructor stays compatible.
  const raid = new HostRaidEncounter(
    combat,
    'enc_bot',
    'tank',
    [{ actorId: 'tank', peerId: 'p1' }, { actorId: 'caster', peerId: 'p2' }],
    [],
    1
  );
  t.after(() => {
    raid.dispose();
    combat.dispose();
  });
  assert.equal(raid.start([tank, caster], [bot]), true);
  const actions = [];
  const origAction = raid.action.bind(raid);
  raid.action = (req) => {
    actions.push(req);
    return origAction(req);
  };
  raid.advanceBots();
  assert.equal(actions.length, 1);
  assert.deepEqual(actions[0].targetIds, ['caster']);
  // Legacy 6-arg snapshot remains { seats, timelines }.
  assert.deepEqual(Object.keys(raid.snapshot()).sort(), ['seats', 'timelines']);

  // onFact throw does not mark receipt emitted, allowing retry without rolling back combat.
  let failOnce = true;
  const retriedFacts = [];
  const proj = createConditionProjection({
    catalog: createEncounterCatalog(),
    worldId: 'world_host',
    authority: 'host',
    onFact: (fact) => {
      if (failOnce) {
        failOnce = false;
        throw new Error('sink busy');
      }
      retriedFacts.push(fact);
    },
  });
  const synthetic = makeSyntheticReceipt({ commandId: 'retry_cmd', actionId: 'fire_bolt', skillId: 'ember' });
  const tl = { commandId: 'retry_cmd', actorId: 'hero', actionId: 'fire_bolt', skillId: 'ember', settled: true, phase: 'DONE' };
  proj.project({ entries: [{ receipt: synthetic, timeline: tl }], mode: 'TURN_BASED', simMs: 0, round: 1, paused: false, gameSec: 10 });
  assert.equal(proj.lastFactError, 'sink busy');
  assert.equal(retriedFacts.length, 0);
  proj.project({ entries: [{ receipt: synthetic, timeline: tl }], mode: 'TURN_BASED', simMs: 0, round: 1, paused: false, gameSec: 10 });
  assert.equal(retriedFacts.length, 1);
  proj.project({ entries: [{ receipt: synthetic, timeline: tl }], mode: 'TURN_BASED', simMs: 0, round: 1, paused: false, gameSec: 10 });
  assert.equal(retriedFacts.length, 1);
  proj.dispose();
});

test('pause freezes projection and hit facts; save/restore and replay never duplicate', (t) => {
  const changes = [];
  const facts = [];
  const harness = makeLiveHarness(t, {
    mode: 'REALTIME',
    worldPorts: {
      onConditions: (rows) => changes.push(...rows),
      onFact: (fact) => facts.push(fact),
    },
  });
  const { battle, target } = harness;

  assert.ok(battle.submit({ commandId: 'ember_live', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] }).ok);
  const stepHit = battle.step(135);
  assert.equal(stepHit.receipts.length, 1);
  assert.equal(stepHit.receipts[0].ok, true);

  // Projecting while paused must neither consume the receipt nor emit facts/changes.
  battle.projectEffects({ ...stepHit, paused: true });
  assert.equal(changes.length, 0);
  assert.equal(facts.length, 0);
  assert.deepEqual(battle.conditionState?.active ?? [], []);
  assert.deepEqual(battle.conditionState?.processed ?? [], []);

  // Resuming (paused: false) consumes once.
  battle.projectEffects({ ...stepHit, paused: false });
  assert.equal(changes.length, 1);
  assert.equal(facts.length, 1);
  const remainingAfterHit = battle.conditionState.active[0].remaining;

  // ACTIVE_PAUSE freezes lifetime across ticks.
  assert.equal(battle.clock.setMode('ACTIVE_PAUSE', true).ok, true);
  battle.tick(5000);
  assert.equal(battle.conditionState.active[0].remaining, remainingAfterHit);
  assert.equal(battle.clock.setMode('REALTIME', true).ok, true);

  // Replaying exact settled output does not duplicate changes, facts, or damage.
  const hpAfter = target.hp;
  battle.projectEffects(stepHit);
  assert.equal(changes.length, 1);
  assert.equal(facts.length, 1);
  assert.equal(target.hp, hpAfter);

  // Save/restore emits nothing and blocks replay of the already-processed receipt.
  const saved = json(battle.serialize());
  assert.ok(saved.conditions);
  battle.restore(saved);
  assert.equal(changes.length, 1);
  assert.equal(facts.length, 1);
  battle.projectEffects(stepHit);
  assert.equal(changes.length, 1);
  assert.equal(facts.length, 1);

  // Corrupt saved conditions are rejected.
  const corrupt = json(saved);
  corrupt.conditions.schemaVersion = 99;
  assert.throws(() => battle.restore(corrupt), /Invalid saved conditions/);
});
