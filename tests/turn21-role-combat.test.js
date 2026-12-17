import test from 'node:test';
import assert from 'node:assert/strict';
import * as MoveRepertoireMod from '../src/ai/ecology/MoveRepertoire.js';
import * as CombatChoicesMod from '../src/ai/CombatChoices.js';
import * as LiveEncounterMod from '../src/app/LiveEncounter.js';
import * as EncounterSkillsMod from '../src/combat/hybrid/EncounterSkills.js';
import { createRolePolicy } from '../src/ai/ecology/RolePolicy.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { createCausalTrace, replayCausalTrace } from '../src/app/CausalTrace.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createWorldId } from '../src/core/IdentityIds.js';
import { HostRaidEncounter } from '../src/network/HostRaidEncounter.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import { WorldClock } from '../src/time/index.js';

const { catalogLoadout, listLegalMoves, MOVE_MATRIX, selectMove } = MoveRepertoireMod;
const { chooseCombatAction, resolveSkillReach, revalidateCombatAction } = CombatChoicesMod;
const { LiveEncounter } = LiveEncounterMod;
const { combatActor, createEncounterCatalog, resolveAuthorizedSkills } = EncounterSkillsMod;

const CATALOG = createEncounterCatalog();
const BOW_ID = 'c2_wep_emeraldbough_heartwood_longbow';
const SHORTBOW_ID = 'c2_wep_steppe_horn_cavalry_recurve_bow';
const SWORD_ID = 'c2_wep_morningstar_fluted_longsword';
const SHIELD_ID = 'c2_wep_ironthorn_bastion_tower_pavise';
const BUCKLER_ID = 'c5_wt_shd_greyharbor_compass_brass_buckler';

const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });
const budgetFull = { actionsRemaining: 1, bonusActionsRemaining: 1, reactionsRemaining: 1, moveRemainingMeters: 9, hp: 60 };
const readyAll = () => true;

const BOARFOLK_SPEC = Object.freeze({
  speciesId: 'boarfolk',
  diurnalType: 'diurnal',
  int: 8,
  parts: ['arm_l', 'arm_r', 'jaw', 'throat'],
  weaponClasses: ['unarmed', 'sword', 'axe', 'spear', 'shield', 'bow', 'staff', 'dagger'],
  canSignal: true,
  canParley: false,
  fearless: false,
  availableActions: ['idle', 'walk', 'run', 'attack', 'attack_charge', 'special', 'backstep', 'roar'],
});

const SYNTHETIC_FANG_BEAST = Object.freeze({
  speciesId: 'custom_fang_beast_probe',
  diurnalType: 'nocturnal',
  int: 4,
  parts: ['claw', 'jaw', 'leg'],
  weaponClasses: ['claw', 'bite'],
  canSignal: false,
  canParley: false,
  fearless: false,
  availableActions: ['attack_bite', 'attack_claw_r'],
});

const SYNTHETIC_TAIL_BEAST = Object.freeze({
  speciesId: 'custom_tail_beast_probe',
  diurnalType: 'diurnal',
  int: 3,
  parts: ['tail'],
  weaponClasses: ['tail'],
  canSignal: false,
  canParley: false,
  fearless: false,
  availableActions: ['attack_tail_sweep'],
});

