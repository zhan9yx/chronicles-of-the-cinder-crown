import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chooseCombatAction,
  resolveSkillReach,
  revalidateCombatAction,
} from '../src/ai/CombatChoices.js';
import { listLegalMoves, MOVE_MATRIX } from '../src/ai/ecology/MoveRepertoire.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { selectCombatTarget } from '../src/combat/effects/EncounterConditions.js';
import { advanceEffects } from '../src/combat/effects/EffectTiming.js';
import { combatActor, createEncounterCatalog } from '../src/combat/hybrid/EncounterSkills.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { LiveEncounter } from '../src/app/LiveEncounter.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { HostRaidEncounter } from '../src/network/HostRaidEncounter.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { WorldClock } from '../src/time/index.js';

const CATALOG = createEncounterCatalog();
const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });

function makeUnit(id, faction, overrides = {}) {
  const unit = createCharacter({
    id,
    name: id,
    classId: overrides.classId ?? 'fighter',
    level: overrides.level ?? 5,
    faction,
    position: { ...pos(), ...(overrides.position ?? {}) },
  });
  Object.assign(unit, overrides);
  if (overrides.abilities) {
    unit.abilities = { ...unit.abilities, ...overrides.abilities };
  }
  unit.autoUseShieldReaction = overrides.autoUseShieldReaction ?? false;
  return unit;
}

function makeActor(id, overrides = {}) {
  const maxHp = overrides.maxHp ?? 60;
  const hp = overrides.hp ?? (overrides.hpRatio !== undefined ? overrides.hpRatio * maxHp : maxHp);
  const alive = overrides.alive ?? hp > 0;
  return {
    actorId: id,
    pos: pos(0, 0),
    alive,
    hp: alive ? hp : 0,
    maxHp,
    hpRatio: alive ? hp / maxHp : 0,
    controller: 'npc_ai',
    peerId: null,
    role: 'DPS',
    squadIndex: 0,
    knownActions: ['basic_melee'],
    availableActions: [],
    equippedIds: [],
    parts: [],
    brokenParts: [],
    conditions: [],
    controlled: true,
    incapacitated: false,
    interrupted: false,
    silenced: false,
    ...overrides,
  };
}

function makeFrame(extra = {}) {
  return {
    worldId: 'world_t20m',
    gameSec: 120,
    simMs: 1000,
    dtMs: 100,
    round: 1,
    tick: 10,
    revision: 1,
    ...extra,
  };
}

function makeConditionState(targetId, effectId, remaining = 2) {
  const res = advanceEffects(
    null,
    { mode: 'TURN_BASED', simMs: 0, round: 1, paused: false },
    [
      {
        sessionId: 'sess_cond',
        commandId: `cmd_${targetId}_${effectId}`,
        targetId,
        skillId: 'ember',
        effectId,
        kind: 'condition',
        amount: 1,
        stackPolicy: 'refresh',
        maxStacks: 1,
        duration: { unit: 'round', value: remaining },
      },
    ]
  );
  assert.ok(res.state);
  return res.state;
}

function makeLive(t, { units, party, mode = 'TURN_BASED', seed = 't20m_live', worldPorts = {}, worldDirector = null } = {}) {
  const clock = new WorldClock({ totalGameSeconds: 120, baseRate: 1 });
  const combatService = new CombatService({ sessionId: 'sess_t20m', seed, enforceTurnOrder: mode === 'TURN_BASED' });
  combatService.startEncounter(units);
  const game = {
    seed,
    activeWorldId: 'world_t20m',
    party,
    selectedPartyId: party[0]?.id ?? null,
    combatService,
    combat: combatService.engine,
    worldEntities: [],
    worldClock: clock,
    worldPorts,
    ...(worldDirector ? { worldDirector } : {}),
  };
  const world = new UnifiedWorldRuntime(game);
  world.mode = mode;
  world.begin();
  world.syncImpact = () => {};
  const battle = world.battle;
  assert.ok(battle instanceof LiveEncounter);
  t.after(() => {
    world.dispose();
    combatService.dispose();
    clock.dispose();
  });
  return { world, battle, game, combatService, clock };
}

function makeHost(t, { players, companions = [], enemies, seed = 't20m_host', options = {} } = {}) {
  const clock = new WorldClock({ totalGameSeconds: 120, baseRate: 1 });
  const combatService = new CombatService({ sessionId: 'sess_host_t20m', seed, enforceTurnOrder: true });
  const seats = players.map((p, idx) => ({ actorId: p.id, peerId: `peer_${idx}` }));
  const raid = new HostRaidEncounter(
    combatService,
    'enc_t20m',
    players[0].id,
    seats,
    companions,
    1,
    { worldId: 'world_t20m', clock, ...options }
  );
  assert.equal(raid.start(players, enemies), true);
  t.after(() => {
    raid.dispose();
    combatService.dispose();
    clock.dispose();
  });
  return { raid, combatService, clock };
}

