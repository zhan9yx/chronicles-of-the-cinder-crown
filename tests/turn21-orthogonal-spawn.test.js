import test from 'node:test';
import assert from 'node:assert/strict';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { ENTRIES as EXPANSION_ENTRIES } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import { CANONICAL_DAY_PHASES } from '../src/time/CalendarRules.js';
import { actionsFor } from '../src/core/creature_motion/CreatureActions.js';
import { creatureVocabulary } from '../src/core/creature_motion/CreatureVocabulary.js';
import { declaredLooks, familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import * as coverageModule from '../src/core/creature_motion/FamilyCoverage.js';
import { bindFamily, checkFamilyModel, familyLook } from '../src/ai/ecology/FamilyProfile.js';
import * as profileModule from '../src/ai/ecology/FamilyProfile.js';
import { createRolePolicy } from '../src/ai/ecology/RolePolicy.js';
import { expansionLooks } from '../src/ai/ecology/families/ExpansionLooks.js';
import { familyExamples } from '../src/ai/ecology/FamilyExamples.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import {
  appearance,
  campEligible,
  promoteSurvivors,
  rollCamp,
  specialtyFor,
} from '../src/ai/ecology/VariantSpawner.js';
import * as spawnerModule from '../src/ai/ecology/VariantSpawner.js';

const examples = familyExamples(worldRegistry);
const { goblin, skeleton, bear, slime } = examples;

const TUPLE_FIELDS = ['familyId', 'rank', 'specialty', 'form', 'regional'];
const tupleKey = row => JSON.stringify(TUPLE_FIELDS.map(k => row[k]));

function hashRoll(seed = 'seed-21k') {
  return key => {
    const text = seed + '/' + key;
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return (h >>> 0) / 2 ** 32;
  };
}

function makeSpawn(overrides = {}) {
  return {
    regionId: 'outer',
    campId: 'boar_pit',
    biomeId: 'ruin',
    capacity: 6,
    ring: 'R3',
    allowedTiers: [0, 1, 2, 3, 4],
    anchors: [],
    center: { x: 0, y: 0, z: 0 },
    ...overrides,
  };
}

function mockRegistryWithSpecies(extra = {}) {
  return {
    get(id) {
      const card = worldRegistry.get(id);
      if (!card) return extra[id];
      if (Object.hasOwn(expansionLooks, id)) {
        return { ...card, species: card.species ?? id, ...(extra[id] ?? {}) };
      }
      return extra[id] ? { ...card, ...extra[id] } : card;
    },
  };
}

function makeExpansionSpec(familyId, {
  social = 'solitary',
  relation = 'neutral',
  canParley = false,
  canSignal = false,
  int = 6,
  parts = ['arm_l', 'arm_r', 'throat'],
  weaponClasses = ['unarmed', 'bow', 'sword', 'shield'],
  biomes = null,
  regional = null,
  specialistRoles = [],
  lookTable,
} = {}) {
  const table = expansionLooks[familyId];
  const card = worldRegistry.get(familyId);
  const coats = table.regionals.filter(c => c !== null);
  const biomeList = biomes ?? ['plain_site', ...coats.map((_, i) => 'coat_biome_' + i)];
  const regMap = regional ?? Object.fromEntries(coats.map((c, i) => ['coat_biome_' + i, c]));
  const phaseSlots = Object.fromEntries(CANONICAL_DAY_PHASES.map(p => [p, ['patrol', 'route', 'shelter']]));
  const spec = {
    speciesId: familyId,
    diurnalType: 'diurnal',
    int,
    phaseSlots,
    watch: ['guard', 'lookout', 'route'],
    animationMap: { patrol: 'walk', guard: 'idle', shelter: 'walk' },
    weatherOverrides: { rain: 'shelter', storm: 'shelter', blizzard: 'shelter' },
    canSignal,
    canParley,
    fearless: false,
    eats: true,
    parts,
    weaponClasses,
    specialistRoles,
    biomes: biomeList,
    availableActions: [...table.commonActions],
  };
  const def = {
    id: familyId,
    relation,
    social,
    archetype: table.archetype,
    ranks: [...table.ranks],
    forms: [...table.forms],
    regional: regMap,
    habitats: [card.habitats[0]],
    ...(lookTable !== undefined ? { lookTable } : {}),
  };
  return bindFamily(spec, def, mockRegistryWithSpecies());
}

