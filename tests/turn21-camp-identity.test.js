import test from 'node:test';
import assert from 'node:assert/strict';

import * as campSimMod from '../src/ai/ecology/CampSimulation.js';
import * as campDutiesMod from '../src/ai/ecology/families/CampDuties.js';
import * as tacticsMod from '../src/ai/ecology/MonsterTactics.js';
import * as parleyMod from '../src/ai/ecology/MonsterParley.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { planCampDuties } from '../src/ai/ecology/families/CampDuties.js';
import { assignRoles, decideMonster } from '../src/ai/ecology/MonsterTactics.js';
import { openParley } from '../src/ai/ecology/MonsterParley.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { appearance, rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { createRolePolicy } from '../src/ai/ecology/RolePolicy.js';
import { compileEvolution } from '../src/ai/ecology/EvolutionRules.js';
import { sampleSocialPose } from '../src/core/creature_motion/SocialPose.js';

const WORLD_ID = 'world_t21v';
const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });
const playersAt = (x = 2, z = 0) => [{ actorId: 'hero', pos: pos(x, z), alive: true }];
const anchor = (id, kind, x = 2, slots = 1, extra = {}) => ({ id, kind, pos: pos(x, 0), slots, ...extra });
const frame = (tick, simMs, dtMs = 50, day = 0, phase = 'morning', patch = {}) => ({
  tick, simMs, dtMs, revision: tick, date: { day, phase }, weather: 'clear', ...patch,
});
const hashRoll = (seed = 's') => key => {
  const text = `${seed}|${key}`;
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0) / 0x100000000;
};
const sight = (sourceId = 'hero', z = 3, simMs = 50, extra = {}) => ({
  kind: 'sight', sourceId, origin: pos(0, z), simMs, strength: 1, occlusion: 0, ...extra,
});
const sound = (sourceId = 'noise', x = 8, simMs = 50, extra = {}) => ({
  kind: 'sound', sourceId, origin: pos(x, 0), simMs, strength: 18, occlusion: 0, ...extra,
});
const ev = (eventId, type, payload, extra = {}) => ({ eventId, type, payload, ...extra });
const roundTrip = value => JSON.parse(JSON.stringify(value));

function makeBoundSpec(base, familyId, biomes, overrides = {}) {
  return {
    ...base,
    biomes: [...biomes],
    family: {
      id: familyId,
      social: 'camp',
      relation: 'hostile',
      ranks: ['common', 'seasoned', 'veteran', 'chief', 'lord'],
      forms: ['base', ...(overrides.extraForms ?? [])],
      regional: {},
      ...(overrides.family ?? {}),
    },
    ...(overrides.spec ?? {}),
  };
}

const lizardSpec = makeBoundSpec(SPECIES.lizardfolk_stalker, 'lizardfolk', ['swamp', 'river']);
const dragonkinSpec = makeBoundSpec(SPECIES.lizardfolk_stalker, 'dragonkin', ['volcanic', 'mountains'], {
  spec: {
    speciesId: 'dragonkin',
    int: 12,
    canParley: true,
    canSignal: true,
    parts: ['arm_l', 'arm_r', 'throat', 'jaw'],
    weaponClasses: ['unarmed', 'shield', 'sword', 'spear', 'axe', 'bow', 'bite'],
    phaseSlots: {
      dawn: ['guard', 'lookout', 'route'],
      morning: ['bask', 'rock', 'shelter'],
      noon: ['bask', 'rock', 'shelter'],
      afternoon: ['patrol', 'route', 'lookout'],
      golden_hour: ['guard', 'lookout', 'route'],
      dusk: ['chat', 'fire', 'shelter'],
      night: ['sleep', 'bed', 'shelter'],
      midnight: ['sleep', 'bed', 'shelter'],
    },
  },
});
const boarSpec = makeBoundSpec(SPECIES.goblin_scavenger, 'boarfolk', ['hills'], {
  extraForms: ['long_tusks'],
  spec: {
    speciesId: 'boarfolk',
    int: 9,
    canParley: true,
    canSignal: true,
    parts: ['arm_l', 'arm_r', 'throat'],
    weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
  },
});
const goblinBound = makeBoundSpec(SPECIES.goblin_scavenger, 'goblin', ['forest', 'hills']);
const silentBound = makeBoundSpec(SPECIES.skeleton_warden, 'skeleton', ['swamp', 'ruin']);
const armlessSpec = makeBoundSpec(SPECIES.mire_slime, 'slime', ['swamp'], {
  spec: { speciesId: 'armless_kin', parts: ['core'], weaponClasses: ['unarmed'], eats: false },
});

function makeActor(actorId, spec, tier, biomeId, opts = {}) {
  const equippedIds = opts.equippedIds ? [...opts.equippedIds].sort() : [];
  const actor = {
    actorId,
    pos: pos(opts.x ?? 0, opts.z ?? 0),
    alive: opts.alive ?? true,
    hpRatio: opts.hpRatio ?? 1,
    role: opts.role ?? (tier >= 3 ? 'SUPPORT' : 'DPS'),
    parts: [...(opts.parts ?? spec.parts)].sort(),
    brokenParts: [...(opts.brokenParts ?? [])].sort(),
    equippedIds,
    availableActions: [...(opts.availableActions ?? spec.availableActions)].sort(),
    ...(opts.domainId !== undefined ? { domainId: opts.domainId } : {}),
    ...(opts.floorId !== undefined ? { floorId: opts.floorId } : {}),
    ...(opts.extra ?? {}),
  };
  const look = appearance(actorId, spec.speciesId, biomeId, tier, opts.morphHash ?? '00000001', equippedIds);
  const record = opts.record ? { actorId, ...opts.record } : null;
  return { actor, look, record };
}

function makeRoster(entries, extra = {}) {
  return {
    actors: entries.map(e => e.actor),
    appearances: entries.map(e => e.look),
    ...(entries.some(e => e.record) ? { records: entries.filter(e => e.record).map(e => e.record) } : {}),
    ...extra,
  };
}

function makeRolePolicy() {
  return createRolePolicy({
    version: 1,
    roles: [
      { id: 'none', legacyRole: 'DPS', minTier: 0, executable: true },
      { id: 'warrior', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_r'] }, executable: true },
      { id: 'tank', legacyRole: 'TANK', minTier: 1, requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['shield'] }, executable: true },
      { id: 'archer', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['bow'] }, executable: true },
      { id: 'assassin', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_r'], weaponClasses: ['dagger'] }, executable: true },
      { id: 'mage', legacyRole: 'CC', minTier: 1, requires: { parts: ['arm_r'], weaponClasses: ['staff'] }, executable: true },
      { id: 'healer', legacyRole: 'HEALER', minTier: 1, requires: { parts: ['arm_r'], weaponClasses: ['staff'] }, executable: true },
    ],
    tags: [
      { id: 'tactician', minTier: 2, requires: { traits: ['group_tactics'] }, executable: true },
      { id: 'commander', minTier: 3, requires: { traits: ['group_tactics'], groupPermit: true, canSignal: true }, executable: true },
    ],
    pools: [
      {
        speciesId: 'boarfolk',
        minTier: 0,
        maxTier: 4,
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r', 'throat'],
          weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
          traits: ['group_tactics'],
          groupPermit: true,
          canSignal: true,
          canParley: true,
          social: ['camp'],
        },
        entries: [
          { roleId: 'archer', weight: 10, minTier: 1 },
          { roleId: 'warrior', weight: 1, minTier: 1 },
          { roleId: 'tank', weight: 1, minTier: 1 },
        ],
        tags: [
          { tagId: 'tactician', chance: 1, minTier: 2 },
          { tagId: 'commander', chance: 1, minTier: 3 },
        ],
        fallback: 'none',
      },
    ],
  });
}