test('reference exemplar: identical opponents differing only in intelligence diverge on interrupt windows and load caps lookahead', () => {
  const baseUnit = intel => makeUnit('duelist', 'party', {
    classId: 'wizard',
    abilities: { INT: intel },
    boldness: 0.55,
    morale: 0.5,
    sociability: 0.5,
    knownActions: ['fire_bolt', 'counterspell'],
    spellSlots: { 1: 2, 2: 2, 3: 1 },
    position: pos(0, 0),
  });
  const enemyActive = makeUnit('caster', 'hostile', {
    classId: 'wizard',
    hp: 50,
    maxHp: 50,
    position: pos(8, 0),
    cast: { interruptible: true, priority: 'HIGH', resolvesAtMs: 2600 },
  });
  const readyAll = () => true;
  const budget = { actionsRemaining: 1, bonusActionsRemaining: 1, reactionsRemaining: 1, moveRemainingMeters: 9, hp: 40 };

  const evalInt = (intel, foe, tactics = true, extra = {}) => {
    const u = baseUnit(intel);
    if (extra.unitPatch) Object.assign(u, extra.unitPatch);
    const a = combatActor(u, { controller: 'npc_ai', role: 'DPS', squadIndex: 0 });
    return chooseCombatAction({
      actor: a,
      unit: u,
      catalog: CATALOG,
      enemies: [{ actor: combatActor(foe, null), unit: foe }],
      frame: makeFrame(),
      budget,
      ready: readyAll,
      tactics,
      roll: () => 0.1,
      ...extra.opts,
    });
  };

  // Active interruptible cast: INT 4 attacks, INT 10 and INT 16 interrupt with counterspell.
  const lowActive = evalInt(4, enemyActive);
  const midActive = evalInt(10, enemyActive);
  const highActive = evalInt(16, enemyActive);
  assert.equal(lowActive.intelligenceTier, 0);
  assert.equal(lowActive.status, 'action');
  assert.equal(lowActive.action.actionId, 'fire_bolt');
  assert.equal(midActive.intelligenceTier, 1);
  assert.equal(midActive.status, 'action');
  assert.equal(midActive.action.actionId, 'counterspell');
  assert.equal(highActive.intelligenceTier, 2);
  assert.equal(highActive.status, 'action');
  assert.equal(highActive.action.actionId, 'counterspell');
  assert.equal(lowActive.lookaheadBudget, 0);
  assert.equal(lowActive.lookaheadUsed, 0);

  // Imminent interrupt window: INT 4 and INT 10 attack; INT 16 holds intentionally to catch the window.
  const enemyPreparing = makeUnit('caster', 'hostile', {
    classId: 'wizard',
    hp: 50,
    maxHp: 50,
    position: pos(8, 0),
    cast: { interruptible: true, preparing: true, priority: 'HIGH', startsInMs: 400, resolvesAtMs: 3000 },
  });
  const lowPrep = evalInt(4, enemyPreparing, true);
  const midPrep = evalInt(10, enemyPreparing, true);
  const highPrep = evalInt(16, enemyPreparing, true);
  assert.equal(lowPrep.action.actionId, 'fire_bolt');
  assert.equal(midPrep.action.actionId, 'fire_bolt');
  assert.equal(highPrep.status, 'idle');
  assert.equal(highPrep.kind, 'idle');
  assert.equal(highPrep.action, null);
  assert.equal(highPrep.reason, 'wait_interrupt_window');

  // Without an available 3rd-level slot for counterspell, INT 16 does not pointlessly wait.
  const highNoSlot = evalInt(16, enemyPreparing, true, { unitPatch: { spellSlots: { 1: 2, 2: 0, 3: 0 } } });
  assert.equal(highNoSlot.status, 'action');
  assert.equal(highNoSlot.action.actionId, 'fire_bolt');

  // Load-limited lookahead scales down cleanly under heavy load or large raid roster.
  const normal = evalInt(16, enemyPreparing, true);
  const heavy = evalInt(16, enemyPreparing, true, { opts: { tacticalLoad: 0.75 } });
  assert.ok(heavy.lookaheadBudget < normal.lookaheadBudget);
  assert.ok(heavy.lookaheadUsed <= heavy.lookaheadBudget);
  const manyAllies = Array.from({ length: 24 }, (_, i) => makeActor(`ally_${i}`, { pos: pos(i, 4) }));
  const crowded = evalInt(16, enemyActive, true, { opts: { allies: manyAllies } });
  assert.ok(crowded.lookaheadBudget < normal.lookaheadBudget);
  assert.ok(crowded.lookaheadUsed <= crowded.lookaheadBudget);
});