function makeRolePolicy({ fallback = 'none', requireBowEquipment = false, extraPools = [] } = {}) {
  return createRolePolicy({
    version: 2,
    roles: [
      { id: 'none', legacyRole: 'DPS', minTier: 0 },
      { id: 'warrior', legacyRole: 'DPS', minTier: 1, requires: { parts: ['arm_r'], anyWeaponClasses: ['sword', 'axe', 'spear', 'unarmed'] } },
      { id: 'tank', legacyRole: 'TANK', minTier: 1, requires: { parts: ['arm_l', 'arm_r'], weaponClasses: ['shield'] } },
      {
        id: 'archer',
        legacyRole: 'DPS',
        minTier: 1,
        requires: {
          parts: ['arm_l', 'arm_r'],
          weaponClasses: ['bow'],
          ...(requireBowEquipment ? { equipment: ['iron_bow'] } : {}),
        },
      },
      { id: 'mage', legacyRole: 'CC', minTier: 1, requires: { parts: ['arm_r'], weaponClasses: ['staff'] } },
      { id: 'healer', legacyRole: 'HEALER', minTier: 2, requires: { parts: ['throat'], weaponClasses: ['staff'] } },
    ],
    tags: [
      { id: 'tactician', minTier: 2, requires: { minInt: 10, traits: ['group_tactics'] } },
      { id: 'commander', minTier: 3, requires: { minInt: 10, groupPermit: true, canSignal: true, social: ['camp'], tags: ['tactician'] } },
    ],
    pools: [
      {
        speciesId: 'goblin_scavenger',
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r', 'throat'],
          weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
          equipment: requireBowEquipment ? ['iron_bow', 'iron_sword', 'wood_shield'] : [],
          traits: ['group_tactics'],
          social: ['camp'],
          maxInt: 16,
          groupPermit: true,
          canSignal: true,
          canParley: true,
        },
        entries: [
          { roleId: 'archer', weight: 5 },
          { roleId: 'warrior', weight: 5 },
          { roleId: 'tank', weight: 2 },
          { roleId: 'none', weight: 1, minTier: 0, maxTier: 0 },
        ],
        tags: [
          { tagId: 'tactician', chance: 1, minTier: 2 },
          { tagId: 'commander', chance: 1, minTier: 3 },
        ],
        fallback,
      },
      {
        speciesId: 'boarfolk',
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r', 'throat'],
          weaponClasses: ['unarmed', 'shield', 'bow', 'sword'],
          equipment: requireBowEquipment ? ['iron_bow', 'iron_sword', 'wood_shield'] : [],
          traits: ['group_tactics'],
          social: ['camp'],
          maxInt: 16,
          groupPermit: true,
          canSignal: true,
          canParley: true,
        },
        entries: [
          { roleId: 'archer', weight: 1 },
          { roleId: 'warrior', weight: 1 },
          { roleId: 'tank', weight: 1 },
          { roleId: 'none', weight: 1, minTier: 0, maxTier: 0 },
        ],
        tags: [
          { tagId: 'tactician', chance: 1, minTier: 2 },
          { tagId: 'commander', chance: 1, minTier: 3 },
        ],
        fallback,
      },
      {
        speciesId: 'skeleton_warden',
        allowedCapabilities: {
          parts: ['arm_l', 'arm_r', 'throat'],
          weaponClasses: ['unarmed', 'shield', 'bow', 'spear', 'axe', 'sword', 'dagger', 'staff'],
          equipment: requireBowEquipment ? ['iron_bow', 'iron_sword', 'wood_shield'] : [],
          social: ['camp'],
          maxInt: 12,
          canSignal: true,
        },
        entries: [
          { roleId: 'archer', weight: 1 },
          { roleId: 'tank', weight: 1 },
          { roleId: 'none', weight: 1, minTier: 0, maxTier: 0 },
        ],
        fallback,
      },
      ...extraPools,
    ],
  });
}

test('export budget remains unchanged with zero new production named exports', () => {
  assert.deepEqual(Object.keys(spawnerModule).sort(), [
    'appearance', 'campEligible', 'promoteSurvivors', 'rollCamp', 'specialtyFor',
  ]);
  assert.deepEqual(Object.keys(profileModule).sort(), [
    'bindFamily', 'checkFamilyModel', 'familyLook',
  ]);
  assert.deepEqual(Object.keys(coverageModule).sort(), [
    'declaredLooks', 'familyCoverage',
  ]);
});

test('legacy branch preserves RNG keys, 4-arg loadouts, return shapes, T3 SUPPORT and cartesian coverage', () => {
  const spawn = makeSpawn({ capacity: 6, allowedTiers: [0, 1, 2, 3, 4] });
  const keys = [];
  const baseRoll = hashRoll('legacy-1');
  const roll = key => {
    keys.push(key);
    return baseRoll(key);
  };
  const arities = [];
  const roster = rollCamp(spawn, {
    roll,
    species: goblin,
    loadouts(...args) {
      arities.push(args.length);
      return ['sword'];
    },
  });
  assert.deepEqual(Object.keys(roster).sort(), ['actors', 'appearances', 'claims']);
  assert.ok(arities.length > 0 && arities.every(n => n === 4));
  assert.equal(keys[0], JSON.stringify([spawn.regionId, spawn.campId]) + '/species');
  assert.ok(keys.every(k => !k.startsWith('["role_policy"')));
  for (const actor of roster.actors) {
    assert.deepEqual(Object.keys(actor).sort(), [
      'actorId', 'alive', 'availableActions', 'brokenParts', 'equippedIds', 'hpRatio', 'parts', 'pos', 'role',
    ]);
  }
  for (const look of roster.appearances) {
    assert.deepEqual(Object.keys(look).sort(), [
      'actorId', 'appearanceHash', 'biomeId', 'equippedIds', 'morphHash', 'paletteId', 'speciesId', 'tier',
    ]);
  }

  // Occupied T4 still invokes the single legacy tier roll before breaking.
  const occKeys = [];
  const occ = rollCamp(makeSpawn({ capacity: 2, allowedTiers: [4] }), {
    roll: k => { occKeys.push(k); return 0.5; },
    species: goblin,
    worldRarity: { claimedWorldUniques: ['lord:goblin_scavenger'] },
  });
  assert.deepEqual(occ, { actors: [], appearances: [], claims: [] });
  assert.equal(occKeys.length, 2);

  // Legacy promoteSurvivors keeps 4-arg loadouts, forces T3 SUPPORT, and returns { camp, claims }.
  const t2Roster = rollCamp(makeSpawn({ capacity: 3, allowedTiers: [2] }), { roll: () => 0, species: goblin });
  t2Roster.actors[0].survivalWins = 2;
  const promoArities = [];
  const promoted = promoteSurvivors({ ...t2Roster, spawn: makeSpawn({ capacity: 3, allowedTiers: [2, 3] }) }, { nextDay: 1 }, {
    species: { [goblin.speciesId]: goblin },
    loadouts(...args) {
      promoArities.push(args.length);
      return ['axe'];
    },
  });
  assert.deepEqual(Object.keys(promoted).sort(), ['camp', 'claims']);
  assert.deepEqual(promoArities, [4]);
  assert.equal(promoted.camp.appearances[0].tier, 3);
  assert.equal(promoted.camp.actors[0].role, 'SUPPORT');
  assert.equal('selections' in promoted.camp, false);
  assert.equal(familyCoverage(goblin, []).missing.length, 32);
});

