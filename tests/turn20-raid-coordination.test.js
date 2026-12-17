import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import {
  classifyEncounterSkill,
  combatActor,
  createEncounterCatalog,
  isActorIncapacitated,
  resolveAuthorizedSkills,
} from '../src/combat/hybrid/EncounterSkills.js';
import { HybridEncounter } from '../src/combat/hybrid/HybridEncounter.js';
import { HostRaidEncounter } from '../src/network/HostRaidEncounter.js';
import { RaidRuntime } from '../src/party/raid/RaidRuntime.js';
import { coordinateRaid, decideCompanion } from '../src/party/raid/RaidCompanionBrain.js';

const pos = (x, z = 0, y = 0) => ({ x, y, z });
const makeFrame = (simMs, dtMs = 100, extra = {}) => ({
  tick: simMs,
  simMs,
  dtMs,
  revision: 3,
  telegraphs: [],
  ...extra,
});

function makeMockCatalog(entries) {
  const map = new Map();
  for (const e of entries) {
    const skill = {
      skillId: e.skillId,
      actionId: e.actionId ?? e.skillId,
      clip: e.clip ?? e.skillId,
      cost: e.cost ?? 'action',
      requires: e.requires ?? {},
      requiresLOS: e.requiresLOS ?? true,
      allowDowned: e.allowDowned ?? (e.skillId === 'resurrect' || e.skillId === 'heal'),
      ...(e.requiredPart ? { requiredPart: e.requiredPart } : {}),
      ...(e.healAmount !== undefined ? { healAmount: e.healAmount } : {}),
      ...(e.rangeM !== undefined ? { rangeM: e.rangeM } : {}),
      ...(e.level !== undefined ? { level: e.level } : {}),
      ...(e.tacticalRole ? { tacticalRole: e.tacticalRole } : {}),
    };
    map.set(skill.skillId, skill);
  }
  return map;
}

const STANDARD_MOCK_CATALOG = makeMockCatalog([
  { skillId: 'attack', actionId: 'basic_melee', cost: 'action' },
  { skillId: 'burst', actionId: 'cleave_strike', cost: 'action' },
  { skillId: 'heal', actionId: 'healing_word', cost: 'bonus', healAmount: 25 },
  { skillId: 'group_heal', actionId: 'mass_healing_word', cost: 'bonus', healAmount: 15 },
  { skillId: 'cleanse', actionId: 'cleanse', cost: 'action' },
  { skillId: 'resurrect', actionId: 'revivify', cost: 'action', allowDowned: true },
  { skillId: 'taunt', actionId: 'taunt', cost: 'bonus' },
  { skillId: 'interrupt', actionId: 'counterspell', cost: 'reaction' },
  { skillId: 'mitigation', actionId: 'mitigation', cost: 'bonus' },
  { skillId: 'haste', actionId: 'haste', cost: 'action' },
  { skillId: 'restore_mana', actionId: 'restore_mana', cost: 'action' },
  { skillId: 'root', actionId: 'entangle', cost: 'action' },
  { skillId: 'reduce_threat', actionId: 'reduce_threat', cost: 'free' },
]);

function mockActor(actorId, role = 'DPS', extra = {}) {
  const maxHp = extra.maxHp ?? 100;
  const hp = extra.hp ?? (extra.hpRatio !== undefined ? extra.hpRatio * maxHp : maxHp);
  const alive = extra.alive ?? hp > 0;
  return {
    actorId,
    pos: pos(0),
    alive,
    hp: alive ? hp : 0,
    maxHp,
    hpRatio: alive ? hp / maxHp : 0,
    role,
    squadIndex: 0,
    parts: [],
    brokenParts: [],
    equippedIds: [],
    knownActions: ['basic_melee'],
    ...extra,
  };
}

function makeMockBattle(actors, opts = {}) {
  const map = new Map(actors.map(a => [a.actorId, a]));
  return {
    actors: map,
    catalog: opts.catalog ?? STANDARD_MOCK_CATALOG,
    epoch: opts.epoch ?? 3,
    turnBased: Boolean(opts.turnBased),
    mode: opts.turnBased ? 'TURN_BASED' : 'REALTIME',
    activeActorId: opts.activeActorId ?? null,
    pipeline: { queue: opts.queue ?? new Map() },
    actor(id) {
      const a = map.get(id);
      return a ? { ...a, pos: { ...a.pos } } : null;
    },
    ready(id, skillId) {
      if (typeof opts.ready === 'function') return opts.ready(id, skillId);
      const a = map.get(id);
      if (!a || !a.alive) return false;
      const skill = this.catalog.get(skillId);
      if (!skill) return false;
      if (opts.queue) {
        for (const entry of opts.queue.values()) {
          if (entry.intent.actorId === id && entry.timeline.phase !== 'CANCELLED' && !entry.timeline.settled) {
            return false;
          }
        }
      }
      return (a.knownActions ?? []).includes(skill.actionId);
    },
    ...(opts.combat ? { combat: opts.combat } : {}),
    ...(opts.isWalkable ? { isWalkable: opts.isWalkable } : {}),
    ...(opts.canSee ? { canSee: opts.canSee } : {}),
    ...(opts.tactics !== undefined ? { tactics: opts.tactics } : {}),
  };
}

function makeThreatEvent(eventId, enemyId, sourceId, effectiveDamage, role = 'DPS') {
  return {
    eventId,
    type: 'combat.resolved',
    payload: { enemyId, sourceId, effectiveDamage, effectiveHealing: 0, support: 0, role },
  };
}

function makeRealUnit(id, faction, overrides = {}) {
  const unit = createCharacter({
    id,
    name: id,
    classId: overrides.classId ?? 'fighter',
    level: overrides.level ?? 5,
    faction,
    position: { x: 0, y: 0, z: 0, ...(overrides.position ?? {}) },
  });
  Object.assign(unit, overrides);
  return unit;
}