test('intelligence bands govern retreat vs hold, hazard evade, kiting, attack vs rescue, and parley gating', () => {
  const readyAll = () => true;
  const budget = { actionsRemaining: 1, bonusActionsRemaining: 1, reactionsRemaining: 1, moveRemainingMeters: 9, hp: 40 };

  // 1. Tier 0 wounded cautious retreats to known safe point; fearless peer holds ground and attacks.
  const cautious = makeUnit('scout_c', 'hostile', {
    abilities: { INT: 3 },
    hp: 10,
    maxHp: 50,
    boldness: 0.15,
    morale: 0.2,
    knownActions: ['basic_melee'],
    position: pos(0, 0),
  });
  const fearless = makeUnit('scout_f', 'hostile', {
    abilities: { INT: 3 },
    hp: 10,
    maxHp: 50,
    fearless: true,
    knownActions: ['basic_melee'],
    position: pos(0, 0),
  });
  const foeNear = makeUnit('hero', 'party', { position: pos(1.4, 0), hp: 60, maxHp: 60 });
  const cRes = chooseCombatAction({
    actor: combatActor(cautious, null),
    unit: cautious,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeNear, null), unit: foeNear }],
    safePoints: [pos(-6, 0)],
    frame: makeFrame(),
    budget,
    ready: readyAll,
    tactics: true,
  });
  const fRes = chooseCombatAction({
    actor: combatActor(fearless, null),
    unit: fearless,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeNear, null), unit: foeNear }],
    safePoints: [pos(-6, 0)],
    frame: makeFrame(),
    budget,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(cRes.status, 'move');
  assert.equal(cRes.kind, 'move');
  assert.equal(cRes.action, null);
  assert.equal(cRes.reason, 'retreat_wounded');
  assert.equal(fRes.status, 'action');
  assert.equal(fRes.action.actionId, 'basic_melee');

  // 2. Hazard telegraph: INT 4 stays and swings; INT 10 exits danger zone.
  const hazard = [{ id: 'tg_fire', sourceId: 'hero', shape: 'circle', origin: pos(0, 0), radiusM: 3, resolvesAtMs: 2500 }];
  const brute = makeUnit('brute', 'hostile', { abilities: { INT: 4 }, knownActions: ['basic_melee'], position: pos(0, 0) });
  const tactician = makeUnit('tact', 'hostile', { abilities: { INT: 10 }, knownActions: ['basic_melee'], position: pos(0, 0) });
  const bHaz = chooseCombatAction({
    actor: combatActor(brute, null),
    unit: brute,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeNear, null), unit: foeNear }],
    telegraphs: hazard,
    frame: makeFrame(),
    budget,
    ready: readyAll,
    tactics: true,
  });
  const tHaz = chooseCombatAction({
    actor: combatActor(tactician, null),
    unit: tactician,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeNear, null), unit: foeNear }],
    telegraphs: hazard,
    frame: makeFrame(),
    budget,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(bHaz.status, 'action');
  assert.equal(tHaz.status, 'move');
  assert.equal(tHaz.reason, 'hazard_evade');
  assert.equal(tHaz.action, null);
  assert.ok(Math.hypot(tHaz.destination.x, tHaz.destination.z) > 3);

  // 3. Backline kiting: INT 10 wizard steps back from adjacent melee foe; INT 4 does not.
  const makeMage = intel => makeUnit('mage', 'party', {
    classId: 'wizard',
    abilities: { INT: intel },
    boldness: 0.45,
    knownActions: ['fire_bolt', 'basic_melee'],
    position: pos(0, 0),
  });
  const adjFoe = makeUnit('orc', 'hostile', { position: pos(1.4, 0), hp: 50, maxHp: 50 });
  const mLow = chooseCombatAction({
    actor: combatActor(makeMage(4), { controller: 'npc_ai', role: 'DPS', squadIndex: 0 }),
    unit: makeMage(4),
    catalog: CATALOG,
    enemies: [{ actor: combatActor(adjFoe, null), unit: adjFoe }],
    frame: makeFrame(),
    budget,
    ready: readyAll,
    tactics: true,
  });
  const mMid = chooseCombatAction({
    actor: combatActor(makeMage(10), { controller: 'npc_ai', role: 'DPS', squadIndex: 0 }),
    unit: makeMage(10),
    catalog: CATALOG,
    enemies: [{ actor: combatActor(adjFoe, null), unit: adjFoe }],
    frame: makeFrame(),
    budget,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(mLow.status, 'action');
  assert.equal(mMid.status, 'move');
  assert.equal(mMid.reason, 'kite_range');
  assert.equal(mMid.action, null);
  assert.ok(Math.hypot(mMid.destination.x - adjFoe.position.x, mMid.destination.z - adjFoe.position.z) > 2.4);

  // 4. Attack vs rescue: INT 16 hybrid DPS saves dying ally; INT 4 identical peer attacks enemy.
  const dyingAlly = makeUnit('ally_low', 'party', { hp: 8, maxHp: 60, role: 'TANK', position: pos(2, 0) });
  const healthyFoe = makeUnit('ogre', 'hostile', { hp: 80, maxHp: 80, position: pos(1.5, 0) });
  const runHybrid = intel => {
    const u = makeUnit('hybrid', 'party', {
      classId: 'fighter',
      abilities: { INT: intel },
      knownActions: ['basic_melee', 'healing_word'],
      spellSlots: { 1: 2 },
      position: pos(0, 0),
    });
    return chooseCombatAction({
      actor: combatActor(u, { controller: 'npc_ai', role: 'DPS', squadIndex: 0 }),
      unit: u,
      catalog: CATALOG,
      allies: [{ actor: combatActor(dyingAlly, null), unit: dyingAlly }],
      enemies: [{ actor: combatActor(healthyFoe, null), unit: healthyFoe }],
      frame: makeFrame(),
      budget,
      ready: readyAll,
      tactics: true,
    });
  };
  assert.equal(runHybrid(4).action.actionId, 'basic_melee');
  assert.equal(runHybrid(16).action.actionId, 'healing_word');
  assert.deepEqual(runHybrid(16).action.targetIds, ['ally_low']);

  // 5. Parley requires INT >= 12, species.canParley, intact throat, not silenced, and known facts.
  const runParley = (intel, species, patch = {}, parleyPatch = {}) => {
    const u = makeUnit('chief', 'hostile', {
      abilities: { INT: intel },
      hp: 15,
      maxHp: 50,
      knownActions: ['basic_melee'],
      parts: [...species.parts],
      brokenParts: [],
      position: pos(0, 0),
      ...patch,
    });
    return chooseCombatAction({
      actor: combatActor(u, null),
      unit: u,
      species,
      catalog: CATALOG,
      enemies: [{ actor: combatActor(foeNear, null), unit: foeNear }],
      frame: makeFrame(),
      budget,
      ready: readyAll,
      tactics: true,
      parleyContext: { firstContact: true, expectedLoot: 20, roll: () => 0.9, ...parleyPatch },
    });
  };
  const okParley = runParley(14, SPECIES.goblin_scavenger);
  assert.equal(okParley.status, 'talk');
  assert.equal(okParley.kind, 'talk');
  assert.equal(okParley.action, null);
  assert.ok(okParley.dialogue && okParley.dialogue.lineZh.length > 0);
  assert.notEqual(runParley(10, SPECIES.goblin_scavenger).status, 'talk');
  assert.notEqual(runParley(14, SPECIES.mossback_bear).status, 'talk');
  assert.notEqual(runParley(14, SPECIES.goblin_scavenger, { brokenParts: ['throat'] }).status, 'talk');
  assert.notEqual(runParley(14, SPECIES.goblin_scavenger, { silenced: true }).status, 'talk');
  assert.notEqual(runParley(14, SPECIES.goblin_scavenger, {}, { hasKnownFact: false }).status, 'talk');
});

test('reference exemplar: host DISENGAGE and HOLD_FLAG stop attacks with zero fallback basic_melee', (t) => {
  const hero = makeUnit('hero', 'party', { isPlayer: true, initiativeBonus: -20, position: pos(0, 4) });
  const guard = makeUnit('guard', 'party', {
    classId: 'fighter',
    role: 'DPS',
    knownActions: ['basic_melee'],
    initiativeBonus: 40,
    position: pos(0, 0),
  });
  const emptyCleric = makeUnit('cleric', 'party', {
    classId: 'cleric',
    role: 'HEALER',
    knownActions: ['healing_word'],
    spellSlots: { 1: 0, 2: 0, 3: 0 },
    initiativeBonus: 30,
    position: pos(0, 2),
  });
  const foe = makeUnit('foe', 'hostile', { hp: 80, maxHp: 80, initiativeBonus: -30, position: pos(1.2, 0) });

  const { raid, combatService } = makeHost(t, { players: [hero], companions: [guard, emptyCleric], enemies: [foe] });
  const ordered = raid.raid.order('hero', {
    commandId: 'ord_disengage',
    targetSquads: [0],
    stance: 'DISENGAGE',
    flagPos: pos(-6, 0),
    focusTargetId: null,
  });
  assert.equal(ordered.ok, true);

  const submitted = [];
  const origAction = raid.action.bind(raid);
  raid.action = req => {
    submitted.push(req);
    return origAction(req);
  };
  const foeHpBefore = combatService.getCombatant('foe').hp;
  const advanceCalls = [];
  const origAdvance = combatService.advanceTurnOnce.bind(combatService);
  combatService.advanceTurnOnce = opts => {
    const res = origAdvance(opts);
    advanceCalls.push({ expectedActorId: opts.expectedActorId, advanced: res.advanced });
    return res;
  };

  raid.advanceBots();
  assert.equal(submitted.length, 0, 'DISENGAGE must not append fallback basic_melee');
  assert.equal(combatService.getCombatant('foe').hp, foeHpBefore);
  assert.ok(combatService.getCombatant('guard').position.x < -1, 'guard retreats toward flagPos');
  assert.equal(combatService.engine.getActiveCombatant().id, 'hero');
  assert.equal(advanceCalls.filter(c => c.expectedActorId === 'guard' && c.advanced).length, 1);
  assert.equal(advanceCalls.filter(c => c.expectedActorId === 'cleric' && c.advanced).length, 1);

  // HOLD_FLAG with no foes attacked and empty cleric with 0 slots stay idle with zero fallback strike.
  const orderedHold = raid.raid.order('hero', {
    commandId: 'ord_hold',
    targetSquads: [0],
    stance: 'HOLD_FLAG',
    flagPos: pos(-6, 0),
    focusTargetId: null,
  });
  assert.equal(orderedHold.ok, true);
  combatService.advanceTurnOnce({ expectedActorId: 'hero' });
  combatService.advanceTurnOnce({ expectedActorId: 'foe' });
  raid.advanceBots();
  assert.equal(submitted.length, 0, 'HOLD_FLAG must not attack');
  assert.equal(combatService.getCombatant('foe').hp, foeHpBefore);

  // DISENGAGE with null flagPos idles without moving or attacking.
  const orderedNull = raid.raid.order('hero', {
    commandId: 'ord_disengage_null',
    targetSquads: [0],
    stance: 'DISENGAGE',
    flagPos: null,
    focusTargetId: null,
  });
  assert.equal(orderedNull.ok, true);
  const guardPosBefore = { ...combatService.getCombatant('guard').position };
  combatService.advanceTurnOnce({ expectedActorId: 'hero' });
  combatService.advanceTurnOnce({ expectedActorId: 'foe' });
  raid.advanceBots();
  assert.equal(submitted.length, 0);
  assert.deepEqual(combatService.getCombatant('guard').position, guardPosBefore);
  const guardOutcome = raid.lastBotOutcomes.find(o => o.actorId === 'guard');
  assert.equal(guardOutcome.status, 'idle');
  assert.equal(guardOutcome.kind, 'idle');
});