test('rollCamp with rolePolicy isolates RNG keys, yields same-tier varied roles, stacks T3 tags and passes frozen 5th arg', () => {
  const boar = makeExpansionSpec('boarfolk', {
    social: 'camp',
    relation: 'hostile',
    canParley: true,
    canSignal: true,
    int: 12,
    biomes: ['hills', 'swamp'],
    regional: { swamp: 'mud_bristle' },
  });
  const policy = makeRolePolicy();
  const spawn = makeSpawn({ biomeId: 'hills', capacity: 24, allowedTiers: [1] });
  const seenKeys = [];
  const baseRoll = hashRoll('boar-t1');
  const roll = key => {
    seenKeys.push(key);
    return baseRoll(key);
  };
  const legacyT1 = rollCamp(spawn, { roll: hashRoll('boar-t1'), species: boar });
  const seenSelections = [];
  const roster = rollCamp(spawn, {
    roll,
    species: boar,
    rolePolicy: policy,
    worldId: 'world_alpha',
    loadouts(speciesId, biomeId, tier, actorId, selection) {
      assert.equal(arguments.length, 5);
      assert.equal(speciesId, 'boarfolk');
      assert.equal(biomeId, 'hills');
      assert.equal(tier, 1);
      assert.equal(selection.actorId, actorId);
      assert.equal(Object.isFrozen(selection), true);
      assert.equal(Object.isFrozen(selection.tags), true);
      seenSelections.push(selection);
      return selection.roleId === 'archer' ? ['iron_bow'] : ['iron_sword'];
    },
  });

  // Tier and morph hashes remain identical to the legacy branch.
  assert.deepEqual(roster.appearances.map(a => a.tier), legacyT1.appearances.map(a => a.tier));
  assert.deepEqual(roster.appearances.map(a => a.morphHash), legacyT1.appearances.map(a => a.morphHash));
  const roleKeys = seenKeys.filter(k => k.startsWith('["role_policy"'));
  assert.ok(roleKeys.length === roster.actors.length);
  for (const k of roleKeys) {
    const parsed = JSON.parse(k);
    assert.equal(parsed[1], 2);
    assert.equal(parsed[2], 'world_alpha');
    assert.equal(parsed[4], 'boarfolk');
    assert.equal(parsed[5], 'role');
  }
  const roleIds = new Set(roster.selections.map(s => s.roleId));
  assert.ok(roleIds.has('archer') && roleIds.has('warrior'));
  assert.deepEqual(roster.selections.map(s => s.actorId), [...roster.selections.map(s => s.actorId)].sort());
  assert.equal(seenSelections.length, roster.actors.length);
  assert.deepEqual(roster.rejected, []);

  // Frozen Actor / Appearance shapes stay clean and mount cleanly into CampSimulation.
  for (const actor of roster.actors) {
    assert.deepEqual(Object.keys(actor).sort(), [
      'actorId', 'alive', 'availableActions', 'brokenParts', 'equippedIds', 'hpRatio', 'parts', 'pos', 'role',
    ]);
  }
  const sim = new CampSimulation({ roll: hashRoll('boar-t1'), species: { boarfolk: boar } });
  sim.mount(spawn, roster);
  assert.equal(sim.serialize().data.camps[0].actors.length, roster.actors.length);

  // T0 defaults to none; T3 archer stacks tactician + commander only when groupPermit is granted.
  const t0 = rollCamp(makeSpawn({ biomeId: 'hills', capacity: 2, allowedTiers: [0] }), {
    roll: () => 0.1, species: boar, rolePolicy: policy,
  });
  assert.deepEqual(t0.selections.map(s => s.roleId), ['none', 'none']);
  assert.deepEqual(t0.actors.map(a => a.role), ['DPS', 'DPS']);

  const t3WithPermit = rollCamp(makeSpawn({ biomeId: 'hills', capacity: 2, allowedTiers: [3] }), {
    roll: () => 0.01,
    species: boar,
    rolePolicy: policy,
    capabilitiesFor: () => ({ traits: ['group_tactics'], groupPermit: true }),
  });
  assert.equal(t3WithPermit.selections[0].roleId, 'archer');
  assert.deepEqual(t3WithPermit.selections[0].tags, ['commander', 'tactician']);
  assert.equal(t3WithPermit.actors[0].role, 'DPS');

  const t3NoPermit = rollCamp(makeSpawn({ biomeId: 'hills', capacity: 2, allowedTiers: [3] }), {
    roll: () => 0.01,
    species: boar,
    rolePolicy: policy,
    capabilitiesFor: () => ({ traits: ['group_tactics'], groupPermit: false }),
  });
  assert.deepEqual(t3NoPermit.selections[0].tags, ['tactician']);

  // Different worldId isolates role keys.
  const worldKeysA = [];
  const worldKeysB = [];
  rollCamp(makeSpawn({ biomeId: 'hills', capacity: 4, allowedTiers: [1] }), {
    roll: k => { worldKeysA.push(k); return 0.1; }, species: boar, rolePolicy: policy, worldId: 'w1',
  });
  rollCamp(makeSpawn({ biomeId: 'hills', capacity: 4, allowedTiers: [1] }), {
    roll: k => { worldKeysB.push(k); return 0.1; }, species: boar, rolePolicy: policy, worldId: 'w2',
  });
  assert.notEqual(
    worldKeysA.find(k => k.startsWith('["role_policy"')),
    worldKeysB.find(k => k.startsWith('["role_policy"'))
  );
});

