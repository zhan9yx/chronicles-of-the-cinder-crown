import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as EvolutionRulesModule from '../src/ai/ecology/EvolutionRules.js';
import { compileEvolution } from '../src/ai/ecology/EvolutionRules.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SPECIES_CARDS = JSON.parse(
  fs.readFileSync(path.join(REPO_ROOT, 'src/content/world_registry/20_ecology/species.json'), 'utf8'),
);
const SPECIES_CARD_MAP = Object.fromEntries(SPECIES_CARDS.map(card => [card.id, card]));

const cloneJson = value => JSON.parse(JSON.stringify(value));

const BOARFOLK_LOOKS = Object.freeze([
  Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
  Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'long_tusks', regional: null }),
  Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'mud_bristle' }),
  Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' }),
]);

const DRAGONKIN_LOOKS = Object.freeze([
  Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null }),
  Object.freeze({ familyId: 'dragonkin', rank: 'common', specialty: null, form: 'crested_horns', regional: null }),
  Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'base', regional: 'ash_scale' }),
  Object.freeze({ familyId: 'dragonkin', rank: 'veteran', specialty: null, form: 'crested_horns', regional: 'ash_scale' }),
]);

function makeExemplarCatalog() {
  return {
    species: {
      lizardfolk_stalker: families.profiles.lizardfolk_stalker,
      dragonkin: {
        speciesId: 'dragonkin',
        biomes: ['high_plateau', 'alpine_mountain', 'volcanic'],
        family: {
          id: 'dragonkin',
          ranks: ['common', 'veteran', 'specialist', 'chief', 'lord'],
          forms: ['base', 'crested_horns'],
        },
      },
      boarfolk: {
        speciesId: 'boarfolk',
        biomes: ['rolling_hills', 'forest'],
        family: {
          id: 'boarfolk',
          ranks: ['common', 'veteran', 'specialist', 'chief'],
          forms: ['base', 'long_tusks'],
        },
      },
      werewolf: {
        speciesId: 'werewolf',
        biomes: ['forest', 'rolling_hills'],
        family: {
          id: 'werewolf',
          ranks: ['common', 'alpha'],
          forms: ['base', 'heavy_mane'],
        },
      },
    },
    families: {
      lizardfolk: SPECIES_CARD_MAP.lizardfolk,
      dragonkin: SPECIES_CARD_MAP.dragonkin,
      boarfolk: SPECIES_CARD_MAP.boarfolk,
      werewolf: SPECIES_CARD_MAP.werewolf,
    },
    looks: [...BOARFOLK_LOOKS, ...DRAGONKIN_LOOKS],
    items: ['drake_amber_core', 'hearth_salt'],
    biomes: ['swamp', 'river', 'river_network', 'high_plateau', 'alpine_mountain', 'volcanic', 'rolling_hills', 'forest'],
  };
}

function makeExemplarConditions() {
  return [
    { id: 'alive', source: 'member', path: 'alive', op: 'eq', value: true, reason: 'member_not_alive' },
    { id: 'not_in_combat', source: 'member', path: 'inCombat', op: 'eq', value: false, reason: 'member_in_combat' },
    { id: 'same_domain', source: 'member', path: 'sameDomain', op: 'eq', value: true, reason: 'different_domain' },
    { id: 'in_range', source: 'member', path: 'inRange', op: 'eq', value: true, reason: 'out_of_range' },
    { id: 'no_in_progress', source: 'member', path: 'inProgress', op: 'eq', value: false, reason: 'change_in_progress' },
    { id: 'tier_1', source: 'member', path: 'tier', op: 'eq', value: 1, reason: 'wrong_tier' },
    {
      id: 'one_defend',
      source: 'member',
      path: 'evidence',
      op: 'evidenceGte',
      value: { kind: 'camp.defended', min: 1, maxAgeDays: 14 },
      reason: 'missing_defend_evidence',
    },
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
    { id: 'naming_authorized', source: 'facts', path: 'naming.authorized', op: 'eq', value: true, reason: 'missing_naming_permit' },
    { id: 'naming_quota', source: 'facts', path: 'naming.quotaRemaining', op: 'gte', value: 1, reason: 'naming_quota_exhausted' },
    { id: 'catalyst_ready', source: 'facts', path: 'catalyst.drake_amber_core', op: 'gte', value: 1, reason: 'missing_catalyst' },
  ];
}