test('LiveEncounter honors explicit idle and pure move proposals without fallback melee', (t) => {
  const hero = makeUnit('hero', 'party', { isPlayer: true, position: pos(0, 4) });
  const ally = makeUnit('ally', 'party', { role: 'DPS', knownActions: ['basic_melee'], position: pos(0, 0) });
  const foe = makeUnit('foe', 'hostile', { hp: 60, maxHp: 60, position: pos(1.2, 0) });
  const { battle } = makeLive(t, { units: [hero, ally, foe], party: [hero, ally], mode: 'REALTIME' });

  const submits = [];
  const origSubmit = battle.submit.bind(battle);
  battle.submit = req => {
    submits.push(req);
    return origSubmit(req);
  };

  const idleRes = battle.advanceNpc(battle.actor('ally'), battle.actor('foe'), {
    actorId: 'ally',
    kind: 'idle',
    destination: null,
    action: null,
    clip: 'idle',
    dialogue: null,
  });
  assert.equal(idleRes.status, 'idle');
  assert.equal(idleRes.kind, 'idle');
  assert.equal(submits.length, 0);

  const moveRes = battle.advanceNpc(battle.actor('ally'), battle.actor('foe'), {
    actorId: 'ally',
    kind: 'move',
    destination: pos(-4, 0),
    action: null,
    clip: 'walk',
    dialogue: null,
  });
  assert.equal(moveRes.ok, true);
  assert.equal(moveRes.status, 'move');
  assert.equal(moveRes.kind, 'move');
  assert.equal(moveRes.action, null);
  assert.equal(submits.length, 0);
  assert.ok(ally.position.x < -1);
});

test('reference exemplar: broken limbs, stealth, occlusion, and spatial probes invalidate old candidates', (t) => {
  const bearSpec = SPECIES.mossback_bear;
  const bearUnit = makeUnit('bear', 'hostile', {
    abilities: { INT: 4 },
    knownActions: ['basic_melee'],
    parts: [...bearSpec.parts],
    brokenParts: [],
    availableActions: [...bearSpec.availableActions],
    monsterSpeciesId: 'mossback_bear',
    position: pos(0, 0),
  });
  const victim = makeUnit('victim', 'party', { position: pos(1.3, 0), hp: 60, maxHp: 60 });
  const bearActor = combatActor(bearUnit, null);
  const victimActor = combatActor(victim, null);
  const readyAll = () => true;

  const movesIntact = listLegalMoves({
    actor: { ...bearActor, weaponClasses: bearSpec.weaponClasses },
    target: victimActor,
    ready: readyAll,
  }).map(m => m.skillId);
  assert.ok(movesIntact.includes('claw_light_slash'));
  assert.ok(movesIntact.includes('bite_thrust'));

  // Initial choice picks a legal ecology move (clip separated from actionId and skillId).
  const initial = chooseCombatAction({
    actor: bearActor,
    unit: bearUnit,
    species: bearSpec,
    catalog: CATALOG,
    enemies: [{ actor: victimActor, unit: victim }],
    frame: makeFrame(),
    ready: readyAll,
  });
  assert.equal(initial.status, 'action');
  assert.equal(initial.action.actionId, 'basic_melee');
  assert.ok(initial.action.skillId === 'bite_thrust' || initial.action.skillId === 'claw_light_slash');

  // Break the required limb of the chosen move -> revalidateCombatAction rejects with broken_part.
  const brokenPart = initial.action.skillId === 'bite_thrust' ? 'jaw' : 'claw';
  bearUnit.brokenParts = [brokenPart];
  const brokenReval = revalidateCombatAction({
    actor: combatActor(bearUnit, null),
    unit: bearUnit,
    species: bearSpec,
    action: initial.action,
    catalog: CATALOG,
    getActor: id => (id === 'victim' ? victimActor : null),
    getUnit: id => (id === 'victim' ? victim : null),
    ready: readyAll,
  });
  assert.equal(brokenReval.ok, false);
  assert.equal(brokenReval.reason, 'broken_part');

  // Re-choosing after breaking both jaw and claw yields no_authorized_skills (no fabricated basic_melee).
  bearUnit.brokenParts = ['claw', 'jaw'];
  const toothless = chooseCombatAction({
    actor: combatActor(bearUnit, null),
    unit: bearUnit,
    species: bearSpec,
    catalog: CATALOG,
    enemies: [{ actor: victimActor, unit: victim }],
    frame: makeFrame(),
    ready: readyAll,
  });
  assert.equal(toothless.status, 'idle');
  assert.equal(toothless.reason, 'no_authorized_skills');

  // Bow requires arm_l and leap requires wing when present.
  const archer = makeActor('archer', {
    parts: ['arm_r', 'arm_l'],
    brokenParts: ['arm_l'],
    equippedIds: ['bow'],
    availableActions: ['attack'],
  });
  assert.deepEqual(listLegalMoves({ actor: archer, moves: MOVE_MATRIX.bow, ignoreRange: true, ready: readyAll }), []);
  const winged = makeActor('drake', {
    parts: ['claw', 'wing'],
    brokenParts: ['wing'],
    availableActions: ['attack_pounce', 'attack_claw_r'],
  });
  assert.equal(
    listLegalMoves({ actor: winged, moves: MOVE_MATRIX.claw, ignoreRange: true, ready: readyAll }).some(m => m.archetype === 'leap'),
    false
  );

  // Stealth, occlusion, cross-domain, cross-floor, and failing spatial probe reject candidate and target selection.
  bearUnit.brokenParts = [];
  const freshBear = combatActor(bearUnit, null);
  victim.isStealth = true;
  assert.equal(revalidateCombatAction({
    actor: freshBear,
    unit: bearUnit,
    species: bearSpec,
    action: initial.action,
    catalog: CATALOG,
    getActor: () => combatActor(victim, null),
    getUnit: () => victim,
    ready: readyAll,
  }).reason, 'target_hidden');
  assert.equal(selectCombatTarget({ actor: makeUnit('s', 'hostile', { abilities: { INT: 20 } }), targets: [victim] }), null);

  victim.isStealth = false;
  victim.floorId = 2;
  assert.equal(selectCombatTarget({ actor: makeUnit('s', 'hostile', { floorId: 0 }), targets: [victim] }), null);
  victim.floorId = 0;
  victim.domainId = 9;
  assert.equal(selectCombatTarget({ actor: makeUnit('s', 'hostile', { domainId: 1 }), targets: [victim] }), null);
  victim.domainId = 0;
  assert.equal(selectCombatTarget({
    actor: makeUnit('s', 'hostile', { domainId: 0 }),
    targets: [victim],
    canSee: () => ({ ok: true, visible: false }),
  }), null);
  assert.equal(selectCombatTarget({
    actor: makeUnit('s', 'hostile', { domainId: 0 }),
    targets: [victim],
    canSee: () => { throw new Error('probe down'); },
  }), null);

  // Real LiveEncounter mid-windup stealth cancellation + spatial.check rejection.
  let sightVisible = true;
  const hero = makeUnit('hero', 'party', { isPlayer: true, classId: 'wizard', position: pos(0, 0) });
  const foe = makeUnit('foe', 'hostile', { hp: 50, maxHp: 50, position: pos(6, 0) });
  const { battle } = makeLive(t, {
    units: [hero, foe],
    party: [hero],
    mode: 'REALTIME',
    worldPorts: { spatial: { revision: 1, check: () => ({ ok: true, visible: sightVisible }) } },
  });
  battle.nextDecision = 999999;
  const sub = battle.submit({ commandId: 'ember_1', actorId: 'hero', skillId: 'ember', targetIds: ['foe'] });
  assert.equal(sub.ok, true);
  foe.isStealth = true;
  battle.tick(200);
  assert.equal(foe.hp, 50, 'stealth target mid-windup must cancel impact');

  // Stale proposal whose target became hidden is rejected in advanceNpc.
  foe.isStealth = false;
  sightVisible = false;
  const enemyRes = battle.advanceNpc(battle.actor('foe'), battle.actor('hero'), {
    actorId: 'foe',
    kind: 'combat',
    action: { actorId: 'foe', skillId: 'basic_melee', targetIds: ['hero'] },
  });
  assert.equal(enemyRes.ok, false);
  assert.equal(enemyRes.status, 'no_target');
});