test('authorized skill resolution enforces known actions, equipment, parts, silence, and resources', (t) => {
  const catalog = createEncounterCatalog();
  const combat = new CombatService({ sessionId: 't20h_skills', seed: 't20h_skills_1', enforceTurnOrder: false });
  t.after(() => combat.dispose());

  const fighter = makeRealUnit('f1', 'party', {
    classId: 'fighter',
    role: 'DPS',
    knownActions: ['basic_melee'],
    position: pos(0, 0),
  });
  const cleric = makeRealUnit('c1', 'party', {
    classId: 'cleric',
    role: 'HEALER',
    knownActions: ['healing_word'],
    spellSlots: { 1: 1 },
    maxSpellSlots: { 1: 2 },
    position: pos(2, 0),
  });
  const mage = makeRealUnit('m1', 'party', {
    classId: 'wizard',
    role: 'DPS',
    knownActions: ['ray_of_frost', 'act_shove', 'basic_melee'],
    equippedIds: [],
    parts: ['wing'],
    brokenParts: [],
    position: pos(4, 0),
  });
  const boss = makeRealUnit('boss', 'hostile', {
    classId: 'fighter',
    hp: 200,
    maxHp: 200,
    isBoss: true,
    position: pos(1, 0),
  });
  fighter.hp = 20;

  combat.startEncounter([fighter, cleric, mage, boss]);
  const raid = new RaidRuntime('r_skills', 'f1');
  raid.join({ actorId: 'f1', role: 'DPS', squadIndex: 0 });
  raid.join({ actorId: 'c1', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 'm1', role: 'DPS', squadIndex: 0 });
  raid.begin([fighter, cleric, mage, boss]);

  const battle = new HybridEncounter({
    combat,
    epoch: 1,
    mode: 'REALTIME',
    catalog,
    control: id => raid.slots.get(id),
  });
  t.after(() => battle.dispose());

  // Spy on raw actor returned to confirm RaidRuntime never mutates it with full catalog keys.
  const rawReads = [];
  const origActor = battle.actor.bind(battle);
  battle.actor = id => {
    const snap = origActor(id);
    if (snap && id === 'f1') rawReads.push(snap);
    return snap;
  };

  const step1 = raid.step(makeFrame(100, 100, { revision: 1 }), battle);
  assert.equal(rawReads[0].skillIds, undefined);

  const fSkills = resolveAuthorizedSkills(catalog, origActor('f1'), {
    budget: combat.getBudgetSnapshot('f1'),
  }).map(s => s.skillId);
  assert.ok(fSkills.includes('attack'));
  assert.equal(fSkills.includes('heal'), false);
  assert.equal(fSkills.includes('burst'), false);
  assert.equal(fSkills.includes('interrupt'), false);
  assert.equal(fSkills.length < 30, true, 'must not expose full catalog as learned skills');

  const byActor = new Map(step1.proposals.map(p => [p.actorId, p]));
  assert.equal(byActor.get('f1').action.skillId, 'attack');
  assert.equal(byActor.get('c1').action.skillId, 'heal');
  assert.deepEqual(byActor.get('c1').action.targetIds, ['f1']);

  // Depleting cleric spell slots blocks healing_word and heal.
  cleric.spellSlots = { 1: 0 };
  const step2 = raid.step(makeFrame(200, 100, { revision: 1 }), battle);
  assert.equal(step2.proposals.some(p => p.actorId === 'c1'), false);

  // Explicit idle is preserved only when tactics / includeIdle is enabled.
  const step2Idle = raid.step(makeFrame(200, 100, { revision: 1, tactics: true }), battle);
  const cIdle = step2Idle.proposals.find(p => p.actorId === 'c1');
  assert.ok(cIdle);
  assert.equal(cIdle.kind, 'idle');
  assert.equal(cIdle.action, null);
  assert.equal(cIdle.destination, null);

  // Silence blocks spells while keeping basic_melee; equipment and intact part gate rime/wing_gust.
  mage.conditions = [{ id: 'silence', turns: 2 }];
  const mageSilenced = resolveAuthorizedSkills(catalog, origActor('m1')).map(s => s.skillId);
  assert.equal(mageSilenced.includes('ray_of_frost'), false);
  assert.equal(mageSilenced.includes('basic_melee'), true);
  assert.equal(mageSilenced.includes('rime'), false);
  assert.equal(mageSilenced.includes('wing_gust'), true);

  mage.conditions = [];
  mage.equippedIds = ['rime_rune'];
  mage.brokenParts = ['wing'];
  const mageEquipped = resolveAuthorizedSkills(catalog, origActor('m1')).map(s => s.skillId);
  assert.equal(mageEquipped.includes('rime'), true);
  assert.equal(mageEquipped.includes('wing_gust'), false);

  // Cleric with cure_wounds (no healing_word), lesser_restoration, revivify uses real rule skills.
  const altCleric = makeRealUnit('c2', 'party', {
    classId: 'cleric',
    role: 'HEALER',
    knownActions: ['cure_wounds', 'lesser_restoration', 'revivify'],
    spellSlots: { 1: 1, 2: 1, 3: 1 },
    position: pos(0, 0),
  });
  const altSkills = resolveAuthorizedSkills(catalog, combatActor(altCleric, null));
  const rolesBySkill = new Map(altSkills.map(s => [s.skillId, s.roles]));
  assert.ok(rolesBySkill.get('cure_wounds')?.includes('heal'));
  assert.ok(rolesBySkill.get('lesser_restoration')?.includes('cleanse'));
  assert.ok(rolesBySkill.get('revivify')?.includes('resurrect'));

  // Pact magic and class resource checks.
  const warlock = combatActor(makeRealUnit('w1', 'party', {
    classId: 'warlock',
    knownActions: ['healing_word', 'revivify'],
    isPactMagic: true,
    pactSlots: 1,
    pactSlotLevel: 1,
    spellSlots: {},
  }), null);
  const wIds = resolveAuthorizedSkills(catalog, warlock).map(s => s.skillId);
  assert.equal(wIds.includes('healing_word'), true);
  assert.equal(wIds.includes('revivify'), false);
  assert.equal(isActorIncapacitated({ alive: true, hpRatio: 1, conditions: [{ id: 'stunned' }] }), true);

  // authorizedSkillIds restricts further without widening.
  fighter.authorizedSkillIds = ['basic_melee', 'fire_bolt'];
  const restricted = resolveAuthorizedSkills(catalog, origActor('f1')).map(s => s.skillId);
  assert.deepEqual(restricted, ['basic_melee']);
});