function makeExemplarRules(override = {}) {
  return compileEvolution({
    version: 1,
    catalog: makeExemplarCatalog(),
    nodes: [
      { id: 'lizardfolk', speciesId: 'lizardfolk_stalker', familyId: 'lizardfolk' },
      {
        id: 'dragonkin_base',
        speciesId: 'dragonkin',
        familyId: 'dragonkin',
        form: 'base',
        look: { familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null },
        lookBiomeId: 'high_plateau',
        namingOnly: true,
      },
      { id: 'boarfolk_base', speciesId: 'boarfolk', familyId: 'boarfolk', form: 'base' },
      {
        id: 'boarfolk_long_tusks',
        speciesId: 'boarfolk',
        familyId: 'boarfolk',
        form: 'long_tusks',
        look: { familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' },
      },
      { id: 'werewolf_base', speciesId: 'werewolf', familyId: 'werewolf', form: 'base' },
    ],
    edges: [
      {
        id: 'lizardfolk_to_dragonkin_naming',
        from: 'lizardfolk',
        to: 'dragonkin_base',
        trigger: 'naming',
        priority: 100,
        residency: true,
        targetLookBiomeId: 'high_plateau',
        when: {
          all: [
            'alive',
            'not_in_combat',
            'same_domain',
            'in_range',
            'no_in_progress',
            'one_defend',
            'naming_authorized',
            'naming_quota',
            'catalyst_ready',
          ],
        },
        cost: {
          items: [{ itemId: 'drake_amber_core', count: 1 }],
          evidence: [{ kind: 'camp.defended', count: 1 }],
          namingPermit: true,
        },
      },
      {
        id: 'boarfolk_trial_long_tusks',
        from: 'boarfolk_base',
        to: 'boarfolk_long_tusks',
        trigger: 'day_boundary',
        priority: 50,
        when: {
          all: ['alive', 'no_in_progress', 'tier_1', 'two_defends', 'one_forage'],
        },
        cost: {
          evidence: [
            { kind: 'camp.defended', count: 2 },
            { kind: 'forage.confirmed', count: 1 },
          ],
        },
      },
    ],
    conditions: makeExemplarConditions(),
    ...override,
  });
}

function assertCompileError(fn, code, pathFragment = null) {
  assert.throws(fn, err => {
    assert.equal(err.code, code, `expected code ${code}, got ${err.code}: ${err.message}`);
    if (pathFragment) {
      assert.ok(
        err.path.includes(pathFragment) || err.message.includes(pathFragment),
        `expected path fragment "${pathFragment}" in "${err.path}" / "${err.message}"`,
      );
    }
    return true;
  });
}

function minimalGraph(patch = {}) {
  return {
    nodes: [
      { id: 'a', speciesId: 'sp_a' },
      { id: 'b', speciesId: 'sp_b' },
    ],
    edges: [
      { id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 10, when: 'c1', cost: {} },
    ],
    conditions: [
      { id: 'c1', source: 'member', path: 'alive', op: 'eq', value: true },
    ],
    ...patch,
  };
}

test('module exposes strictly the single budgeted named export compileEvolution', () => {
  assert.deepEqual(Object.keys(EvolutionRulesModule), ['compileEvolution']);
  assert.equal(typeof compileEvolution, 'function');
});

test('exemplar: lizardfolk with trial evidence but missing naming permit sees exact gap only', () => {
  const rules = makeExemplarRules();
  assert.ok(Object.isFrozen(rules));
  assert.ok(SPECIES.lizardfolk_stalker);
  assert.equal(SPECIES_CARD_MAP.lizardfolk.species, 'lizardfolk_stalker');

  const member = {
    actorId: 'mob/["r1","c1"]/00000000',
    speciesId: 'lizardfolk_stalker',
    familyId: 'lizardfolk',
    form: 'broad_crest',
    siteBiomeId: 'swamp',
    alive: true,
    inCombat: false,
    sameDomain: true,
    inRange: true,
    inProgress: false,
    displayName: 'Crimson Fang',
    evidence: [
      {
        id: 'ev_def_1',
        kind: 'camp.defended',
        actorId: 'mob/["r1","c1"]/00000000',
        worldId: 'w1',
        verified: true,
        day: 4,
        dedupeKey: 'defended/1/c1',
      },
    ],
  };
  const factsWithoutPermit = {
    worldId: 'w1',
    naming: { authorized: false, quotaRemaining: 0 },
    catalyst: { drake_amber_core: 2 },
  };
  const memberBefore = cloneJson(member);
  const factsBefore = cloneJson(factsWithoutPermit);

  const denied = rules.evaluate({ member, facts: factsWithoutPermit, trigger: 'naming', day: 5 });
  assert.equal(denied.ok, true);
  assert.ok(Object.isFrozen(denied));
  assert.equal(denied.nodeId, 'lizardfolk');
  assert.equal(denied.hasOutgoingEdges, true);
  assert.equal(denied.canEvolve, false);
  assert.equal(denied.reason, 'conditions_not_met');
  assert.deepEqual(denied.candidates, []);
  assert.equal(denied.evaluations.length, 1);
  assert.equal(denied.evaluations[0].eligible, false);
  assert.deepEqual(
    denied.evaluations[0].gaps.map(g => g.reason),
    ['missing_naming_permit', 'naming_quota_exhausted'],
  );
  assert.equal(denied.evaluations[0].gaps[0].missing, false);
  assert.equal(denied.evaluations[0].gaps[0].actual, false);
  assert.equal(denied.evaluations[0].cost.namingPermit, true);
  assert.deepEqual(denied.evaluations[0].matchedEvidence[0].evidenceIds, ['ev_def_1']);

  // Read-only guarantee: inputs and catalyst counts are untouched.
  assert.deepEqual(member, memberBefore);
  assert.deepEqual(factsWithoutPermit, factsBefore);

  // Omitting naming object completely also reports missing gaps (never inferred).
  const missingNaming = rules.evaluate({
    member,
    facts: { worldId: 'w1', catalyst: { drake_amber_core: 1 } },
    trigger: 'naming',
    day: 5,
  });
  assert.equal(missingNaming.canEvolve, false);
  assert.deepEqual(missingNaming.evaluations[0].gaps.map(g => [g.reason, g.missing]), [
    ['missing_naming_permit', true],
    ['naming_quota_exhausted', true],
  ]);

  // Authorized naming unlocks candidate without altering actual site biome.
  const factsWithPermit = {
    worldId: 'w1',
    naming: { authorized: true, quotaRemaining: 1, permitId: 'perm_1' },
    catalyst: { drake_amber_core: 1 },
  };
  const allowed = rules.evaluate({ member, facts: factsWithPermit, trigger: 'naming', day: 5 });
  assert.equal(allowed.ok, true);
  assert.equal(allowed.canEvolve, true);
  assert.equal(allowed.reason, null);
  assert.equal(allowed.candidates.length, 1);
  const cand = allowed.candidates[0];
  assert.equal(cand.edgeId, 'lizardfolk_to_dragonkin_naming');
  assert.equal(cand.target.speciesId, 'dragonkin');
  assert.equal(cand.target.residency, true);
  assert.equal(cand.target.namingOnly, true);
  assert.equal(cand.target.lookBiomeId, 'high_plateau');
  assert.deepEqual(cand.cost.items, [{ itemId: 'drake_amber_core', count: 1 }]);
  assert.deepEqual(cand.gaps, []);
  assert.equal(factsWithPermit.catalyst.drake_amber_core, 1);
  assert.equal(member.siteBiomeId, 'swamp');

  // Wrong trigger does not fire naming edge.
  const wrongTrigger = rules.evaluate({ member, facts: factsWithPermit, trigger: 'day_boundary', day: 5 });
  assert.equal(wrongTrigger.ok, true);
  assert.equal(wrongTrigger.hasOutgoingEdges, true);
  assert.equal(wrongTrigger.canEvolve, false);
  assert.equal(wrongTrigger.reason, 'no_edges_for_trigger');
  assert.deepEqual(wrongTrigger.evaluations, []);

  // Dead or in-combat lizardfolk fails and reports all unmet gaps.
  const invalidState = rules.evaluate({
    member: { ...member, alive: false, inCombat: true, inRange: false },
    facts: factsWithPermit,
    trigger: 'naming',
    day: 5,
  });
  assert.equal(invalidState.canEvolve, false);
  assert.deepEqual(
    invalidState.evaluations[0].gaps.map(g => g.reason),
    ['member_not_alive', 'member_in_combat', 'out_of_range'],
  );
});

test('exemplar: boarfolk independent trial works without naming permit and deduplicates evidence', () => {
  const rules = makeExemplarRules();
  const baseMember = {
    actorId: 'mob/["r2","c9"]/00000001',
    speciesId: 'boarfolk',
    familyId: 'boarfolk',
    form: 'base',
    tier: 1,
    alive: true,
    inProgress: false,
    evidence: [
      { id: 'ev_d2', kind: 'camp.defended', actorId: 'mob/["r2","c9"]/00000001', worldId: 'w1', verified: true, day: 8, commandId: 'cmd_2', killId: 'k_2', dedupeKey: 'defended/2/c9' },
      { id: 'ev_d1', kind: 'camp.defended', actorId: 'mob/["r2","c9"]/00000001', worldId: 'w1', verified: true, day: 6, commandId: 'cmd_1', killId: 'k_1', dedupeKey: 'defended/1/c9' },
      { id: 'ev_f1', kind: 'forage.confirmed', actorId: 'mob/["r2","c9"]/00000001', worldId: 'w1', verified: true, day: 9, sourceId: 'forage/9/1' },
    ],
  };

  // No naming permit at all in facts.
  const ok = rules.evaluate({ member: baseMember, facts: { worldId: 'w1' }, trigger: 'day_boundary', day: 10 });
  assert.equal(ok.ok, true);
  assert.equal(ok.canEvolve, true);
  assert.equal(ok.candidates.length, 1);
  assert.equal(ok.candidates[0].edgeId, 'boarfolk_trial_long_tusks');
  assert.equal(ok.candidates[0].cost.namingPermit, false);
  assert.equal(ok.candidates[0].target.namingOnly, false);
  assert.deepEqual(ok.candidates[0].target.look, {
    familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle',
  });
  assert.deepEqual(ok.candidates[0].matchedEvidence.map(e => [e.kind, e.evidenceIds]), [
    ['camp.defended', ['ev_d1', 'ev_d2']],
    ['forage.confirmed', ['ev_f1']],
  ]);

  // Duplicate commandId, duplicate killId, duplicate id, duplicate dedupeKey, unverified,
  // expired, future-dated, wrong actor, wrong world, and consumed rows must not accumulate.
  const noisyMember = {
    ...baseMember,
    usedEvidenceIds: ['ev_used'],
    evidence: [
      { id: 'ev_a', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 10, commandId: 'cmd_shared', killId: 'k_a' },
      { id: 'ev_b', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 10, commandId: 'cmd_shared', killId: 'k_b' },
      { id: 'ev_c', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 10, commandId: 'cmd_c', killId: 'k_a' },
      { id: 'ev_a', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 10, commandId: 'cmd_dup_id', killId: 'k_dup' },
      { id: 'ev_unverified', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: false, day: 10, commandId: 'cmd_u' },
      { id: 'ev_expired', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 0, commandId: 'cmd_old' },
      { id: 'ev_future', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 30, commandId: 'cmd_fut' },
      { id: 'ev_other_actor', kind: 'camp.defended', actorId: 'mob/other', worldId: 'w1', verified: true, day: 10, commandId: 'cmd_oa' },
      { id: 'ev_other_world', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w2', verified: true, day: 10, commandId: 'cmd_ow' },
      { id: 'ev_consumed', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, consumed: true, day: 10, commandId: 'cmd_done' },
      { id: 'ev_consumed_copy', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 10, commandId: 'cmd_done' },
      { id: 'ev_used', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 10, commandId: 'cmd_used' },
      { id: 'ev_used_copy', kind: 'camp.defended', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 10, commandId: 'cmd_used' },
      { id: 'ev_f1', kind: 'forage.confirmed', actorId: baseMember.actorId, worldId: 'w1', verified: true, day: 10 },
    ],
  };
  const denied = rules.evaluate({ member: noisyMember, facts: { worldId: 'w1' }, trigger: 'day_boundary', day: 20 });
  assert.equal(denied.canEvolve, false);
  assert.equal(denied.evaluations[0].gaps.length, 1);
  assert.equal(denied.evaluations[0].gaps[0].reason, 'insufficient_defend_evidence');
  assert.equal(denied.evaluations[0].gaps[0].actual, 1);
  assert.equal(denied.evaluations[0].gaps[0].expected, 2);
  assert.deepEqual(denied.evaluations[0].gaps[0].evidenceIds, ['ev_a']);

  // Shuffling evidence array preserves exact selected IDs.
  const reversed = { ...baseMember, evidence: [...baseMember.evidence].reverse() };
  const okRev = rules.evaluate({ member: reversed, facts: { worldId: 'w1' }, trigger: 'day_boundary', day: 10 });
  assert.deepEqual(okRev.candidates[0].matchedEvidence, ok.candidates[0].matchedEvidence);

  // Missing form on boarfolk never infers 'base'; evolved long_tusks has no outgoing edges.
  const noForm = { ...baseMember };
  delete noForm.form;
  const noFormRes = rules.evaluate({ member: noForm, facts: { worldId: 'w1' }, trigger: 'day_boundary', day: 10 });
  assert.equal(noFormRes.reason, 'no_matching_node');
  assert.equal(noFormRes.canEvolve, false);

  const evolvedRes = rules.evaluate({
    member: { ...baseMember, form: 'long_tusks' },
    facts: { worldId: 'w1' },
    trigger: 'day_boundary',
    day: 10,
  });
  assert.equal(evolvedRes.nodeId, 'boarfolk_long_tusks');
  assert.equal(evolvedRes.hasOutgoingEdges, false);
  assert.equal(evolvedRes.reason, 'no_outgoing_edges');
  assert.equal(evolvedRes.canEvolve, false);

  // Actor-scoped evidence cannot be claimed when member omits actorId.
  const anonMember = { ...baseMember };
  delete anonMember.actorId;
  const anonRes = rules.evaluate({ member: anonMember, facts: { worldId: 'w1' }, trigger: 'day_boundary', day: 10 });
  assert.equal(anonRes.canEvolve, false);
  assert.equal(anonRes.evaluations[0].gaps[0].actual, 0);
});

test('exemplar: werewolf temporary status expires in StatusEffects and never enters permanent graph', () => {
  const statuses = compileStatuses([
    {
      id: 'form.werewolf_feral',
      targets: ['actor'],
      unit: 'gameSec',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [],
      tags: ['temp_form_feral'],
    },
  ]);
  const actorKey = JSON.stringify(['w1', 'actor', 'ww_1']);
  const sourceKey = JSON.stringify(['w1', 'status', 'feral_surge']);
  const subject = { key: actorKey, kind: 'actor', tags: ['werewolf'], values: {} };
  const frame = gameSec => ({ worldId: 'w1', authority: 'solo', tick: 1, gameSec, simMs: 0, round: 0, paused: false, phase: 'night', hour: 23 });

  const applied = statuses.reduce([], [
    { op: 'apply', targetKey: actorKey, targetKind: 'actor', effectId: 'form.werewolf_feral', sourceKey, durationSec: 600 },
  ], frame(100));
  assert.equal(applied.ok, true);
  assert.equal(statuses.query(subject, applied.rows, frame(500)).active.length, 1);
  assert.equal(statuses.query(subject, applied.rows, frame(700)).active.length, 0);

  const expired = statuses.reduce(applied.rows, [], frame(700));
  assert.equal(expired.ok, true);
  assert.deepEqual(expired.rows, []);

  const rules = makeExemplarRules();
  const wolfMember = { actorId: 'ww_1', speciesId: 'werewolf', familyId: 'werewolf', form: 'base', alive: true };
  for (const rows of [applied.rows, expired.rows]) {
    const res = rules.evaluate({
      member: wolfMember,
      facts: { worldId: 'w1', activeStatuses: cloneJson(rows) },
      trigger: 'day_boundary',
      day: 2,
    });
    assert.equal(res.ok, true);
    assert.equal(res.nodeId, 'werewolf_base');
    assert.equal(res.hasOutgoingEdges, false);
    assert.equal(res.canEvolve, false);
    assert.equal(res.reason, 'no_outgoing_edges');
    assert.deepEqual(res.candidates, []);
  }

  // Undeclared temporary/moon trigger is rejected at compile time.
  assertCompileError(
    () => makeExemplarRules({
      edges: [{ id: 'bad_ww', from: 'werewolf_base', to: 'dragonkin_base', trigger: 'full_moon', priority: 1, when: 'alive', cost: { namingPermit: true } }],
    }),
    'unknown_trigger',
    'edges[0].trigger',
  );

  // Unregistered species never infers evolution.
  const unknownSpeciesRes = rules.evaluate({
    member: { speciesId: 'goblin_scavenger', alive: true },
    facts: { worldId: 'w1' },
    trigger: 'day_boundary',
    day: 1,
  });
  assert.equal(unknownSpeciesRes.ok, true);
  assert.equal(unknownSpeciesRes.nodeId, null);
  assert.equal(unknownSpeciesRes.reason, 'no_matching_node');
  assert.equal(unknownSpeciesRes.canEvolve, false);
});

test('compileEvolution rejects naming-only target bypass, duplicates, dangling edges, and cycles', () => {
  // Naming-only target cannot be entered without cost.namingPermit === true.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      nodes: [
        { id: 'a', speciesId: 'sp_a' },
        { id: 'b', speciesId: 'sp_b', namingOnly: true },
      ],
      edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} }],
    })),
    'naming_only_target',
    'edges[0].cost.namingPermit',
  );

  // Duplicate node ID.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      nodes: [{ id: 'a', speciesId: 'sp_a' }, { id: 'a', speciesId: 'sp_b' }],
      edges: [],
    })),
    'duplicate_node',
    'nodes[1].id',
  );

  // Duplicate (speciesId, form) identity.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      nodes: [
        { id: 'a1', speciesId: 'sp_a', form: 'base' },
        { id: 'a2', speciesId: 'sp_a', form: 'base' },
      ],
      edges: [],
    })),
    'duplicate_node_identity',
    'nodes[1]',
  );

  // Ambiguous mix of unspecified (null) and explicit form for the same speciesId (both orders).
  assertCompileError(
    () => compileEvolution(minimalGraph({
      nodes: [{ id: 'a1', speciesId: 'sp_a' }, { id: 'a2', speciesId: 'sp_a', form: 'base' }],
      edges: [],
    })),
    'ambiguous_node_form',
    'nodes[1].form',
  );
  assertCompileError(
    () => compileEvolution(minimalGraph({
      nodes: [{ id: 'a1', speciesId: 'sp_a', form: 'base' }, { id: 'a2', speciesId: 'sp_a' }],
      edges: [],
    })),
    'ambiguous_node_form',
    'nodes[1].form',
  );

  // Dangling edges.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      edges: [{ id: 'e1', from: 'missing', to: 'b', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} }],
    })),
    'dangling_edge_from',
    'edges[0].from',
  );
  assertCompileError(
    () => compileEvolution(minimalGraph({
      edges: [{ id: 'e1', from: 'a', to: 'missing', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} }],
    })),
    'dangling_edge_to',
    'edges[0].to',
  );

  // Duplicate edge ID.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      edges: [
        { id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
        { id: 'e1', from: 'a', to: 'b', trigger: 'naming', priority: 2, when: 'c1', cost: {} },
      ],
    })),
    'duplicate_edge',
    'edges[1].id',
  );

  // Self-loop.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      edges: [{ id: 'self', from: 'a', to: 'a', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} }],
    })),
    'cycle',
    'edges[0]',
  );

  // 2-cycle and 3-cycle.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      edges: [
        { id: 'ab', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
        { id: 'ba', from: 'b', to: 'a', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
      ],
    })),
    'cycle',
    'a -[ab]->',
  );
  assertCompileError(
    () => compileEvolution(minimalGraph({
      nodes: [
        { id: 'a', speciesId: 'sp_a' },
        { id: 'b', speciesId: 'sp_b' },
        { id: 'c', speciesId: 'sp_c' },
      ],
      edges: [
        { id: 'ab', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
        { id: 'bc', from: 'b', to: 'c', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
        { id: 'ca', from: 'c', to: 'a', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
      ],
    })),
    'cycle',
    'ca',
  );

  // Valid diamond DAG passes with deterministic topological order.
  const diamond = compileEvolution(minimalGraph({
    nodes: [
      { id: 'd', speciesId: 'sp_d' },
      { id: 'c', speciesId: 'sp_c' },
      { id: 'b', speciesId: 'sp_b' },
      { id: 'a', speciesId: 'sp_a' },
    ],
    edges: [
      { id: 'cd', from: 'c', to: 'd', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
      { id: 'bd', from: 'b', to: 'd', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
      { id: 'ac', from: 'a', to: 'c', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
      { id: 'ab', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {} },
    ],
  }));
  assert.deepEqual(diamond.topologicalOrder, ['a', 'b', 'c', 'd']);
});

test('compileEvolution validates triggers, conditions, depth/node bounds, costs, and catalogs', () => {
  // Custom trigger missing semantic field.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      triggers: [{ id: 'ritual', source: 'altar', freshness: 'same_day', dedupe: 'actor_day' }],
      edges: [],
    })),
    'missing_field',
    'triggers[0].consume',
  );
  // Duplicate trigger.
  assertCompileError(
    () => compileEvolution(minimalGraph({
      triggers: [
        { id: 'ritual', source: 'altar', freshness: 'same_day', dedupe: 'actor_day', consume: 'catalyst' },
        { id: 'ritual', source: 'altar', freshness: 'same_day', dedupe: 'actor_day', consume: 'catalyst' },
      ],
      edges: [],
    })),
    'duplicate_trigger',
    'triggers[1].id',
  );
  // Valid custom trigger with full semantics succeeds and evaluates.
  const custom = compileEvolution(minimalGraph({
    triggers: [{ id: 'ritual', source: 'altar', freshness: 'same_day', dedupe: 'actor_day', consume: 'catalyst' }],
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'ritual', priority: 5, when: 'c1', cost: {} }],
  }));
  assert.equal(custom.getTrigger('ritual').source, 'altar');
  assert.equal(custom.evaluate({ member: { speciesId: 'sp_a', alive: true }, facts: {}, trigger: 'ritual', day: 1 }).canEvolve, true);

  // Unknown condition, duplicate condition, callback in when, empty all/any, forbidden combinator.
  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: 'no_such', cost: {} }],
  })), 'unknown_condition', 'edges[0].when');

  assertCompileError(() => compileEvolution(minimalGraph({
    conditions: [
      { id: 'c1', source: 'member', path: 'alive', op: 'eq', value: true },
      { id: 'c1', source: 'member', path: 'alive', op: 'eq', value: false },
    ],
    edges: [],
  })), 'duplicate_condition', 'conditions[1].id');

  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: () => true, cost: {} }],
  })), 'invalid_condition');

  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: { all: [] }, cost: {} }],
  })), 'empty_combinator', 'edges[0].when.all');

  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: { any: [] }, cost: {} }],
  })), 'empty_combinator', 'edges[0].when.any');

  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: { all: ['c1'], any: ['c1'] }, cost: {} }],
  })), 'invalid_condition');

  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: { not: 'c1' }, cost: {} }],
  })), 'invalid_condition');

  // Depth 4 passes; depth 5 fails.
  const depth4 = { all: [{ any: [{ all: ['c1'] }] }] };
  assert.ok(compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: depth4, cost: {} }],
  })));
  const depth5 = { all: [{ any: [{ all: [{ any: ['c1'] }] }] }] };
  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: depth5, cost: {} }],
  })), 'max_depth_exceeded');

  // 32 total nodes (1 all + 31 leaves) passes; 33 nodes (1 all + 32 leaves) fails.
  assert.ok(compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: { all: Array(31).fill('c1') }, cost: {} }],
  })));
  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: { all: Array(32).fill('c1') }, cost: {} }],
  })), 'max_nodes_exceeded');

  // Invalid condition definitions.
  const badConditions = [
    [{ id: 'x', source: 'day', path: 'foo', op: 'eq', value: 1 }, 'invalid_condition'],
    [{ id: 'x', source: 'day', op: 'eq', value: '1' }, 'invalid_condition'],
    [{ id: 'x', source: 'day', op: 'exists' }, 'invalid_condition'],
    [{ id: 'x', source: 'member', op: 'eq', value: 1 }, 'missing_field'],
    [{ id: 'x', source: 'member', path: 'a.__proto__', op: 'eq', value: 1 }, 'invalid_path'],
    [{ id: 'x', source: 'member', path: 'a..b', op: 'eq', value: 1 }, 'invalid_path'],
    [{ id: 'x', source: 'member', path: 'a', op: 'exists', value: true }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'a', op: 'eq' }, 'missing_field'],
    [{ id: 'x', source: 'member', path: 'a', op: 'gt', value: NaN }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'a', op: 'in', value: [] }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'a', op: 'in', value: [1, '1'] }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'a', op: 'in', value: [1, 1] }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'a', op: 'in', value: [true] }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'ev', op: 'evidenceGte', value: { kind: 'k', min: 0 } }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'ev', op: 'evidenceGte', value: { kind: 'k', min: 1.5 } }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'ev', op: 'evidenceGte', value: { kind: 'k', min: 1, maxAgeDays: -1 } }, 'invalid_condition'],
    [{ id: 'x', source: 'member', path: 'ev', op: 'evidenceGte', value: { kind: 'k', min: 1, dedupeBy: [] } }, 'invalid_condition'],
  ];
  for (const [cond, code] of badConditions) {
    assertCompileError(() => compileEvolution(minimalGraph({ conditions: [cond], edges: [] })), code);
  }

  // Invalid costs & priority & targetTier & version.
  const badCosts = [
    null,
    { extra: 1 },
    { items: [{ itemId: 'i1', count: 0 }] },
    { items: [{ itemId: 'i1', count: -2 }] },
    { items: [{ itemId: 'i1', count: 1.2 }] },
    { items: [{ itemId: 'i1', count: Number.MAX_SAFE_INTEGER + 1 }] },
    { items: [{ itemId: 'i1', count: 1 }, { itemId: 'i1', count: 2 }] },
    { evidence: [{ kind: 'k', count: 0 }] },
    { evidence: [{ kind: 'k', count: 1 }, { kind: 'k', count: 1 }] },
    { namingPermit: 'yes' },
  ];
  for (const cost of badCosts) {
    assertCompileError(() => compileEvolution(minimalGraph({
      edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: 'c1', cost }],
    })), cost && cost.extra ? 'unknown_field' : cost === null ? 'invalid_record' : 'invalid_cost');
  }
  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: Infinity, when: 'c1', cost: {} }],
  })), 'invalid_priority');
  assertCompileError(() => compileEvolution(minimalGraph({
    edges: [{ id: 'e1', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when: 'c1', cost: {}, targetTier: 5 }],
  })), 'invalid_target_tier');
  assertCompileError(() => compileEvolution(minimalGraph({ version: 0 })), 'invalid_version');

  // Accessor getter trap is never invoked during compile.
  let getterCalled = false;
  const trapped = {};
  Object.defineProperty(trapped, 'nodes', {
    enumerable: true,
    get() { getterCalled = true; return []; },
  });
  assertCompileError(() => compileEvolution(trapped), 'invalid_record');
  assert.equal(getterCalled, false);

  // Injected catalog rejections (species, family mismatch, form, look, item, biome).
  assertCompileError(() => makeExemplarRules({
    nodes: [{ id: 'ghost_node', speciesId: 'unknown_sp' }],
    edges: [],
  }), 'unknown_species');

  assertCompileError(() => makeExemplarRules({
    nodes: [{ id: 'bad_fam', speciesId: 'lizardfolk_stalker', familyId: 'boarfolk' }],
    edges: [],
  }), 'family_species_mismatch');

  assertCompileError(() => makeExemplarRules({
    nodes: [{ id: 'bad_form', speciesId: 'lizardfolk_stalker', familyId: 'lizardfolk', form: 'wings' }],
    edges: [],
  }), 'unknown_form');

  // Unreachable 5-tuple (common + long_tusks + mud_bristle is not in BOARFOLK_LOOKS).
  assertCompileError(() => makeExemplarRules({
    nodes: [{
      id: 'bad_look',
      speciesId: 'boarfolk',
      familyId: 'boarfolk',
      form: 'long_tusks',
      look: { familyId: 'boarfolk', rank: 'common', specialty: null, form: 'long_tusks', regional: 'mud_bristle' },
    }],
    edges: [],
  }), 'unknown_look');

  assertCompileError(() => makeExemplarRules({
    edges: [{
      id: 'bad_item',
      from: 'lizardfolk',
      to: 'dragonkin_base',
      trigger: 'naming',
      priority: 1,
      when: 'alive',
      cost: { items: [{ itemId: 'no_such_item', count: 1 }], namingPermit: true },
    }],
  }), 'unknown_item');

  assertCompileError(() => makeExemplarRules({
    edges: [{
      id: 'bad_biome',
      from: 'lizardfolk',
      to: 'dragonkin_base',
      trigger: 'naming',
      priority: 1,
      when: 'alive',
      targetLookBiomeId: 'swamp',
      cost: { namingPermit: true },
    }],
  }), 'unreachable_look_biome');

  // Real SPECIES & families.profiles/byCard compile cleanly when valid.
  const realCatalogRules = compileEvolution({
    catalog: {
      species: SPECIES,
      families: families.byCard,
      items: ['drake_amber_core'],
    },
    nodes: [
      { id: 'liz', speciesId: 'lizardfolk_stalker', familyId: 'lizardfolk' },
      { id: 'gob', speciesId: 'goblin_scavenger', familyId: 'goblin' },
    ],
    edges: [
      { id: 'e', from: 'liz', to: 'gob', trigger: 'day_boundary', priority: 1, when: 'ok', cost: { items: [{ itemId: 'drake_amber_core', count: 1 }] } },
    ],
    conditions: [{ id: 'ok', source: 'member', path: 'alive', op: 'eq', value: true }],
  });
  assert.equal(realCatalogRules.nodes.length, 2);
});