test('rescue works with zero visible enemies, hidden foes do not stall host, and reach uses catalog metadata', (t) => {
  const hero = makeUnit('hero', 'party', { isPlayer: true, hp: 10, maxHp: 60, initiativeBonus: -10, position: pos(0, 0) });
  const cleric = makeUnit('cleric', 'party', {
    classId: 'cleric',
    role: 'HEALER',
    knownActions: ['healing_word', 'basic_melee'],
    spellSlots: { 1: 2 },
    initiativeBonus: 40,
    position: pos(4, 0),
  });
  const hiddenFoe = makeUnit('shade', 'hostile', {
    hp: 60,
    maxHp: 60,
    hidden: true,
    initiativeBonus: -20,
    position: pos(6, 0),
  });

  const { raid, combatService } = makeHost(t, { players: [hero], companions: [cleric], enemies: [hiddenFoe] });
  const heroHpBefore = combatService.getCombatant('hero').hp;
  raid.advanceBots();
  assert.ok(combatService.getCombatant('hero').hp > heroHpBefore, 'cleric must heal even with zero visible enemies');
  assert.equal(combatService.engine.getActiveCombatant().id, 'hero');
  assert.equal(combatService.engine.inCombat, true);

  // When everyone is healthy and all enemies remain hidden, host reports no_target and advances turn without hanging.
  combatService.getCombatant('hero').hp = 60;
  combatService.advanceTurnOnce({ expectedActorId: 'hero' });
  combatService.advanceTurnOnce({ expectedActorId: 'shade' });
  raid.advanceBots();
  const clericOutcome = raid.lastBotOutcomes.find(o => o.actorId === 'cleric');
  assert.equal(clericOutcome.status, 'idle');
  assert.equal(combatService.engine.getActiveCombatant().id, 'hero');

  // resolveSkillReach derives rangeM from catalog.get(skillId)?.actionId and explicit rangeM without hardcoded skill IDs.
  const customCatalog = new Map(CATALOG);
  customCatalog.set('custom_poke', { skillId: 'custom_poke', actionId: 'basic_melee', cost: 'action', requires: {} });
  customCatalog.set('custom_bolt', { skillId: 'custom_bolt', actionId: 'fire_bolt', cost: 'action', requires: {} });
  customCatalog.set('custom_reach', { skillId: 'custom_reach', actionId: 'custom_reach', cost: 'action', rangeM: 4.5, requires: {} });
  const poke = resolveSkillReach(customCatalog, 'custom_poke');
  const bolt = resolveSkillReach(customCatalog, 'custom_bolt');
  const reach = resolveSkillReach(customCatalog, 'custom_reach');
  assert.equal(poke.actionId, 'basic_melee');
  assert.equal(poke.rangeM, 1.8);
  assert.equal(poke.isMelee, true);
  assert.equal(bolt.actionId, 'fire_bolt');
  assert.equal(bolt.rangeM, 18);
  assert.equal(bolt.isMelee, false);
  assert.equal(reach.rangeM, 4.5);
  assert.equal(reach.isMelee, false);

  // Out-of-range melee bot moves toward target without firing a wasted out-of-range strike.
  const p = makeUnit('p', 'party', { isPlayer: true, initiativeBonus: -10, position: pos(20, 0) });
  const farFoe = makeUnit('far', 'hostile', { knownActions: ['basic_melee'], initiativeBonus: 40, position: pos(0, 0) });
  const hostFar = makeHost(t, { players: [p], enemies: [farFoe], seed: 't20m_far' });
  const farActions = [];
  const origAct = hostFar.raid.action.bind(hostFar.raid);
  hostFar.raid.action = req => {
    farActions.push(req);
    return origAct(req);
  };
  hostFar.raid.advanceBots();
  assert.equal(farActions.length, 0);
  assert.ok(hostFar.combatService.getCombatant('far').position.x > 5);
  assert.equal(hostFar.raid.lastBotOutcomes[0].status, 'move');
  assert.equal(hostFar.combatService.engine.getActiveCombatant().id, 'p');

  // readCombatRows / readCombatant never drain snapshot().timelines.
  const snapBefore = hostFar.raid.readCombatant('p');
  assert.equal(snapBefore.id, 'p');
  const rows = hostFar.raid.readCombatRows('p', { worldId: 'world_t20m', gameSec: 120 });
  assert.ok(Array.isArray(rows));
  assert.deepEqual(Object.keys(hostFar.raid.snapshot()).sort(), ['seats', 'timelines']);
});