test('reference exemplar: two-squad healers split endangered allies, recover on interrupt, zero human proposals', () => {
  const raid = new RaidRuntime('r_exemplar', 'hero');
  raid.join({ actorId: 'hero', peerId: 'peer_0', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 'h1', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 'h2', role: 'HEALER', squadIndex: 1 });
  raid.join({ actorId: 't1', role: 'TANK', squadIndex: 0 });
  raid.join({ actorId: 'd1', role: 'DPS', squadIndex: 1 });
  raid.begin([{ id: 'boss', faction: 'hostile', isBoss: true }]);

  const actors = [
    mockActor('hero', 'HEALER', { squadIndex: 0, knownActions: ['healing_word'] }),
    mockActor('h1', 'HEALER', { squadIndex: 0, knownActions: ['healing_word', 'cleanse', 'revivify'] }),
    mockActor('h2', 'HEALER', { squadIndex: 1, knownActions: ['healing_word', 'cleanse', 'revivify'] }),
    mockActor('t1', 'TANK', { squadIndex: 0, hp: 30, maxHp: 100, knownActions: ['basic_melee'] }),
    mockActor('d1', 'DPS', { squadIndex: 1, hp: 35, maxHp: 100, knownActions: ['basic_melee'] }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(5, 0), hp: 500, maxHp: 500 }),
  ];
  const battle = makeMockBattle(actors, { tactics: true });

  const r1 = raid.step(makeFrame(100, 100), battle);
  // Human seat receives zero proposals even with tactics/includeIdle enabled.
  assert.equal(r1.proposals.some(p => p.actorId === 'hero'), false);
  const h1 = r1.proposals.find(p => p.actorId === 'h1');
  const h2 = r1.proposals.find(p => p.actorId === 'h2');
  assert.equal(h1.action.skillId, 'heal');
  assert.equal(h2.action.skillId, 'heal');
  assert.deepEqual(h1.action.targetIds, ['t1']);
  assert.deepEqual(h2.action.targetIds, ['d1']);

  // Preferred healer h1 is interrupted; on the next legal decision point h2 covers t1.
  battle.actors.get('h1').interrupted = true;
  const r2 = raid.step(makeFrame(200, 100), battle);
  assert.equal(r2.proposals.some(p => p.actorId === 'h1'), false);
  assert.deepEqual(r2.proposals.find(p => p.actorId === 'h2').action.targetIds, ['t1']);
});

test('healing deficit covers single critical tank without wasting overheal on minor scratches', () => {
  const catalog = makeMockCatalog([
    { skillId: 'attack', actionId: 'basic_melee', cost: 'action' },
    { skillId: 'heal', actionId: 'healing_word', cost: 'bonus', healAmount: 20 },
  ]);
  // One critically low tank (15/100) and one lightly scratched DPS (95/100): both healers aid tank.
  const raid1 = new RaidRuntime('r_def1', 'h1');
  raid1.join({ actorId: 'h1', role: 'HEALER', squadIndex: 0 });
  raid1.join({ actorId: 'h2', role: 'HEALER', squadIndex: 0 });
  raid1.join({ actorId: 't1', role: 'TANK', squadIndex: 0 });
  raid1.join({ actorId: 'd1', role: 'DPS', squadIndex: 0 });
  raid1.begin([{ id: 'boss', faction: 'hostile', isBoss: true }]);
  const b1 = makeMockBattle([
    mockActor('h1', 'HEALER', { knownActions: ['healing_word', 'basic_melee'] }),
    mockActor('h2', 'HEALER', { knownActions: ['healing_word', 'basic_melee'] }),
    mockActor('t1', 'TANK', { hp: 15, maxHp: 100 }),
    mockActor('d1', 'DPS', { hp: 95, maxHp: 100 }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(4, 0) }),
  ], { catalog });
  const p1 = raid1.step(makeFrame(100, 100), b1).proposals;
  assert.deepEqual(p1.find(p => p.actorId === 'h1').action.targetIds, ['t1']);
  assert.deepEqual(p1.find(p => p.actorId === 'h2').action.targetIds, ['t1']);

  // Single minor deficit (90/100, deficit 10) covered by healAmount 20: second healer attacks instead of overhealing.
  b1.actors.get('t1').hp = 90;
  b1.actors.get('t1').hpRatio = 0.9;
  b1.actors.get('d1').hp = 100;
  b1.actors.get('d1').hpRatio = 1;
  const p2 = raid1.step(makeFrame(200, 100), b1).proposals;
  assert.equal(p2.find(p => p.actorId === 'h1').action.skillId, 'heal');
  assert.equal(p2.find(p => p.actorId === 'h2').action.skillId, 'attack');
});

test('queued in-flight actions deduct demand and release immediately on cancel, disconnect, CC, or handoff', () => {
  const queue = new Map();
  const raid = new RaidRuntime('r_queue', 'hero');
  raid.join({ actorId: 'hero', peerId: 'p0', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 'h1', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 'h2', role: 'HEALER', squadIndex: 1 });
  raid.join({ actorId: 't1', role: 'TANK', squadIndex: 0 });
  raid.join({ actorId: 'd1', role: 'DPS', squadIndex: 0 });
  raid.begin([{ id: 'boss', faction: 'hostile', isBoss: true }]);

  const battle = makeMockBattle([
    mockActor('hero', 'HEALER', { knownActions: ['healing_word'] }),
    mockActor('h1', 'HEALER', { knownActions: ['healing_word'] }),
    mockActor('h2', 'HEALER', { knownActions: ['healing_word'] }),
    mockActor('t1', 'TANK', { hp: 30, maxHp: 100 }),
    mockActor('d1', 'DPS', { hp: 35, maxHp: 100 }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(5, 0) }),
  ], { queue });

  // Active in-flight heal from h1 targeting t1 -> h2 covers d1, h1 gets no duplicate proposal.
  queue.set('cmd_h1', {
    intent: { commandId: 'cmd_h1', actorId: 'h1', skillId: 'heal', targetIds: ['t1'], expectedRevision: 3 },
    timeline: { phase: 'WINDUP', settled: false, endMs: 420 },
    controls: [['npc_ai', null, null]],
  });
  const r1 = raid.step(makeFrame(100, 100), battle);
  assert.equal(r1.proposals.some(p => p.actorId === 'h1'), false);
  assert.deepEqual(r1.proposals.find(p => p.actorId === 'h2').action.targetIds, ['d1']);

  // Cancelled queued heal releases t1 immediately -> h2 takes t1 (and h1 also is freed unless stunned).
  queue.get('cmd_h1').timeline.phase = 'CANCELLED';
  battle.actors.get('h1').conditions = [{ id: 'paralyzed' }];
  const r2 = raid.step(makeFrame(200, 100), battle);
  assert.deepEqual(r2.proposals.find(p => p.actorId === 'h2').action.targetIds, ['t1']);

  // Legitimate human-queued heal covers t1 while still emitting zero human proposals.
  queue.clear();
  queue.set('cmd_hero', {
    intent: { commandId: 'cmd_hero', actorId: 'hero', skillId: 'heal', targetIds: ['t1'], expectedRevision: 3 },
    timeline: { phase: 'WINDUP', settled: false, endMs: 500 },
    controls: [['human', 'p0', null]],
  });
  const r3 = raid.step(makeFrame(300, 100), battle);
  assert.equal(r3.proposals.some(p => p.actorId === 'hero'), false);
  assert.deepEqual(r3.proposals.find(p => p.actorId === 'h2').action.targetIds, ['d1']);

  // Handoff changes hero's control tuple -> queued heal from prior controller is ignored/released.
  raid.roster.handoff('hero', 'npc_ai', null);
  battle.actors.get('hero').disconnected = true;
  const r4 = raid.step(makeFrame(400, 100), battle);
  assert.deepEqual(r4.proposals.find(p => p.actorId === 'h2').action.targetIds, ['t1']);
});