test('compileEvolution rejects unreachable/contradictory conditions and accepts satisfiable branches', () => {
  const conds = [
    { id: 't1', source: 'member', path: 'tier', op: 'eq', value: 1 },
    { id: 't2', source: 'member', path: 'tier', op: 'eq', value: 2 },
    { id: 't3', source: 'member', path: 'tier', op: 'eq', value: 3 },
    { id: 'gt5', source: 'member', path: 'x', op: 'gt', value: 5 },
    { id: 'lt5', source: 'member', path: 'x', op: 'lt', value: 5 },
    { id: 'eq5', source: 'member', path: 'x', op: 'eq', value: 5 },
    { id: 'neq5', source: 'member', path: 'x', op: 'neq', value: 5 },
    { id: 'in12', source: 'member', path: 'tier', op: 'in', value: [1, 2] },
    { id: 'gte3', source: 'member', path: 'tier', op: 'gte', value: 3 },
    { id: 's_in', source: 'member', path: 'tag', op: 'in', value: ['a', 'b'] },
    { id: 's_out', source: 'member', path: 'tag', op: 'notIn', value: ['a', 'b'] },
    { id: 'bt', source: 'member', path: 'flag', op: 'eq', value: true },
    { id: 'bf', source: 'member', path: 'flag', op: 'eq', value: false },
    { id: 'bnt', source: 'member', path: 'flag', op: 'neq', value: true },
    { id: 'bnf', source: 'member', path: 'flag', op: 'neq', value: false },
    { id: 'inc_x', source: 'member', path: 'tags', op: 'includes', value: 'x' },
    { id: 'exc_x', source: 'member', path: 'tags', op: 'excludes', value: 'x' },
    { id: 'str1', source: 'member', path: 'tier', op: 'eq', value: '1' },
    { id: 'day_neg', source: 'day', op: 'lt', value: 0 },
    { id: 'day_gt5', source: 'day', op: 'gt', value: 5 },
    { id: 'day_lt6', source: 'day', op: 'lt', value: 6 },
    { id: 'day_frac', source: 'day', op: 'eq', value: 2.5 },
    { id: 'wrong_sp', source: 'member', path: 'speciesId', op: 'eq', value: 'other' },
    { id: 'wrong_form', source: 'member', path: 'form', op: 'eq', value: 'other' },
    { id: 'hp_gt', source: 'member', path: 'hpRatio', op: 'gt', value: 0.2 },
    { id: 'hp_lt', source: 'member', path: 'hpRatio', op: 'lt', value: 0.3 },
  ];

  const makeWithWhen = when => ({
    nodes: [
      { id: 'a', speciesId: 'sp_a', form: 'base' },
      { id: 'b', speciesId: 'sp_b' },
    ],
    edges: [{ id: 'e', from: 'a', to: 'b', trigger: 'day_boundary', priority: 1, when, cost: {} }],
    conditions: conds,
  });

  const unsat = [
    { all: ['t1', 't2'] },
    { all: ['gt5', 'lt5'] },
    { all: ['gt5', 'eq5'] },
    { all: ['eq5', 'gt5'] },
    { all: ['lt5', 'eq5'] },
    { all: ['eq5', 'lt5'] },
    { all: ['eq5', 'neq5'] },
    { all: ['in12', 'gte3'] },
    { all: ['s_in', 's_out'] },
    { all: ['bt', 'bf'] },
    { all: ['bnt', 'bnf'] },
    { all: ['inc_x', 'exc_x'] },
    { all: ['t1', 'str1'] },
    'day_neg',
    { all: ['day_gt5', 'day_lt6'] },
    'day_frac',
    'wrong_sp',
    'wrong_form',
    { any: [{ all: ['t1', 't2'] }, 't3'] },
    { all: [{ any: ['t1', 't2'] }, 't3'] },
  ];
  for (const when of unsat) {
    assertCompileError(() => compileEvolution(makeWithWhen(when)), 'unreachable_condition');
  }

  // Continuation backtracking: first branch of `any` conflicts with `t2`, second matches `t2`.
  assert.ok(compileEvolution(makeWithWhen({ all: [{ any: ['t1', 't2'] }, 't2'] })));
  // Non-integer float interval is satisfiable.
  assert.ok(compileEvolution(makeWithWhen({ all: ['hp_gt', 'hp_lt'] })));
});