test('hard CC, projected silence, coordinateRaid option, and effective projection without double-application', () => {
  const readyAll = () => true;
  const budget = { actionsRemaining: 1, bonusActionsRemaining: 1, reactionsRemaining: 1, moveRemainingMeters: 9, hp: 50 };
  const actorUnit = makeUnit('mage', 'party', {
    classId: 'wizard',
    knownActions: ['fire_bolt', 'basic_melee'],
    position: pos(0, 0),
  });
  const foeUnit = makeUnit('foe', 'hostile', { position: pos(1.4, 0), hp: 50, maxHp: 50 });

  // Projected paralyzed condition in conditionState rejects combat choice and target selection.
  const paraState = makeConditionState('mage', 'paralyzed', 2);
  const paraRes = chooseCombatAction({
    actor: combatActor(actorUnit, null),
    unit: actorUnit,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeUnit, null), unit: foeUnit }],
    conditionState: paraState,
    frame: makeFrame(),
    budget,
    ready: readyAll,
  });
  assert.equal(paraRes.ok, false);
  assert.equal(paraRes.status, 'rejected');
  assert.equal(paraRes.reason, 'incapacitated');
  assert.equal(selectCombatTarget({ actor: actorUnit, targets: [foeUnit], conditionState: paraState }), null);

  // Projected silence blocks fire_bolt while keeping basic_melee.
  const silState = makeConditionState('mage', 'silence', 2);
  const silRes = chooseCombatAction({
    actor: combatActor(actorUnit, null),
    unit: actorUnit,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeUnit, null), unit: foeUnit }],
    conditionState: silState,
    frame: makeFrame(),
    budget,
    ready: readyAll,
  });
  assert.equal(silRes.status, 'action');
  assert.equal(silRes.action.actionId, 'basic_melee');

  // Effective projection already incorporates frightened (boldness 0.55 -> 0.52); must NOT double-subtract 0.3.
  const frightenedUnit = makeUnit('knight', 'hostile', {
    abilities: { INT: 4 },
    hp: 15,
    maxHp: 50,
    boldness: 0.45,
    morale: 0.5,
    conditions: [{ id: 'frightened', turns: 2 }],
    knownActions: ['basic_melee'],
    position: pos(0, 0),
  });
  const withoutEffective = chooseCombatAction({
    actor: combatActor(frightenedUnit, null),
    unit: frightenedUnit,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeUnit, null), unit: { ...foeUnit, faction: 'party' } }],
    safePoints: [pos(-6, 0)],
    frame: makeFrame(),
    budget,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(withoutEffective.status, 'move', 'without effective, frightened lowers boldness/morale and triggers retreat');

  const alreadySynthesized = {
    key: subjectKey({ worldId: 'world_t20m', kind: 'actor', id: 'knight' }),
    kind: 'actor',
    tags: ['frightened'],
    values: { intelligence: 4, boldness: 0.85, morale: 0.85, sociability: 0.5, hunger: 0.5 },
  };
  const withEffective = chooseCombatAction({
    actor: combatActor(frightenedUnit, null),
    unit: frightenedUnit,
    effective: alreadySynthesized,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeUnit, null), unit: { ...foeUnit, faction: 'party' } }],
    safePoints: [pos(-6, 0)],
    frame: makeFrame(),
    budget,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(withEffective.status, 'action', 'effective is overlaid verbatim without double-subtracting frightened');

  // coordinate: true delegates single-seat party choice through WP-20H coordinateRaid.
  const healer = makeUnit('h1', 'party', {
    classId: 'cleric',
    role: 'HEALER',
    knownActions: ['healing_word', 'basic_melee'],
    spellSlots: { 1: 2 },
    position: pos(0, 0),
  });
  const tank = makeUnit('t1', 'party', { role: 'TANK', hp: 10, maxHp: 60, position: pos(2, 0) });
  const coordRes = chooseCombatAction({
    actor: combatActor(healer, { controller: 'npc_ai', role: 'HEALER', squadIndex: 0 }),
    unit: healer,
    allies: [{ actor: combatActor(tank, { controller: 'npc_ai', role: 'TANK', squadIndex: 0 }), unit: tank }],
    enemies: [{ actor: combatActor(foeUnit, null), unit: foeUnit }],
    catalog: CATALOG,
    frame: makeFrame({ simMs: 137 }),
    budget,
    ready: readyAll,
    coordinate: true,
  });
  assert.equal(coordRes.status, 'action');
  assert.equal(coordRes.action.actionId, 'healing_word');
  assert.deepEqual(coordRes.action.targetIds, ['t1']);
});