test('interrupts, tank swaps, loose adds, cleanse, resurrect, and per-enemy DPS threat cap coordinate cleanly', () => {
  // Squad 2 focuses boss; DPS d1 is over 85% threat on boss (even though add1 is enemies[0]!).
  const rCmd = new RaidRuntime('r_roles2', 't_main');
  for (const [id, role, sq] of [
    ['t_main', 'TANK', 0], ['t_off1', 'TANK', 0], ['t_off2', 'TANK', 1],
    ['s1', 'SUPPORT', 0], ['s2', 'CC', 1],
    ['h1', 'HEALER', 0], ['h2', 'HEALER', 1],
    ['f1', 'DPS', 0], ['f2', 'DPS', 1], ['d1', 'DPS', 2],
  ]) rCmd.join({ actorId: id, role, squadIndex: sq });
  rCmd.begin([
    { id: 'add1', faction: 'hostile' },
    { id: 'add2', faction: 'hostile' },
    { id: 'boss', faction: 'hostile', isBoss: true },
  ]);
  assert.equal(rCmd.order('t_main', {
    commandId: 'focus_boss', targetSquads: [2], stance: 'ENGAGE', flagPos: null, focusTargetId: 'boss',
  }).ok, true);
  rCmd.threat.get('boss').consume(makeThreatEvent('e1', 'boss', 't_main', 100, 'TANK')); // 350
  rCmd.threat.get('boss').consume(makeThreatEvent('e2', 'boss', 'd1', 310, 'DPS')); // 310 > 0.85 * 350
  rCmd.threat.get('add1').consume(makeThreatEvent('e3', 'add1', 'h1', 50, 'HEALER'));
  rCmd.threat.get('add2').consume(makeThreatEvent('e4', 'add2', 'h2', 50, 'HEALER'));

  const battle = makeMockBattle([
    mockActor('t_main', 'TANK', { squadIndex: 0, vulnerabilityStacks: 2, knownActions: ['taunt', 'basic_melee'] }),
    mockActor('t_off1', 'TANK', { squadIndex: 0, vulnerabilityStacks: 0, knownActions: ['taunt', 'basic_melee'] }),
    mockActor('t_off2', 'TANK', { squadIndex: 1, vulnerabilityStacks: 0, knownActions: ['taunt', 'basic_melee'] }),
    mockActor('s1', 'SUPPORT', { squadIndex: 0, knownActions: ['counterspell', 'haste', 'basic_melee'] }),
    mockActor('s2', 'CC', { squadIndex: 1, knownActions: ['counterspell', 'haste', 'basic_melee'] }),
    mockActor('h1', 'HEALER', { squadIndex: 0, knownActions: ['cleanse', 'revivify', 'healing_word'] }),
    mockActor('h2', 'HEALER', { squadIndex: 1, knownActions: ['cleanse', 'revivify', 'healing_word'] }),
    mockActor('f1', 'DPS', { squadIndex: 0, alive: false, hp: 0, hpRatio: 0 }),
    mockActor('f2', 'DPS', { squadIndex: 1, alive: false, hp: 0, hpRatio: 0 }),
    mockActor('d1', 'DPS', { squadIndex: 2, needsHaste: true, lethalDebuff: true, knownActions: ['basic_melee', 'reduce_threat'] }),
    mockActor('add1', 'DPS', { pos: pos(3, 0), cast: { instanceId: 'c_1', interruptible: true, priority: 'HIGH', resolvesAtMs: 500 } }),
    mockActor('add2', 'DPS', { pos: pos(4, 0) }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(6, 0), hp: 500, maxHp: 500 }),
  ]);

  const res = rCmd.step(makeFrame(100, 100), battle);
  const byActor = new Map(res.proposals.map(p => [p.actorId, p]));

  // Only s1 interrupts add1's single cast instance; s2 shifts to haste d1.
  assert.equal(byActor.get('s1').action.skillId, 'interrupt');
  assert.deepEqual(byActor.get('s1').action.targetIds, ['add1']);
  assert.equal(byActor.get('s2').action.skillId, 'haste');
  assert.deepEqual(byActor.get('s2').action.targetIds, ['d1']);

  // Code-point order is t_main < t_off1 < t_off2:
  // t_main already holds boss so it intercepts add1; t_off1 swaps boss; t_off2 intercepts add2.
  assert.equal(byActor.get('t_main').action.skillId, 'taunt');
  assert.deepEqual(byActor.get('t_main').action.targetIds, ['add1']);
  assert.equal(byActor.get('t_off1').action.skillId, 'taunt');
  assert.deepEqual(byActor.get('t_off1').action.targetIds, ['boss']);
  assert.equal(byActor.get('t_off2').action.skillId, 'taunt');
  assert.deepEqual(byActor.get('t_off2').action.targetIds, ['add2']);

  // Only h1 cleanses d1's single lethal debuff; h2 resurrects f1 instead of double-cleansing.
  assert.equal(byActor.get('h1').action.skillId, 'cleanse');
  assert.deepEqual(byActor.get('h1').action.targetIds, ['d1']);
  assert.equal(byActor.get('h2').action.skillId, 'resurrect');
  assert.deepEqual(byActor.get('h2').action.targetIds, ['f1']);

  // d1 checks boss's threat table (not add1's) and uses reduce_threat.
  assert.equal(byActor.get('d1').action.skillId, 'reduce_threat');

  // When both off-tanks also have >= 2 stacks, no ping-pong taunt occurs.
  battle.actors.get('t_off1').vulnerabilityStacks = 2;
  battle.actors.get('t_off2').vulnerabilityStacks = 3;
  battle.actors.get('add1').cast = null;
  battle.actors.get('add1').alive = false;
  battle.actors.get('add1').hpRatio = 0;
  battle.actors.get('add2').alive = false;
  battle.actors.get('add2').hpRatio = 0;
  const res2 = rCmd.step(makeFrame(200, 100), battle);
  assert.equal(res2.proposals.some(p => p.action?.skillId === 'taunt'), false);

  // Two dead allies with no debuffs -> two healers resurrect distinct fallen allies.
  battle.actors.get('d1').lethalDebuff = false;
  const res3 = rCmd.step(makeFrame(300, 100), battle);
  const revTargets = res3.proposals.filter(p => p.action?.skillId === 'resurrect').map(p => p.action.targetIds[0]).sort();
  assert.deepEqual(revTargets, ['f1', 'f2']);
});