function makeEvolutionRules() {
  return compileEvolution({
    version: 1,
    nodes: [
      { id: 'boar_base', speciesId: 'boarfolk', form: 'base' },
      { id: 'boar_long', speciesId: 'boarfolk', form: 'long_tusks' },
      { id: 'lizard', speciesId: 'lizardfolk_stalker' },
      { id: 'drake', speciesId: 'dragonkin', lookBiomeId: 'volcanic', namingOnly: true },
    ],
    conditions: [
      { id: 'is_t1', source: 'member', path: 'tier', op: 'eq', value: 1, reason: 'requires_t1' },
      {
        id: 'two_defends',
        source: 'member',
        path: 'evidence',
        op: 'evidenceGte',
        value: { kind: 'camp.defended', min: 2, maxAgeDays: 14 },
        reason: 'insufficient_defend_evidence',
      },
      {
        id: 'one_forage',
        source: 'member',
        path: 'evidence',
        op: 'evidenceGte',
        value: { kind: 'forage.confirmed', min: 1, maxAgeDays: 14 },
        reason: 'missing_forage_evidence',
      },
      {
        id: 'one_defend',
        source: 'member',
        path: 'evidence',
        op: 'evidenceGte',
        value: { kind: 'camp.defended', min: 1, maxAgeDays: 14 },
        reason: 'missing_defend_evidence',
      },
    ],
    edges: [
      {
        id: 'boar_trial_long_tusks',
        from: 'boar_base',
        to: 'boar_long',
        trigger: 'day_boundary',
        priority: 10,
        when: { all: ['is_t1', 'two_defends', 'one_forage'] },
        cost: { evidence: [{ kind: 'camp.defended', count: 2 }, { kind: 'forage.confirmed', count: 1 }] },
      },
      {
        id: 'lizard_naming_drake',
        from: 'lizard',
        to: 'drake',
        trigger: 'naming',
        priority: 10,
        when: 'one_defend',
        cost: { evidence: [{ kind: 'camp.defended', count: 1 }], namingPermit: true },
        residency: true,
        targetLookBiomeId: 'volcanic',
      },
    ],
  });
}

function makeResidency(actorId, campId, overrides = {}) {
  return {
    verified: true,
    actorId,
    campId,
    fromSpeciesId: 'lizardfolk_stalker',
    toSpeciesId: 'dragonkin',
    version: 1,
    receiptId: 'rcpt_res_1',
    lookBiomeId: 'volcanic',
    ...overrides,
  };
}

test('export budget stays at zero new named production exports and off-switch preserves legacy parity', () => {
  assert.deepEqual(Object.keys(campSimMod).sort(), ['CampSimulation']);
  assert.deepEqual(Object.keys(campDutiesMod).sort(), ['planCampDuties']);
  assert.deepEqual(Object.keys(tacticsMod).sort(), ['assignRoles', 'buildFoodCandidates', 'decideMonster', 'resolveMonsterSelf']);
  assert.deepEqual(Object.keys(parleyMod).sort(), ['openParley', 'resolveParley']);

  const keysSeen = [];
  const baseRoll = hashRoll('off');
  const roll = k => { keysSeen.push(k); return baseRoll(k); };
  const spawn = {
    regionId: 'r1', campId: 'legacy_camp', biomeId: 'swamp', ring: 'R3',
    capacity: 2, allowedTiers: [0, 1, 3], center: pos(), radiusM: 12,
    anchors: [anchor('fire', 'fire', 1, 4), anchor('lookout', 'lookout', 4, 1), anchor('route', 'route', 6, 1)],
  };
  const sim = new CampSimulation({ roll, species: { goblin_scavenger: goblinBound } });
  const offSpawn = { ...spawn, biomeId: 'forest' };
  sim.mount(offSpawn);
  assert.ok(!keysSeen.some(k => k.includes('role_policy')));

  const saved = sim.serialize().data.camps[0];
  assert.equal(Object.hasOwn(saved, 'selections'), false);
  assert.equal(Object.hasOwn(saved, 'identities'), false);
  assert.deepEqual(Object.keys(saved.actors[0]).sort(), [
    'actorId', 'alive', 'availableActions', 'brokenParts', 'equippedIds', 'hpRatio', 'parts', 'pos', 'role',
  ]);
  assert.deepEqual(Object.keys(saved.appearances[0]).sort(), [
    'actorId', 'appearanceHash', 'biomeId', 'equippedIds', 'morphHash', 'paletteId', 'speciesId', 'tier',
  ]);

  const out = sim.step(frame(1, 200, 200, 0, 'dusk'), playersAt(2));
  assert.deepEqual(Object.keys(out).sort(), ['appearances', 'decisions', 'sounds']);
  assert.deepEqual(Object.keys(out.decisions[0]).sort(), [
    'action', 'actorId', 'anchorId', 'clip', 'destination', 'dialogue', 'kind',
  ]);

  const duties = planCampDuties({
    spec: goblinBound, roster: saved, frame: frame(1, 200, 200, 0, 'morning'),
    anchors: offSpawn.anchors, roll,
  });
  for (const d of duties) {
    assert.deepEqual(Object.keys(d).sort(), ['action', 'actorId', 'anchorId', 'clip', 'duty']);
  }

  const dec = decideMonster(saved.actors[0], { frame: frame(1, 50), ready: () => false });
  assert.deepEqual(Object.keys(dec).sort(), ['action', 'actorId', 'anchorId', 'clip', 'destination', 'dialogue', 'kind']);
});