test('turn-based delegation preserves human & scripted boss, blocks duplicates, and advances turn once across modes', (t) => {
  const hero = makeUnit('hero', 'party', { isPlayer: true, initiativeBonus: 40, position: pos(0, 4) });
  const ally = makeUnit('ally', 'party', {
    classId: 'wizard',
    role: 'DPS',
    knownActions: ['fire_bolt'],
    initiativeBonus: 20,
    position: pos(0, 0),
  });
  const boss = makeUnit('boss', 'hostile', {
    isBoss: true,
    bossScriptId: 'ember_tyrant',
    hp: 150,
    maxHp: 150,
    initiativeBonus: 0,
    position: pos(6, 0),
  });
  const { battle, combatService } = makeLive(t, {
    units: [hero, ally, boss],
    party: [hero, ally],
    mode: 'TURN_BASED',
  });

  // Human hero cannot be delegated.
  assert.equal(battle.canDelegateTurn('hero'), false);
  assert.equal(battle.setTurnDelegation('hero', true).ok, false);
  assert.equal(battle.runDelegatedTurn('hero').reason, 'human_controlled');
  assert.equal(combatService.engine.getActiveCombatant().id, 'hero');

  // Scripted boss cannot be delegated.
  assert.equal(battle.canDelegateTurn('boss'), false);
  assert.equal(battle.setTurnDelegation('boss', true).ok, false);

  // Move to ally's turn. Default is manual (not delegated) until explicitly enabled.
  combatService.advanceTurnOnce({ expectedActorId: 'hero' });
  assert.equal(combatService.engine.getActiveCombatant().id, 'ally');
  assert.equal(battle.canDelegateTurn('ally'), false);
  assert.equal(battle.runDelegatedTurn('ally').reason, 'not_delegated');
  assert.equal(combatService.engine.getActiveCombatant().id, 'ally');

  // Opt in ally and run delegated turn asynchronously via the real pipeline.
  assert.equal(battle.setTurnDelegation('ally', true).ok, true);
  assert.equal(battle.canDelegateTurn('ally'), true);
  const allyTurnId = combatService.getCurrentTurnId();
  let advanceCount = 0;
  const origAdv = combatService.advanceTurnOnce.bind(combatService);
  combatService.advanceTurnOnce = opts => {
    const res = origAdv(opts);
    if (res.advanced) advanceCount += 1;
    return res;
  };

  const first = battle.runDelegatedTurn('ally');
  assert.equal(first.ok, true);
  assert.equal(first.pending, true);
  assert.equal(first.advanced, false);
  assert.equal(battle.busy, true);

  // Duplicate call on the same turn is rejected cleanly without double action or double advance.
  const dup = battle.runDelegatedTurn('ally', { turnId: allyTurnId });
  assert.equal(dup.ok, false);
  assert.equal(dup.status, 'duplicate');
  assert.equal(dup.advanced, false);

  // Ticking through windup/active/recovery settles the action and advances the turn strictly once.
  battle.tick(200);
  assert.equal(advanceCount, 0);
  battle.tick(1200);
  assert.equal(advanceCount, 1);
  assert.equal(combatService.engine.getActiveCombatant().id, 'boss');
  battle.tick(500);
  assert.equal(advanceCount, 1, 'extra ticks must not double-advance');

  // Scripted boss turn stays untouched by delegated runner and tick.
  assert.equal(battle.runDelegatedTurn('boss', { delegated: true }).reason, 'scripted_boss');
  assert.equal(combatService.engine.getActiveCombatant().id, 'boss');

  // Interrupted delegated turn (target goes stealth mid-windup) still advances strictly once.
  origAdv({ expectedActorId: 'boss' });
  origAdv({ expectedActorId: 'hero' });
  assert.equal(combatService.engine.getActiveCombatant().id, 'ally');
  advanceCount = 0;
  const bossHpBefore = boss.hp;
  const interrupted = battle.runDelegatedTurn('ally');
  assert.equal(interrupted.ok, true);
  boss.hidden = true;
  battle.tick(400);
  assert.equal(boss.hp, bossHpBefore);
  assert.equal(advanceCount, 1);
  assert.equal(combatService.engine.getActiveCombatant().id, 'boss');
  boss.hidden = false;

  // Immediate delegated turn resolves synchronously and advances strictly once.
  origAdv({ expectedActorId: 'boss' });
  origAdv({ expectedActorId: 'hero' });
  advanceCount = 0;
  const imm = battle.runDelegatedTurn({ actorId: 'ally', immediate: true });
  assert.equal(imm.ok, true);
  assert.equal(imm.pending, false);
  assert.equal(imm.advanced, true);
  assert.equal(advanceCount, 1);
  assert.equal(combatService.engine.getActiveCombatant().id, 'boss');

  // ACTIVE_PAUSE freezes realtime decision ticks and rejects direct advanceNpc.
  const rtHero = makeUnit('h', 'party', { isPlayer: true, position: pos(0, 0) });
  const rtAlly = makeUnit('a', 'party', { knownActions: ['basic_melee'], position: pos(0, 2) });
  const rtFoe = makeUnit('e', 'hostile', { knownActions: ['basic_melee'], position: pos(1.5, 2) });
  const rt = makeLive(t, {
    units: [rtHero, rtAlly, rtFoe],
    party: [rtHero, rtAlly],
    mode: 'REALTIME',
  });
  rt.battle.clock.setMode('ACTIVE_PAUSE', true);
  let rtSubmits = 0;
  const origRtSub = rt.battle.submit.bind(rt.battle);
  rt.battle.submit = req => {
    rtSubmits += 1;
    return origRtSub(req);
  };
  rt.battle.tick(5000);
  assert.equal(rtSubmits, 0);
  assert.equal(rt.battle.advanceNpc(rt.battle.actor('e')).reason, 'paused');

  // Host reaction-window suspension: repeated advanceBots on same turnId never re-executes bot.
  const hp = makeUnit('hp', 'party', { isPlayer: true, initiativeBonus: -10, position: pos(0, 0) });
  const hb = makeUnit('hb', 'hostile', { knownActions: ['basic_melee'], initiativeBonus: 40, position: pos(1.2, 0) });
  const hostSusp = makeHost(t, { players: [hp], enemies: [hb], seed: 't20m_susp' });
  let botActs = 0;
  const origHostAct = hostSusp.raid.action.bind(hostSusp.raid);
  hostSusp.raid.action = req => {
    botActs += 1;
    return origHostAct(req);
  };
  hostSusp.combatService.advanceTurnOnce = () => ({ ok: true, advanced: false, suspended: true });
  hostSusp.raid.advanceBots();
  hostSusp.raid.advanceBots();
  assert.equal(botActs, 1, 'repeated advanceBots on same turnId must not double-act');
});

test('candidate selection is deterministic across reversed participant ordering', () => {
  const readyAll = () => true;
  const u = makeUnit('raider', 'hostile', {
    abilities: { INT: 12 },
    knownActions: ['fire_bolt', 'basic_melee'],
    position: pos(0, 0),
  });
  const e1 = makeUnit('p1', 'party', { position: pos(5, 0), hp: 40, maxHp: 40, baseAC: 14 });
  const e2 = makeUnit('p2', 'party', { position: pos(5, 0), hp: 40, maxHp: 40, baseAC: 14 });
  const e3 = makeUnit('p3', 'party', { position: pos(7, 0), hp: 15, maxHp: 40, baseAC: 12 });
  const listA = [e1, e2, e3].map(x => ({ actor: combatActor(x, null), unit: x }));
  const listB = [...listA].reverse();
  const resA = chooseCombatAction({
    actor: combatActor(u, null),
    unit: u,
    catalog: CATALOG,
    enemies: listA,
    frame: makeFrame(),
    ready: readyAll,
    tactics: true,
    roll: () => 0.42,
  });
  const resB = chooseCombatAction({
    actor: combatActor(u, null),
    unit: u,
    catalog: CATALOG,
    enemies: listB,
    frame: makeFrame(),
    ready: readyAll,
    tactics: true,
    roll: () => 0.42,
  });
  assert.equal(resA.chosenId, resB.chosenId);
  assert.equal(resA.targetId, resB.targetId);
  assert.equal(resA.status, resB.status);
  assert.deepEqual(resA.action, resB.action);
});