test('single-turn mode assigns only the executable seat so off-turn seats never hold reservations', () => {
  const raid = new RaidRuntime('r_turn', 'h1');
  raid.join({ actorId: 'h1', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 'h2', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 't1', role: 'TANK', squadIndex: 0 });
  raid.begin([{ id: 'boss', faction: 'hostile', isBoss: true }]);

  const battle = makeMockBattle([
    mockActor('h1', 'HEALER', { pos: pos(0, 0), knownActions: ['healing_word'] }),
    mockActor('h2', 'HEALER', { pos: pos(1, 0), knownActions: ['healing_word'] }),
    mockActor('t1', 'TANK', { pos: pos(2, 0), hp: 25, maxHp: 100 }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(5, 0) }),
  ], {
    turnBased: true,
    activeActorId: 'h2',
    combat: { getCurrentTurnId: () => 'r1_t2' },
  });

  // Even on a non-100ms simMs with dtMs 0 (turn planning), h2 acts and h1 does NOT reserve t1 or move out of a hazard.
  const hazard = {
    id: 'hz1', sourceId: 'boss', commandId: 'c1', shape: 'circle',
    origin: pos(0, 0), radiusM: 0.5, innerM: 0, angleRad: 0, resolvesAtMs: 500, targetActorIds: [],
  };
  const r1 = raid.step(makeFrame(135, 0, { telegraphs: [hazard] }), battle);
  assert.deepEqual(r1.proposals.map(p => p.actorId), ['h2']);
  assert.equal(r1.proposals[0].action.skillId, 'heal');
  assert.deepEqual(r1.proposals[0].action.targetIds, ['t1']);
  assert.equal(r1.proposals[0].action.commandId, 'raid:h2:t:r1_t2');

  // When an enemy is active, zero AI party proposals are emitted.
  battle.activeActorId = 'boss';
  const r2 = raid.step(makeFrame(135, 0), battle);
  assert.deepEqual(r2.proposals, []);

  // Optional allowOffTurnReactions permits only reaction-cost skills (e.g. interrupt), not heals or moves.
  const rOff = new RaidRuntime('r_react', 's1');
  rOff.join({ actorId: 's1', role: 'SUPPORT', squadIndex: 0 });
  rOff.join({ actorId: 'h2', role: 'HEALER', squadIndex: 0 });
  rOff.join({ actorId: 't1', role: 'TANK', squadIndex: 0 });
  rOff.begin([{ id: 'boss', faction: 'hostile', isBoss: true }]);
  const bOff = makeMockBattle([
    mockActor('s1', 'SUPPORT', { knownActions: ['counterspell', 'haste'] }),
    mockActor('h2', 'HEALER', { knownActions: ['healing_word'] }),
    mockActor('t1', 'TANK', { hp: 20, maxHp: 100 }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(4, 0), cast: { instanceId: 'x1', interruptible: true, priority: 'HIGH', resolvesAtMs: 500 } }),
  ], { turnBased: true, activeActorId: 'h2' });
  const r3 = rOff.step(makeFrame(135, 0, { allowOffTurnReactions: true }), bOff);
  assert.deepEqual(r3.proposals.map(p => [p.actorId, p.action.skillId]), [['h2', 'heal'], ['s1', 'interrupt']]);
});