test('mixed camp: lizardfolk captain and evolved dragonkin share watch, seats, alarm, parley and enforce residency', () => {
  const species = { lizardfolk_stalker: lizardSpec, dragonkin: dragonkinSpec };
  const spawn = {
    regionId: 'r_swamp', campId: 'swamp_post', biomeId: 'swamp', ring: 'R3',
    capacity: 4, allowedTiers: [0, 1, 2, 3], center: pos(), radiusM: 14,
    anchors: [
      anchor('lookout', 'lookout', 4, 1),
      anchor('rock', 'rock', 2, 1),
      anchor('shallows', 'shallows', 3, 1),
      anchor('reeds', 'reeds', 5, 1),
      anchor('route', 'route', 6, 1),
      anchor('bed', 'bed', -2, 2),
      anchor('cmd', 'command', 1, 1),
    ],
  };
  const cap = makeActor('a_cap', lizardSpec, 3, 'swamp', { hpRatio: 0.75, equippedIds: ['spear'] });
  const scout = makeActor('b_scout', lizardSpec, 1, 'swamp', {
    hpRatio: 0.62, brokenParts: ['tail'], equippedIds: ['dagger'],
    record: { memory: { state: 'CURIOUS', suspicion: 18, searchDurationMs: 9000 } },
  });
  const sim = new CampSimulation({ worldId: WORLD_ID, roll: hashRoll('mix'), species });
  sim.mount(spawn, makeRoster([cap, scout], {
    selections: [
      { actorId: 'a_cap', roleId: 'warrior', tags: ['commander'] },
      { actorId: 'b_scout', roleId: 'warrior', tags: [] },
    ],
  }));

  // Without residency proof, evolving lizardfolk to dragonkin in swamp is rejected.
  assert.equal(sim.prepareMemberChange({
    campId: 'swamp_post', actorId: 'b_scout', expectedRevision: 0,
    next: { speciesId: 'dragonkin', partMap: { tail: 'arm_l' } },
  }).reason, 'invalid_residency');

  // Forging biomeId directly is rejected.
  assert.equal(sim.prepareMemberChange({
    campId: 'swamp_post', actorId: 'b_scout', expectedRevision: 0,
    next: { speciesId: 'dragonkin', biomeId: 'volcanic', partMap: { tail: 'arm_l' } },
  }).reason, 'cannot_forge_biome');

  // Invalid residency variants are rejected (wrong actor, camp, source, version, unverified, bad lookBiomeId).
  for (const bad of [
    makeResidency('a_cap', 'swamp_post'),
    makeResidency('b_scout', 'other_camp'),
    makeResidency('b_scout', 'swamp_post', { fromSpeciesId: 'boarfolk' }),
    makeResidency('b_scout', 'swamp_post', { toSpeciesId: 'boarfolk' }),
    makeResidency('b_scout', 'swamp_post', { version: 0 }),
    makeResidency('b_scout', 'swamp_post', { verified: false }),
    makeResidency('b_scout', 'swamp_post', { lookBiomeId: 'swamp' }),
    makeResidency('b_scout', 'swamp_post', { receiptId: '' }),
  ]) {
    const res = sim.prepareMemberChange({
      campId: 'swamp_post', actorId: 'b_scout', expectedRevision: 0,
      next: { speciesId: 'dragonkin', residency: bad, partMap: { tail: 'arm_l' } },
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'invalid_residency');
  }

  // Valid evolution with residency proof and part migration succeeds while keeping biomeId = 'swamp'.
  const prevHash = sim.readMember({ campId: 'swamp_post', actorId: 'b_scout' }).appearanceHash;
  const ticket = sim.prepareMemberChange({
    campId: 'swamp_post', actorId: 'b_scout', expectedRevision: 0, day: 1,
    next: {
      speciesId: 'dragonkin',
      residency: makeResidency('b_scout', 'swamp_post'),
      lookBiomeId: 'volcanic',
      partMap: { tail: 'arm_l' },
      equipmentMap: { dagger: 'dagger' },
      naming: { titleId: 'title_ember_scale', issuerId: 'hero_1', source: 'parley_naming', day: 1 },
    },
  });
  assert.equal(ticket.ok, true);
  assert.equal(sim.readMember({ campId: 'swamp_post', actorId: 'b_scout' }).pendingChange, true);
  assert.equal(sim.readMember({ campId: 'swamp_post', actorId: 'b_scout' }).speciesId, 'lizardfolk_stalker');
  const committed = ticket.commit();
  assert.equal(committed.ok, true);
  assert.equal(committed.revision, 1);

  const snap = sim.readMember({ campId: 'swamp_post', actorId: 'b_scout' });
  assert.equal(snap.speciesId, 'dragonkin');
  assert.equal(snap.biomeId, 'swamp');
  assert.equal(snap.lookBiomeId, 'volcanic');
  assert.equal(snap.hpRatio, 0.62);
  assert.deepEqual(snap.brokenParts, ['arm_l']);
  assert.deepEqual(snap.equippedIds, ['dagger']);
  assert.equal(snap.roleId, 'warrior');
  assert.equal(snap.lastPermanentChangeDay, 1);
  assert.equal(snap.naming.titleId, 'title_ember_scale');
  assert.notEqual(snap.appearanceHash, prevHash);
  assert.equal(snap.pendingChange, false);

  // Saved state preserves memory, un-forged biomeId, and rejects stripped residency on restore.
  const campState = sim.serialize().data.camps[0];
  assert.equal(campState.records.find(r => r.actorId === 'b_scout').memory.suspicion, 18);
  assert.equal(campState.appearances.find(a => a.actorId === 'b_scout').biomeId, 'swamp');
  const badSave = roundTrip(sim.serialize());
  delete badSave.data.camps[0].identities.find(r => r.actorId === 'b_scout').residency;
  assert.throws(() => new CampSimulation({ worldId: WORLD_ID, roll: hashRoll('x'), species }).restore(badSave), RangeError);

  // Watch rotation in planCampDuties alternates between lizardfolk captain and evolved dragonkin.
  const day0Morning = planCampDuties({
    species, roster: campState, frame: frame(1, 100, 50, 0, 'morning'), anchors: spawn.anchors, roll: hashRoll('r'),
  });
  const day0Night = planCampDuties({
    species, roster: campState, frame: frame(2, 200, 50, 0, 'night'), anchors: spawn.anchors, roll: hashRoll('r'),
  });
  assert.equal(day0Morning.length, 2);
  assert.equal(day0Night.length, 2);
  assert.equal(day0Morning.find(d => d.actorId === 'a_cap').duty, 'guard');
  assert.equal(day0Night.find(d => d.actorId === 'b_scout').duty, 'guard');
  // At dusk/night/morning only one member takes the single-slot lookout.
  assert.equal(day0Morning.filter(d => d.anchorId === 'lookout').length, 1);
  // Stripping residency proof excludes dragonkin from planCampDuties without relaxing dragonkin.biomes.
  const strippedRoster = roundTrip(campState);
  delete strippedRoster.identities;
  const strippedPlan = planCampDuties({
    species, roster: strippedRoster, frame: frame(1, 100, 50, 0, 'morning'), anchors: spawn.anchors, roll: hashRoll('r'),
  });
  assert.deepEqual(strippedPlan.map(d => d.actorId), ['a_cap']);

  // Single-slot shared command seat and unique parley leader across mixed species.
  const dualCmdRoster = roundTrip(campState);
  dualCmdRoster.selections = [
    { actorId: 'a_cap', roleId: 'warrior', tags: ['commander'] },
    { actorId: 'b_scout', roleId: 'warrior', tags: ['commander'] },
  ];
  const third = makeActor('c_guard', lizardSpec, 0, 'swamp');
  dualCmdRoster.actors.push(third.actor);
  dualCmdRoster.appearances.push(third.look);
  // Day 1 morning: (1*2+0)%3 = 2 -> c_guard on watch; a_cap (T3) beats b_scout (T1) for single command seat.
  const dualPlan = planCampDuties({
    species, roster: dualCmdRoster, frame: frame(3, 300, 50, 1, 'morning'), anchors: spawn.anchors, roll: hashRoll('r'),
  });
  assert.equal(dualPlan.filter(d => d.anchorId === 'cmd').length, 1);
  assert.equal(dualPlan.find(d => d.actorId === 'a_cap').duty, 'command');
  assert.notEqual(dualPlan.find(d => d.actorId === 'b_scout').duty, 'command');

  // Shared single food item arbitration across mixed species (1 winner only).
  const foodSim = new CampSimulation({ worldId: WORLD_ID, roll: hashRoll('food'), species });
  const foodSpawn = { ...spawn, campId: 'swamp_food', anchors: [anchor('meat', 'food', 2, 1), anchor('fire', 'fire', 5, 2)] };
  const f1 = makeActor('a_liz', lizardSpec, 1, 'swamp', { x: 1, record: { hungry: true, int: 8 } });
  const f2 = makeActor('b_drk', dragonkinSpec, 1, 'swamp', { x: 1, record: { hungry: true, int: 8 } });
  foodSim.mount(foodSpawn, makeRoster([f1, f2], {
    identities: [{ actorId: 'b_drk', revision: 1, residency: makeResidency('b_drk', 'swamp_food'), lookBiomeId: 'volcanic' }],
  }));
  // Step on day 0 morning (a_liz on watch), so add c_watch on index 0 to keep both a_liz & b_drk off watch.
  const f0 = makeActor('0_watch', lizardSpec, 0, 'swamp', { x: 0, record: { hungry: false } });
  const foodSim2 = new CampSimulation({ worldId: WORLD_ID, roll: hashRoll('food2'), species });
  foodSim2.mount(foodSpawn, makeRoster([f0, f1, f2], {
    identities: [{ actorId: 'b_drk', revision: 1, residency: makeResidency('b_drk', 'swamp_food'), lookBiomeId: 'volcanic' }],
  }));
  const foodOut = foodSim2.step(frame(1, 200, 200, 0, 'morning'), playersAt(2));
  assert.equal(foodOut.decisions.filter(d => d.anchorId === 'meat').length, 1);
});

test('orthogonal roles: selections bind by actorId, commander dispatches only on command seat, broken-arm archer avoids melee', () => {
  const policy = makeRolePolicy();
  const species = { boarfolk: boarSpec, skeleton_warden: silentBound };
  const spawn = {
    regionId: 'r_hills', campId: 'boar_hold', biomeId: 'hills', ring: 'R3',
    capacity: 3, allowedTiers: [1, 3], center: pos(), radiusM: 15,
    anchors: [
      anchor('lookout', 'lookout', 5, 1),
      anchor('cmd', 'command', 1, 1),
      anchor('cover', 'cover', 3, 2),
      anchor('route', 'route', 6, 2),
    ],
  };

  // rollCamp inside CampSimulation with rolePolicy populates selections and isolates RNG keys.
  const seenKeys = [];
  const baseRoll = hashRoll('boar');
  const autoSim = new CampSimulation({
    worldId: WORLD_ID,
    roll: k => { seenKeys.push(k); return baseRoll(k); },
    species: { boarfolk: boarSpec },
    rolePolicy: policy,
    capabilitiesFor: () => ({ traits: ['group_tactics'], groupPermit: true }),
  });
  autoSim.mount({ ...spawn, capacity: 4, allowedTiers: [0, 1, 2, 3] });
  assert.ok(seenKeys.some(k => k.includes('role_policy')));
  assert.equal(autoSim.serialize().data.camps[0].selections.length, 4);

  // Shuffled roster.selections bind strictly by actorId.
  const a0 = makeActor('b0', boarSpec, 1, 'hills');
  const a1 = makeActor('b1', boarSpec, 3, 'hills', { equippedIds: ['bow'] });
  const a2 = makeActor('b2', boarSpec, 1, 'hills');
  const selsOrdered = [
    { actorId: 'b0', roleId: 'warrior', tags: [] },
    { actorId: 'b1', roleId: 'archer', tags: ['commander', 'tactician'] },
    { actorId: 'b2', roleId: 'tank', tags: [] },
  ];
  let hearNoise = false;
  const runCmdSim = (sels, anchors = spawn.anchors) => {
    const s = new CampSimulation({
      worldId: WORLD_ID, roll: hashRoll('cmd'), species,
      observe: id => (hearNoise && id === 'b1' ? [sound('step', 9, 2500)] : []),
    });
    s.mount({ ...spawn, anchors }, makeRoster([a0, a1, a2], { selections: sels }));
    return s;
  };
  const sA = runCmdSim(selsOrdered);
  const sB = runCmdSim([...selsOrdered].reverse());
  const rA = sA.step(frame(1, 200, 200, 0, 'morning'), playersAt(2));
  const rB = sB.step(frame(1, 200, 200, 0, 'morning'), playersAt(2));
  assert.deepEqual(rA, rB);
  // Day 0 morning: b0 on watch -> b1 (commander) takes command seat.
  assert.equal(rA.decisions.find(d => d.actorId === 'b1').anchorId, 'cmd');

  // With sound while on command seat, b1 dispatches a scout.
  hearNoise = true;
  const disp = sA.step(frame(2, 2500, 2300, 0, 'morning'), playersAt(2));
  assert.equal(disp.decisions.find(d => d.actorId === 'b1').duty, 'dispatch');

  // Without a command seat anchor, b1 cannot dispatch even with commander tag.
  hearNoise = false;
  const noCmdSim = runCmdSim(selsOrdered, spawn.anchors.filter(a => a.kind !== 'command'));
  noCmdSim.step(frame(1, 200, 200, 0, 'morning'), playersAt(2));
  hearNoise = true;
  const noCmdOut = noCmdSim.step(frame(2, 2500, 2300, 0, 'morning'), playersAt(2));
  assert.notEqual(noCmdOut.decisions.find(d => d.actorId === 'b1').duty, 'dispatch');

  // When b1 rotates onto watch (day 0 night: (0*2+1)%3 = 1), b1 loses command seat and cannot dispatch, keeping roleId/tags.
  hearNoise = false;
  const shiftSim = runCmdSim(selsOrdered);
  const shiftOut = shiftSim.step(frame(1, 200, 200, 0, 'night'), playersAt(2));
  assert.equal(shiftOut.decisions.find(d => d.actorId === 'b1').anchorId, 'lookout');
  assert.deepEqual(shiftSim.readMember({ campId: 'boar_hold', actorId: 'b1' }).tags, ['commander', 'tactician']);
  assert.equal(shiftSim.readMember({ campId: 'boar_hold', actorId: 'b1' }).roleId, 'archer');
  hearNoise = true;
  const offSeatOut = shiftSim.step(frame(2, 2500, 2300, 0, 'night'), playersAt(2));
  assert.notEqual(offSeatOut.decisions.find(d => d.actorId === 'b1').duty, 'dispatch');
  hearNoise = false;

  // Commander tag does not grant parley without canParley.
  const muteChief = makeActor('sk0', silentBound, 3, 'swamp', { record: { int: 14 } });
  const muteSim = new CampSimulation({
    worldId: WORLD_ID, roll: hashRoll('m'), species,
    observe: () => [sight('hero', 2, 2500)],
  });
  muteSim.mount(
    { ...spawn, campId: 'sk_camp', biomeId: 'swamp', capacity: 1, allowedTiers: [3] },
    makeRoster([muteChief], { selections: [{ actorId: 'sk0', roleId: 'warrior', tags: ['commander'] }] }),
  );
  const muteOut = muteSim.step(frame(1, 2500, 2500, 0, 'morning'), playersAt(2));
  assert.notEqual(muteOut.decisions[0].kind, 'talk');

  // assignRoles honors orthogonal selections without mutating legacy DPS semantics.
  const assigned = assignRoles(
    [a0.actor, a1.actor, a2.actor, makeActor('b3', boarSpec, 1, 'hills').actor],
    [],
    [...selsOrdered, { actorId: 'b3', roleId: 'mage', tags: [] }],
  );
  assert.equal(assigned.b1, 'cover');
  assert.equal(assigned.b2, 'pin');
  assert.equal(assigned.b3, 'sapper');

  // Broken-arm archer cannot fire bow and does not charge into melee target position.
  const hurtArcher = {
    ...a1.actor,
    brokenParts: ['arm_r'],
    equippedIds: ['bow'],
    weaponClasses: ['bow'],
  };
  const archerDec = decideMonster(hurtArcher, {
    frame: frame(1, 50),
    target: { actorId: 'hero', pos: pos(10, 0) },
    role: 'cover',
    selection: { actorId: 'b1', roleId: 'archer', tags: ['tactician'] },
    positions: { cover: pos(-4, 0) },
    ready: () => true,
  });
  assert.equal(archerDec.action, null);
  assert.deepEqual(archerDec.destination, pos(-4, 0));

  const trappedArcher = decideMonster(hurtArcher, {
    frame: frame(1, 50),
    target: { actorId: 'hero', pos: pos(10, 0) },
    role: 'cover',
    selection: { actorId: 'b1', roleId: 'archer', tags: [] },
    ready: () => true,
  });
  assert.equal(trappedArcher.kind, 'idle');
  assert.equal(trappedArcher.action, null);
});

test('prepareMemberChange tickets: lock, rollback, idempotency, unmount, restore, domain, death, migration and getter traps', () => {
  const species = { lizardfolk_stalker: lizardSpec, dragonkin: dragonkinSpec, armless_kin: armlessSpec, boarfolk: boarSpec };
  const spawn = {
    regionId: 'r1', campId: 'c1', biomeId: 'swamp', ring: 'R3',
    capacity: 4, allowedTiers: [0, 1, 2, 3, 4], center: pos(), radiusM: 12,
    anchors: [anchor('fire', 'fire', 1, 4)],
    domainId: 1, floorId: 0,
  };
  const m1 = makeActor('m1', lizardSpec, 1, 'swamp', { equippedIds: ['sword'], brokenParts: ['tail'], domainId: 1, floorId: 0 });
  const m2 = makeActor('m2', lizardSpec, 3, 'swamp');
  const m3 = makeActor('m3', dragonkinSpec, 4, 'volcanic', { alive: false, hpRatio: 0 });
  const sim = new CampSimulation({ worldId: WORLD_ID, roll: hashRoll('tkt'), species });
  sim.mount(spawn, makeRoster([m1, m2]));

  // Snapshot is deeply frozen.
  const snap0 = sim.readMember({ campId: 'c1', actorId: 'm1' });
  assert.equal(Object.isFrozen(snap0), true);
  assert.throws(() => { snap0.revision = 99; }, TypeError);

  // Getter traps, functions, thenables, dangerous keys rejected without invoking getters.
  let getterHit = false;
  const trapReq = { campId: 'c1', actorId: 'm1', expectedRevision: 0 };
  Object.defineProperty(trapReq, 'next', { enumerable: true, get() { getterHit = true; return {}; } });
  assert.equal(sim.prepareMemberChange(trapReq).reason, 'invalid_request');
  assert.equal(getterHit, false);

  const trapNext = {};
  Object.defineProperty(trapNext, 'form', { enumerable: true, get() { getterHit = true; return 'base'; } });
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, next: trapNext }).reason, 'invalid_next');
  assert.equal(getterHit, false);
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, next: { then() {} } }).reason, 'invalid_next');
  const protoNext = JSON.parse('{"__proto__":{"polluted":true},"form":"base"}');
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, next: protoNext }).reason, 'invalid_next');
  const readTrap = { campId: 'c1' };
  Object.defineProperty(readTrap, 'actorId', { enumerable: true, get() { getterHit = true; return 'm1'; } });
  assert.equal(sim.readMember(readTrap), null);
  assert.equal(getterHit, false);
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, expectedDomainId: 9, next: { roleId: 'warrior' } }).reason, 'domain_mismatch');
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, expectedFloorId: 2, next: { roleId: 'warrior' } }).reason, 'floor_mismatch');

  // Broken part & equipment & footprint & tuple & naming & slot & revision rejections.
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 1, next: { roleId: 'warrior' } }).reason, 'revision_mismatch');
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, expectedWorldId: 'other', next: { roleId: 'warrior' } }).reason, 'world_mismatch');
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0,
    next: { speciesId: 'dragonkin', residency: makeResidency('m1', 'c1') },
  }).reason, 'incomplete_part_migration');
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0,
    next: { speciesId: 'dragonkin', residency: makeResidency('m1', 'c1'), partMap: { tail: 'arm_l' }, equippedIds: ['sword', 'sword'] },
  }).reason, 'duplicate_equipment');
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0,
    next: { speciesId: 'dragonkin', residency: makeResidency('m1', 'c1'), partMap: { tail: 'arm_l' }, equipmentMap: {} },
  }).reason, 'incomplete_equipment_migration');
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0,
    next: { speciesId: 'armless_kin', partMap: { tail: 'core' } },
  }).reason, 'incomplete_equipment_migration');
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0,
    next: { speciesId: 'dragonkin', residency: makeResidency('m1', 'c1'), partMap: { tail: 'arm_l' }, footprintOk: false },
  }).reason, 'unsafe_footprint');
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0,
    next: { speciesId: 'dragonkin', residency: makeResidency('m1', 'c1'), partMap: { tail: 'arm_l' }, targetLook: { familyId: 'wrong', rank: 'seasoned', specialty: null, form: 'base', regional: null } },
  }).reason, 'invalid_target_tuple');
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0,
    next: { naming: { titleId: 't', issuerId: 'h', source: 'p', permitToken: 'secret' } },
  }).reason, 'invalid_naming');
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, next: { tier: 3 } }).reason, 'tier_slot_occupied');
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, next: { hpRatio: 0.5 } }).reason, 'cannot_reset_hp');
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, next: { actorId: 'm9' } }).reason, 'cannot_change_actor_id');

  // Lock prevents concurrent prepare; rollback before commit releases lock; commit after rollback fails.
  const payload = { speciesId: 'dragonkin', residency: makeResidency('m1', 'c1'), partMap: { tail: 'arm_l' }, consumeEvidenceIds: ['ev_1'], roleId: 'warrior', tags: [] };
  const t0 = sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, day: 2, next: payload });
  assert.equal(t0.ok, true);
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 0, next: { roleId: 'warrior' } }).reason, 'member_locked');
  payload.speciesId = 'boarfolk'; // mutating caller object cannot tamper with ticket
  assert.equal(t0.rollback().ok, true);
  assert.equal(t0.rollback().noop, true);
  assert.equal(t0.commit().reason, 'ticket_rolled_back');

  // Commit then rollback restores exact state including absence of selections/identities.
  const beforeCommit = roundTrip(sim.serialize());
  const t1 = sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0, day: 2,
    next: { speciesId: 'dragonkin', residency: makeResidency('m1', 'c1'), partMap: { tail: 'arm_l' }, consumeEvidenceIds: ['ev_1'], roleId: 'warrior', tags: [] },
  });
  assert.equal(t1.commit().ok, true);
  assert.equal(t1.commit().reason, 'ticket_consumed');
  assert.equal(t1.rollback().ok, true);
  assert.equal(t1.rollback().noop, true);
  assert.deepEqual(sim.serialize(), beforeCommit);

  // Daily change limit & evidence reuse rejection across unmount/remount round-trip.
  const t2 = sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 0, day: 2,
    next: { speciesId: 'dragonkin', residency: makeResidency('m1', 'c1'), partMap: { tail: 'arm_l' }, consumeEvidenceIds: ['ev_1'], roleId: 'warrior', tags: [] },
  });
  assert.equal(t2.commit().ok, true);
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 1, day: 2, next: { tier: 2 },
  }).reason, 'daily_change_limit');
  assert.equal(sim.prepareMemberChange({
    campId: 'c1', actorId: 'm1', expectedRevision: 1, day: 3, next: { consumeEvidenceIds: ['ev_1'] },
  }).reason, 'evidence_already_used');

  // Unmount invalidates in-flight ticket even after remount; identity persists and lock clears on remount.
  const tStale = sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 1, day: 3, next: { tier: 2 } });
  const unmounted = sim.unmount('c1');
  assert.equal(sim.readMember({ campId: 'c1', actorId: 'm1' }), null);
  assert.equal(tStale.commit().reason, 'camp_unmounted');
  sim.mount(spawn, unmounted);
  const tStale2 = sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 1, day: 3, next: { tier: 2 } });
  const unmounted2 = sim.unmount('c1');
  sim.mount(spawn, unmounted2);
  assert.equal(tStale2.commit().reason, 'camp_unmounted');
  assert.equal(sim.readMember({ campId: 'c1', actorId: 'm1' }).revision, 1);
  assert.equal(sim.readMember({ campId: 'c1', actorId: 'm1' }).pendingChange, false);
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 1, day: 2, next: { tier: 2 } }).reason, 'daily_change_limit');

  // Superseding commit blocks stale rollback.
  const tA = sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 1, day: 3, next: { tier: 2 } });
  assert.equal(tA.commit().ok, true);
  const tB = sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 2, day: 4, next: { roleId: 'warrior', tags: [] } });
  assert.equal(tB.commit().ok, true);
  assert.equal(tA.rollback().reason, 'revision_superseded');

  // Death and restore invalidate prepared tickets; dead actor cannot be changed/resurrected.
  const tDeath = sim.prepareMemberChange({ campId: 'c1', actorId: 'm2', expectedRevision: 0, day: 4, next: { roleId: 'warrior' } });
  sim.consume(ev('kill_m2', 'combat.death', { targetId: 'm2', simMs: 100 }));
  assert.equal(tDeath.commit().reason, 'actor_dead');
  assert.equal(sim.prepareMemberChange({ campId: 'c1', actorId: 'm2', expectedRevision: 0, next: { alive: true } }).reason, 'actor_dead');

  const tRestore = sim.prepareMemberChange({ campId: 'c1', actorId: 'm1', expectedRevision: 3, day: 5, next: { roleId: 'warrior' } });
  sim.restore(sim.serialize());
  assert.equal(tRestore.commit().reason, 'session_reset');

  // Dead T4 lord stays claimed; cannot evolve into T4 of already-claimed species.
  const lordSim = new CampSimulation({ worldId: WORLD_ID, roll: hashRoll('lord'), species });
  lordSim.mount(
    { ...spawn, campId: 'volc', biomeId: 'volcanic' },
    makeRoster([m3, makeActor('challenger', dragonkinSpec, 2, 'volcanic')]),
  );
  assert.equal(lordSim.prepareMemberChange({
    campId: 'volc', actorId: 'challenger', expectedRevision: 0, next: { tier: 4 },
  }).reason, 'lord_already_claimed');
});