test('realtime gating, zero-enemy live rescue, seed config delegation, host stealth contact, and control revalidation', (t) => {
  // 1. LiveEncounter realtime sub-interval gating, DISENGAGE order, and zero-enemy rescue.
  const hero = makeUnit('hero', 'party', { isPlayer: true, hp: 12, maxHp: 60, position: pos(0, 0) });
  const guard = makeUnit('guard', 'party', { role: 'DPS', knownActions: ['basic_melee'], position: pos(0, 2) });
  const cleric = makeUnit('cleric', 'party', {
    classId: 'cleric',
    role: 'HEALER',
    knownActions: ['healing_word'],
    spellSlots: { 1: 2 },
    position: pos(0, 3),
  });
  const foe = makeUnit('foe', 'hostile', { knownActions: ['basic_melee'], hidden: true, position: pos(1.3, 2) });
  const { battle, world } = makeLive(t, {
    units: [hero, guard, cleric, foe],
    party: [hero, guard, cleric],
    mode: 'REALTIME',
    worldPorts: { seed: { tactics: true, delegatedTurnIds: ['cleric'] } },
  });
  world.raid.order('hero', {
    commandId: 'rt_dis',
    targetSquads: [0],
    stance: 'DISENGAGE',
    flagPos: pos(-5, 2),
    focusTargetId: null,
  });
  battle.nextDecision = 100;
  const submits = [];
  const origSubmit = battle.submit.bind(battle);
  battle.submit = req => {
    submits.push(req);
    return origSubmit(req);
  };
  battle.tick(40);
  assert.equal(submits.length, 0);
  battle.tick(60);
  assert.equal(submits.filter(s => s.actorId === 'guard').length, 0, 'DISENGAGE guard never attacks in realtime');
  assert.ok(guard.position.x < -1, 'DISENGAGE guard moves toward flagPos in realtime');

  // Clear order and verify direct advanceNpc rescue with null target and zero visible enemies.
  world.raid.order('hero', {
    commandId: 'rt_eng',
    targetSquads: [0],
    stance: 'ENGAGE',
    flagPos: null,
    focusTargetId: null,
  });
  const rescue = battle.advanceNpc(battle.actor('cleric'), null, null);
  assert.equal(rescue.ok, true);
  assert.equal(rescue.status, 'action');
  assert.equal(rescue.action.skillId, 'healing_word');
  assert.deepEqual(rescue.action.targetIds, ['hero']);

  // Seed delegatedTurnIds opt-in works when switching to TURN_BASED.
  assert.equal(battle.canDelegateTurn('cleric', { ignoreMode: true }), true);
  assert.equal(battle.canDelegateTurn('guard', { ignoreMode: true }), false);

  // 2. Host contact rejects stealth target; enemy with all-hidden party gets no_target; stunned bot gets rejected;
  // 0-slot cleric without DISENGAGE never gets fallback basic_melee.
  const hp = makeUnit('hp', 'party', { isPlayer: true, hidden: true, initiativeBonus: -20, position: pos(0, 0) });
  const c0 = makeUnit('c0', 'party', {
    classId: 'cleric',
    role: 'HEALER',
    hidden: true,
    knownActions: ['healing_word'],
    spellSlots: { 1: 0 },
    initiativeBonus: 40,
    position: pos(0, 2),
  });
  const stunnedBot = makeUnit('stun', 'hostile', {
    knownActions: ['basic_melee'],
    conditions: [{ id: 'stunned', turns: 2 }],
    initiativeBonus: 30,
    position: pos(1, 0),
  });
  const blindFoe = makeUnit('blind_foe', 'hostile', {
    knownActions: ['basic_melee'],
    initiativeBonus: 20,
    position: pos(1.5, 0),
  });
  const host = makeHost(t, { players: [hp], companions: [c0], enemies: [stunnedBot, blindFoe], seed: 't20m_edge' });
  const hostActs = [];
  const origAct = host.raid.action.bind(host.raid);
  host.raid.action = req => {
    hostActs.push(req);
    return origAct(req);
  };
  host.raid.advanceBots();
  assert.equal(hostActs.length, 0);
  const byActor = new Map(host.raid.lastBotOutcomes.map(o => [o.actorId, o]));
  assert.equal(byActor.get('c0').status, 'idle');
  assert.equal(byActor.get('stun').status, 'rejected');
  assert.equal(byActor.get('stun').reason, 'incapacitated');
  assert.equal(byActor.get('blind_foe').status, 'no_target');
  assert.equal(byActor.get('blind_foe').reason, 'no_visible_targets');
  assert.equal(host.combatService.engine.getActiveCombatant().id, 'hp');

  // Host contact blocks direct stealth strike.
  host.combatService.getCombatant('blind_foe').isStealth = true;
  const blocked = origAct({ commandId: 'stealth_hit', actorId: 'hp', skillId: 'basic_melee', targetIds: ['blind_foe'] });
  assert.equal(blocked.ok, false);

  // 3. revalidateCombatAction rejects control change, DISENGAGE order, and broken target part.
  const a = makeActor('a1', { controller: 'npc_ai', controlRevision: 2, knownActions: ['basic_melee'] });
  const target = makeActor('e1', { pos: pos(1, 0), parts: ['horn'], brokenParts: ['horn'] });
  const act = { actorId: 'a1', skillId: 'basic_melee', targetIds: ['e1'], partId: 'horn' };
  const baseReval = {
    actor: a,
    action: act,
    catalog: CATALOG,
    getActor: id => (id === 'e1' ? target : null),
    ready: () => true,
  };
  assert.equal(revalidateCombatAction({ ...baseReval, expectedControlRevision: 1 }).reason, 'control_changed');
  assert.equal(revalidateCombatAction({ ...baseReval, order: { stance: 'DISENGAGE' } }).reason, 'disengage_order');
  assert.equal(revalidateCombatAction(baseReval).reason, 'invalid_target_part');
  assert.equal(resolveSkillReach(CATALOG, ''), null);
});