test('full 24-seat mixed raid is order-independent and spread/stack respect hazards and walkability', () => {
  const roles = ['TANK', 'HEALER', 'DPS', 'DPS', 'SUPPORT', 'CC'];
  function build(reverse) {
    const raid = new RaidRuntime('r_full', 'm00');
    const indices = Array.from({ length: 24 }, (_, i) => i);
    if (reverse) indices.reverse();
    const actors = [];
    for (const i of indices) {
      const id = 'm' + String(i).padStart(2, '0');
      const sq = Math.floor(i / 6);
      const isHuman = i % 6 === 0;
      raid.join({ actorId: id, peerId: isHuman ? 'peer_' + i : null, role: roles[i % 6], squadIndex: sq });
      actors.push(mockActor(id, roles[i % 6], {
        squadIndex: sq,
        pos: pos(i * 0.1, 0),
        hp: i === 2 || i === 8 ? 30 : 100,
        maxHp: 100,
        knownActions: roles[i % 6] === 'HEALER' ? ['healing_word'] : ['basic_melee'],
      }));
    }
    const boss = mockActor('boss', 'DPS', { isBoss: true, pos: pos(0, 0), hp: 1000, maxHp: 1000 });
    actors.push(boss);
    raid.begin([{ id: 'boss', faction: 'hostile', isBoss: true }]);
    // Block one quadrant with a wall to force fallback spread slots.
    const isWalkable = p => !(p.x > 10 && p.z > 10 && p.x < 16 && p.z < 16);
    const battle = makeMockBattle(actors, { isWalkable });
    const spread = {
      id: 'sp1', sourceId: 'boss', commandId: 'sp1', shape: 'spread',
      origin: pos(0, 0), radiusM: 5, innerM: 0, angleRad: 0, resolvesAtMs: 1000, targetActorIds: [],
    };
    const res = raid.step(makeFrame(100, 100, { telegraphs: [spread] }), battle);
    return { res, isWalkable };
  }

  const fwd = build(false);
  const rev = build(true);
  assert.deepEqual(fwd.res.proposals, rev.res.proposals);
  // 4 human squad leaders get zero proposals; 20 AI seats all get valid spread moves.
  assert.equal(fwd.res.proposals.length, 20);
  for (let i = 0; i < fwd.res.proposals.length; i += 1) {
    const p = fwd.res.proposals[i];
    assert.equal(p.kind, 'move');
    assert.equal(p.action, null);
    assert.equal(fwd.isWalkable(p.destination), true);
    for (let j = 0; j < i; j += 1) {
      const q = fwd.res.proposals[j].destination;
      assert.ok(Math.hypot(p.destination.x - q.x, p.destination.z - q.z) >= 4.5 - 1e-9);
    }
  }

  // Stack origin blocked by hazard shifts AI to a safe point inside stack radius.
  const stackMember = mockActor('a1', 'DPS', { pos: pos(10, 0), controller: 'npc_ai' });
  const stackProps = coordinateRaid({
    frame: makeFrame(100, 100),
    members: [stackMember],
    telegraphs: [
      { id: 'hz', shape: 'circle', origin: pos(0, 0), radiusM: 0.75, innerM: 0, angleRad: 0, resolvesAtMs: 500 },
      { id: 'st', shape: 'stack', origin: pos(0, 0), radiusM: 3, innerM: 0, angleRad: 0, resolvesAtMs: 600 },
    ],
    ready: () => true,
  });
  assert.equal(stackProps.length, 1);
  const dest = stackProps[0].destination;
  const distFromOrigin = Math.hypot(dest.x, dest.z);
  assert.ok(distFromOrigin > 0.75 && distFromOrigin <= 3);
});

test('visibility and constrained-first healer assignment skip hidden targets and save both allies', () => {
  const raid = new RaidRuntime('r_vis', 'h1');
  raid.join({ actorId: 'h1', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 'h2', role: 'HEALER', squadIndex: 1 });
  raid.join({ actorId: 't1', role: 'TANK', squadIndex: 0 });
  raid.join({ actorId: 'd1', role: 'DPS', squadIndex: 1 });
  raid.join({ actorId: 'a1', role: 'DPS', squadIndex: 0 });
  raid.begin([
    { id: 'stealth_foe', faction: 'hostile' },
    { id: 'open_foe', faction: 'hostile' },
  ]);
  raid.order('h1', {
    commandId: 'focus_stealth', targetSquads: [0], stance: 'ENGAGE', flagPos: null, focusTargetId: 'stealth_foe',
  });

  // h2 can ONLY see t1; h1 can see both t1 and d1. Even though h1 < h2, h2 takes t1 and h1 takes d1.
  const canSee = (fromId, toId) => !(fromId === 'h2' && toId === 'd1');
  const battle = makeMockBattle([
    mockActor('h1', 'HEALER', { squadIndex: 0, knownActions: ['healing_word'] }),
    mockActor('h2', 'HEALER', { squadIndex: 1, knownActions: ['healing_word'] }),
    mockActor('t1', 'TANK', { squadIndex: 0, hp: 30, maxHp: 100 }),
    mockActor('d1', 'DPS', { squadIndex: 1, hp: 30, maxHp: 100 }),
    mockActor('a1', 'DPS', { squadIndex: 0, knownActions: ['basic_melee'] }),
    mockActor('stealth_foe', 'DPS', { isStealth: true, pos: pos(2, 0) }),
    mockActor('open_foe', 'DPS', { pos: pos(4, 0) }),
  ], { canSee });

  const res = raid.step(makeFrame(100, 100), battle);
  const byActor = new Map(res.proposals.map(p => [p.actorId, p]));
  assert.deepEqual(byActor.get('h2').action.targetIds, ['t1']);
  assert.deepEqual(byActor.get('h1').action.targetIds, ['d1']);
  // Hidden focusTargetId is skipped in favor of visible open_foe.
  assert.deepEqual(byActor.get('a1').action.targetIds, ['open_foe']);

  // Different floor blocks LOS targeting.
  battle.actors.get('open_foe').floorId = 2;
  battle.actors.get('a1').floorId = 0;
  const res2 = raid.step(makeFrame(200, 100), battle);
  assert.equal(res2.proposals.some(p => p.actorId === 'a1'), false);
});