test('day boundary: verified evidence recording, evolution runs before promoteSurvivors, rejection preserves evidence', () => {
  const rules = makeEvolutionRules();
  const policy = makeRolePolicy();
  const species = { boarfolk: boarSpec };
  const spawn = {
    regionId: 'r_h', campId: 'boar_den', biomeId: 'hills', ring: 'R3',
    capacity: 6, allowedTiers: [1, 2], center: pos(), radiusM: 12,
    anchors: [anchor('fire', 'fire', 1, 6)],
  };
  const b0 = makeActor('b0', boarSpec, 1, 'hills');
  const b1 = makeActor('b1', boarSpec, 1, 'hills');
  const b2 = makeActor('b2', boarSpec, 1, 'hills');
  const baseRoster = () => makeRoster([b0, b1, b2], {
    lastDay: 1,
    selections: [
      { actorId: 'b0', roleId: 'archer', tags: [] },
      { actorId: 'b1', roleId: 'warrior', tags: [] },
      { actorId: 'b2', roleId: 'tank', tags: [] },
    ],
    identities: [
      { actorId: 'b0', revision: 0, form: 'base' },
      { actorId: 'b1', revision: 0, form: 'base' },
      { actorId: 'b2', revision: 0, form: 'base' },
    ],
  });

  const observed = [];
  let mode = 'approve';
  const makeSim = (withHook = true) => new CampSimulation({
    worldId: WORLD_ID,
    roll: hashRoll('evo'),
    species,
    rolePolicy: policy,
    evolutionRules: rules,
    onDayBoundary: withHook ? ctx => {
      observed.push({ day: ctx.day, b0: ctx.members.find(m => m.actorId === 'b0'), candidates: ctx.candidates });
      const b0Cand = ctx.candidates.find(c => c.actorId === 'b0');
      if (!b0Cand) return null;
      const evIds = b0Cand.candidates[0].matchedEvidence.flatMap(entry => entry.evidenceIds.slice(0, entry.required));
      if (mode === 'approve') {
        const t = ctx.prepareMemberChange({
          campId: ctx.campId, actorId: 'b0', expectedRevision: ctx.readMember({ campId: ctx.campId, actorId: 'b0' }).revision,
          day: ctx.day,
          next: { form: 'long_tusks', consumeEvidenceIds: evIds, consumeSurvivalWins: 2 },
        });
        assert.equal(t.ok, true);
        assert.equal(t.commit().ok, true);
        return null;
      }
      if (mode === 'reject_hold') {
        const t = ctx.prepareMemberChange({
          campId: ctx.campId, actorId: 'b0', expectedRevision: 0, day: ctx.day,
          next: { form: 'long_tusks', consumeEvidenceIds: evIds },
        });
        assert.equal(t.commit().ok, true);
        assert.equal(t.rollback().ok, true);
        return { holdActorIds: ['b0'] };
      }
      return null;
    } : null,
  });

  const seedEvidence = sim => {
    // Valid defense 1 for b0 & b1 (b2 did NOT participate).
    sim.consume(ev('defended/1/boar_den', 'camp.defended', { campId: 'boar_den', epoch: 1, survivorIds: ['b0', 'b1'], commandId: 'cmd_d1', day: 1 }, { worldId: WORLD_ID }));
    // Duplicate eventId and duplicate commandId/epoch must be ignored.
    sim.consume(ev('defended/1/boar_den', 'camp.defended', { campId: 'boar_den', epoch: 1, survivorIds: ['b0', 'b1'], day: 1 }, { worldId: WORLD_ID }));
    sim.consume(ev('dup_cmd_d1', 'camp.defended', { campId: 'boar_den', epoch: 99, survivorIds: ['b0'], commandId: 'cmd_d1', day: 1 }, { worldId: WORLD_ID }));
    // Missing survivorIds, guest authority, wrong worldId, unverified, missing epoch give 0 evolution evidence.
    sim.consume(ev('no_surv', 'camp.defended', { campId: 'boar_den', epoch: 2, day: 1 }, { worldId: WORLD_ID }));
    sim.consume(ev('guest_d', 'camp.defended', { campId: 'boar_den', epoch: 3, survivorIds: ['b0'], day: 1 }, { authority: 'guest', worldId: WORLD_ID }));
    sim.consume(ev('wrong_w', 'camp.defended', { campId: 'boar_den', epoch: 4, survivorIds: ['b0'], day: 1 }, { worldId: 'other' }));
    sim.consume(ev('unver', 'camp.defended', { campId: 'boar_den', epoch: 5, survivorIds: ['b0'], verified: false, day: 1 }, { worldId: WORLD_ID }));
    sim.consume(ev('no_epoch', 'camp.defended', { campId: 'boar_den', survivorIds: ['b0'], day: 1 }, { worldId: WORLD_ID }));
    // Valid defense 2 for b0 & b1.
    sim.consume(ev('defended/2/boar_den', 'camp.defended', { campId: 'boar_den', epoch: 2, survivorIds: ['b0', 'b1'], commandId: 'cmd_d2', day: 1 }, { worldId: WORLD_ID }));
    // Rejected / guest / cross-world forage feedback gives 0 evidence.
    assert.equal(sim.applyForageFeedback({ actorId: 'b0', siteKey: 'site:bush1', commandId: 'f_bad', ok: false, reason: 'depleted', worldId: WORLD_ID, day: 1 }), true);
    assert.equal(sim.applyForageFeedback({ actorId: 'b0', siteKey: 'site:bush1', commandId: 'f_guest', ok: true, authority: 'guest', worldId: WORLD_ID, day: 1 }), false);
    assert.equal(sim.applyForageFeedback({ actorId: 'b0', siteKey: 'site:bush1', commandId: 'f_other', ok: true, worldId: 'other', day: 1 }), false);
    // Confirmed forage feedback for b0 (and duplicate commandId rejected by dedupe).
    assert.equal(sim.applyForageFeedback({ actorId: 'b0', siteKey: 'site:bush1', commandId: 'f_1', receiptId: 'r_f1', ok: true, worldId: WORLD_ID, day: 1 }), true);
    assert.equal(sim.applyForageFeedback({ actorId: 'b0', siteKey: 'site:bush1', commandId: 'f_1', receiptId: 'r_f1', ok: true, worldId: WORLD_ID, day: 1 }), true);
  };

  // Give b0 extra 2 wins via 2 more verified defenses on day 1 to verify leftover wins promote only on day 3.
  const sim1 = makeSim(true);
  sim1.mount(spawn, baseRoster());
  seedEvidence(sim1);
  assert.equal(sim1.readMember({ campId: 'boar_den', actorId: 'b0' }).evidence.length, 3);
  assert.equal(sim1.readMember({ campId: 'boar_den', actorId: 'b1' }).evidence.length, 2);
  assert.equal(sim1.readMember({ campId: 'boar_den', actorId: 'b2' }).evidence.length, 0);
  sim1.consume(ev('defended/3/boar_den', 'camp.defended', { campId: 'boar_den', epoch: 3, survivorIds: ['b0'], commandId: 'cmd_d3', day: 1 }, { worldId: WORLD_ID }));
  sim1.consume(ev('defended/4/boar_den', 'camp.defended', { campId: 'boar_den', epoch: 4, survivorIds: ['b0'], commandId: 'cmd_d4', day: 1 }, { worldId: WORLD_ID }));
  const b0WinsBefore = sim1.readMember({ campId: 'boar_den', actorId: 'b0' }).survivalWins;

  sim1.step(frame(1, 200, 200, 2, 'dawn'), playersAt(2));
  assert.equal(observed.length, 1);
  assert.equal(observed[0].b0.tier, 1);
  assert.equal(observed[0].b0.survivalWins, b0WinsBefore);
  assert.equal(observed[0].b0.evidence.length, 5);
  assert.equal(observed[0].candidates.length, 1);
  assert.equal(observed[0].candidates[0].actorId, 'b0');

  const b0After = sim1.readMember({ campId: 'boar_den', actorId: 'b0' });
  const b1After = sim1.readMember({ campId: 'boar_den', actorId: 'b1' });
  const b2After = sim1.readMember({ campId: 'boar_den', actorId: 'b2' });
  assert.equal(b0After.form, 'long_tusks');
  assert.equal(b0After.tier, 1);
  assert.equal(b0After.revision, 1);
  assert.equal(b0After.survivalWins, b0WinsBefore - 2); // cannot also promote on day 2 despite leftover wins
  assert.equal(b0After.usedEvidenceIds.length, 3);
  assert.equal(b0After.evidence.length, 2);
  assert.equal(b1After.tier, 2);
  assert.equal(b1After.revision, 1);
  assert.equal(b1After.roleId, 'warrior');
  assert.equal(b1After.evidence.length, 2); // ordinary promotion never deletes evolution evidence
  assert.equal(b2After.tier, 1);

  // Repeating same day / same tick does not re-run day boundary or double promote.
  sim1.step(frame(1, 200, 200, 2, 'dawn'), playersAt(2));
  sim1.step(frame(2, 400, 200, 2, 'morning'), playersAt(2));
  assert.equal(observed.length, 1);

  // On day 3, b0's leftover 2 wins promote it to T2 while retaining form = 'long_tusks' and roleId = 'archer'.
  sim1.step(frame(3, 600, 200, 3, 'dawn'), playersAt(2));
  const b0Day3 = sim1.readMember({ campId: 'boar_den', actorId: 'b0' });
  assert.equal(b0Day3.tier, 2);
  assert.equal(b0Day3.form, 'long_tusks');
  assert.equal(b0Day3.roleId, 'archer');
  assert.equal(b0Day3.revision, 2);

  // Case 2: Rejection + hold preserves evidence and leaves b0 at T1 base.
  observed.length = 0;
  mode = 'reject_hold';
  const sim2 = makeSim(true);
  sim2.mount(spawn, baseRoster());
  seedEvidence(sim2);
  sim2.step(frame(1, 200, 200, 2, 'dawn'), playersAt(2));
  const b0Held = sim2.readMember({ campId: 'boar_den', actorId: 'b0' });
  assert.equal(b0Held.form, 'base');
  assert.equal(b0Held.tier, 1);
  assert.equal(b0Held.revision, 0);
  assert.equal(b0Held.evidence.length, 3);
  assert.equal(b0Held.usedEvidenceIds.length, 0);
  assert.equal(b0Held.survivalWins, b0WinsBefore - 2);

  // Case 3: Distinct forage commands on same siteKey remain distinct evidence rows, and without onDayBoundary
  // ordinary promotion does not preempt an eligible day_boundary evolution candidate.
  const sim3 = makeSim(false);
  sim3.mount(spawn, baseRoster());
  seedEvidence(sim3);
  sim3.step(frame(1, 200, 200, 2, 'dawn'), playersAt(2));
  const b0NoHook = sim3.readMember({ campId: 'boar_den', actorId: 'b0' });
  assert.equal(b0NoHook.tier, 1);
  assert.equal(b0NoHook.evidence.length, 3);
  assert.equal(sim3.readMember({ campId: 'boar_den', actorId: 'b1' }).tier, 2);
  assert.equal(sim3.applyForageFeedback({ actorId: 'b0', siteKey: 'site:bush1', commandId: 'f_a', ok: true, worldId: WORLD_ID, day: 2 }), true);
  assert.equal(sim3.applyForageFeedback({ actorId: 'b0', siteKey: 'site:bush1', commandId: 'f_b', ok: true, worldId: WORLD_ID, day: 2 }), true);
  assert.equal(sim3.readMember({ campId: 'boar_den', actorId: 'b0' }).evidence.length, 5);
});