test('evaluate sorts by priority desc then id asc, enforces missing-never-matches, and rejects bad runtime inputs', () => {
  const input = {
    nodes: [
      { id: 'a', speciesId: 'sp_a' },
      { id: 'b', speciesId: 'sp_b' },
      { id: 'c', speciesId: 'sp_c' },
      { id: 'd', speciesId: 'sp_d' },
      { id: 'e', speciesId: 'sp_e' },
    ],
    conditions: [
      { id: 'eq_ok', source: 'member', path: 'n', op: 'eq', value: 0 },
      { id: 'neq_ok', source: 'member', path: 'code', op: 'neq', value: 'blocked' },
      { id: 'notin_ok', source: 'member', path: 'code', op: 'notIn', value: ['x', 'y'] },
      { id: 'exc_ok', source: 'member', path: 'brokenParts', op: 'excludes', value: 'arm_r' },
      { id: 'inc_ok', source: 'member', path: 'tags', op: 'includes', value: 'veteran' },
      { id: 'ex_ok', source: 'facts', path: 'banner', op: 'exists' },
      { id: 'day_ok', source: 'day', op: 'gte', value: 3 },
      { id: 'lte_ok', source: 'member', path: 'hpRatio', op: 'lte', value: 0.9 },
    ],
    edges: [
      { id: 'edge_b', from: 'a', to: 'b', trigger: 'day_boundary', priority: 10, when: 'eq_ok', cost: {} },
      { id: 'edge_low', from: 'a', to: 'e', trigger: 'day_boundary', priority: -5, when: 'eq_ok', cost: {} },
      { id: 'edge_a', from: 'a', to: 'c', trigger: 'day_boundary', priority: 10, when: { any: ['inc_ok', 'ex_ok'] }, cost: {} },
      {
        id: 'edge_top',
        from: 'a',
        to: 'd',
        trigger: 'day_boundary',
        priority: 25,
        when: { all: ['eq_ok', 'neq_ok', 'notin_ok', 'exc_ok', 'day_ok', 'lte_ok'] },
        cost: {},
      },
    ],
  };
  const rules = compileEvolution(input);

  // Mutating input after compile has zero effect.
  input.edges.push({ id: 'mutated', from: 'a', to: 'b', trigger: 'day_boundary', priority: 999, when: 'eq_ok', cost: {} });
  input.nodes[0].speciesId = 'hacked';
  assert.equal(rules.edges.length, 4);
  assert.equal(rules.getNode('a').speciesId, 'sp_a');

  // Missing values never match neq / notIn / excludes / exists / eq / any.
  const emptyRes = rules.evaluate({ member: { speciesId: 'sp_a' }, facts: {}, trigger: 'day_boundary', day: 5 });
  assert.equal(emptyRes.ok, true);
  assert.equal(emptyRes.canEvolve, false);
  assert.deepEqual(
    emptyRes.evaluations.map(e => [e.edgeId, e.priority, e.eligible]),
    [
      ['edge_top', 25, false],
      ['edge_a', 10, false],
      ['edge_b', 10, false],
      ['edge_low', -5, false],
    ],
  );
  assert.deepEqual(
    emptyRes.evaluations[0].gaps.map(g => g.conditionId),
    ['eq_ok', 'neq_ok', 'notin_ok', 'exc_ok', 'lte_ok'],
  );
  assert.ok(emptyRes.evaluations[0].gaps.every(g => g.missing === true));
  assert.deepEqual(emptyRes.evaluations[1].gaps.map(g => g.conditionId), ['inc_ok', 'ex_ok']);

  // Type mismatch does not match; -0 matches 0; any clears gaps when one branch succeeds.
  const fullRes = rules.evaluate({
    member: { speciesId: 'sp_a', n: -0, code: 'ok', brokenParts: [], tags: [], hpRatio: 0.75 },
    facts: { banner: 'ash' },
    trigger: 'day_boundary',
    day: 5,
  });
  assert.equal(fullRes.canEvolve, true);
  assert.deepEqual(fullRes.candidates.map(c => c.edgeId), ['edge_top', 'edge_a', 'edge_b', 'edge_low']);
  assert.deepEqual(fullRes.candidates[1].gaps, []);

  // Type mismatch on eq/neq/gt stays unmatched.
  const typeMismatch = rules.evaluate({
    member: { speciesId: 'sp_a', n: '0', code: 123, brokenParts: 'none', hpRatio: '0.5' },
    facts: {},
    trigger: 'day_boundary',
    day: 5,
  });
  assert.equal(typeMismatch.canEvolve, false);
  assert.ok(typeMismatch.evaluations[0].gaps.every(g => g.missing === false));

  // Runtime rejections never throw and never invoke getters.
  let called = false;
  const getterMember = { speciesId: 'sp_a' };
  Object.defineProperty(getterMember, 'alive', { enumerable: true, get() { called = true; return true; } });
  assert.deepEqual(rules.evaluate(null), { ok: false, reason: 'invalid_query' });
  assert.deepEqual(rules.evaluate({ member: { speciesId: 'sp_a' }, facts: {}, trigger: 'day_boundary', day: 0, extra: 1 }), { ok: false, reason: 'invalid_query' });
  assert.deepEqual(rules.evaluate({ member: getterMember, facts: {}, trigger: 'day_boundary', day: 0 }), { ok: false, reason: 'invalid_member' });
  assert.equal(called, false);
  assert.deepEqual(rules.evaluate({ member: { speciesId: 'sp_a', cb: () => 1 }, facts: {}, trigger: 'day_boundary', day: 0 }), { ok: false, reason: 'invalid_member' });
  assert.deepEqual(rules.evaluate({ member: { speciesId: 'sp_a', bad: undefined }, facts: {}, trigger: 'day_boundary', day: 0 }), { ok: false, reason: 'invalid_member' });
  assert.deepEqual(rules.evaluate({ member: { speciesId: 'sp_a' }, facts: { fn: () => 1 }, trigger: 'day_boundary', day: 0 }), { ok: false, reason: 'invalid_facts' });
  assert.deepEqual(rules.evaluate({ member: { speciesId: 'sp_a' }, facts: {}, trigger: 'unknown_trig', day: 0 }), { ok: false, reason: 'unknown_trigger', trigger: 'unknown_trig' });
  assert.deepEqual(rules.evaluate({ member: { speciesId: 'sp_a' }, facts: {}, trigger: 'day_boundary', day: -1 }), { ok: false, reason: 'invalid_day' });
  assert.deepEqual(rules.evaluate({ member: { speciesId: 'sp_a' }, facts: {}, trigger: 'day_boundary', day: 1.5 }), { ok: false, reason: 'invalid_day' });

  // matchNode safely returns null on invalid/getter member.
  assert.equal(rules.matchNode(getterMember), null);
  assert.equal(called, false);
  assert.equal(rules.matchNode({ speciesId: 'sp_a' }).id, 'a');
  assert.equal(rules.edgesFrom('a').length, 4);
  assert.deepEqual(rules.edgesFrom('missing'), []);
});