test('two-stage loadout verification retries stably, records reasons, and rejects when no fallback remains', () => {
  const policy = makeRolePolicy({ fallback: 'none', requireBowEquipment: true });
  const spawn = makeSpawn({ capacity: 4, allowedTiers: [1] });
  const tried = [];

  // Stage 1 picks archer, loadout returns empty, verifyLoadout rejects -> retries and lands on tank/warrior.
  const retried = rollCamp(spawn, {
    roll: () => 0.01,
    species: goblin,
    rolePolicy: policy,
    capabilitiesFor: ({ stage }) => stage === 'potential' ? { equipment: ['iron_bow', 'iron_sword'] } : null,
    loadouts(_sp, _b, _t, _id, selection) {
      tried.push(selection.roleId);
      if (selection.roleId === 'archer') return [];
      return ['iron_sword'];
    },
    verifyLoadout({ selection, equippedIds }) {
      if (selection.roleId === 'archer' && !equippedIds.includes('iron_bow')) {
        return { ok: false, reason: 'missing_bow' };
      }
      if (selection.roleId === 'tank' && !equippedIds.includes('wood_shield')) {
        return { ok: false, reason: 'missing_shield' };
      }
      return { ok: true };
    },
  });
  assert.deepEqual(tried, ['archer', 'tank', 'warrior']);
  assert.equal(retried.selections[0].roleId, 'warrior');
  assert.deepEqual(retried.actors[0].equippedIds, ['iron_sword']);
  assert.deepEqual(retried.records[0].roleChanges, [
    { roleId: 'archer', reason: 'missing_bow' },
    { roleId: 'tank', reason: 'missing_shield' },
  ]);

  // Automatic Stage 2 equipment verification without verifyLoadout callback.
  const autoRetry = rollCamp(spawn, {
    roll: () => 0.01,
    species: goblin,
    rolePolicy: policy,
    capabilitiesFor: ({ stage }) => stage === 'potential' ? { equipment: ['iron_bow'] } : null,
    loadouts: () => [],
  });
  assert.equal(autoRetry.selections[0].roleId, 'tank');
  assert.deepEqual(autoRetry.records[0].roleChanges, [
    { roleId: 'archer', reason: 'loadout_capability_mismatch' },
  ]);

  // No fallback and all candidates rejected -> actor skipped and logged in rejected.
  const strictPolicy = makeRolePolicy({ fallback: null });
  const rejected = rollCamp(spawn, {
    roll: () => 0.01,
    species: goblin,
    rolePolicy: strictPolicy,
    verifyLoadout: () => ({ ok: false, reason: 'armory_empty' }),
  });
  assert.equal(rejected.actors.length, 0);
  assert.equal(rejected.selections.length, 0);
  assert.equal(rejected.rejected.length, 1);
  assert.equal(rejected.rejected[0].reason, 'no_eligible_role');
  assert.equal(rejected.rejected[0].roleChanges.length, 3);

  // Unknown species in rolePolicy is cleanly rejected.
  const unknown = rollCamp(makeSpawn({ capacity: 4, allowedTiers: [1] }), {
    roll: () => 0.01,
    species: { ...goblin, speciesId: 'mystery_goblin' },
    rolePolicy: strictPolicy,
  });
  assert.equal(unknown.actors.length, 0);
  assert.equal(unknown.rejected[0].reason, 'unknown_species');

  // Invalid options throw synchronously.
  assert.throws(() => rollCamp(spawn, { roll: () => 0, species: goblin, rolePolicy: {} }), TypeError);
  assert.throws(() => rollCamp(spawn, { roll: () => 0, species: goblin, rolePolicy: policy, verifyLoadout: true }), TypeError);
  assert.throws(() => rollCamp(spawn, { roll: () => 0, species: goblin, rolePolicy: policy, capabilitiesFor: 'bad' }), TypeError);
});