test('cues: chat speaker/listener without roar, persistence across frames, pause, interrupt, and non-serialization', () => {
  const spawn = {
    regionId: 'r_f', campId: 'gob_fire', biomeId: 'forest', ring: 'R2',
    capacity: 4, allowedTiers: [0], center: pos(), radiusM: 12,
    anchors: [anchor('fire', 'fire', 1, 4), anchor('lookout', 'lookout', 5, 1)],
  };
  let alert = false;
  const sim = new CampSimulation({
    worldId: WORLD_ID,
    roll: hashRoll('chat'),
    species: { goblin_scavenger: goblinBound },
    cues: true,
    observe: () => (alert ? [sight('hero', 2, 1000)] : []),
  });
  sim.mount(spawn, makeRoster([
    makeActor('g0', goblinBound, 0, 'forest'),
    makeActor('g1', goblinBound, 0, 'forest'),
    makeActor('g2', goblinBound, 0, 'forest'),
  ]));

  // g0 is on watch; g1 and g2 chat around fire at dusk.
  const t1 = sim.step(frame(1, 200, 200, 0, 'dusk'), playersAt(2));
  const g1 = t1.decisions.find(d => d.actorId === 'g1');
  const g2 = t1.decisions.find(d => d.actorId === 'g2');
  assert.equal(g1.clip, 'idle');
  assert.equal(g2.clip, 'idle');
  assert.equal(g1.activity, 'chat');
  assert.equal(g2.activity, 'chat');
  assert.equal(g1.cue.primitive, 'speak');
  assert.equal(g1.cue.socialRole, 'speaker');
  assert.equal(g1.cue.targetId, 'g2');
  assert.equal(g1.cue.anchorId, 'fire');
  assert.equal(g1.cue.phase, 'enter');
  assert.equal(g2.cue.primitive, 'nod');
  assert.equal(g2.cue.socialRole, 'listener');
  assert.equal(g2.cue.targetId, 'g1');
  assert.equal(g1.cue.sourceId, g2.cue.sourceId);

  // Serialized save never stores cues.
  const serializedText = JSON.stringify(sim.serialize());
  assert.equal(serializedText.includes('startSimMs'), false);
  assert.equal(serializedText.includes('socialRole'), false);

  // Next frame preserves exact startSimMs and moves phase to hold.
  const t2 = sim.step(frame(2, 600, 400, 0, 'dusk'), playersAt(2));
  const g1b = t2.decisions.find(d => d.actorId === 'g1');
  assert.equal(g1b.cue.sourceId, g1.cue.sourceId);
  assert.equal(g1b.cue.startSimMs, g1.cue.startSimMs);
  assert.equal(g1b.cue.phase, 'hold');

  // Pause does not advance or emit.
  const paused = sim.step(frame(3, 800, 200, 0, 'dusk', { paused: true }), playersAt(2));
  assert.deepEqual(paused, { decisions: [], sounds: [], appearances: [] });

  // Interruption clears chat cue.
  alert = true;
  const t3 = sim.step(frame(4, 1500, 900, 0, 'dusk'), playersAt(2));
  assert.ok(!t3.decisions.some(d => d.activity === 'chat'));

  // Evolution commit clears actor's prior cue startSimMs so resumed cue starts fresh.
  const morphSim = new CampSimulation({
    worldId: WORLD_ID, roll: hashRoll('m'), species: { lizardfolk_stalker: lizardSpec, dragonkin: dragonkinSpec }, cues: true,
  });
  const mSpawn = {
    regionId: 'r_m', campId: 'm_camp', biomeId: 'swamp', ring: 'R2', capacity: 1, allowedTiers: [1],
    center: pos(), radiusM: 12, anchors: [anchor('lookout', 'lookout', 2, 1)],
  };
  morphSim.mount(mSpawn, makeRoster([makeActor('s0', lizardSpec, 1, 'swamp')]));
  const c1 = morphSim.step(frame(1, 200, 200, 0, 'morning'), playersAt(2)).decisions[0];
  assert.equal(c1.cue.startSimMs, 200);
  const c2 = morphSim.step(frame(2, 600, 400, 0, 'morning'), playersAt(2)).decisions[0];
  assert.equal(c2.cue.startSimMs, 200);
  const mt = morphSim.prepareMemberChange({
    campId: 'm_camp', actorId: 's0', expectedRevision: 0, day: 0,
    next: { speciesId: 'dragonkin', residency: makeResidency('s0', 'm_camp'), lookBiomeId: 'volcanic' },
  });
  assert.equal(mt.commit().ok, true);
  const c3 = morphSim.step(frame(3, 1000, 400, 0, 'morning'), playersAt(2)).decisions[0];
  assert.equal(c3.cue.startSimMs, 1000);
  const loneSim = new CampSimulation({
    worldId: WORLD_ID, roll: hashRoll('lone'), species: { goblin_scavenger: goblinBound }, cues: true,
  });
  loneSim.mount(spawn, makeRoster([
    makeActor('a_watch', goblinBound, 0, 'forest'),
    makeActor('solo', goblinBound, 0, 'forest'),
  ]));
  const loneOut = loneSim.step(frame(1, 200, 200, 0, 'dusk'), playersAt(2));
  const solo = loneOut.decisions.find(d => d.actorId === 'solo');
  assert.equal(solo.cue, undefined);
  assert.equal(solo.activity, 'idle');
});