test('pause, coalesced frame, overlapping dt, stale frame, and repeated decision advance threat and boss once', () => {
  const raid = new RaidRuntime('r_once', 'd1');
  raid.join({ actorId: 'd1', role: 'DPS', squadIndex: 0 });
  raid.join({ actorId: 'lost', role: 'TANK', squadIndex: 0 });
  raid.join({ actorId: 'off', role: 'TANK', squadIndex: 0 });
  const bossUnit = {
    id: 'boss',
    faction: 'hostile',
    isBoss: true,
    raidPhases: [
      {
        phaseId: 'p_time',
        trigger: { elapsedSec: 1 },
        callout: { severity: 'CRITICAL', calloutKey: 'raid.time', targetSquads: [0] },
        telegraph: { id: 'tg_time', shape: 'circle', origin: 'boss', radiusM: 4, resolvesInMs: 2000 },
      },
      {
        phaseId: 'p_hp',
        trigger: { hpRatioLte: 0.5 },
        callout: { severity: 'HIGH', calloutKey: 'raid.hp', targetSquads: [0] },
        telegraph: { id: 'tg_hp', shape: 'ring', origin: 'boss', innerM: 2, outerM: 6, resolvesInMs: 2000 },
      },
    ],
  };
  raid.begin([bossUnit]);
  const table = raid.threat.get('boss');
  const boss = raid.bosses.get('boss');
  table.consume(makeThreatEvent('h0', 'boss', 'lost', 100, 'DPS'));
  table.taunt('off', 0);

  let chooseCalls = 0;
  const origChoose = table.choose.bind(table);
  table.choose = (...args) => { chooseCalls += 1; return origChoose(...args); };
  let bossCalls = 0;
  const origBossStep = boss.step.bind(boss);
  boss.step = (...args) => { bossCalls += 1; return origBossStep(...args); };

  const battle = makeMockBattle([
    mockActor('d1', 'DPS', { pos: pos(20, 0), knownActions: ['basic_melee'] }),
    mockActor('lost', 'TANK', { pos: pos(20, 0), connected: false, knownActions: ['basic_melee'] }),
    mockActor('off', 'TANK', { pos: pos(20, 0), knownActions: ['basic_melee'] }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(0, 0), hp: 100, maxHp: 100 }),
  ]);

  // Paused frame: zero proposals, zero threat/boss advancement.
  const paused = raid.step(makeFrame(1000, 1000, { paused: true }), battle);
  assert.deepEqual(paused.proposals, []);
  assert.deepEqual(paused.callouts, []);
  assert.equal(chooseCalls, 0);
  assert.equal(bossCalls, 0);
  assert.equal(boss.serialize().data.elapsedMs, 0);
  assert.equal(table.score('lost'), 100);

  // Coalesced frame to 1000ms (single decision at boundary 10).
  const first = raid.step(makeFrame(1000, 1000), battle);
  assert.equal(chooseCalls, 1);
  assert.equal(bossCalls, 1);
  assert.equal(boss.serialize().data.elapsedMs, 1000);
  assert.equal(table.score('lost'), 92);
  assert.equal(table.serialize().data.lockMs, 2000);
  assert.deepEqual(first.callouts.map(c => c.telegraphId), ['tg_time']);
  assert.equal(first.proposals.some(p => p.actorId === 'lost'), false);
  assert.equal(first.proposals.find(p => p.actorId === 'd1').action.commandId, 'raid:d1:10');

  // Exact repeated decision at 1000ms: threat and boss do NOT run a second time; proposals match identically.
  const repeat = raid.step(makeFrame(1000, 1000), battle);
  assert.equal(chooseCalls, 1);
  assert.equal(bossCalls, 1);
  assert.equal(boss.serialize().data.elapsedMs, 1000);
  assert.equal(table.score('lost'), 92);
  assert.deepEqual(repeat.callouts, []);
  assert.deepEqual(repeat.telegraphs.map(t => t.id), ['tg_time']);
  assert.deepEqual(repeat.proposals, first.proposals);

  // Stale backward frame is ignored.
  const stale = raid.step(makeFrame(500, 100), battle);
  assert.deepEqual(stale.proposals, []);
  assert.equal(chooseCalls, 1);
  assert.equal(bossCalls, 1);

  // Same simMs with boss HP drop triggers HP phase with dtMs 0 (elapsedMs remains 1000).
  battle.actors.get('boss').hp = 40;
  battle.actors.get('boss').hpRatio = 0.4;
  const hpDrop = raid.step(makeFrame(1000, 1000), battle);
  assert.equal(boss.serialize().data.elapsedMs, 1000);
  assert.deepEqual(hpDrop.callouts.map(c => c.telegraphId), ['tg_hp']);

  // Overlapping dt (1050 with dtMs 100 after 1000) advances only 50ms and does not re-trigger boundary 10.
  const overlap = raid.step(makeFrame(1050, 100), battle);
  assert.equal(boss.serialize().data.elapsedMs, 1050);
  assert.deepEqual(overlap.proposals, []);

  // Coalesced jump 1050 -> 1350 produces one proposal per executable actor at latest boundary 13.
  const coal = raid.step(makeFrame(1350, 300), battle);
  assert.equal(coal.proposals.filter(p => p.actorId === 'd1').length, 1);
  assert.equal(coal.proposals.find(p => p.actorId === 'd1').action.commandId, 'raid:d1:13');

  // Save/restore preserves snapshot shape and resets transient step tracking cleanly.
  const saved = raid.serialize();
  assert.deepEqual(Object.keys(saved).sort(), ['bosses', 'orders', 'roster', 'threat']);
  const restored = new RaidRuntime('r_once', 'd1');
  restored.restore(JSON.parse(JSON.stringify(saved)), [bossUnit]);
  assert.deepEqual(restored.serialize(), saved);
});

test('handoff, attrition, crowd control, and HostRaidEncounter end-to-end integration work cleanly', (t) => {
  const raid = new RaidRuntime('r_handoff', 'p1');
  raid.join({ actorId: 'p1', peerId: 'peer_1', role: 'DPS', squadIndex: 0 });
  raid.begin([{ id: 'boss', faction: 'hostile', isBoss: true }]);
  const battle = makeMockBattle([
    mockActor('p1', 'DPS', { knownActions: ['basic_melee'] }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(3, 0) }),
  ]);

  // Human -> zero proposals.
  assert.deepEqual(raid.step(makeFrame(100, 100), battle).proposals, []);
  // Handoff to npc_ai (without calling raid.refresh() manually) -> emits proposal.
  assert.equal(raid.roster.handoff('p1', 'npc_ai', null).ok, true);
  assert.equal(raid.step(makeFrame(200, 100), battle).proposals.length, 1);
  // Handoff back to human -> zero proposals.
  assert.equal(raid.roster.handoff('p1', 'human', 'peer_1').ok, true);
  assert.deepEqual(raid.step(makeFrame(300, 100), battle).proposals, []);

  // Real HostRaidEncounter with a healer companion and a wounded player.
  const combat = new CombatService({ sessionId: 't20h_host', seed: 't20h_host_1', enforceTurnOrder: false });
  t.after(() => combat.dispose());
  const hero = makeRealUnit('hero', 'party', {
    isPlayer: true,
    classId: 'fighter',
    role: 'TANK',
    hp: 10,
    maxHp: 60,
    initiativeBonus: -10,
    position: pos(0, 0),
  });
  const cleric = makeRealUnit('cleric', 'party', {
    classId: 'cleric',
    role: 'HEALER',
    knownActions: ['healing_word', 'basic_melee'],
    spellSlots: { 1: 2 },
    maxSpellSlots: { 1: 2 },
    initiativeBonus: 40,
    position: pos(2, 0),
  });
  const foe = makeRealUnit('foe', 'hostile', {
    classId: 'fighter',
    hp: 80,
    maxHp: 80,
    initiativeBonus: -20,
    position: pos(6, 0),
  });
  const host = new HostRaidEncounter(
    combat,
    'enc_t20h',
    'hero',
    [{ actorId: 'hero', peerId: 'peer_h' }],
    [cleric],
    1
  );
  t.after(() => host.dispose());
  assert.equal(host.start([hero], [foe]), true);
  const submitted = [];
  const origAction = host.action.bind(host);
  host.action = req => {
    submitted.push(req);
    return origAction(req);
  };
  host.advanceBots();
  assert.equal(submitted.length, 1);
  assert.equal(submitted[0].actorId, 'cleric');
  assert.equal(submitted[0].skillId, 'heal');
  assert.deepEqual(submitted[0].targetIds, ['hero']);

  // Direct decideCompanion remains backward-compatible and rejects stunned actors.
  const stunned = mockActor('st', 'DPS', { conditions: [{ id: 'frozen' }], availableActions: ['attack'] });
  assert.equal(decideCompanion({
    frame: makeFrame(100, 100),
    actor: stunned,
    enemies: [mockActor('boss', 'DPS', { isBoss: true })],
    ready: () => true,
  }).kind, 'idle');

  // Direct classifyEncounterSkill verifies self-only heal is not classified as ally heal.
  const catalog = createEncounterCatalog();
  const secondWind = classifyEncounterSkill(catalog.get('act_second_wind'));
  assert.equal(secondWind.roles.includes('heal'), false);

  // Attrition via leave (without manual refresh) immediately removes seat from proposals.
  raid.roster.handoff('p1', 'npc_ai', null);
  assert.equal(raid.roster.leave('p1').ok, true);
  assert.deepEqual(raid.step(makeFrame(400, 100), battle).proposals, []);
});