test('promoteSurvivors preserves archer despite broken arm, keeps T3 tank, handles mixed species, order, dead and slots', () => {
  const policy = makeRolePolicy();
  const spawn = makeSpawn({ capacity: 6, allowedTiers: [1, 2, 3] });
  const skel3 = bindFamily(skeleton, { ...skeleton.family, ranks: ['common', 'veteran', 'specialist'] }, worldRegistry);
  const camp = {
    spawn,
    lastDay: 0,
    actors: [
      { actorId: 'mob/c', pos: { x: 0, y: 0, z: 0 }, alive: true, hpRatio: 1, role: 'DPS', parts: [...goblin.parts].sort(), brokenParts: [], equippedIds: ['iron_sword'], availableActions: [...goblin.availableActions] },
      { actorId: 'mob/dead', pos: { x: 0, y: 0, z: 0 }, alive: false, hpRatio: 0, role: 'TANK', parts: [...goblin.parts].sort(), brokenParts: [], equippedIds: [], availableActions: [...goblin.availableActions] },
      { actorId: 'mob/skel', pos: { x: 0, y: 0, z: 0 }, alive: true, hpRatio: 1, role: 'DPS', parts: [...skel3.parts].sort(), brokenParts: [], equippedIds: ['iron_bow'], availableActions: [...skel3.availableActions] },
      { actorId: 'mob/archer', pos: { x: 0, y: 0, z: 0 }, alive: true, hpRatio: 0.4, role: 'DPS', parts: [...goblin.parts].sort(), brokenParts: ['arm_r'], equippedIds: ['iron_bow'], availableActions: [...goblin.availableActions] },
      { actorId: 'mob/tank', pos: { x: 0, y: 0, z: 0 }, alive: true, hpRatio: 1, role: 'TANK', parts: [...goblin.parts].sort(), brokenParts: [], equippedIds: ['wood_shield'], availableActions: [...goblin.availableActions] },
    ],
    appearances: [
      appearance('mob/skel', skel3.speciesId, 'ruin', 2, '00000000', ['iron_bow']),
      appearance('mob/tank', goblin.speciesId, 'ruin', 2, '00000001', ['wood_shield']),
      appearance('mob/c', goblin.speciesId, 'ruin', 1, '00000000', ['iron_sword']),
      appearance('mob/dead', goblin.speciesId, 'ruin', 2, '00000000', []),
      appearance('mob/archer', goblin.speciesId, 'ruin', 1, '00000000', ['iron_bow']),
    ],
    records: [
      { actorId: 'mob/tank', survivalWins: 2 },
      { actorId: 'mob/archer', survivalWins: 2 },
      { actorId: 'mob/c', survivalWins: 2 },
      { actorId: 'mob/dead', survivalWins: 4 },
      { actorId: 'mob/skel', survivalWins: 2 },
    ],
    selections: [
      { actorId: 'mob/c', roleId: 'warrior', tags: [] },
      { actorId: 'mob/tank', roleId: 'tank', tags: [] },
      { actorId: 'mob/dead', roleId: 'tank', tags: [] },
      { actorId: 'mob/archer', roleId: 'archer', tags: [] },
      { actorId: 'mob/skel', roleId: 'archer', tags: [] },
    ],
  };

  const opts = {
    rolePolicy: policy,
    roll: () => 0.5,
    species: { [goblin.speciesId]: goblin, [skel3.speciesId]: skel3 },
  };
  const forward = promoteSurvivors(camp, { nextDay: 1 }, opts);
  const reversed = promoteSurvivors({
    ...structuredClone(camp),
    actors: structuredClone(camp.actors).reverse(),
    appearances: structuredClone(camp.appearances).reverse(),
    records: structuredClone(camp.records).reverse(),
    selections: structuredClone(camp.selections).reverse(),
  }, { nextDay: 1 }, opts);
  assert.deepEqual(forward, reversed);

  const byId = list => new Map(list.map(x => [x.actorId, x]));
  const actors = byId(forward.camp.actors);
  const looks = byId(forward.camp.appearances);
  const recs = byId(forward.camp.records);
  const sels = byId(forward.camp.selections);

  // T2 tank promoted to T3 keeps tank (TANK, never SUPPORT).
  assert.equal(looks.get('mob/tank').tier, 3);
  assert.equal(sels.get('mob/tank').roleId, 'tank');
  assert.equal(actors.get('mob/tank').role, 'TANK');
  assert.equal(recs.get('mob/tank').survivalWins, 0);

  // T1 archer moves into the slot vacated by mob/tank and keeps archer despite broken arm_r.
  assert.equal(looks.get('mob/archer').tier, 2);
  assert.equal(sels.get('mob/archer').roleId, 'archer');
  assert.equal(actors.get('mob/archer').role, 'DPS');
  assert.deepEqual(actors.get('mob/archer').brokenParts, ['arm_r']);
  assert.equal(recs.get('mob/archer').survivalWins, 0);

  // T2 slots (ceil(6/3)=2) are now full (mob/skel + mob/archer), so mob/c waits without losing wins.
  assert.equal(looks.get('mob/c').tier, 1);
  assert.equal(recs.get('mob/c').survivalWins, 2);

  // 3-rank skeleton is capped at T2 and keeps its wins.
  assert.equal(looks.get('mob/skel').tier, 2);
  assert.equal(recs.get('mob/skel').survivalWins, 2);

  // Dead actor is never promoted and keeps its wins and selection.
  assert.equal(looks.get('mob/dead').tier, 2);
  assert.equal(recs.get('mob/dead').survivalWins, 4);
  assert.equal(sels.get('mob/dead').roleId, 'tank');

  // Same-day and older-day replays are no-ops.
  assert.deepEqual(promoteSurvivors(forward.camp, { nextDay: 1 }, opts).records, []);
  assert.deepEqual(promoteSurvivors(forward.camp, { nextDay: 0 }, opts).records, []);
  assert.deepEqual(promoteSurvivors(forward.camp, { nextDay: 1.5 }, opts).records, []);

  // Legacy T2 actor whose specialtyFor maps heavy -> tank preserves tank without guessing from DPS.
  let heavyId = null;
  for (let i = 0; i < 100; i++) {
    const id = 'mob/legacy/' + i;
    if (specialtyFor(goblin, 2, id) === 'heavy') { heavyId = id; break; }
  }
  assert.ok(heavyId);
  const legacyCamp = {
    spawn: makeSpawn({ capacity: 3, allowedTiers: [2, 3] }),
    actors: [{ actorId: heavyId, pos: { x: 0, y: 0, z: 0 }, alive: true, hpRatio: 1, role: 'TANK', parts: [...goblin.parts], brokenParts: [], equippedIds: [], availableActions: [...goblin.availableActions] }],
    appearances: [appearance(heavyId, goblin.speciesId, 'ruin', 2, '00000000', [])],
    records: [{ actorId: heavyId, survivalWins: 2 }],
  };
  const migrated = promoteSurvivors(legacyCamp, { nextDay: 2 }, opts);
  assert.equal(migrated.camp.appearances[0].tier, 3);
  assert.equal(migrated.camp.selections[0].roleId, 'tank');
  assert.equal(migrated.camp.actors[0].role, 'TANK');

  // Rejected promotion (missing roll when a new draw is required) does not consume survivalWins.
  const noRollCamp = {
    spawn: makeSpawn({ capacity: 4, allowedTiers: [1, 2] }),
    actors: [{ actorId: 'mob/new', pos: { x: 0, y: 0, z: 0 }, alive: true, hpRatio: 1, role: 'DPS', parts: [...goblin.parts], brokenParts: [], equippedIds: [], availableActions: [...goblin.availableActions] }],
    appearances: [appearance('mob/new', goblin.speciesId, 'ruin', 1, '00000000', [])],
    records: [{ actorId: 'mob/new', survivalWins: 2 }],
    selections: [],
  };
  const failedPromo = promoteSurvivors(noRollCamp, { nextDay: 1 }, {
    rolePolicy: makeRolePolicy({ fallback: null }),
    species: { [goblin.speciesId]: goblin },
    verifyLoadout: () => ({ ok: false, reason: 'no_gear' }),
    roll: () => 0.1,
  });
  assert.equal(failedPromo.camp.appearances[0].tier, 1);
  assert.equal(failedPromo.camp.records[0].survivalWins, 2);
  assert.equal(failedPromo.rejected.length, 1);
  assert.equal(failedPromo.rejected[0].reason, 'no_eligible_role');

  // Duplicate or invalid camp.selections throw.
  assert.throws(() => promoteSurvivors({ ...noRollCamp, selections: 'bad' }, { nextDay: 1 }, opts), TypeError);
  assert.throws(() => promoteSurvivors({
    ...noRollCamp,
    selections: [{ actorId: 'a', roleId: 'none', tags: [] }, { actorId: 'a', roleId: 'none', tags: [] }],
  }, { nextDay: 1 }, opts), RangeError);
});