function keyedRoll(seed) {
  return key => {
    let h = 2166136261;
    for (const ch of `${seed}/${key}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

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
  if (overrides.abilities) unit.abilities = { ...unit.abilities, ...overrides.abilities };
  unit.autoUseShieldReaction = overrides.autoUseShieldReaction ?? false;
  return unit;
}

function makeFrame(extra = {}) {
  return {
    worldId: 'world_t21r',
    gameSec: 240,
    simMs: 2000,
    dtMs: 100,
    round: 1,
    tick: 12,
    revision: 1,
    ...extra,
  };
}

function makeLive(t, { units, party, mode = 'TURN_BASED', seed = 't21r_live', worldPorts = {}, worldDirector = null } = {}) {
  const clock = new WorldClock({ totalGameSeconds: 240, baseRate: 1 });
  const combatService = new CombatService({ sessionId: 'sess_t21r', seed, enforceTurnOrder: mode === 'TURN_BASED' });
  combatService.startEncounter(units);
  const game = {
    seed,
    activeWorldId: worldPorts.worldId ?? 'world_t21r',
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

test('WP-21R: zero new named production exports across all 4 production modules', () => {
  assert.deepEqual(Object.keys(MoveRepertoireMod).sort(), [
    'MOVE_MATRIX',
    'catalogLoadout',
    'listLegalMoves',
    'selectMove',
  ]);
  assert.deepEqual(Object.keys(CombatChoicesMod).sort(), [
    'chooseCombatAction',
    'resolveSkillReach',
    'revalidateCombatAction',
  ]);
  assert.deepEqual(Object.keys(LiveEncounterMod).sort(), ['LiveEncounter']);
  assert.deepEqual(Object.keys(EncounterSkillsMod).sort(), [
    'classifyEncounterSkill',
    'combatActor',
    'createEncounterCatalog',
    'isActorIncapacitated',
    'resolveAuthorizedSkills',
  ]);
});

test('WP-21R: catalogLoadout preserves legacy contract without selection and honors role/anatomy/isolated rolls with selection', () => {
  const legacyKeys = [];
  const legacyRoll = key => {
    legacyKeys.push(key);
    return 0;
  };
  const legacyOut = catalogLoadout(SPECIES.goblin_scavenger, 'forest', 1, 'mob/1', legacyRoll);
  assert.deepEqual(legacyKeys, ['mob/1/forest/loadout']);
  assert.deepEqual(legacyOut, [SWORD_ID, SHIELD_ID]);

  // Real WP-21A RolePolicy integration.
  const policy = createRolePolicy({
    version: 3,
    roles: [
      { id: 'none', legacyRole: 'DPS' },
      { id: 'warrior', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_r'], anyWeaponClasses: ['sword', 'axe', 'spear'] } },
      { id: 'tank', legacyRole: 'TANK', minTier: 0, requires: { parts: ['arm_r', 'arm_l'], weaponClasses: ['shield'] } },
      { id: 'archer', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_r', 'arm_l'], weaponClasses: ['bow'] } },
      { id: 'assassin', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_r'], anyWeaponClasses: ['dagger', 'sword'] } },
      { id: 'mage', legacyRole: 'CC', minTier: 1 },
      { id: 'healer', legacyRole: 'HEALER', minTier: 1 },
    ],
    tags: [
      { id: 'tactician', minTier: 2 },
      { id: 'commander', minTier: 3 },
    ],
    pools: [
      {
        speciesId: 'boarfolk',
        allowedCapabilities: { parts: ['arm_l', 'arm_r', 'jaw', 'throat'], weaponClasses: BOARFOLK_SPEC.weaponClasses },
        entries: [{ roleId: 'archer', weight: 10 }],
        tags: [
          { tagId: 'tactician', chance: 1, minTier: 2 },
          { tagId: 'commander', chance: 1, minTier: 3 },
        ],
        fallback: 'none',
      },
    ],
  });
  const resolved = policy.resolve({
    speciesId: 'boarfolk',
    tier: 3,
    actorId: 'boar/t3',
    worldId: 'w_policy',
    capabilities: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow', 'sword', 'shield'] },
    roll: keyedRoll('pol_seed'),
  });
  assert.equal(resolved.ok, true);
  assert.equal(resolved.roleId, 'archer');
  assert.deepEqual(resolved.tags, ['commander', 'tactician']);

  const roleKeys = [];
  const recRoll = val => key => {
    roleKeys.push(key);
    return val;
  };
  const archerLo = catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 3, 'boar/t3', recRoll(0), resolved);
  assert.deepEqual(archerLo, [BOW_ID], 'archer draws bow only, never with a shield');
  assert.equal(roleKeys.length, 1);
  assert.ok(!roleKeys[0].includes('/loadout') && !roleKeys[0].includes('/tier') && !roleKeys[0].includes('/morph'));
  assert.deepEqual(JSON.parse(roleKeys[0])[0], 'role_loadout');
  const archerHigh = catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 3, 'boar/t3', recRoll(0.99), resolved);
  assert.deepEqual(archerHigh, [SHORTBOW_ID], 'sorted by code point before sampling');

  // Changing stacked tags or tier does not alter archer primary weapon roll key.
  const keysNoTags = [];
  const keysWithTags = [];
  const loA = catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 1, 'boar/x', k => (keysNoTags.push(k), 0.4), { roleId: 'archer', tags: [] });
  const loB = catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 3, 'boar/x', k => (keysWithTags.push(k), 0.4), { roleId: 'archer', tags: ['commander', 'tactician'] });
  assert.deepEqual(loA, loB);
  assert.deepEqual(keysNoTags, keysWithTags);

  // Tank gets weapon + shield even at tier 0; shield-only when arm_r missing or no melee weapon.
  const tankT0 = catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 0, 'boar/t0', recRoll(0), { roleId: 'tank', tags: [] });
  assert.equal(tankT0.length, 2);
  assert.equal(tankT0[1], SHIELD_ID);
  const tankHigh = catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 0, 'boar/t0', recRoll(0.99), { roleId: 'tank', tags: [] });
  assert.equal(tankHigh[1], BUCKLER_ID);
  const tankShieldOnly = catalogLoadout(
    { ...BOARFOLK_SPEC, weaponClasses: ['shield', 'unarmed'] },
    'rolling_hills', 1, 'boar/ts', recRoll(0), { roleId: 'tank', tags: [] }
  );
  assert.deepEqual(tankShieldOnly, [SHIELD_ID]);

  // Warrior gets melee weapon without shield.
  const warriorLo = catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 2, 'boar/w', recRoll(0.5), { roleId: 'warrior', tags: [] });
  assert.equal(warriorLo.length, 1);
  assert.notEqual(warriorLo[0], BOW_ID);
  assert.notEqual(warriorLo[0], SHORTBOW_ID);

  // Assassin uses sword fallback when no dagger exists; empty when only bow allowed.
  const assassinLo = catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 1, 'boar/as', recRoll(0), { roleId: 'assassin', tags: [] });
  assert.equal(assassinLo.length, 1);
  assert.deepEqual(
    catalogLoadout({ ...BOARFOLK_SPEC, weaponClasses: ['bow'] }, 'rolling_hills', 1, 'boar/as2', recRoll(0), { roleId: 'assassin', tags: [] }),
    []
  );

  // Mage returns [] when neither staff nor dagger exists in catalog (never handed bow/axe).
  assert.deepEqual(catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 2, 'boar/m', recRoll(0), { roleId: 'mage', tags: [] }), []);

  // Anatomy and weaponClass precede preference: archer without arm_l or bow returns [].
  assert.deepEqual(
    catalogLoadout({ ...BOARFOLK_SPEC, parts: ['arm_r'] }, 'rolling_hills', 1, 'boar/a1', recRoll(0), { roleId: 'archer', tags: [] }),
    []
  );
  assert.deepEqual(
    catalogLoadout({ ...BOARFOLK_SPEC, weaponClasses: ['sword', 'axe'] }, 'rolling_hills', 1, 'boar/a2', recRoll(0), { roleId: 'archer', tags: [] }),
    []
  );

  // Natural-only beast returns [] without calling roll.
  let bearRolls = 0;
  assert.deepEqual(
    catalogLoadout(SPECIES.mossback_bear, 'forest', 1, 'bear/1', () => { bearRolls += 1; return 0; }, { roleId: 'none', tags: [] }),
    []
  );
  assert.equal(bearRolls, 0);

  // Invalid, mismatched, failed, unknown, and accessor selections fail closed without invoking getters.
  let getterHits = 0;
  const trap = {};
  Object.defineProperty(trap, 'roleId', { enumerable: true, get() { getterHits += 1; return 'archer'; } });
  for (const bad of [
    trap,
    { ok: false, reason: 'no_eligible_role', roleId: 'archer' },
    { actorId: 'other_actor', roleId: 'archer' },
    { roleId: 'unknown_unregistered_role' },
    { roleId: 'archer', tags: 'not_an_array' },
    'archer',
    123,
  ]) {
    assert.deepEqual(catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 1, 'boar/bad', recRoll(0), bad), []);
  }
  assert.equal(getterHits, 0);
  // Invalid roll value fails closed.
  assert.deepEqual(catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 1, 'boar/r', () => 1.5, { roleId: 'archer' }), []);
  assert.deepEqual(catalogLoadout(BOARFOLK_SPEC, 'rolling_hills', 1, 'boar/r', () => { throw new Error('boom'); }, { roleId: 'archer' }), []);
});

test('WP-21R exemplar: declared-rig species beasts use natural attacks at 1m without hardcoding species names', (t) => {
  // Default fighter unit carries basic_melee, basic_ranged, menacing_strike, cleave_strike.
  for (const spec of [SPECIES.mossback_bear, SYNTHETIC_FANG_BEAST]) {
    const beast = makeUnit(`beast_${spec.speciesId}`, 'hostile', {
      campId: 'den',
      monsterAppearance: { speciesId: spec.speciesId },
      parts: ['claw', 'jaw'],
      availableActions: ['attack_bite', 'attack_claw_r'],
      position: pos(1, 0),
    });
    const hero = makeUnit('hero', 'party', { classId: 'wizard', isPlayer: true, position: pos(0, 0) });
    const dec = chooseCombatAction({
      actor: combatActor(beast, null),
      unit: beast,
      species: spec,
      catalog: CATALOG,
      enemies: [{ actor: combatActor(hero, null), unit: hero }],
      frame: makeFrame(),
      budget: budgetFull,
      ready: readyAll,
    });
    assert.equal(dec.status, 'action');
    assert.match(dec.clip, /attack_bite|attack_claw_r/);
    assert.notEqual(dec.action.skillId, 'basic_ranged');
    assert.notEqual(dec.action.skillId, 'basic_melee');
    assert.notEqual(dec.action.skillId, 'menacing_strike');

    // Revalidation also rejects raw basic_ranged proposal for declared-rig beast.
    const rawRanged = revalidateCombatAction({
      actor: combatActor(beast, null),
      unit: beast,
      species: spec,
      action: { actorId: beast.id, skillId: 'basic_ranged', targetIds: ['hero'] },
      catalog: CATALOG,
      getActor: () => combatActor(hero, null),
      getUnit: () => hero,
      ready: readyAll,
    });
    assert.equal(rawRanged.ok, false);
    assert.equal(rawRanged.reason, 'move_unavailable');
  }

  // Synthetic tail-only beast uses tail_sweep, then idles once tail breaks (no menacing_strike/basic_melee/basic_ranged).
  const tailBeast = makeUnit('tail_1', 'hostile', {
    parts: ['tail'],
    availableActions: ['attack_tail_sweep'],
    position: pos(1, 0),
  });
  const hero = makeUnit('hero_t', 'party', { isPlayer: true, position: pos(0, 0) });
  const tailDec = chooseCombatAction({
    actor: combatActor(tailBeast, null),
    unit: tailBeast,
    species: SYNTHETIC_TAIL_BEAST,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(hero, null), unit: hero }],
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
  });
  assert.equal(tailDec.status, 'action');
  assert.equal(tailDec.action.skillId, 'tail_sweep');
  assert.equal(tailDec.clip, 'attack_tail_sweep');
  tailBeast.brokenParts = ['tail'];
  const tailBroken = chooseCombatAction({
    actor: combatActor(tailBeast, null),
    unit: tailBeast,
    species: SYNTHETIC_TAIL_BEAST,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(hero, null), unit: hero }],
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
  });
  assert.equal(tailBroken.status, 'idle');
  assert.equal(tailBroken.action, null);

  // Full LiveEncounter turn timeline matches species clip through recovery and passes initiative once.
  const p = makeUnit('p_bear', 'party', { isPlayer: true, classId: 'wizard', initiativeBonus: -20, position: pos(0, 0) });
  const bear = makeUnit('bear_live', 'hostile', {
    campId: 'den',
    initiativeBonus: 40,
    monsterAppearance: { speciesId: 'mossback_bear' },
    parts: ['claw', 'jaw'],
    availableActions: ['attack_bite', 'attack_claw_r'],
    position: pos(1, 0),
  });
  const { battle, combatService } = makeLive(t, { units: [p, bear], party: [p], mode: 'TURN_BASED' });
  const startTurn = combatService.getCurrentTurnId();
  assert.equal(combatService.engine.getActiveCombatant().id, 'bear_live');
  battle.tick(400);
  battle.tick(100);
  assert.match(battle.timelines[0].clip, /attack_bite|attack_claw_r/);
  assert.equal(combatService.getCurrentTurnId(), startTurn);
  battle.tick(250);
  assert.equal(bear.action, 0);
  battle.tick(750);
  assert.equal(combatService.engine.getActiveCombatant().id, 'p_bear');
  const nextTurn = combatService.getCurrentTurnId();
  battle.tick(1000);
  assert.equal(combatService.getCurrentTurnId(), nextTurn);
});

test('WP-21R exemplar: archer close-range reposition, broken arms, occupied hands, and zero fallback basic attack', (t) => {
  const makeArcher = (patch = {}) => makeUnit('arch_1', 'hostile', {
    abilities: { INT: 8 },
    parts: ['arm_l', 'arm_r', 'throat'],
    brokenParts: [],
    equippedIds: [BOW_ID],
    availableActions: [...BOARFOLK_SPEC.availableActions],
    position: pos(0, 0),
    ...patch,
  });
  const foeClose = makeUnit('foe_c', 'party', { isPlayer: true, hp: 60, maxHp: 60, position: pos(1.5, 0) });
  const foeMid = makeUnit('foe_m', 'party', { isPlayer: true, hp: 60, maxHp: 60, position: pos(8, 0) });
  const archerSel = Object.freeze({ roleId: 'archer', tags: [] });

  // At 8m with intact arms, archer fires bow_projectile.
  const archOk = makeArcher();
  const shot = chooseCombatAction({
    actor: combatActor(archOk, null),
    unit: archOk,
    species: BOARFOLK_SPEC,
    selection: archerSel,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeMid, null), unit: foeMid }],
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(shot.status, 'action');
  assert.equal(shot.action.skillId, 'bow_projectile');
  assert.equal(shot.roleId, 'archer');

  // At 1.5m (inside bow minM=3), archer repositions instead of shooting or swinging.
  const kite = chooseCombatAction({
    actor: combatActor(archOk, null),
    unit: archOk,
    species: BOARFOLK_SPEC,
    selection: archerSel,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeClose, null), unit: foeClose }],
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(kite.status, 'move');
  assert.equal(kite.action, null);
  assert.equal(kite.reason, 'kite_range');
  assert.ok(Math.hypot(kite.destination.x - foeClose.position.x, kite.destination.z - foeClose.position.z) > 3);

  // Even at INT 4 (depth 0) and tactics=false, archer inside bow deadzone repositions.
  const lowArcher = makeArcher({ abilities: { INT: 4 } });
  const kiteLow = chooseCombatAction({
    actor: combatActor(lowArcher, null),
    unit: lowArcher,
    species: BOARFOLK_SPEC,
    selection: archerSel,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeClose, null), unit: foeClose }],
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: false,
  });
  assert.equal(kiteLow.status, 'move');
  assert.equal(kiteLow.action, null);

  // Broken arm_r or arm_l blocks bow_projectile, fails revalidation, and yields idle (or close reposition) with no basic attack.
  for (const broken of ['arm_r', 'arm_l']) {
    const hurt = makeArcher({ brokenParts: [broken] });
    const hurtActor = combatActor(hurt, null);
    assert.deepEqual(listLegalMoves({ actor: hurtActor, moves: MOVE_MATRIX.bow, ready: readyAll, ignoreRange: true }), []);
    assert.equal(resolveAuthorizedSkills(CATALOG, hurtActor).some(s => s.skillId === 'bow_projectile'), false);
    const rev = revalidateCombatAction({
      actor: hurtActor,
      unit: hurt,
      species: BOARFOLK_SPEC,
      selection: archerSel,
      action: { actorId: 'arch_1', skillId: 'bow_projectile', targetIds: ['foe_m'] },
      catalog: CATALOG,
      getActor: () => combatActor(foeMid, null),
      getUnit: () => foeMid,
      ready: readyAll,
      requireInRange: true,
    });
    assert.equal(rev.ok, false);
    assert.equal(rev.reason, 'broken_part');

    const decFar = chooseCombatAction({
      actor: hurtActor,
      unit: hurt,
      species: BOARFOLK_SPEC,
      selection: archerSel,
      catalog: CATALOG,
      enemies: [{ actor: combatActor(foeMid, null), unit: foeMid }],
      frame: makeFrame(),
      budget: budgetFull,
      ready: readyAll,
      tactics: true,
    });
    assert.equal(decFar.status, 'idle');
    assert.equal(decFar.action, null);
    assert.equal(decFar.reason, 'bow_draw_blocked');

    const decClose = chooseCombatAction({
      actor: hurtActor,
      unit: hurt,
      species: BOARFOLK_SPEC,
      selection: archerSel,
      catalog: CATALOG,
      enemies: [{ actor: combatActor(foeClose, null), unit: foeClose }],
      frame: makeFrame(),
      budget: budgetFull,
      ready: readyAll,
      tactics: true,
    });
    assert.equal(decClose.status, 'move');
    assert.equal(decClose.action, null);
    assert.equal(decClose.reason, 'reposition_bow_blocked');
  }

  // Occupied hands block bow with hand_occupied; holding the bow itself in both hands is allowed.
  const holdingBow = makeArcher({ occupiedHands: { L: 'bow', R: 'bow' } });
  assert.equal(
    listLegalMoves({ actor: combatActor(holdingBow, null), moves: MOVE_MATRIX.bow, ready: readyAll, ignoreRange: true }).length,
    1
  );
  for (const patch of [
    { occupiedHands: ['L'] },
    { occupiedHands: { R: 'torch' } },
    { equippedIds: [BOW_ID, SHIELD_ID] },
    { offHand: 'lantern' },
    { bothHandsFree: false },
  ]) {
    const busy = makeArcher(patch);
    const rev = revalidateCombatAction({
      actor: combatActor(busy, null),
      unit: busy,
      species: BOARFOLK_SPEC,
      selection: archerSel,
      action: { actorId: 'arch_1', skillId: 'bow_projectile', targetIds: ['foe_m'] },
      catalog: CATALOG,
      getActor: () => combatActor(foeMid, null),
      getUnit: () => foeMid,
      ready: readyAll,
    });
    assert.equal(rev.ok, false);
    assert.equal(rev.reason, 'hand_occupied');
    const dec = chooseCombatAction({
      actor: combatActor(busy, null),
      unit: busy,
      species: BOARFOLK_SPEC,
      selection: archerSel,
      catalog: CATALOG,
      enemies: [{ actor: combatActor(foeMid, null), unit: foeMid }],
      frame: makeFrame(),
      budget: budgetFull,
      ready: readyAll,
      tactics: true,
    });
    if (Array.isArray(patch.equippedIds) && patch.equippedIds.includes(SHIELD_ID)) {
      assert.notEqual(dec.action?.skillId, 'bow_projectile');
      assert.notEqual(dec.action?.skillId, 'basic_melee');
      assert.notEqual(dec.action?.skillId, 'basic_ranged');
    } else {
      assert.equal(dec.status, 'idle');
      assert.equal(dec.action, null);
    }
  }

  // Cooldown (not_ready), out_of_range, too_close, and missing LOS reject bow shot.
  const baseRev = {
    actor: combatActor(archOk, null),
    unit: archOk,
    species: BOARFOLK_SPEC,
    selection: archerSel,
    action: { actorId: 'arch_1', skillId: 'bow_projectile', targetIds: ['foe_m'] },
    catalog: CATALOG,
    getActor: () => combatActor(foeMid, null),
    getUnit: () => foeMid,
    ready: readyAll,
    requireInRange: true,
  };
  assert.equal(revalidateCombatAction({ ...baseRev, ready: () => false }).reason, 'not_ready');
  assert.equal(revalidateCombatAction({ ...baseRev, canSee: () => false }).reason, 'target_occluded');
  const foeFar = makeUnit('foe_f', 'party', { position: pos(25, 0) });
  assert.equal(
    revalidateCombatAction({ ...baseRev, action: { actorId: 'arch_1', skillId: 'bow_projectile', targetIds: ['foe_f'] }, getActor: () => combatActor(foeFar, null), getUnit: () => foeFar }).reason,
    'out_of_range'
  );
  assert.equal(
    revalidateCombatAction({ ...baseRev, action: { actorId: 'arch_1', skillId: 'bow_projectile', targetIds: ['foe_c'] }, getActor: () => combatActor(foeClose, null), getUnit: () => foeClose }).reason,
    'too_close'
  );

  // Cooldown in chooseCombatAction does not fall back to basic attack.
  const cdDec = chooseCombatAction({
    actor: combatActor(archOk, null),
    unit: archOk,
    species: BOARFOLK_SPEC,
    selection: archerSel,
    catalog: CATALOG,
    enemies: [{ actor: combatActor(foeMid, null), unit: foeMid }],
    frame: makeFrame(),
    budget: budgetFull,
    ready: (_, sid) => sid !== 'bow_projectile',
    tactics: true,
  });
  assert.equal(cdDec.status, 'idle');
  assert.equal(cdDec.action, null);

  // Mid-windup LiveEncounter cancellation: breaking arm_r, occupying hand, or closing inside minM cancels shot.
  for (const sabotage of [
    (u) => { u.brokenParts = ['arm_r']; },
    (u) => { u.occupiedHands = ['L']; },
    (_u, target) => { target.position = pos(1, 0); },
  ]) {
    const heroRt = makeUnit('h_rt', 'party', { isPlayer: true, hp: 80, maxHp: 80, position: pos(8, 0) });
    const archRt = makeUnit('a_rt', 'hostile', {
      campId: 'c1',
      monsterSpeciesId: 'boarfolk',
      parts: ['arm_l', 'arm_r', 'throat'],
      brokenParts: [],
      equippedIds: [BOW_ID],
      availableActions: [...BOARFOLK_SPEC.availableActions],
      position: pos(0, 0),
    });
    const { battle } = makeLive(t, {
      units: [heroRt, archRt],
      party: [heroRt],
      mode: 'REALTIME',
      worldPorts: {
        species: { boarfolk: BOARFOLK_SPEC },
        roleSelections: [{ actorId: 'a_rt', roleId: 'archer', tags: [] }],
      },
    });
    battle.nextDecision = 999999;
    const sub = battle.advanceNpc(battle.actor('a_rt'), battle.actor('h_rt'), null, { tactics: true });
    assert.equal(sub.ok, true);
    assert.equal(sub.action.skillId, 'bow_projectile');
    battle.tick(100);
    sabotage(archRt, heroRt);
    battle.tick(300);
    assert.equal(heroRt.hp, 80, 'sabotaged mid-windup bow shot must not deal damage');
    assert.equal(archRt.action, 1, 'cancelled bow shot must not spend action');
  }
});

test('WP-21R: all 7 roles, stackable tags, shift change (commandSeat), none reads none, and no mutation of frozen actor', () => {
  const hero = makeUnit('h', 'party', { isPlayer: true, hp: 60, maxHp: 60, position: pos(1.5, 0) });
  const warrior = makeUnit('w1', 'hostile', {
    parts: ['arm_l', 'arm_r', 'throat'],
    equippedIds: [SWORD_ID],
    availableActions: [...BOARFOLK_SPEC.availableActions],
    position: pos(0, 0),
  });
  const frozenActor = Object.freeze(combatActor(warrior, null));
  const noneDec = chooseCombatAction({
    actor: frozenActor,
    unit: warrior,
    species: BOARFOLK_SPEC,
    selection: { roleId: 'none', tags: [] },
    catalog: CATALOG,
    enemies: [{ actor: combatActor(hero, null), unit: hero }],
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
  });
  assert.equal(noneDec.roleId, 'none', 'none decision reads none even though legacy actor.role is DPS');
  assert.equal(noneDec.command, null);
  assert.equal('selection' in frozenActor, false);

  // Tank prefers enemy threatening a non-tank ally over closer unthreatening enemy.
  const allySquishy = makeUnit('ally_m', 'hostile', { role: 'CC', hp: 30, maxHp: 30, position: pos(-2, 0) });
  const foeIdle = makeUnit('f_idle', 'party', { hp: 50, maxHp: 50, position: pos(1.2, 0) });
  const foeThreat = makeUnit('f_threat', 'party', { hp: 50, maxHp: 50, position: pos(1.4, 0), targetActorId: 'ally_m' });
  const tankUnit = makeUnit('tank_1', 'hostile', {
    role: 'TANK',
    parts: ['arm_l', 'arm_r', 'throat'],
    equippedIds: [SWORD_ID, SHIELD_ID],
    availableActions: [...BOARFOLK_SPEC.availableActions],
    position: pos(0, 0),
  });
  const tankDec = chooseCombatAction({
    actor: combatActor(tankUnit, null),
    unit: tankUnit,
    species: BOARFOLK_SPEC,
    selection: { roleId: 'tank', tags: [] },
    allies: [{ actor: combatActor(allySquishy, null), unit: allySquishy }],
    enemies: [
      { actor: { ...combatActor(foeIdle, null) }, unit: foeIdle },
      { actor: { ...combatActor(foeThreat, null), targetActorId: 'ally_m' }, unit: foeThreat },
    ],
    catalog: CATALOG,
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(tankDec.status, 'action');
  assert.equal(tankDec.targetId, 'f_threat');

  // Mage prefers authorized control/spell at range over melee; silenced mage cannot cast.
  const mageUnit = makeUnit('mage_1', 'hostile', {
    classId: 'wizard',
    abilities: { INT: 14 },
    knownActions: ['basic_melee', 'fire_bolt', 'entangle'],
    spellSlots: { 1: 2 },
    parts: ['arm_l', 'arm_r', 'throat'],
    equippedIds: [SWORD_ID],
    availableActions: [...BOARFOLK_SPEC.availableActions],
    position: pos(0, 0),
  });
  const foe6 = makeUnit('f6', 'party', { hp: 50, maxHp: 50, position: pos(1.5, 0) });
  const mageDec = chooseCombatAction({
    actor: combatActor(mageUnit, null),
    unit: mageUnit,
    species: BOARFOLK_SPEC,
    selection: { roleId: 'mage', tags: [] },
    enemies: [{ actor: combatActor(foe6, null), unit: foe6 }],
    catalog: CATALOG,
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: false,
  });
  assert.equal(mageDec.status, 'action');
  assert.ok(['entangle', 'fire_bolt'].includes(mageDec.action.actionId));
  mageUnit.silenced = true;
  const mageSil = chooseCombatAction({
    actor: combatActor(mageUnit, null),
    unit: mageUnit,
    species: BOARFOLK_SPEC,
    selection: { roleId: 'mage', tags: [] },
    enemies: [{ actor: combatActor(foe6, null), unit: foe6 }],
    catalog: CATALOG,
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: false,
  });
  assert.notEqual(mageSil.action?.actionId, 'fire_bolt');
  assert.notEqual(mageSil.action?.actionId, 'entangle');

  // Healer prefers healing wounded ally at INT 4 (depth 0); revalidation rejects full-HP heal.
  const woundedAlly = makeUnit('ally_w', 'hostile', { hp: 20, maxHp: 60, position: pos(3, 0) });
  const healerUnit = makeUnit('heal_1', 'hostile', {
    classId: 'cleric',
    abilities: { INT: 4 },
    knownActions: ['basic_melee', 'healing_word'],
    spellSlots: { 1: 2 },
    parts: ['arm_l', 'arm_r', 'throat'],
    equippedIds: [SWORD_ID],
    availableActions: [...BOARFOLK_SPEC.availableActions],
    position: pos(0, 0),
  });
  const healDec = chooseCombatAction({
    actor: combatActor(healerUnit, null),
    unit: healerUnit,
    species: BOARFOLK_SPEC,
    selection: { roleId: 'healer', tags: [] },
    allies: [{ actor: combatActor(woundedAlly, null), unit: woundedAlly }],
    enemies: [{ actor: combatActor(foe6, null), unit: foe6 }],
    catalog: CATALOG,
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(healDec.status, 'action');
  assert.equal(healDec.action.actionId, 'healing_word');
  woundedAlly.hp = 60;
  const fullRev = revalidateCombatAction({
    actor: combatActor(healerUnit, null),
    unit: healerUnit,
    species: BOARFOLK_SPEC,
    selection: { roleId: 'healer', tags: [] },
    action: healDec.action,
    catalog: CATALOG,
    getActor: () => combatActor(woundedAlly, null),
    getUnit: () => woundedAlly,
    ready: readyAll,
  });
  assert.equal(fullRev.ok, false);
  assert.equal(fullRev.reason, 'target_full_hp');

  // Assassin prefers flanked target when an ally is adjacent; never invents unauthorized act_hide.
  const flankAlly = makeUnit('fa', 'hostile', { position: pos(1.5, 1.5) });
  const foeFlanked = makeUnit('f_flank', 'party', { hp: 50, maxHp: 50, position: pos(1.5, 0) });
  const foeOpen = makeUnit('f_open', 'party', { hp: 50, maxHp: 50, position: pos(-1.5, 0) });
  const assassin = makeUnit('ass_1', 'hostile', {
    abilities: { INT: 10 },
    knownActions: ['basic_melee'],
    parts: ['arm_l', 'arm_r', 'throat'],
    equippedIds: [SWORD_ID],
    availableActions: [...BOARFOLK_SPEC.availableActions],
    position: pos(0, 0),
  });
  const assDec = chooseCombatAction({
    actor: combatActor(assassin, null),
    unit: assassin,
    species: BOARFOLK_SPEC,
    selection: { roleId: 'assassin', tags: [] },
    allies: [{ actor: combatActor(flankAlly, null), unit: flankAlly }],
    enemies: [
      { actor: combatActor(foeOpen, null), unit: foeOpen },
      { actor: combatActor(foeFlanked, null), unit: foeFlanked },
    ],
    catalog: CATALOG,
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(assDec.targetId, 'f_flank');
  assert.equal(assDec.action.skillId, 'sword_light_slash');

  // T3 archer with stacked [commander, tactician]: on shift emits dispatch/recall; off shift keeps tactician preference, loses command.
  const squadMate = makeUnit('mate', 'hostile', { hp: 50, maxHp: 50, position: pos(8, 1.5) });
  const targetA = makeUnit('ta', 'party', { hp: 50, maxHp: 50, position: pos(8, 0) });
  const targetB = makeUnit('tb', 'party', { hp: 50, maxHp: 50, position: pos(-8, 0) });
  const chiefArcher = makeUnit('chief_a', 'hostile', {
    abilities: { INT: 12 },
    parts: ['arm_l', 'arm_r', 'throat'],
    equippedIds: [BOW_ID],
    availableActions: [...BOARFOLK_SPEC.availableActions],
    position: pos(0, 0),
  });
  const stackedSel = { roleId: 'archer', tags: ['commander', 'tactician'] };
  const onShift = chooseCombatAction({
    actor: combatActor(chiefArcher, null),
    unit: chiefArcher,
    species: BOARFOLK_SPEC,
    selection: stackedSel,
    commandSeat: true,
    allies: [{ actor: combatActor(squadMate, null), unit: squadMate }],
    enemies: [
      { actor: combatActor(targetB, null), unit: targetB },
      { actor: combatActor(targetA, null), unit: targetA },
    ],
    parleyContext: { firstContact: true, expectedLoot: 50, roll: () => 0.1 },
    catalog: CATALOG,
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(onShift.roleId, 'archer');
  assert.deepEqual(onShift.command, { kind: 'dispatch', targetId: 'ta', issuerId: 'chief_a' });
  assert.notEqual(onShift.status, 'talk', 'commander tag never grants canParley');

  // Off shift: command becomes null while tactician still targets flanked ta over tb (even if preferred is tb).
  const offShift = chooseCombatAction({
    actor: combatActor(chiefArcher, null),
    unit: chiefArcher,
    species: BOARFOLK_SPEC,
    selection: stackedSel,
    commandSeat: false,
    preferredTargetId: 'tb',
    allies: [{ actor: combatActor(squadMate, null), unit: squadMate }],
    enemies: [
      { actor: combatActor(targetB, null), unit: targetB },
      { actor: combatActor(targetA, null), unit: targetA },
    ],
    catalog: CATALOG,
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: true,
  });
  assert.equal(offShift.command, null);
  assert.equal(offShift.targetId, 'ta', 'off-shift retains tactician flanking preference');

  // Recall when ally is critically wounded and regroup point is provided.
  squadMate.hp = 5;
  const recallDec = chooseCombatAction({
    actor: combatActor(chiefArcher, null),
    unit: chiefArcher,
    species: BOARFOLK_SPEC,
    selection: stackedSel,
    commandSeat: true,
    regroup: pos(0, -10),
    allies: [{ actor: combatActor(squadMate, null), unit: squadMate }],
    enemies: [{ actor: combatActor(targetA, null), unit: targetA }],
    catalog: CATALOG,
    frame: makeFrame(),
    budget: budgetFull,
    ready: readyAll,
    tactics: true,
  });
  assert.deepEqual(recallDec.command, { kind: 'recall', destination: { x: 0, y: 0, z: -10 }, issuerId: 'chief_a' });

  // selectMove respects role preference only among already-legal moves.
  const dualActor = {
    actorId: 'dual',
    pos: pos(0, 0),
    alive: true,
    hpRatio: 1,
    controlled: true,
    parts: ['arm_l', 'arm_r'],
    brokenParts: [],
    equippedIds: [SWORD_ID, SHIELD_ID],
    availableActions: ['attack', 'attack_charge', 'special'],
  };
  assert.equal(
    selectMove({ actor: dualActor, target: { actorId: 't', pos: pos(1, 0), alive: true }, ready: readyAll, selection: { roleId: 'tank' } }).skillId,
    'shield_guard_parry'
  );
  assert.equal(resolveSkillReach(CATALOG, 'bow_projectile').minM, 3);
});

test('WP-21R: chooseIntent observer forwards to both selectCombatTarget sites with parity, isolation, and single roll', async (t) => {
  const worldId = createWorldId({ deterministicSeed: 'wp21r_obs' });
  const frame = makeFrame({ worldId, tick: 7 });
  const actorUnit = makeUnit('scout', 'party', {
    abilities: { INT: 10 },
    knownActions: ['basic_melee'],
    position: pos(0, 0),
  });
  const foeA = makeUnit('foe_a', 'hostile', { hp: 40, maxHp: 40, baseAC: 12, position: pos(1.5, 0) });
  const foeB = makeUnit('foe_b', 'hostile', { hp: 40, maxHp: 40, baseAC: 12, position: pos(1.5, 0) });

  const baseInput = {
    actor: combatActor(actorUnit, { controller: 'npc_ai', role: 'DPS', squadIndex: 0 }),
    unit: actorUnit,
    catalog: CATALOG,
    enemies: [
      { actor: combatActor(foeA, null), unit: foeA },
      { actor: combatActor(foeB, null), unit: foeB },
    ],
    frame,
    budget: budgetFull,
    ready: readyAll,
    roll: () => 0.9,
  };
  let baseCalls = 0;
  const baseline = chooseCombatAction({
    ...baseInput,
    roll: () => {
      baseCalls += 1;
      return 0.9;
    },
  });
  assert.equal(baseline.targetId, 'foe_b');
  assert.equal(baseCalls, 2, 'baseline ties once in target selection and once between basic_melee and sunder');

  // Traced run sees BOTH target selection (CombatChoices -> selectCombatTarget) and action selection.
  const trace = createCausalTrace({ limit: 32, worldId });
  t.after(() => trace.dispose());
  const seenStages = [];
  let rollCalls = 0;
  const wrapped = trace.wrapDecide(chooseIntent);
  const traced = chooseCombatAction({
    ...baseInput,
    roll: () => {
      rollCalls += 1;
      return 0.9;
    },
    chooseIntent: inp => {
      seenStages.push(inp.candidates.map(c => c.id));
      return wrapped(inp);
    },
  });
  assert.deepEqual(traced, baseline);
  assert.equal(seenStages.length, 2, 'must observe both target selection and action selection');
  assert.deepEqual(seenStages[0], ['foe_a', 'foe_b']);
  assert.ok(seenStages[1].some(id => id === baseline.chosenId));
  assert.equal(rollCalls, baseCalls, 'observer must never consume extra rolls');
  const snap = trace.snapshot();
  assert.equal(snap.rejectedRecords, 0);
  assert.equal(snap.observerErrors, 0);
  assert.equal(replayCausalTrace(snap).ok, true);

  // Hostile observers (throw, async resolve/reject, forged id, null, mutation, extra roll, late roll) never alter decision or roll count.
  let savedRoll = null;
  const hostile = [
    () => { throw new Error('boom'); },
    () => Promise.resolve({ id: 'foe_a', reasons: ['late'] }),
    () => Promise.reject(new Error('async_boom')),
    () => ({ id: 'foe_a', reasons: ['forged'] }),
    () => ({ ok: false, reason: 'fake' }),
    () => null,
    () => undefined,
    inp => {
      savedRoll = inp.roll;
      inp.roll('decision_tie', 7);
      inp.roll('extra', 0);
      assert.throws(() => { inp.candidates[0].score = 9999; });
      return { id: 'foe_a', reasons: ['tampered'] };
    },
  ];
  for (const obs of hostile) {
    let calls = 0;
    const out = chooseCombatAction({
      ...baseInput,
      roll: () => { calls += 1; return 0.9; },
      chooseIntent: obs,
    });
    assert.deepEqual(out, baseline);
    assert.equal(calls, baseCalls);
  }
  assert.deepEqual(savedRoll('decision_tie', 7), { ok: false, reason: 'observer_inactive' });
  await Promise.resolve();

  // Getter, non-enumerable, inherited, and async chooseIntent are ignored.
  let badHits = 0;
  const getterIn = { ...baseInput };
  Object.defineProperty(getterIn, 'chooseIntent', { enumerable: true, get() { badHits += 1; return () => null; } });
  assert.deepEqual(chooseCombatAction(getterIn), baseline);
  const nonEnumIn = { ...baseInput };
  Object.defineProperty(nonEnumIn, 'chooseIntent', { enumerable: false, value: () => { badHits += 1; } });
  assert.deepEqual(chooseCombatAction(nonEnumIn), baseline);
  const asyncIn = { ...baseInput, chooseIntent: async () => { badHits += 1; } };
  assert.deepEqual(chooseCombatAction(asyncIn), baseline);
  assert.equal(badHits, 0);

  // LiveEncounter._pickTarget forwards worldPorts.chooseIntent and respects explicit opts.chooseIntent: null.
  const portHits = [];
  const hero = makeUnit('hero_l', 'party', { isPlayer: true, position: pos(0, 0), initiativeBonus: -10 });
  const ally = makeUnit('ally_l', 'party', { knownActions: ['basic_melee'], position: pos(0, 1), initiativeBonus: 40 });
  const e1 = makeUnit('e1_l', 'hostile', { hp: 40, maxHp: 40, position: pos(1.5, 0), initiativeBonus: -20 });
  const e2 = makeUnit('e2_l', 'hostile', { hp: 40, maxHp: 40, position: pos(1.5, 0), initiativeBonus: -20 });
  const { battle } = makeLive(t, {
    units: [hero, ally, e1, e2],
    party: [hero, ally],
    mode: 'TURN_BASED',
    worldPorts: {
      worldId,
      decisionRoll: () => 0.9,
      chooseIntent: inp => {
        portHits.push(inp.candidates.map(c => c.id));
        return chooseIntent(inp);
      },
    },
  });
  battle._pickTarget(ally, [e1, e2], null, frame);
  assert.equal(portHits.length, 1);
  assert.deepEqual(portHits[0], ['e1_l', 'e2_l']);
  battle._pickTarget(ally, [e1, e2], null, frame, null);
  assert.equal(portHits.length, 1, 'explicit null disables observer for that call');

  const optHits = [];
  battle.setTurnDelegation('ally_l', true);
  battle.runDelegatedTurn('ally_l', {
    immediate: true,
    tactics: true,
    chooseIntent: inp => {
      optHits.push(inp.candidates.map(c => c.id));
      return { id: 'forged' };
    },
  });
  assert.ok(optHits.length >= 2, `delegated turn observes target selection and action selection (got ${optHits.length})`);
  assert.equal(portHits.length, 1, 'opts.chooseIntent overrides port observer for that call');
});

test('WP-21R: dual modes, ACTIVE_PAUSE, control ownership, selection lookup by actorId, and 24-seat raid parity', (t) => {
  // Reversed roleSelections array produces identical decisions (never relies on array index).
  const runOrder = (reversed) => {
    const hero = makeUnit('hero', 'party', { isPlayer: true, position: pos(0, 0), initiativeBonus: -30 });
    const a1 = makeUnit('mob_a', 'hostile', {
      campId: 'c1',
      monsterSpeciesId: 'boarfolk',
      parts: ['arm_l', 'arm_r', 'throat'],
      equippedIds: [BOW_ID, SWORD_ID],
      availableActions: [...BOARFOLK_SPEC.availableActions],
      position: pos(8, 0),
      initiativeBonus: 40,
    });
    const a2 = makeUnit('mob_b', 'hostile', {
      campId: 'c1',
      monsterSpeciesId: 'boarfolk',
      parts: ['arm_l', 'arm_r', 'throat'],
      equippedIds: [BOW_ID, SWORD_ID],
      availableActions: [...BOARFOLK_SPEC.availableActions],
      position: pos(1.5, 0),
      initiativeBonus: 30,
    });
    const rows = [
      { actorId: 'mob_a', roleId: 'archer', tags: [] },
      { actorId: 'mob_b', roleId: 'warrior', tags: [] },
    ];
    const { battle } = makeLive(t, {
      units: [hero, a1, a2],
      party: [hero],
      mode: 'REALTIME',
      worldPorts: {
        species: { boarfolk: BOARFOLK_SPEC },
        roleSelections: reversed ? [...rows].reverse() : rows,
      },
    });
    const rA = battle.advanceNpc(battle.actor('mob_a'), battle.actor('hero'), null, { tactics: true });
    const rB = battle.advanceNpc(battle.actor('mob_b'), battle.actor('hero'), null, { tactics: true });
    // Human seat is rejected.
    const rH = battle.advanceNpc(battle.actor('hero'), battle.actor('mob_b'), null, { tactics: true });
    assert.equal(rH.ok, false);
    assert.equal(rH.reason, 'human_controlled');
    // Paused mode rejects an idle NPC without submitting.
    const idleCheck = chooseCombatAction({
      actor: battle.actor('mob_a'),
      unit: a1,
      species: BOARFOLK_SPEC,
      catalog: CATALOG,
      enemies: [{ actor: battle.actor('hero'), unit: hero }],
      frame: makeFrame({ paused: true }),
      mode: 'ACTIVE_PAUSE',
      budget: budgetFull,
      ready: readyAll,
    });
    assert.equal(idleCheck.ok, false);
    assert.equal(idleCheck.reason, 'paused');
    battle.clock.setMode('ACTIVE_PAUSE', true);
    const rP = battle.advanceNpc(battle.actor('mob_a'), battle.actor('hero'), null, { tactics: true });
    assert.equal(rP.reason, 'busy');
    battle.dispose();
    return { aSkill: rA.action?.skillId, aRole: rA.decision?.roleId, bSkill: rB.action?.skillId, bRole: rB.decision?.roleId };
  };
  const fwd = runOrder(false);
  const rev = runOrder(true);
  assert.deepEqual(fwd, rev);
  assert.equal(fwd.aSkill, 'bow_projectile');
  assert.equal(fwd.aRole, 'archer');
  assert.equal(fwd.bRole, 'warrior');

  // 24-seat host raid (4 squads x 6 seats: 1 human + 23 NPC AI) preserves human control and advances each bot once.
  const clock = new WorldClock({ totalGameSeconds: 240, baseRate: 1 });
  const combatService = new CombatService({ sessionId: 'sess_24', seed: 't21r_24', enforceTurnOrder: true });
  const leader = makeUnit('p_lead', 'party', { isPlayer: true, initiativeBonus: -50, position: pos(0, 0) });
  const companions = Array.from({ length: 23 }, (_, i) => makeUnit(`npc_${String(i).padStart(2, '0')}`, 'party', {
    role: i % 6 === 0 ? 'TANK' : (i % 6 === 1 ? 'HEALER' : 'DPS'),
    classId: i % 6 === 1 ? 'cleric' : 'fighter',
    knownActions: i % 6 === 1 ? ['healing_word', 'basic_melee'] : ['basic_melee'],
    spellSlots: i % 6 === 1 ? { 1: 2 } : undefined,
    initiativeBonus: 40 - i,
    position: pos(1 + (i % 4) * 0.2, Math.floor(i / 4) * 0.2),
  }));
  const boss = makeUnit('boss_24', 'hostile', {
    hp: 900,
    maxHp: 900,
    initiativeBonus: -60,
    position: pos(1.8, 0.4),
  });
  const worldId = createWorldId({ deterministicSeed: 't21r_24_world' });
  const raid = new HostRaidEncounter(
    combatService,
    'enc_24',
    'p_lead',
    [{ actorId: 'p_lead', peerId: 'peer_0' }],
    companions,
    1,
    { worldId: () => worldId, clock, tactics: true }
  );
  t.after(() => {
    raid.dispose();
    combatService.dispose();
    clock.dispose();
  });
  assert.equal(raid.start([leader], [boss]), true);
  assert.equal(raid.raid.slots.size, 24);
  raid.advanceBots();
  assert.equal(combatService.engine.getActiveCombatant().id, 'p_lead', 'human seat keeps turn ownership');
  assert.equal(raid.lastBotOutcomes.some(o => o.actorId === 'p_lead'), false);
  const actedIds = raid.lastBotOutcomes.map(o => o.actorId);
  assert.equal(new Set(actedIds).size, actedIds.length, 'each of the 23 NPC seats acts at most once per turn');
  assert.equal(actedIds.length, 23);
});