test('cues: parley publicTell gates glance without parsing Chinese, verifies SocialPose compat, handles horn and food', () => {
  const chief = { actorId: 'c0', tier: 3, int: 14, cunning: 0.9, deceptionDC: 12, hpRatio: 0.8 };
  const baseCtx = { simMs: 100, firstContact: true, roll: () => 0.05 };

  // openParley only emits publicTell when bluff is true AND sceneEvidence is explicitly public and visible.
  assert.equal(openParley(chief, { ...baseCtx, roll: () => 0.99, sceneEvidence: [{ kind: 'side_route', anchorId: 'r', isPublic: true }] }).publicTell, null);
  assert.equal(openParley(chief, baseCtx).publicTell, null);
  assert.equal(openParley(chief, { ...baseCtx, sceneEvidence: [], insight: 20 }).publicTell, null);
  assert.equal(openParley(chief, { ...baseCtx, sceneEvidence: [{ kind: 'side_route', anchorId: 'r' }] }).publicTell, null);
  assert.equal(openParley(chief, { ...baseCtx, sceneEvidence: [{ kind: 'side_route', anchorId: 'r', isPublic: false }] }).publicTell, null);
  assert.equal(openParley(chief, { ...baseCtx, sceneEvidence: [{ kind: 'side_route', anchorId: 'r', isPublic: true, hidden: true }] }).publicTell, null);
  assert.equal(openParley(chief, { ...baseCtx, sceneEvidence: [{ kind: 'side_route', anchorId: 'r', isPublic: true, occluded: true }] }).publicTell, null);
  let trapHit = false;
  const trapEv = {};
  Object.defineProperty(trapEv, 'kind', { enumerable: true, get() { trapHit = true; return 'side_route'; } });
  assert.equal(openParley(chief, { ...baseCtx, sceneEvidence: [trapEv] }).publicTell, null);
  assert.equal(trapHit, false);

  const pubOffer = openParley(chief, { ...baseCtx, sceneEvidence: [{ kind: 'side_route', anchorId: 'path_a', isPublic: true }] });
  assert.deepEqual(pubOffer.publicTell, { kind: 'side_route', isPublic: true, anchorId: 'path_a', targetId: null });
  assert.deepEqual(Object.keys(pubOffer.dialogue).sort(), ['actorId', 'expiresAtMs', 'lineZh', 'optionIds', 'tellZh']);

  // CampSimulation parley with public route emits parley_tell glance and feeds SocialPose.
  const runParleyCamp = (anchors, rollVal = 0.05) => {
    const s = new CampSimulation({
      worldId: WORLD_ID, roll: () => rollVal, species: { lizardfolk_stalker: lizardSpec }, cues: true,
      observe: () => [sight('hero', 2, 2500)],
    });
    s.mount(
      { regionId: 'r', campId: 'p_camp', biomeId: 'swamp', ring: 'R3', capacity: 2, allowedTiers: [3], center: pos(), radiusM: 12, anchors },
      makeRoster([makeActor('c0', lizardSpec, 3, 'swamp', { record: { int: 14, cunning: 0.9 } })]),
    );
    return s;
  };

  const pubSim = runParleyCamp([anchor('path_a', 'route', 6, 1)]);
  const pubOut = pubSim.step(frame(1, 2500, 2500, 0, 'morning'), playersAt(2));
  assert.doesNotMatch(JSON.stringify(pubOut), /private|memory|bluff|cunning|secret|hidden|seed|weight|suspicion/i);
  const talk = pubOut.decisions[0];
  assert.deepEqual(Object.keys(talk.dialogue).sort(), ['actorId', 'expiresAtMs', 'lineZh', 'optionIds', 'tellZh']);
  assert.equal(talk.activity, 'parley_tell');
  assert.equal(talk.cue.primitive, 'glance');
  assert.equal(talk.cue.isPublic, true);
  assert.equal(talk.cue.publicEvidence, true);
  assert.equal(talk.cue.anchorId, 'path_a');
  assert.equal(talk.cue.tellKind, 'side_route');

  // Verify real SocialPose compatibility with emitted cue.
  const rig = {
    archetype: 'biped',
    joints: [
      { index: 0, name: 'root', role: 'root', parent: -1 },
      { index: 1, name: 'head', role: 'head', parent: 0, limits: { rx: [-0.8, 0.8], ry: [-1.0, 1.0], rz: [-0.5, 0.5] } },
    ],
    chains: { head: [1] },
    sockets: {},
    capabilities: {},
  };
  const calls = [];
  const sink = { add: (...args) => calls.push(args) };
  const poseOk = sampleSocialPose({
    key: talk.cue.primitive, binding: rig, basePose: null, phase: 'hold', u: 0.5, weight: 1, mask: null,
    targetLocal: [1.5, 0, -1], context: { activity: talk.activity, isPublic: talk.cue.isPublic },
  }, sink);
  assert.equal(poseOk.ok, true);
  assert.ok(calls.length > 0);

  // Deactivating the route anchor drops back to parley (no glance).
  pubSim.consume(ev('close_route', 'anchor.changed', { campId: 'p_camp', anchorId: 'path_a', active: false }));
  const fallbackOut = pubSim.step(frame(2, 3000, 500, 0, 'morning'), playersAt(2));
  assert.equal(fallbackOut.decisions[0].activity, 'parley');
  assert.equal(fallbackOut.decisions[0].cue.primitive, 'parley');

  // Expiry clears parley cue.
  const expOut = pubSim.step(frame(3, 12000, 9000, 0, 'morning'), playersAt(2));
  assert.notEqual(expOut.decisions[0].activity, 'parley');

  // Hidden/non-public route yields parley (NO glance) even though tellZh contains Chinese cue text.
  const hiddenSim = runParleyCamp([anchor('path_a', 'route', 6, 1, { hidden: true })]);
  const hiddenTalk = hiddenSim.step(frame(1, 2500, 2500, 0, 'morning'), playersAt(2)).decisions[0];
  assert.ok(hiddenTalk.dialogue.tellZh.includes('回望'));
  assert.equal(hiddenTalk.activity, 'parley');
  assert.equal(hiddenTalk.cue.primitive, 'parley');

  // Honest chief with public route never triggers glance.
  const honestSim = runParleyCamp([anchor('path_a', 'route', 6, 1)], 0.99);
  const honestTalk = honestSim.step(frame(1, 2500, 2500, 0, 'morning'), playersAt(2)).decisions[0];
  assert.equal(honestTalk.activity, 'parley');

  // Horn cue is idle-based with endSimMs and cleared on interrupt.
  const hornSim = new CampSimulation({
    worldId: WORLD_ID, roll: hashRoll('horn'), species: { goblin_scavenger: goblinBound }, cues: true,
    observe: () => [sight('hero', 4, 2500)],
  });
  hornSim.mount(
    { regionId: 'r', campId: 'h_camp', biomeId: 'forest', ring: 'R2', capacity: 1, allowedTiers: [0], center: pos(), radiusM: 12, anchors: [anchor('lookout', 'lookout', 2, 1)] },
    makeRoster([makeActor('g0', goblinBound, 0, 'forest')]),
  );
  const hornOut = hornSim.step(frame(1, 2500, 2500, 0, 'morning'), playersAt(2));
  assert.equal(hornOut.decisions[0].kind, 'signal');
  assert.equal(hornOut.decisions[0].activity, 'horn');
  assert.equal(hornOut.decisions[0].clip, 'idle');
  assert.equal(hornOut.decisions[0].cue.primitive, 'horn');
  assert.equal(hornOut.decisions[0].cue.endSimMs, 3900);

  // Food contest / share / yield cues work with null anchorId for unanchored drops.
  const foodSim = new CampSimulation({
    worldId: WORLD_ID, roll: hashRoll('fc'), species: { goblin_scavenger: goblinBound }, cues: true,
    observe: id => (id === 'g1' || id === 'g2'
      ? [
        { kind: 'food', sourceId: 'drop_apple', origin: pos(2, 0), simMs: 200, contested: true },
        { kind: 'ally', sourceId: id === 'g1' ? 'g2' : 'g1', origin: pos(1, 0), simMs: 200 },
      ] : []),
  });
  foodSim.mount(
    { regionId: 'r', campId: 'f_camp', biomeId: 'forest', ring: 'R2', capacity: 3, allowedTiers: [0], center: pos(), radiusM: 12, anchors: [anchor('fire', 'fire', 5, 2)] },
    makeRoster([
      makeActor('g0', goblinBound, 0, 'forest'),
      makeActor('g1', goblinBound, 0, 'forest', { x: 1, record: { hungry: true, values: { hunger: 0.95, boldness: 0.9, sociability: 0.1 } } }),
      makeActor('g2', goblinBound, 0, 'forest', { x: 1.5, record: { hungry: true, values: { hunger: 0.4, boldness: 0.05, sociability: 0.1 } } }),
    ]),
  );
  const fOut = foodSim.step(frame(1, 200, 200, 0, 'morning'), playersAt(2));
  const d1 = fOut.decisions.find(d => d.actorId === 'g1');
  const d2 = fOut.decisions.find(d => d.actorId === 'g2');
  assert.equal(d1.activity, 'contest_food');
  assert.equal(d1.cue.primitive, 'claim');
  assert.equal(d1.cue.anchorId, null);
  assert.equal(d2.activity, 'yield_food');
  assert.equal(d2.cue.primitive, 'yield');

  // Share food cue (offer_share -> primitive 'offer') with forced chooseIntent.
  const shareSim = new CampSimulation({
    worldId: WORLD_ID, roll: hashRoll('sh'), species: { goblin_scavenger: goblinBound }, cues: true,
    chooseIntent: ({ candidates }) => {
      const pick = candidates.find(c => c.verb === 'share_food') ?? candidates[0];
      return { ok: true, id: pick.id, reasons: ['test_share'] };
    },
    observe: id => (id === 'g1'
      ? [
        { kind: 'food', sourceId: 'drop_berry', origin: pos(2, 0), simMs: 200, contested: true },
        { kind: 'ally', sourceId: 'g0', origin: pos(0, 0), simMs: 200 },
      ] : []),
  });
  shareSim.mount(
    { regionId: 'r', campId: 's_camp', biomeId: 'forest', ring: 'R2', capacity: 2, allowedTiers: [0], center: pos(), radiusM: 12, anchors: [anchor('fire', 'fire', 5, 2)] },
    makeRoster([
      makeActor('g0', goblinBound, 0, 'forest'),
      makeActor('g1', goblinBound, 0, 'forest', { x: 1, record: { hungry: true, values: { hunger: 0.7 } } }),
    ]),
  );
  const shareOut = shareSim.step(frame(1, 200, 200, 0, 'morning'), playersAt(2));
  const sd = shareOut.decisions.find(d => d.actorId === 'g1');
  assert.equal(sd.activity, 'offer_share');
  assert.equal(sd.cue.primitive, 'offer');
  assert.equal(sd.cue.targetId, 'g0');

  // Arbitrary Chinese tellZh in decideMonster without structured publicTell never triggers parley_tell.
  const rawTalk = decideMonster(
    { actorId: 'c0', pos: pos(), alive: true, hpRatio: 1, int: 14, parts: ['arm_r', 'throat'], brokenParts: [], equippedIds: [], availableActions: ['idle'] },
    {
      frame: frame(1, 50), ready: () => false, emitCues: true,
      dialogue: { actorId: 'c0', lineZh: '先住手！', optionIds: ['LEAVE'], tellZh: '它举起双手，却频频回望岔路。', expiresAtMs: 8050 },
    },
  );
  assert.equal(rawTalk.activity, 'parley');

  // Hidden flanking ally never triggers parley_tell; explicit isPublic ally does.
  const runAllyParley = allyExtra => {
    const s = new CampSimulation({
      worldId: WORLD_ID, roll: () => 0.05, species: { lizardfolk_stalker: lizardSpec }, cues: true,
      observe: id => (id === 'c0' ? [sight('hero', 1, 2500)] : []),
    });
    s.mount(
      { regionId: 'r', campId: 'a_camp', biomeId: 'swamp', ring: 'R3', capacity: 2, allowedTiers: [0, 3], center: pos(), radiusM: 12, anchors: [anchor('fire', 'fire', 5, 2)] },
      makeRoster([
        makeActor('c0', lizardSpec, 3, 'swamp', { record: { int: 14, cunning: 0.9 } }),
        makeActor('a1', lizardSpec, 0, 'swamp', { x: 4, extra: allyExtra }),
      ]),
    );
    return s.step(frame(1, 2500, 2500, 0, 'morning'), playersAt(1)).decisions.find(d => d.actorId === 'c0');
  };
  assert.equal(runAllyParley({}).activity, 'parley');
  const pubAllyTalk = runAllyParley({ isPublic: true });
  assert.equal(pubAllyTalk.activity, 'parley_tell');
  assert.equal(pubAllyTalk.cue.primitive, 'glance');
  assert.equal(pubAllyTalk.cue.targetId, 'a1');
  assert.equal(pubAllyTalk.cue.tellKind, 'flanking_ally');
});