test('T4 unique claims stay order-independent with rolePolicy and stay locked after lord death', () => {
  const policy = makeRolePolicy();
  const camps = ['z', 'a'].map(campId => makeSpawn({ campId, capacity: 2, allowedTiers: [4] }));
  const claims = camps.flatMap(s => {
    const keys = [];
    const pending = rollCamp(s, {
      roll: k => { keys.push(k); return 0.99; },
      species: goblin,
      rolePolicy: policy,
    });
    assert.equal(pending.actors.length, 0);
    assert.equal(pending.selections.length, 0);
    assert.equal(pending.records.length, 0);
    assert.equal(pending.claims.length, 1);
    assert.equal(keys.some(k => k.startsWith('["role_policy"')), false);
    return pending.claims;
  });

  const run = (list, approved) => list.map(s => rollCamp(s, {
    roll: () => 0.99,
    species: goblin,
    rolePolicy: policy,
    worldRarity: { approvedClaims: approved },
  }));
  const fwd = run(camps, claims);
  const rev = run([...camps].reverse(), [...claims].reverse());
  assert.deepEqual(fwd.flatMap(r => r.actors), rev.flatMap(r => r.actors));
  assert.deepEqual(fwd.flatMap(r => r.selections), rev.flatMap(r => r.selections));
  const winners = fwd.filter(r => r.actors.length === 1);
  assert.equal(winners.length, 1);
  assert.equal(winners[0].selections[0].roleId, 'warrior');
  assert.equal(winners[0].actors[0].role, 'DPS');

  for (const ledger of [
    { claimedWorldUniques: ['lord:goblin_scavenger'] },
    { claimedWorldUniques: ['goblin_scavenger'] },
    { opportunities: [{ familyId: 'goblin_scavenger', tier: 4, state: 'slain' }] },
    { apexCreatureStates: { goblin_scavenger: 'slain' } },
    { apexCreatureStates: { goblin_scavenger: 'roaming' } },
  ]) {
    const blocked = rollCamp(camps[1], {
      roll: () => 0.99,
      species: goblin,
      rolePolicy: policy,
      worldRarity: { ...ledger, approvedClaims: claims },
    });
    assert.deepEqual(blocked.actors, []);
    assert.deepEqual(blocked.claims, []);
    assert.deepEqual(blocked.selections, []);
  }
});

test('non-camp legitimate capabilities bind without granting camp eligibility; unauthorized socials are rejected', () => {
  const dryad = makeExpansionSpec('dryad', { social: 'solitary', relation: 'neutral', canParley: true });
  const antfolk = makeExpansionSpec('antfolk', { social: 'colony', relation: 'hostile', canSignal: true });
  const werewolf = makeExpansionSpec('werewolf', {
    social: 'pack',
    relation: 'hostile',
    specialistRoles: [...expansionLooks.werewolf.legacySpecialties],
  });
  const leopard = makeExpansionSpec('snow_leopard', { social: 'solitary', relation: 'neutral' });
  const neutralCamp = makeExpansionSpec('bandit', { social: 'camp', relation: 'neutral', canParley: true });

  for (const spec of [dryad, antfolk, werewolf, leopard, neutralCamp]) {
    for (let t = 0; t <= 4; t++) {
      assert.equal(campEligible(spec, t), false, `${spec.family.id} tier ${t} must not be campEligible`);
    }
    const rolled = rollCamp(makeSpawn({ biomeId: spec.biomes[0], capacity: 4 }), { roll: () => 0.2, species: spec });
    assert.deepEqual(rolled.actors, []);
  }

  // Domestic rejects hostility, parley, specialistRoles and ranks > 3.
  assert.throws(() => bindFamily(bear, { ...bear.family, social: 'domestic', relation: 'hostile' }, worldRegistry), /domestic hostility/);
  assert.throws(() => bindFamily({ ...bear, canParley: true }, { ...bear.family, social: 'domestic', relation: 'friendly' }, worldRegistry), /social roles/);
  assert.throws(() => bindFamily({ ...bear, specialistRoles: ['heavy'] }, { ...bear.family, social: 'domestic', relation: 'friendly' }, worldRegistry), /social roles/);
  assert.throws(() => bindFamily(bear, { ...bear.family, social: 'domestic', relation: 'friendly', ranks: ['a', 'b', 'c', 'd'] }, worldRegistry), /social roles/);
  assert.throws(() => bindFamily(bear, { ...bear.family, social: 'guild' }, worldRegistry), /social/);
  assert.throws(() => bindFamily({ ...bear, canParley: 'yes' }, { ...bear.family }, worldRegistry), /social roles/);

  // Narrowing an expansion lookTable to fake zero gaps is rejected.
  const narrowed = {
    ...structuredClone(expansionLooks.boarfolk),
    looks: [structuredClone(expansionLooks.boarfolk.looks[0])],
  };
  assert.throws(() => makeExpansionSpec('boarfolk', { lookTable: narrowed }), /look table/);

  // Fire and ice elementals bind without sleep.
  const fire = makeExpansionSpec('fire_elemental', { social: 'solitary', relation: 'neutral' });
  const ice = makeExpansionSpec('ice_elemental', { social: 'solitary', relation: 'neutral' });
  assert.equal(fire.availableActions.includes('sleep'), false);
  assert.equal(ice.availableActions.includes('sleep'), false);
});