test('disengage does not hold rescue slots, shocked blocks reactions, and sequential same-simMs turns keep boss once', () => {
  const catalog = createEncounterCatalog();
  const shocked = combatActor(makeRealUnit('sh1', 'party', {
    classId: 'wizard',
    knownActions: ['counterspell', 'basic_melee'],
    spellSlots: { 3: 1 },
    conditions: [{ id: 'shocked_no_reaction' }],
  }), null);
  const shockedIds = resolveAuthorizedSkills(catalog, shocked).map(s => s.skillId);
  assert.equal(shockedIds.includes('counterspell'), false);
  assert.equal(shockedIds.includes('interrupt'), false);
  assert.equal(shockedIds.includes('basic_melee'), true);

  // Squad 0 healer under DISENGAGE does not claim t1; squad 1 healer rescues t1.
  const raid = new RaidRuntime('r_orders', 'h1');
  raid.join({ actorId: 'h1', role: 'HEALER', squadIndex: 0 });
  raid.join({ actorId: 'h2', role: 'HEALER', squadIndex: 1 });
  raid.join({ actorId: 't1', role: 'TANK', squadIndex: 1 });
  raid.begin([{
    id: 'boss',
    faction: 'hostile',
    isBoss: true,
    raidPhases: [{
      phaseId: 'p1',
      trigger: { elapsedSec: 1 },
      callout: { severity: 'HIGH', calloutKey: 'raid.p1', targetSquads: [0, 1] },
      telegraph: { id: 'tg1', shape: 'circle', origin: 'boss', radiusM: 2, resolvesInMs: 1000 },
    }],
  }]);
  raid.order('h1', {
    commandId: 'retreat_0', targetSquads: [0], stance: 'DISENGAGE', flagPos: pos(30, 0), focusTargetId: null,
  });
  const isWalkable = p => p.x < 25;
  const battle = makeMockBattle([
    mockActor('h1', 'HEALER', { squadIndex: 0, pos: pos(0, 0), knownActions: ['healing_word'] }),
    mockActor('h2', 'HEALER', { squadIndex: 1, pos: pos(0, 0), knownActions: ['healing_word'] }),
    mockActor('t1', 'TANK', { squadIndex: 1, pos: pos(1, 0), hp: 20, maxHp: 100 }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(6, 0) }),
  ], { isWalkable });

  const r1 = raid.step(makeFrame(100, 100), battle);
  // h1's flagPos (30,0) is unwalkable -> idle (omitted without tactics) and never reserves t1.
  assert.equal(r1.proposals.some(p => p.actorId === 'h1'), false);
  assert.deepEqual(r1.proposals.find(p => p.actorId === 'h2').action.targetIds, ['t1']);

  // Two distinct turn-based seats stepping at the same simMs advance boss elapsedMs only once.
  const rTurn = new RaidRuntime('r_seq', 'a1');
  rTurn.join({ actorId: 'a1', role: 'DPS', squadIndex: 0 });
  rTurn.join({ actorId: 'a2', role: 'DPS', squadIndex: 0 });
  rTurn.begin([{
    id: 'boss',
    faction: 'hostile',
    isBoss: true,
    raidPhases: [{
      phaseId: 'p1',
      trigger: { elapsedSec: 1 },
      callout: { severity: 'HIGH', calloutKey: 'raid.p1', targetSquads: [0] },
      telegraph: { id: 'tg1', shape: 'circle', origin: 'boss', radiusM: 2, resolvesInMs: 1000 },
    }],
  }]);
  let turnId = 't1';
  const bTurn = makeMockBattle([
    mockActor('a1', 'DPS', { knownActions: ['basic_melee'] }),
    mockActor('a2', 'DPS', { knownActions: ['basic_melee'] }),
    mockActor('boss', 'DPS', { isBoss: true, pos: pos(4, 0) }),
  ], { turnBased: true, activeActorId: 'a1', combat: { getCurrentTurnId: () => turnId } });
  const t1Res = rTurn.step(makeFrame(0, 100), bTurn);
  bTurn.activeActorId = 'a2';
  turnId = 't2';
  const t2Res = rTurn.step(makeFrame(0, 100), bTurn);
  assert.equal(rTurn.bosses.get('boss').serialize().data.elapsedMs, 100);
  assert.equal(t1Res.proposals[0].action.commandId, 'raid:a1:t:t1');
  assert.equal(t2Res.proposals[0].action.commandId, 'raid:a2:t:t2');
});