test('all 21 expansion families share expansionLooks reachability (472/472), reject cross-model tuples and handle bandit/boarfolk/snow_leopard/dragonkin', () => {
  const byFamily = new Map();
  for (const entry of EXPANSION_ENTRIES.filter((e) => e.creatureFamily !== undefined)) {
    const id = entry.creatureFamily.id;
    const side = entry.id.endsWith('_base') ? 'base' : 'elite';
    if (!byFamily.has(id)) byFamily.set(id, {});
    byFamily.get(id)[side] = entry;
  }

  let totalCovered = 0;
  for (const familyId of Object.keys(expansionLooks)) {
    const table = expansionLooks[familyId];
    const spec = makeExpansionSpec(familyId, {
      social: ['bandit', 'boarfolk', 'dragonkin', 'goatman', 'vampire'].includes(familyId) ? 'camp' : 'solitary',
      relation: 'hostile',
    });
    const { base, elite = null } = byFamily.get(familyId);
    const models = elite ? [base, elite] : [base];
    const cov = familyCoverage(spec, models);
    assert.equal(cov.missing.length, 0, `${familyId} unexpected missing looks`);
    assert.equal(cov.gaps.length, 0, `${familyId} unexpected coverage gaps`);
    assert.equal(cov.covered.length, table.looks.length);
    assert.deepEqual(cov, familyCoverage(spec, elite ? [elite, base, elite] : [base, base]));
    totalCovered += cov.covered.length;

    const matchBase = declaredLooks(spec, base);
    const matchElite = elite ? declaredLooks(spec, elite) : () => false;
    for (const tier of table.allowedTiers) {
      for (const biome of spec.biomes) {
        for (let h = 0; h < 4; h++) {
          const app = appearance('mob/' + h, familyId, biome, tier, h.toString(16).padStart(8, '0'), []);
          const look = familyLook(spec, app);
          const hitB = matchBase(look);
          const hitE = matchElite(look);
          assert.equal(Number(hitB) + Number(hitE), 1, `${familyId} T${tier} look ${tupleKey(look)} must hit exactly one model`);
        }
      }
    }
  }
  assert.equal(totalCovered, 472);

  // Bandit T0/T1 only yields hooded_dagger or masked_axe, never base.
  const bandit = makeExpansionSpec('bandit', { social: 'camp', relation: 'hostile' });
  for (let h = 0; h < 8; h++) {
    const look = familyLook(bandit, appearance('mob/b', 'bandit', bandit.biomes[0], 0, h.toString(16).padStart(8, '0'), []));
    assert.ok(look.form === 'hooded_dagger' || look.form === 'masked_axe');
  }
  assert.throws(
    () => familyLook(bandit, appearance('mob/b', 'bandit', bandit.biomes[0], 0, '00000000', []), { form: 'base' }),
    err => err instanceof TypeError && err.reason === 'unreachable_form' && err.requested === 'base'
  );
  const banditBase = byFamily.get('bandit').base;
  assert.throws(
    () => declaredLooks(bandit, { ...banditBase, creatureFamily: { ...banditBase.creatureFamily, forms: ['base'] } }),
    err => err instanceof TypeError && err.reason === 'cross_model_form'
  );

  // Boarfolk veteran hits mud_bristle + long_tusks; common rejects explicit mud_bristle and implicit null-specialty is excluded.
  const boar = makeExpansionSpec('boarfolk', {
    social: 'camp',
    relation: 'hostile',
    biomes: ['hills', 'swamp'],
    regional: { swamp: 'mud_bristle' },
  });
  const vetLook = familyLook(boar, appearance('mob/v', 'boarfolk', 'swamp', 1, '00000000', []), { form: 'long_tusks' });
  assert.deepEqual(vetLook, { familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' });
  const comLook = familyLook(boar, appearance('mob/c', 'boarfolk', 'swamp', 0, '00000000', []));
  assert.equal(comLook.regional, null);
  assert.throws(
    () => familyLook(boar, appearance('mob/c', 'boarfolk', 'swamp', 0, '00000000', []), { regional: 'mud_bristle' }),
    err => err instanceof TypeError && err.reason === 'unreachable_regional'
  );
  const { base: boarBase, elite: boarElite } = byFamily.get('boarfolk');
  assert.equal(
    declaredLooks(boar, boarElite)({ familyId: 'boarfolk', rank: 'specialist', specialty: null, form: 'base', regional: null }),
    false
  );
  assert.throws(
    () => declaredLooks(boar, { ...boarBase, creatureFamily: { ...boarBase.creatureFamily, ranks: ['common', 'chief'] } }),
    err => err instanceof TypeError && err.reason === 'cross_model_rank_mix'
  );

  // Missing elite model reports requested/actual/reason gaps.
  const partial = familyCoverage(boar, [boarBase]);
  assert.ok(partial.missing.length > 0);
  assert.equal(partial.gaps.length, partial.missing.length);
  assert.equal(partial.gaps[0].reason, 'missing_model');
  assert.equal(partial.gaps[0].actual, null);

  // Snow leopard T0/T1/T3/T4 -> common/stalker/chief/lord; T2 is missing and unrollable.
  const leopard = makeExpansionSpec('snow_leopard', { social: 'camp', relation: 'hostile' });
  assert.equal(campEligible(leopard, 0), true);
  assert.equal(campEligible(leopard, 1), true);
  assert.equal(campEligible(leopard, 2), false);
  assert.equal(campEligible(leopard, 3), true);
  assert.equal(campEligible(leopard, 4), true);
  assert.equal(rollCamp(makeSpawn({ biomeId: leopard.biomes[0], allowedTiers: [2] }), { roll: () => 0.1, species: leopard }).actors.length, 0);
  assert.equal(rollCamp(makeSpawn({ biomeId: leopard.biomes[0], allowedTiers: [4] }), { roll: () => 0.1, species: leopard }).claims.length, 1);
  assert.equal(familyLook(leopard, appearance('mob/l', 'snow_leopard', leopard.biomes[0], 3, '00000000', [])).rank, 'chief');
  assert.throws(
    () => familyLook(leopard, appearance('mob/l', 'snow_leopard', leopard.biomes[0], 2, '00000000', [])),
    err => err instanceof TypeError && err.reason === 'missing_tier_slot' && err.requested === 2
  );

  // Dragonkin residence exception via explicit lookBiomeId and selection validation.
  const dragon = makeExpansionSpec('dragonkin', {
    social: 'camp',
    relation: 'hostile',
    biomes: ['highland', 'caldera'],
    regional: { highland: 'ash_scale', caldera: 'caldera_ash' },
  });
  const residentApp = appearance('mob/d', 'dragonkin', 'swamp', 2, '00000000', []);
  assert.throws(() => familyLook(dragon, residentApp), err => err.reason === 'unsupported_biome');
  assert.equal(familyLook(dragon, residentApp, { actorId: 'mob/d', roleId: 'warrior', tags: [], lookBiomeId: 'caldera' }).regional, 'caldera_ash');
  assert.throws(() => familyLook(dragon, residentApp, { lookBiomeId: 'swamp' }), err => err.reason === 'unsupported_biome');
  assert.throws(() => familyLook(dragon, residentApp, { actorId: 'mob/other', lookBiomeId: 'caldera' }), err => err.reason === 'actor_mismatch');
  assert.throws(() => familyLook(dragon, residentApp, { lookBiomeId: 'caldera', invented: true }), err => err.reason === 'unknown_selection_key');
  const badSel = Object.create(null);
  badSel.lookBiomeId = 'caldera';
  Object.defineProperty(badSel, '__proto__', { value: {}, enumerable: true });
  assert.throws(() => familyLook(dragon, residentApp, badSel), err => err.reason === 'invalid_selection');
});

test('checkFamilyModel and familyCoverage classify base, conditional, variant and legacy wrapper keys via CreatureVocabulary', () => {
  const mkEntry = (spec, actions, extra = {}) => ({
    id: extra.id ?? 'fixture_' + spec.family.id,
    buildVisual() { return {}; },
    motionProfile: { archetype: spec.family.archetype },
    availableActions: actions,
    creatureFamily: { version: 1, id: spec.family.id, ranks: [...spec.family.ranks], forms: [...spec.family.forms] },
    ...extra,
  });
  const mkHandle = (actions, extra = {}) => ({ animate() {}, availableActions: actions, ...extra });

  // Extra alert/trot/attack_sweep do not reject the model even when absent from handle.
  const goblinWithAlert = mkEntry(goblin, [...goblin.availableActions, 'alert', 'attack_sweep']);
  assert.equal(checkFamilyModel(goblin, goblinWithAlert, mkHandle(goblin.availableActions)), true);
  assert.equal(familyCoverage(goblin, [goblinWithAlert]).covered.length, 8);

  const bearWithAlert = mkEntry(bear, [...bear.availableActions, 'alert', 'trot']);
  assert.equal(checkFamilyModel(bear, bearWithAlert, mkHandle([...bear.availableActions, 'alert'])), true);
  assert.equal(familyCoverage(bear, [bearWithAlert]).covered.length, 4);

  // Feeding only the 31-key base partition to legacy actionsFor stays strictly valid.
  const part = creatureVocabulary.partitionActions(bearWithAlert.availableActions);
  assert.deepEqual(part.variants, ['alert']);
  assert.deepEqual(part.conditional, ['trot']);
  assert.ok(actionsFor('quadruped', [], part.base).includes('walk'));
  assert.throws(() => actionsFor('quadruped', [], bearWithAlert.availableActions), RangeError);

  // alert cannot substitute for a missing required base clip or legacy slot.
  const noRoar = goblin.availableActions.filter(k => k !== 'roar');
  assert.throws(() => checkFamilyModel(goblin, mkEntry(goblin, [...noRoar, 'alert']), mkHandle(goblin.availableActions)), /declared clip/);
  assert.throws(() => checkFamilyModel(goblin, mkEntry(goblin, goblin.availableActions), mkHandle([...noRoar, 'alert'])), /model clip/);
  assert.equal(familyCoverage(goblin, [mkEntry(goblin, [...noRoar, 'alert'])]).covered.length, 0);

  // Variant missing its own baseClip fails.
  const noAttack = goblin.availableActions.filter(k => k !== 'attack');
  const minimalSpec = { ...goblin, availableActions: ['idle', 'walk'] };
  assert.throws(() => checkFamilyModel(minimalSpec, mkEntry(minimalSpec, [...noAttack, 'attack_thrust']), mkHandle(noAttack)), /declared clip/);

  // Unknown, alias, primitive, duplicate and unproven legacy wrappers are rejected.
  for (const bad of ['invented', 'bite', 'speak', 'pulse']) {
    const entry = mkEntry(goblin, [...goblin.availableActions, bad]);
    assert.throws(() => checkFamilyModel(goblin, entry, mkHandle([...goblin.availableActions, bad])), /declared clip/);
    assert.equal(familyCoverage(goblin, [entry]).covered.length, 0);
  }
  const dupEntry = mkEntry(goblin, [...goblin.availableActions, 'idle']);
  assert.throws(() => checkFamilyModel(goblin, dupEntry, mkHandle(goblin.availableActions)), /declared clip/);

  // Allowlisted legacy wrapper pulse passes on cfam_slime_mire_gel and rejects falsified proof.
  const slimeEntry = mkEntry(slime, [...slime.availableActions, 'pulse'], { id: 'cfam_slime_mire_gel' });
  assert.equal(checkFamilyModel(slime, slimeEntry, mkHandle([...slime.availableActions, 'pulse'])), true);
  assert.equal(checkFamilyModel(slime, slimeEntry, mkHandle(slime.availableActions, {
    legacyWrappers: { pulse: { verified: true, target: 'special' } },
  })), true);
  assert.equal(familyCoverage(slime, [slimeEntry]).covered.length, 6);
  assert.throws(() => checkFamilyModel(slime, slimeEntry, mkHandle(slime.availableActions, {
    legacyWrappers: { pulse: { verified: false, target: 'special' } },
  })), /model clip/);
  assert.throws(() => checkFamilyModel(slime, slimeEntry, mkHandle(slime.availableActions, {
    legacyWrappers: { pulse: { verified: true, target: 'idle' } },
  })), /model clip/);
});
