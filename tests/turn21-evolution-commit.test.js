/**
 * @file tests/turn21-evolution-commit.test.js
 * Turn 21 WP-21Z verification suite for `EvolutionTransaction` and `TemporaryForm`.
 *
 * Uses real `EventBus`, `InventoryService`, `compileEvolution`, `compileStatuses`,
 * `expansionLooks`, and `IdentityIds`, paired with contract-exact injected `members`
 * and `ledger` harnesses (no unreleased Wave 3/4 imports).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { EventBus } from '../src/core/EventBus.js';
import { createActorId, createWorldId } from '../src/core/IdentityIds.js';
import { compileEvolution } from '../src/ai/ecology/EvolutionRules.js';
import { expansionLooks } from '../src/ai/ecology/families/ExpansionLooks.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import * as EvolutionTxModule from '../src/domain/world/EvolutionTransaction.js';
import { createEvolutionTransaction } from '../src/domain/world/EvolutionTransaction.js';
import * as TemporaryFormModule from '../src/domain/world/TemporaryForm.js';
import { projectTemporaryForm } from '../src/domain/world/TemporaryForm.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const WORLD_A = createWorldId({ seed: 'turn21-wp21z-world-a', createdAtMs: 1766000000000 });
const WORLD_B = createWorldId({ seed: 'turn21-wp21z-world-b', createdAtMs: 1766000000000 });
const ISSUER_A = createActorId({ deterministicSeed: 'turn21-wp21z-issuer-a' });
const ISSUER_B = createActorId({ deterministicSeed: 'turn21-wp21z-issuer-b' });
const LIZARD_1 = createActorId({ deterministicSeed: 'turn21-wp21z-lizard-1' });
const LIZARD_2 = createActorId({ deterministicSeed: 'turn21-wp21z-lizard-2' });
const BOAR_1 = createActorId({ deterministicSeed: 'turn21-wp21z-boar-1' });
const WOLF_1 = createActorId({ deterministicSeed: 'turn21-wp21z-werewolf-1' });
const CAMP_1 = 'camp_swamp_01';
const CAMP_2 = 'camp_hills_01';

const cloneJson = value => JSON.parse(JSON.stringify(value));
const skey = (worldId, kind, id) => JSON.stringify([worldId, kind, id]);

function makeRules(extra = {}) {
  return compileEvolution({
    version: 1,
    catalog: {
      species: {
        lizardfolk_stalker: {
          biomes: ['swamp', 'river', 'river_network'],
          family: { id: 'lizardfolk', ranks: ['common', 'veteran', 'specialist', 'chief'], forms: ['base'] },
        },
        dragonkin: {
          biomes: ['high_plateau', 'alpine_mountain', 'volcanic'],
          family: { id: 'dragonkin', ranks: ['common', 'veteran', 'elite', 'drakelord', 'pyroarch'], forms: ['base', 'crested_horns', 'crowned_horns'] },
        },
        boarfolk: {
          biomes: ['rolling_hills', 'forest'],
          family: { id: 'boarfolk', ranks: ['common', 'veteran', 'specialist', 'chief'], forms: ['base', 'long_tusks'] },
        },
        snow_leopard: {
          biomes: ['alpine_mountain'],
          family: { id: 'snow_leopard', ranks: ['common', 'stalker', 'gap', 'chief', 'lord'], forms: ['base'] },
        },
      },
      looks: [
        { familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: null },
        { familyId: 'dragonkin', rank: 'pyroarch', specialty: null, form: 'crowned_horns', regional: null },
        { familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' },
        { familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'base', regional: null },
      ],
      items: ['drake_amber_core', 'hearth_salt'],
      biomes: ['swamp', 'river', 'river_network', 'high_plateau', 'alpine_mountain', 'volcanic', 'rolling_hills', 'forest'],
    },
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
      {
        id: 'dragonkin_lord',
        speciesId: 'dragonkin',
        familyId: 'dragonkin',
        form: 'crowned_horns',
        look: { familyId: 'dragonkin', rank: 'pyroarch', specialty: null, form: 'crowned_horns', regional: null },
        lookBiomeId: 'volcanic',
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
            'alive', 'not_in_combat', 'same_domain', 'in_range', 'no_in_progress',
            'one_defend', 'naming_authorized', 'naming_quota', 'catalyst_ready',
          ],
        },
        cost: {
          items: [{ itemId: 'drake_amber_core', count: 1 }],
          evidence: [{ kind: 'camp.defended', count: 1 }],
          namingPermit: true,
        },
      },
      {
        id: 'dragonkin_ascend_lord',
        from: 'dragonkin_base',
        to: 'dragonkin_lord',
        trigger: 'naming',
        priority: 120,
        residency: false,
        targetTier: 4,
        when: { all: ['alive', 'not_in_combat', 'naming_authorized', 'catalyst_ready'] },
        cost: {
          items: [{ itemId: 'drake_amber_core', count: 1 }],
          namingPermit: true,
        },
      },
      {
        id: 'boarfolk_trial_long_tusks',
        from: 'boarfolk_base',
        to: 'boarfolk_long_tusks',
        trigger: 'day_boundary',
        priority: 50,
        when: { all: ['alive', 'no_in_progress', 'tier_1', 'two_defends', 'one_forage'] },
        cost: {
          evidence: [
            { kind: 'camp.defended', count: 2 },
            { kind: 'forage.confirmed', count: 1 },
          ],
        },
      },
    ],
    conditions: [
      { id: 'alive', source: 'member', path: 'alive', op: 'eq', value: true, reason: 'member_not_alive' },
      { id: 'not_in_combat', source: 'member', path: 'inCombat', op: 'eq', value: false, reason: 'member_in_combat' },
      { id: 'same_domain', source: 'member', path: 'sameDomain', op: 'eq', value: true, reason: 'different_domain' },
      { id: 'in_range', source: 'member', path: 'inRange', op: 'eq', value: true, reason: 'out_of_range' },
      { id: 'no_in_progress', source: 'member', path: 'inProgress', op: 'eq', value: false, reason: 'change_in_progress' },
      { id: 'tier_1', source: 'member', path: 'tier', op: 'eq', value: 1, reason: 'wrong_tier' },
      { id: 'one_defend', source: 'member', path: 'evidence', op: 'evidenceGte', value: { kind: 'camp.defended', min: 1, maxAgeDays: 14 }, reason: 'missing_defend_evidence' },
      { id: 'two_defends', source: 'member', path: 'evidence', op: 'evidenceGte', value: { kind: 'camp.defended', min: 2, maxAgeDays: 14 }, reason: 'insufficient_defend_evidence' },
      { id: 'one_forage', source: 'member', path: 'evidence', op: 'evidenceGte', value: { kind: 'forage.confirmed', min: 1, maxAgeDays: 14 }, reason: 'missing_forage_evidence' },
      { id: 'naming_authorized', source: 'facts', path: 'naming.authorized', op: 'eq', value: true, reason: 'missing_naming_permit' },
      { id: 'naming_quota', source: 'facts', path: 'naming.quotaRemaining', op: 'gte', value: 1, reason: 'naming_quota_exhausted' },
      { id: 'catalyst_ready', source: 'facts', path: 'catalyst.drake_amber_core', op: 'gte', value: 1, reason: 'missing_catalyst' },
    ],
    ...extra,
  });
}

function makeLizardMember(overrides = {}) {
  return {
    actorId: LIZARD_1,
    campId: CAMP_1,
    worldId: WORLD_A,
    revision: 0,
    alive: true,
    speciesId: 'lizardfolk_stalker',
    familyId: 'lizardfolk',
    form: 'base',
    tier: 0,
    roleId: 'warrior',
    tags: ['tactician'],
    legacyRole: 'DPS',
    hpRatio: 0.62,
    biomeId: 'swamp',
    domainId: 0,
    pos: { x: 12, y: 0, z: -4 },
    parts: ['head', 'torso', 'arm_l', 'arm_r', 'tail_lizard'],
    brokenParts: ['tail_lizard'],
    equippedIds: ['inst_spear_01', 'inst_shield_02'],
    memory: { state: 'ROUTINE', suspicion: 10, searchDurationMs: 9000 },
    bonds: [{ targetId: 'npc_elder', trust: 40 }],
    ownerId: 'clan_marsh',
    factionId: 'lizardfolk_swamp',
    inCombat: false,
    sameDomain: true,
    inRange: true,
    inProgress: false,
    present: true,
    evidence: [
      { id: 'ev_def_1', kind: 'camp.defended', verified: true, day: 4, actorId: LIZARD_1, worldId: WORLD_A, commandId: 'def_cmd_1' },
    ],
    usedEvidenceIds: [],
    ...overrides,
  };
}

function makeBoarMember(overrides = {}) {
  return {
    actorId: BOAR_1,
    campId: CAMP_2,
    worldId: WORLD_A,
    revision: 0,
    alive: true,
    speciesId: 'boarfolk',
    familyId: 'boarfolk',
    form: 'base',
    tier: 1,
    roleId: 'archer',
    tags: [],
    legacyRole: 'DPS',
    hpRatio: 0.85,
    biomeId: 'rolling_hills',
    parts: ['head', 'torso', 'arm_l', 'arm_r', 'leg_l', 'leg_r'],
    brokenParts: ['arm_l'],
    equippedIds: ['inst_bow_01'],
    memory: { state: 'ROUTINE', suspicion: 0, searchDurationMs: 8000 },
    bonds: [],
    inCombat: false,
    inProgress: false,
    present: true,
    evidence: [
      { id: 'ev_d1', kind: 'camp.defended', verified: true, day: 2, actorId: BOAR_1, worldId: WORLD_A, commandId: 'cmd_d1' },
      { id: 'ev_d2', kind: 'camp.defended', verified: true, day: 3, actorId: BOAR_1, worldId: WORLD_A, commandId: 'cmd_d2' },
      { id: 'ev_d3', kind: 'camp.defended', verified: true, day: 4, actorId: BOAR_1, worldId: WORLD_A, commandId: 'cmd_d3' },
      { id: 'ev_f1', kind: 'forage.confirmed', verified: true, day: 4, actorId: BOAR_1, worldId: WORLD_A, commandId: 'cmd_f1' },
    ],
    usedEvidenceIds: [],
    ...overrides,
  };
}

function validDragonkinMigration({ member }) {
  return {
    ok: true,
    footprintOk: true,
    parts: ['head', 'torso', 'arm_l', 'arm_r', 'tail_drake', 'crest'],
    brokenPartsMap: { tail_lizard: 'tail_drake' },
    equippedIds: member.equippedIds.slice(0, 1),
    unequippedIds: member.equippedIds.slice(1),
    roleId: member.roleId,
    tags: member.tags,
    legacyRole: member.legacyRole,
  };
}

function makeMembersHarness(initial = [], hooks = {}) {
  const store = new Map();
  const keyOf = (campId, actorId) => JSON.stringify([campId, actorId]);
  for (const m of initial) store.set(keyOf(m.campId, m.actorId), cloneJson(m));
  let prepareCalls = 0;

  return {
    store,
    getPrepareCalls: () => prepareCalls,
    snapshot: () => cloneJson([...store.entries()].sort((a, b) => a[0].localeCompare(b[0]))),
    setMember(m) {
      store.set(keyOf(m.campId, m.actorId), cloneJson(m));
    },
    readMember({ campId, actorId }) {
      if (hooks.onRead) return hooks.onRead({ campId, actorId, store });
      const row = store.get(keyOf(campId, actorId));
      return row ? Object.freeze(cloneJson(row)) : null;
    },
    prepareMemberChange({ campId, actorId, expectedRevision, next }) {
      prepareCalls += 1;
      if (hooks.onPrepare) return hooks.onPrepare({ campId, actorId, expectedRevision, next, store });
      const k = keyOf(campId, actorId);
      const before = store.get(k);
      if (!before) return { ok: false, reason: 'member_not_found' };
      if (before.revision !== expectedRevision) return { ok: false, reason: 'revision_mismatch' };
      const saved = cloneJson(before);
      let used = false;
      let reverted = false;
      return {
        ok: true,
        commit() {
          if (used) return { ok: false, reason: 'ticket_already_used' };
          used = true;
          if (hooks.onTicketCommit) return hooks.onTicketCommit({ campId, actorId, next, saved, store, k });
          const cur = store.get(k);
          if (!cur || cur.revision !== expectedRevision) return { ok: false, reason: 'revision_mismatch' };
          const updated = cloneJson({ ...cur, ...next, revision: expectedRevision + 1 });
          store.set(k, updated);
          return { ok: true, revision: updated.revision };
        },
        rollback() {
          if (hooks.onTicketRollback) {
            const r = hooks.onTicketRollback({ campId, actorId, saved, store, k, reverted });
            if (r !== undefined) return r;
          }
          if (reverted) return { ok: true };
          reverted = true;
          store.set(k, cloneJson(saved));
          return { ok: true };
        },
      };
    },
  };
}

function makeLedgerHarness(options = {}) {
  let state = {
    worldId: options.worldId ?? WORLD_A,
    revision: 0,
    receipts: {},
    maxReceipts: options.maxReceipts ?? 100,
    quotaByIssuer: cloneJson(options.quotaByIssuer ?? { [ISSUER_A]: 2, [ISSUER_B]: 2 }),
    sharedQuota: options.sharedQuota ?? null,
    permits: cloneJson(options.permits ?? {
      permit_1: { issuerId: ISSUER_A, revision: 1, consumed: false },
      permit_2: { issuerId: ISSUER_B, revision: 1, consumed: false },
    }),
    claimedTitles: cloneJson(options.claimedTitles ?? {}),
    claimedSlots: cloneJson(options.claimedSlots ?? {}),
    evolvedDayByActor: cloneJson(options.evolvedDayByActor ?? {}),
    locks: {},
    consumedEvidence: {},
  };
  const hooks = options.hooks ?? {};
  const deferred = [];

  function dedupeKey(worldId, issuerId, commandId) {
    return JSON.stringify([worldId, issuerId, commandId]);
  }

  const ledger = {
    worldId: state.worldId,
    getRevision: () => state.revision,
    snapshot: () => cloneJson(state),
    serialize: () => JSON.stringify(state),
    restore(raw) {
      state = JSON.parse(raw);
      ledger.worldId = state.worldId;
    },
    setPermit(permitId, value) {
      state.permits[permitId] = cloneJson(value);
      state.revision += 1;
    },
    bumpRevision() {
      state.revision += 1;
    },
    createSavepoint(spOpts = {}) {
      if (hooks.onCreateSavepoint) return hooks.onCreateSavepoint(spOpts);
      const snap = cloneJson(state);
      const frame = spOpts.deferPublish ? { entries: [], sink: spOpts.sink ?? null, nextOrder: spOpts.nextOrder ?? null } : null;
      if (frame) deferred.push(frame);
      return { snap, frame };
    },
    rollbackToSavepoint(sp) {
      if (hooks.onRollback) {
        const r = hooks.onRollback(sp);
        if (r !== undefined) return r;
      }
      if (sp.frame) {
        const idx = deferred.indexOf(sp.frame);
        if (idx >= 0) deferred.splice(idx, 1);
      }
      state = cloneJson(sp.snap);
      return { ok: true };
    },
    commitSavepoint(sp) {
      if (hooks.onCommitSavepoint) return hooks.onCommitSavepoint(sp);
      if (sp.frame) {
        const idx = deferred.indexOf(sp.frame);
        if (idx >= 0) deferred.splice(idx, 1);
        if (Array.isArray(sp.frame.sink)) {
          for (const e of sp.frame.entries) sp.frame.sink.push(e);
        }
      }
      return { ok: true };
    },
    getReceipt({ worldId, issuerId, commandId }) {
      if (hooks.onGetReceipt) return hooks.onGetReceipt({ worldId, issuerId, commandId, state });
      return state.receipts[dedupeKey(worldId, issuerId, commandId)] ?? null;
    },
    canCommitMember({ worldId, actorId, day }) {
      if (worldId !== state.worldId) return { ok: false, reason: 'world_mismatch' };
      if (state.evolvedDayByActor[actorId] === day) return { ok: false, reason: 'already_evolved_today' };
      return { ok: true };
    },
    lockMember({ worldId, actorId, commandId, day }) {
      if (hooks.onLockMember) {
        const r = hooks.onLockMember({ worldId, actorId, commandId, day, state });
        if (r !== undefined) return r;
      }
      if (worldId !== state.worldId) return { ok: false, reason: 'world_mismatch' };
      if (state.locks[actorId]) return { ok: false, reason: 'member_locked' };
      if (state.evolvedDayByActor[actorId] === day) return { ok: false, reason: 'already_evolved_today' };
      state.locks[actorId] = commandId;
      state.evolvedDayByActor[actorId] = day;
      state.revision += 1;
      return { ok: true };
    },
    checkUniqueSlot({ worldId, slotKey }) {
      if (worldId !== state.worldId) return { ok: false, reason: 'world_mismatch' };
      if (state.claimedSlots[slotKey]) return { ok: false, reason: 'unique_slot_occupied' };
      return { ok: true };
    },
    claimUniqueSlot({ worldId, slotKey, actorId }) {
      if (hooks.onClaimUniqueSlot) {
        const r = hooks.onClaimUniqueSlot({ worldId, slotKey, actorId, state });
        if (r !== undefined) return r;
      }
      if (worldId !== state.worldId) return { ok: false, reason: 'world_mismatch' };
      if (state.claimedSlots[slotKey]) return { ok: false, reason: 'unique_slot_occupied' };
      state.claimedSlots[slotKey] = { actorId, alive: true };
      state.revision += 1;
      return { ok: true };
    },
    checkNaming({ worldId, issuerId, titleId, permitId, revision }) {
      if (worldId !== state.worldId) return { ok: false, reason: 'world_mismatch' };
      const p = state.permits[permitId];
      if (!p || p.consumed || p.revision !== revision || p.issuerId !== issuerId) {
        return { ok: false, reason: 'permit_invalid' };
      }
      if (state.claimedTitles[titleId]) return { ok: false, reason: 'title_already_claimed' };
      if (state.sharedQuota !== null && state.sharedQuota < 1) return { ok: false, reason: 'naming_quota_exhausted' };
      if ((state.quotaByIssuer[issuerId] ?? 0) < 1) return { ok: false, reason: 'naming_quota_exhausted' };
      return { ok: true };
    },
    consumeNaming({ worldId, issuerId, actorId, titleId, permitId, revision }) {
      if (hooks.onConsumeNaming) {
        const r = hooks.onConsumeNaming({ worldId, issuerId, actorId, titleId, permitId, revision, state });
        if (r !== undefined) return r;
      }
      if (worldId !== state.worldId) return { ok: false, reason: 'world_mismatch' };
      const p = state.permits[permitId];
      if (!p) return { ok: false, reason: 'permit_not_found' };
      if (p.consumed) return { ok: false, reason: 'permit_already_consumed' };
      if (p.revision !== revision) return { ok: false, reason: 'permit_revision_mismatch' };
      if (p.issuerId !== issuerId) return { ok: false, reason: 'permit_issuer_mismatch' };
      if (state.claimedTitles[titleId]) return { ok: false, reason: 'title_already_claimed' };
      if (state.sharedQuota !== null) {
        if (state.sharedQuota < 1) return { ok: false, reason: 'naming_quota_exhausted' };
        state.sharedQuota -= 1;
      }
      if ((state.quotaByIssuer[issuerId] ?? 0) < 1) return { ok: false, reason: 'naming_quota_exhausted' };
      state.quotaByIssuer[issuerId] -= 1;
      p.consumed = true;
      state.claimedTitles[titleId] = { actorId, issuerId };
      state.revision += 1;
      return { ok: true, claimId: `claim_${titleId}`, quotaRemaining: state.quotaByIssuer[issuerId] };
    },
    hasConsumedEvidence({ worldId, actorId, evidenceId }) {
      return Boolean(state.consumedEvidence[JSON.stringify([worldId, actorId, evidenceId])]);
    },
    consumeEvidence({ worldId, actorId, evidenceIds }) {
      for (const eid of evidenceIds) {
        const k = JSON.stringify([worldId, actorId, eid]);
        if (state.consumedEvidence[k]) return { ok: false, reason: 'evidence_already_consumed' };
      }
      for (const eid of evidenceIds) {
        state.consumedEvidence[JSON.stringify([worldId, actorId, eid])] = true;
      }
      state.revision += 1;
      return { ok: true };
    },
    recordReceipt({ worldId, issuerId, commandId, payloadHash, receipt }) {
      if (hooks.onRecordReceipt) {
        const r = hooks.onRecordReceipt({ worldId, issuerId, commandId, payloadHash, receipt, state });
        if (r !== undefined) return r;
      }
      if (Object.keys(state.receipts).length >= state.maxReceipts) {
        return { ok: false, reason: 'receipt_capacity_exceeded' };
      }
      state.receipts[dedupeKey(worldId, issuerId, commandId)] = { payloadHash, receipt: cloneJson(receipt) };
      delete state.locks[receipt.actorId];
      state.revision += 1;
      return { ok: true };
    },
  };
  return ledger;
}

function makeInventory(seedActors = {}) {
  const bus = new EventBus();
  const inv = new InventoryService({ eventBus: bus, sessionId: 'sess_z', nowMs: () => 1000 });
  for (const [actorId, items] of Object.entries(seedActors)) {
    const res = inv.addItems(actorId, items, { commandId: `seed_${actorId}` });
    assert.equal(res.ok, true, `seed addItems failed: ${res.reason}`);
  }
  const events = [];
  bus.subscribe('*', ev => events.push(ev));
  return { inv, bus, events };
}

function snapshotInventory(inv) {
  return {
    revision: inv.getRevision(),
    nextInstanceSeq: inv._nextInstanceSeq,
    nextEventSeq: inv._nextEventSeq,
    containers: cloneJson([...inv._containers.entries()]),
    receiptKeys: [...inv._receipts.keys()].sort(),
  };
}

test('1. Export budget is exactly 1 named export per production module and zero external imports', () => {
  assert.deepEqual(Object.keys(EvolutionTxModule), ['createEvolutionTransaction']);
  assert.deepEqual(Object.keys(TemporaryFormModule), ['projectTemporaryForm']);
  const txSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/domain/world/EvolutionTransaction.js'), 'utf8');
  const tfSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/domain/world/TemporaryForm.js'), 'utf8');
  assert.equal(/^\s*import\s+/m.test(txSrc), false, 'EvolutionTransaction should have zero external imports');
  assert.equal(/^\s*import\s+/m.test(tfSrc), false, 'TemporaryForm should have zero external imports');

  assert.throws(() => createEvolutionTransaction(null), TypeError);
  assert.throws(() => createEvolutionTransaction({}), TypeError);
  assert.throws(
    () => createEvolutionTransaction({ rules: {}, members: {}, ledger: {}, bogus: true }),
    err => err instanceof TypeError && err.code === 'unknown_option',
  );
  assert.throws(
    () => createEvolutionTransaction({ rules: Promise.resolve({}), members: {}, ledger: {} }),
    err => err instanceof TypeError && err.code === 'invalid_rules',
  );
});

test('2. Naming exemplar: lizardfolk -> dragonkin preview, commit, residency, preservation, and causal publish', () => {
  const rules = makeRules();
  const members = makeMembersHarness([makeLizardMember()]);
  const ledger = makeLedgerHarness();
  const { inv, events } = makeInventory({
    [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 2 }],
  });

  // Without authorizeNaming: preview and commit both reject with zero mutations.
  const txNoAuth = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    looks: expansionLooks,
    validateMigration: validDragonkinMigration,
  });
  const req = {
    worldId: WORLD_A,
    commandId: 'cmd_name_01',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title:ash_drake_01',
  };
  const ctx = { worldId: WORLD_A, issuerId: ISSUER_A, day: 5, issuerDomainId: 0 };

  const preNoAuth = txNoAuth.preview(req, ctx);
  assert.equal(preNoAuth.ok, false);
  assert.equal(preNoAuth.reason, 'missing_naming_authorizer');
  assert.ok(preNoAuth.gaps.length >= 1);
  assert.equal(inv.getItemCount(ISSUER_A, 'drake_amber_core'), 2);
  assert.equal(events.length, 0);

  let authCalls = 0;
  const order = [];
  events.length = 0;
  const { inv: inv2, bus: bus2 } = makeInventory({
    [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 2 }],
  });
  bus2.subscribe('inventory.items_removed', () => order.push('inv_event'));

  const tx = createEvolutionTransaction({
    rules,
    members,
    inventory: inv2,
    ledger,
    looks: expansionLooks,
    validateMigration: validDragonkinMigration,
    authorizeNaming(arg) {
      authCalls += 1;
      assert.deepEqual(Object.keys(arg).sort(), ['actorId', 'day', 'edgeId', 'issuerId', 'titleId', 'worldId']);
      return { ok: true, permitId: 'permit_1', revision: 1, quotaRemaining: 2, worldId: WORLD_A };
    },
    onPublish(ev) {
      order.push(`publish:${ev.type}`);
    },
    onPresentation() {
      order.push('presentation');
      return { release() {} };
    },
  });

  const preview = tx.preview(req, ctx);
  assert.equal(preview.ok, true);
  assert.equal(preview.eligible, true);
  assert.equal(preview.mode, 'preview');
  assert.equal(inv2.getItemCount(ISSUER_A, 'drake_amber_core'), 2);
  assert.equal(order.length, 0);
  const callsAfterPreview = authCalls;

  const committed = tx.commit(req, ctx);
  assert.equal(committed.ok, true, `expected ok, got ${committed.reason}`);
  assert.equal(committed.idempotentReplay, false);
  assert.equal(committed.committedRevision, 1);
  assert.ok(authCalls > callsAfterPreview, 'authorizeNaming must be re-checked at commit time');
  assert.equal(inv2.getItemCount(ISSUER_A, 'drake_amber_core'), 1);
  assert.deepEqual(order, ['inv_event', 'publish:evolution.committed', 'presentation']);

  const updated = members.readMember({ campId: CAMP_1, actorId: LIZARD_1 });
  assert.equal(updated.actorId, LIZARD_1);
  assert.equal(updated.speciesId, 'dragonkin');
  assert.equal(updated.familyId, 'dragonkin');
  assert.equal(updated.form, 'base');
  assert.equal(updated.revision, 1);
  assert.equal(updated.hpRatio, 0.62);
  assert.deepEqual(updated.brokenParts, ['tail_drake']);
  assert.deepEqual(updated.equippedIds, ['inst_spear_01']);
  assert.deepEqual(updated.unequippedIds, ['inst_shield_02']);
  assert.deepEqual(updated.memory, { state: 'ROUTINE', suspicion: 10, searchDurationMs: 9000 });
  assert.deepEqual(updated.bonds, [{ targetId: 'npc_elder', trust: 40 }]);
  assert.equal(updated.ownerId, 'clan_marsh');
  assert.equal(updated.factionId, 'lizardfolk_swamp');
  assert.equal(updated.biomeId, 'swamp', 'real site biomeId must never be fabricated');
  assert.equal(updated.lookBiomeId, 'high_plateau');
  assert.equal(updated.residency.siteBiomeId, 'swamp');
  assert.equal(updated.residency.lookBiomeId, 'high_plateau');
  assert.equal(updated.residency.sourceSpeciesId, 'lizardfolk_stalker');
  assert.equal(updated.residency.targetSpeciesId, 'dragonkin');
  assert.deepEqual(updated.usedEvidenceIds, ['ev_def_1']);
  assert.equal(updated.titleId, 'title:ash_drake_01');
});

test('3. Reference exemplar: two callers racing for same naming titleId or shared quota; only first deducts', () => {
  const rules = makeRules();
  const liz1 = makeLizardMember({ actorId: LIZARD_1 });
  const liz2 = makeLizardMember({
    actorId: LIZARD_2,
    evidence: [{ id: 'ev_def_2', kind: 'camp.defended', verified: true, day: 4, actorId: LIZARD_2, worldId: WORLD_A }],
  });
  const members = makeMembersHarness([liz1, liz2]);
  const ledger = makeLedgerHarness();
  const { inv } = makeInventory({
    [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }],
    [ISSUER_B]: [{ id: 'drake_amber_core', quantity: 1 }],
  });

  const removedBy = [];
  const origRemove = inv.removeItems.bind(inv);
  inv.removeItems = (actorId, items, opts) => {
    removedBy.push(actorId);
    return origRemove(actorId, items, opts);
  };

  const tx = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    looks: expansionLooks,
    validateMigration: validDragonkinMigration,
    authorizeNaming({ issuerId }) {
      const permitId = issuerId === ISSUER_A ? 'permit_1' : 'permit_2';
      return { ok: true, permitId, revision: 1, quotaRemaining: 2 };
    },
  });

  // Both use the same commandId (different issuers -> distinct dedupe keys) and same titleId.
  const first = tx.commit(
    {
      worldId: WORLD_A,
      commandId: 'race_cmd',
      actorId: LIZARD_1,
      campId: CAMP_1,
      edgeId: 'lizardfolk_to_dragonkin_naming',
      expectedRevision: 0,
      titleId: 'title:shared_crown',
    },
    { issuerId: ISSUER_A, day: 5 },
  );
  assert.equal(first.ok, true);

  const invSnapAfterFirst = snapshotInventory(inv);
  const second = tx.commit(
    {
      worldId: WORLD_A,
      commandId: 'race_cmd',
      actorId: LIZARD_2,
      campId: CAMP_1,
      edgeId: 'lizardfolk_to_dragonkin_naming',
      expectedRevision: 0,
      titleId: 'title:shared_crown',
    },
    { issuerId: ISSUER_B, day: 5 },
  );
  assert.equal(second.ok, false);
  assert.equal(second.reason, 'title_already_claimed');
  assert.deepEqual(removedBy, [ISSUER_A], 'second caller must never invoke removeItems');
  assert.equal(inv.getItemCount(ISSUER_B, 'drake_amber_core'), 1);
  assert.deepEqual(snapshotInventory(inv), invSnapAfterFirst);
  assert.equal(members.readMember({ campId: CAMP_1, actorId: LIZARD_2 }).speciesId, 'lizardfolk_stalker');

  // Shared quota of 1 across distinct titles also prevents second deduction.
  const ledgerQuota = makeLedgerHarness({ sharedQuota: 1 });
  const members2 = makeMembersHarness([liz1, liz2]);
  const { inv: invQ } = makeInventory({
    [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }],
    [ISSUER_B]: [{ id: 'drake_amber_core', quantity: 1 }],
  });
  const removedQ = [];
  const origQ = invQ.removeItems.bind(invQ);
  invQ.removeItems = (actorId, items, opts) => {
    removedQ.push(actorId);
    return origQ(actorId, items, opts);
  };
  const txQ = createEvolutionTransaction({
    rules,
    members: members2,
    inventory: invQ,
    ledger: ledgerQuota,
    validateMigration: validDragonkinMigration,
    authorizeNaming({ issuerId }) {
      return { ok: true, permitId: issuerId === ISSUER_A ? 'permit_1' : 'permit_2', revision: 1, quotaRemaining: 1 };
    },
  });
  assert.equal(
    txQ.commit(
      { worldId: WORLD_A, commandId: 'q1', actorId: LIZARD_1, campId: CAMP_1, edgeId: 'lizardfolk_to_dragonkin_naming', expectedRevision: 0, titleId: 'title:one' },
      { issuerId: ISSUER_A, day: 5 },
    ).ok,
    true,
  );
  const q2 = txQ.commit(
    { worldId: WORLD_A, commandId: 'q2', actorId: LIZARD_2, campId: CAMP_1, edgeId: 'lizardfolk_to_dragonkin_naming', expectedRevision: 0, titleId: 'title:two' },
    { issuerId: ISSUER_B, day: 5 },
  );
  assert.equal(q2.ok, false);
  assert.equal(q2.reason, 'naming_quota_exhausted');
  assert.deepEqual(removedQ, [ISSUER_A]);
});

test('4. Independent trial exemplar (boarfolk) works without naming permit, deduplicates evidence, blocks namingOnly', () => {
  const rules = makeRules();
  // Derived duplicate defend sharing same commandId fails to meet two_defends.
  const dupBoar = makeBoarMember({
    evidence: [
      { id: 'ev_d1', kind: 'camp.defended', verified: true, day: 2, actorId: BOAR_1, worldId: WORLD_A, commandId: 'same_cmd' },
      { id: 'ev_d2', kind: 'camp.defended', verified: true, day: 2, actorId: BOAR_1, worldId: WORLD_A, commandId: 'same_cmd' },
      { id: 'ev_f1', kind: 'forage.confirmed', verified: true, day: 4, actorId: BOAR_1, worldId: WORLD_A, commandId: 'cmd_f1' },
    ],
  });
  const membersDup = makeMembersHarness([dupBoar]);
  const ledgerDup = makeLedgerHarness();
  const txDup = createEvolutionTransaction({ rules, members: membersDup, ledger: ledgerDup, looks: expansionLooks });
  const failRes = txDup.commit(
    { worldId: WORLD_A, commandId: 'trial_1', actorId: BOAR_1, campId: CAMP_2, edgeId: 'boarfolk_trial_long_tusks', expectedRevision: 0 },
    { issuerId: 'system:day_boundary', day: 5 },
  );
  assert.equal(failRes.ok, false);
  assert.equal(failRes.reason, 'conditions_not_met');
  assert.deepEqual(membersDup.readMember({ campId: CAMP_2, actorId: BOAR_1 }).usedEvidenceIds, []);

  // Passing titleId on non-naming edge is rejected.
  const members = makeMembersHarness([makeBoarMember()]);
  const ledger = makeLedgerHarness();
  const tx = createEvolutionTransaction({ rules, members, ledger, looks: expansionLooks });
  const withTitle = tx.commit(
    { worldId: WORLD_A, commandId: 'trial_t', actorId: BOAR_1, campId: CAMP_2, edgeId: 'boarfolk_trial_long_tusks', expectedRevision: 0, titleId: 'title:nope' },
    { issuerId: 'system:day_boundary', day: 5 },
  );
  assert.equal(withTitle.ok, false);
  assert.equal(withTitle.reason, 'unexpected_title_id');

  // Valid boarfolk trial consumes exactly 2 defends (d1, d2) + 1 forage (f1), preserving d3.
  const okRes = tx.commit(
    { worldId: WORLD_A, commandId: 'trial_ok', actorId: BOAR_1, campId: CAMP_2, edgeId: 'boarfolk_trial_long_tusks', expectedRevision: 0 },
    { issuerId: 'system:day_boundary', day: 5 },
  );
  assert.equal(okRes.ok, true, `expected ok, got ${okRes.reason}`);
  assert.deepEqual(okRes.consumedEvidenceIds, ['ev_d1', 'ev_d2', 'ev_f1']);
  const updated = members.readMember({ campId: CAMP_2, actorId: BOAR_1 });
  assert.equal(updated.form, 'long_tusks');
  assert.equal(updated.speciesId, 'boarfolk');
  assert.equal(updated.hpRatio, 0.85);
  assert.deepEqual(updated.brokenParts, ['arm_l']);
  assert.deepEqual(updated.usedEvidenceIds, ['ev_d1', 'ev_d2', 'ev_f1']);

  // Defense-in-depth: forged mock rules exposing namingOnly edge without namingPermit is rejected.
  const bypassRules = {
    getEdge: () => ({ id: 'bad', from: 'lizardfolk', to: 'dragonkin_base', trigger: 'day_boundary', cost: {} }),
    getNode: id => (id === 'lizardfolk'
      ? { id: 'lizardfolk', speciesId: 'lizardfolk_stalker' }
      : { id: 'dragonkin_base', speciesId: 'dragonkin', namingOnly: true }),
    evaluate: () => ({ ok: true, evaluations: [] }),
  };
  const txBypass = createEvolutionTransaction({
    rules: bypassRules,
    members: makeMembersHarness([makeLizardMember()]),
    ledger: makeLedgerHarness(),
  });
  const bypassRes = txBypass.commit(
    { worldId: WORLD_A, commandId: 'b1', actorId: LIZARD_1, campId: CAMP_1, edgeId: 'bad', expectedRevision: 0 },
    { issuerId: 'system:day_boundary', day: 5 },
  );
  assert.equal(bypassRes.ok, false);
  assert.equal(bypassRes.reason, 'naming_only_target_requires_permit');
});

test('5. Strict request whitelist, trusted context binding, anti-deserialization, authority, and cross-world rejection', () => {
  const rules = makeRules();
  const members = makeMembersHarness([makeLizardMember()]);
  const ledger = makeLedgerHarness();
  const { inv } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 2 }] });
  let getterCalled = false;

  const tx = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    worldId: WORLD_A,
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });

  const baseReq = {
    worldId: WORLD_A,
    commandId: 'c1',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 't1',
  };
  const ctx = { issuerId: ISSUER_A, day: 5 };

  for (const field of ['issuerId', 'authorized', 'permit', 'permitId', 'authorizeNaming', 'facts', 'day', 'displayName', 'cost']) {
    const res = tx.commit({ ...baseReq, [field]: 'injected' }, ctx);
    assert.equal(res.ok, false, `field ${field} should be rejected`);
    assert.equal(res.reason, 'unknown_request_field');
  }

  const withGetter = { ...baseReq };
  Object.defineProperty(withGetter, 'titleId', {
    enumerable: true,
    get() {
      getterCalled = true;
      return 't1';
    },
  });
  assert.equal(tx.commit(withGetter, ctx).reason, 'invalid_request');
  assert.equal(getterCalled, false, 'getter must never be invoked');

  const withProto = JSON.parse('{"worldId":"w","__proto__":{"x":1}}');
  assert.equal(tx.commit(withProto, ctx).reason, 'invalid_request');

  const withSym = { ...baseReq, [Symbol('s')]: 1 };
  assert.equal(tx.commit(withSym, ctx).reason, 'invalid_request');

  assert.equal(tx.commit({ ...baseReq, titleId: undefined }, ctx).reason, 'invalid_title_id');
  const noTitle = { ...baseReq };
  delete noTitle.titleId;
  assert.equal(tx.commit(noTitle, ctx).reason, 'missing_title_id');

  // Context rejections.
  assert.equal(tx.commit(baseReq).reason, 'missing_trusted_context');
  assert.equal(tx.commit(baseReq, { ...ctx, authorized: true }).reason, 'unknown_context_field');
  assert.equal(tx.commit(baseReq, { ...ctx, permitId: 'permit_1' }).reason, 'unknown_context_field');
  assert.equal(tx.commit(baseReq, { ...ctx, facts: { naming: { authorized: true } } }).reason, 'forbidden_untrusted_fact');
  assert.equal(tx.commit(baseReq, { ...ctx, facts: { catalyst: { drake_amber_core: 99 } } }).reason, 'forbidden_untrusted_fact');
  assert.equal(tx.commit(baseReq, { ...ctx, authority: 'guest' }).reason, 'authority_not_allowed');
  assert.equal(tx.commit(baseReq, { ...ctx, authority: 'host' }).reason, 'authority_not_allowed');
  assert.equal(tx.commit(baseReq, { ...ctx, worldId: WORLD_B }).reason, 'world_mismatch');
  assert.equal(tx.commit(baseReq, { ...ctx, facts: { worldId: WORLD_B } }).reason, 'world_mismatch');
  assert.equal(tx.commit({ ...baseReq, worldId: WORLD_B }, ctx).reason, 'world_mismatch');

  // Bound readContext rejects call-site context override.
  const txBound = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    readContext: () => ({ issuerId: ISSUER_A, day: 5 }),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  assert.equal(txBound.commit(baseReq, { issuerId: ISSUER_B, day: 5 }).reason, 'unexpected_context_argument');
  assert.equal(txBound.preview(baseReq).ok, true);

  // Deserialized auth object/string passed as authorizeNaming is rejected.
  const txDeser = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    authorizeNaming: { ok: true, permitId: 'permit_1', revision: 1 },
  });
  assert.equal(txDeser.commit(baseReq, ctx).reason, 'invalid_naming_authorizer');
});

test('6. Sync/async/generator/thenable/throw rejection and read-only authorizeNaming enforcement', () => {
  const rules = makeRules();
  const baseReq = {
    worldId: WORLD_A,
    commandId: 'async_1',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title:a1',
  };
  const ctx = { issuerId: ISSUER_A, day: 5 };

  const badAuthorizers = [
    [async () => ({ ok: true, permitId: 'permit_1', revision: 1 }), 'async_naming_authorizer_not_supported'],
    [function* () { yield 1; }, 'async_naming_authorizer_not_supported'],
    [() => Promise.resolve({ ok: true, permitId: 'permit_1', revision: 1 }), 'async_naming_authorizer_not_supported'],
    [() => ({ then() {} }), 'async_naming_authorizer_not_supported'],
    [() => { throw new Error('boom'); }, 'authorize_naming_threw'],
    [() => ({ ok: true, permitId: 'permit_1', revision: 1, worldId: WORLD_B }), 'cross_world_permit'],
    [() => ({ ok: true, permitId: 'permit_1', revision: 1, expiresAtDay: 5 }), 'permit_expired'],
    [() => ({ ok: true, permitId: 'permit_1', revision: 1, expiresAtGameSec: 100 }), 'permit_expired'],
    [() => ({ ok: true, permitId: 'permit_1', revision: 1, quotaRemaining: 0 }), 'naming_quota_exhausted'],
    [() => ({ ok: true, permitId: 'permit_1' }), 'invalid_naming_authorization'],
  ];

  for (const [fn, expected] of badAuthorizers) {
    const members = makeMembersHarness([makeLizardMember()]);
    const ledger = makeLedgerHarness();
    const { inv } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] });
    const tx = createEvolutionTransaction({
      rules, members, inventory: inv, ledger, authorizeNaming: fn, validateMigration: validDragonkinMigration,
    });
    const res = tx.commit(baseReq, ctx);
    assert.equal(res.ok, false);
    assert.equal(res.reason, expected, `expected ${expected}, got ${res.reason}`);
    assert.equal(inv.getItemCount(ISSUER_A, 'drake_amber_core'), 1);
  }

  // authorizeNaming mutating ledger state is rejected.
  const ledgerMut = makeLedgerHarness();
  const txMut = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
    ledger: ledgerMut,
    validateMigration: validDragonkinMigration,
    authorizeNaming() {
      ledgerMut.bumpRevision();
      return { ok: true, permitId: 'permit_1', revision: 1 };
    },
  });
  assert.equal(txMut.commit(baseReq, ctx).reason, 'authorize_naming_mutated_state');

  // Permit revision changing between preflight and commit re-check is rejected and rolled back.
  let callIdx = 0;
  const ledgerDrift = makeLedgerHarness();
  const txDrift = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
    ledger: ledgerDrift,
    validateMigration: validDragonkinMigration,
    authorizeNaming() {
      callIdx += 1;
      return { ok: true, permitId: 'permit_1', revision: callIdx === 1 ? 1 : 2 };
    },
  });
  const driftRes = txDrift.commit(baseReq, ctx);
  assert.equal(driftRes.ok, false);
  assert.equal(driftRes.reason, 'permit_revision_changed');
  assert.equal(driftRes.rollbackOk, true);

  // Async/thenable on member prepare, ticket commit, ledger lock, recordReceipt, and inventory remove.
  const txAsyncPrep = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()], {
      onPrepare: () => Promise.resolve({ ok: true, commit: () => ({ ok: true }), rollback: () => {} }),
    }),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  const apRes = txAsyncPrep.commit(baseReq, ctx);
  assert.equal(apRes.ok, false);
  assert.equal(apRes.reason, 'async_members_not_supported');
  assert.equal(apRes.rollbackOk, true);

  const txAsyncTicket = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()], {
      onTicketCommit: () => Promise.resolve({ ok: true, revision: 1 }),
    }),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  assert.equal(txAsyncTicket.commit(baseReq, ctx).reason, 'async_member_ticket_not_supported');

  const txAsyncLock = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
    ledger: makeLedgerHarness({ hooks: { onLockMember: () => Promise.resolve({ ok: true }) } }),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  assert.equal(txAsyncLock.commit(baseReq, ctx).reason, 'async_ledger_not_supported');
});

test('7. Post-fee fault injection executes LIFO rollback, preserves state, discards events, and reports rollback errors', () => {
  const rules = makeRules();
  const baseReq = {
    worldId: WORLD_A,
    commandId: 'fault_1',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title:fault',
  };
  const ctx = { issuerId: ISSUER_A, day: 5 };

  // Fault at recordReceipt AFTER ticket.commit() succeeded -> member, inventory, ledger all rolled back in LIFO order.
  const rbOrder = [];
  const members = makeMembersHarness([makeLizardMember()], {
    onTicketRollback({ saved, store, k }) {
      rbOrder.push('member');
      store.set(k, cloneJson(saved));
      return { ok: true };
    },
  });
  const ledger = makeLedgerHarness({
    maxReceipts: 0,
    hooks: {
      onRollback() {
        rbOrder.push('ledger');
        return undefined;
      },
    },
  });
  const { inv, events } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 2 }] });
  const origInvRb = inv.rollbackToSavepoint.bind(inv);
  inv.rollbackToSavepoint = sp => {
    rbOrder.push('inventory');
    return origInvRb(sp);
  };

  const memBefore = members.snapshot();
  const ledBefore = ledger.snapshot();
  const invBefore = snapshotInventory(inv);
  let publishCount = 0;
  let presCount = 0;

  const tx = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
    onPublish: () => { publishCount += 1; },
    onPresentation: () => { presCount += 1; },
  });

  const res = tx.commit(baseReq, ctx);
  assert.equal(res.ok, false);
  assert.equal(res.phase, 'receipt');
  assert.equal(res.reason, 'receipt_capacity_exceeded');
  assert.equal(res.rollbackOk, true);
  assert.deepEqual(rbOrder, ['member', 'inventory', 'ledger']);
  assert.deepEqual(members.snapshot(), memBefore);
  assert.deepEqual(ledger.snapshot(), ledBefore);
  assert.deepEqual(snapshotInventory(inv), invBefore);
  assert.equal(events.length, 0);
  assert.equal(publishCount, 0);
  assert.equal(presCount, 0);

  // Rollback failure reporting: throwing member rollback does not skip inventory & ledger rollback.
  const membersBadRb = makeMembersHarness([makeLizardMember()], {
    onTicketCommit: () => ({ ok: false, reason: 'slot_moved' }),
    onTicketRollback: () => { throw new Error('undo_failed'); },
  });
  const { inv: invBad } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] });
  const origBadRb = invBad.rollbackToSavepoint.bind(invBad);
  let invRolled = false;
  invBad.rollbackToSavepoint = sp => {
    invRolled = true;
    return origBadRb(sp);
  };
  const txBadRb = createEvolutionTransaction({
    rules,
    members: membersBadRb,
    inventory: invBad,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  const badRes = txBadRb.commit(baseReq, ctx);
  assert.equal(badRes.ok, false);
  assert.equal(badRes.reason, 'slot_moved');
  assert.equal(badRes.rollbackOk, false);
  assert.equal(badRes.rollbackErrors.length, 1);
  assert.equal(badRes.rollbackErrors[0].target, 'member');
  assert.equal(badRes.rollbackErrors[0].reason, 'rollback_threw');
  assert.equal(invRolled, true);
  assert.equal(invBad.getItemCount(ISSUER_A, 'drake_amber_core'), 1);
});

test('8. Inventory exact identity binding and tampered deduction verification', () => {
  const rules = makeRules();
  const baseReq = {
    worldId: WORLD_A,
    commandId: 'inv_bind_1',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title:inst',
  };
  const { inv } = makeInventory({
    [ISSUER_A]: [
      { id: 'drake_amber_core', quantity: 1, instanceId: 'core_a', metadata: { quality: 'fine' } },
      { id: 'drake_amber_core', quantity: 1, instanceId: 'core_b', metadata: { quality: 'common' } },
    ],
  });
  const members = makeMembersHarness([makeLizardMember()]);
  const ledger = makeLedgerHarness();
  const tx = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  const res = tx.commit(baseReq, {
    issuerId: ISSUER_A,
    day: 5,
    itemBindings: { drake_amber_core: { instanceId: 'core_b' } },
  });
  assert.equal(res.ok, true, `expected ok, got ${res.reason}`);
  assert.equal(inv.getEntryByInstanceId(ISSUER_A, 'core_b'), null);
  assert.ok(inv.getEntryByInstanceId(ISSUER_A, 'core_a') !== null, 'unbound instance must remain');

  // Tampered inventory claiming removedEntries without decrementing balance is rejected and rolled back.
  let count = 1;
  let rolledBack = false;
  const fakeInv = {
    getItemCount: () => count,
    createSavepoint: () => ({ count }),
    rollbackToSavepoint: sp => { count = sp.count; rolledBack = true; },
    removeItems: () => ({ ok: true, actorId: ISSUER_A, removedEntries: [{ id: 'drake_amber_core', quantity: 1 }] }),
  };
  const txFake = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: fakeInv,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  const lieRes = txFake.commit({ ...baseReq, commandId: 'lie' }, { issuerId: ISSUER_A, day: 5 });
  assert.equal(lieRes.ok, false);
  assert.equal(lieRes.reason, 'inventory_balance_mismatch');
  assert.equal(rolledBack, true);

  // Unexpected inventory idempotentReplay when ledger had no receipt is rejected.
  const replayInv = {
    getItemCount: () => 1,
    createSavepoint: () => ({}),
    rollbackToSavepoint: () => {},
    removeItems: () => ({ ok: true, idempotentReplay: true, actorId: ISSUER_A, removedEntries: [{ id: 'drake_amber_core', quantity: 1 }] }),
  };
  const txReplayInv = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: replayInv,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  assert.equal(txReplayInv.commit({ ...baseReq, commandId: 'rep' }, { issuerId: ISSUER_A, day: 5 }).reason, 'unexpected_inventory_replay');
});

test('9. Reference exemplar: body-swap/migration failures preserve old member and inventory; stale rev, zone change, dead, daily limit, T4 slot', () => {
  const rules = makeRules();
  const baseReq = {
    worldId: WORLD_A,
    commandId: 'mig_1',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title:mig',
  };
  const ctx = { issuerId: ISSUER_A, day: 5 };

  const badMigrations = [
    [null, 'missing_footprint_verification'],
    [() => ({ ok: true, footprintOk: false, parts: ['head'] }), 'unsafe_target_footprint'],
    [() => ({ ok: true, footprintOk: true, parts: ['head', 'torso'], equippedIds: ['inst_spear_01', 'inst_shield_02'] }), 'incomplete_part_migration'],
    [() => ({ ok: true, footprintOk: true, parts: ['head'], brokenPartsMap: { tail_lizard: 'missing_part' }, equippedIds: ['inst_spear_01', 'inst_shield_02'] }), 'invalid_migrated_part'],
    [() => ({ ok: true, footprintOk: true, parts: ['head', 'tail_drake'], brokenPartsMap: { tail_lizard: 'tail_drake' }, equippedIds: ['inst_spear_01', 'inst_spear_01'] }), 'equipment_migration_mismatch'],
    [() => ({ ok: true, footprintOk: true, parts: ['head', 'tail_drake'], brokenPartsMap: { tail_lizard: 'tail_drake' }, equippedIds: ['inst_spear_01'] }), 'equipment_migration_mismatch'],
    [() => ({ ok: true, footprintOk: true, parts: ['head', 'tail_drake'], brokenPartsMap: { tail_lizard: 'tail_drake' }, equippedIds: ['inst_spear_01', 'inst_shield_02'], look: { familyId: 'dragonkin', rank: 'common', specialty: null, form: 'base', regional: 'nonexistent_coat' } }), 'unreachable_target_look'],
    [() => ({ ok: false, reason: 'body_too_large' }), 'body_too_large'],
  ];

  for (const [vm, expected] of badMigrations) {
    const members = makeMembersHarness([makeLizardMember()]);
    const ledger = makeLedgerHarness();
    const { inv } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] });
    const tx = createEvolutionTransaction({
      rules, members, inventory: inv, ledger, looks: expansionLooks,
      ...(vm ? { validateMigration: vm } : {}),
      authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
    });
    const res = tx.commit(baseReq, ctx);
    assert.equal(res.ok, false);
    assert.equal(res.reason, expected, `expected ${expected}, got ${res.reason}`);
    assert.equal(inv.getItemCount(ISSUER_A, 'drake_amber_core'), 1);
    assert.equal(members.readMember({ campId: CAMP_1, actorId: LIZARD_1 }).speciesId, 'lizardfolk_stalker');
    assert.equal(members.getPrepareCalls(), 0);
  }

  // Same-species cannot silently drop brokenParts.
  const txBoarDrop = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeBoarMember()]),
    ledger: makeLedgerHarness(),
    validateMigration: () => ({ ok: true, brokenParts: [] }),
  });
  assert.equal(
    txBoarDrop.commit(
      { worldId: WORLD_A, commandId: 'bd', actorId: BOAR_1, campId: CAMP_2, edgeId: 'boarfolk_trial_long_tusks', expectedRevision: 0 },
      { issuerId: 'sys', day: 5 },
    ).reason,
    'incomplete_part_migration',
  );

  // Dead, stale revision, zone change, combat, different domain, out of range, already evolved today.
  const memberGuards = [
    [{ alive: false }, 'member_not_alive'],
    [{ revision: 3 }, 'revision_mismatch'],
    [{ present: false }, 'member_not_present'],
    [{ inCamp: false }, 'member_not_present'],
    [{ inProgress: true }, 'change_in_progress'],
    [{ inCombat: true }, 'member_in_combat'],
    [{ sameDomain: false }, 'different_domain'],
    [{ inRange: false }, 'out_of_range'],
    [{ lastEvolutionDay: 5 }, 'already_evolved_today'],
    [{ titleId: 'title:existing' }, 'member_already_named'],
  ];
  for (const [patch, expected] of memberGuards) {
    const tx = createEvolutionTransaction({
      rules,
      members: makeMembersHarness([makeLizardMember(patch)]),
      inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
      ledger: makeLedgerHarness(),
      validateMigration: validDragonkinMigration,
      authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
    });
    const res = tx.commit(baseReq, ctx);
    assert.equal(res.ok, false);
    assert.equal(res.reason, expected, `patch ${JSON.stringify(patch)} expected ${expected}, got ${res.reason}`);
  }

  // T4 unique slot occupied (even by slain lord) rejects BEFORE deducting inventory.
  const drake = makeLizardMember({
    speciesId: 'dragonkin',
    familyId: 'dragonkin',
    form: 'base',
    tier: 3,
    parts: ['head', 'torso'],
    brokenParts: [],
  });
  const ledgerLordTaken = makeLedgerHarness({
    claimedSlots: { 'lord:dragonkin': { actorId: 'slain_lord', alive: false } },
  });
  const { inv: invLord } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] });
  let removeCalled = false;
  const origRm = invLord.removeItems.bind(invLord);
  invLord.removeItems = (...a) => { removeCalled = true; return origRm(...a); };
  const txLord = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([drake]),
    inventory: invLord,
    ledger: ledgerLordTaken,
    looks: expansionLooks,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  const lordRes = txLord.commit(
    { worldId: WORLD_A, commandId: 'lord_1', actorId: LIZARD_1, campId: CAMP_1, edgeId: 'dragonkin_ascend_lord', expectedRevision: 0, titleId: 'title:lord' },
    { issuerId: ISSUER_A, day: 5 },
  );
  assert.equal(lordRes.ok, false);
  assert.equal(lordRes.reason, 'unique_slot_occupied');
  assert.equal(removeCalled, false);
});

test('10. Reentrancy guard blocks nested commit/preview from every callback hook', () => {
  const rules = makeRules();
  const baseReq = {
    worldId: WORLD_A,
    commandId: 're_1',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title:re',
  };
  const ctx = { issuerId: ISSUER_A, day: 5 };
  const innerReasons = [];
  let tx;

  tx = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()], {
      onPrepare({ campId, actorId, expectedRevision, next, store }) {
        innerReasons.push(['prepare', tx.commit({ ...baseReq, commandId: 're_in' }, ctx).reason]);
        const k = JSON.stringify([campId, actorId]);
        const saved = cloneJson(store.get(k));
        return {
          ok: true,
          commit() {
            innerReasons.push(['ticket_commit', tx.preview(baseReq, ctx).reason]);
            store.set(k, { ...saved, ...next, revision: expectedRevision + 1 });
            return { ok: true, revision: expectedRevision + 1 };
          },
          rollback() { store.set(k, saved); },
        };
      },
    }),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 2 }] }).inv,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming() {
      innerReasons.push(['auth', tx.commit(baseReq, ctx).reason]);
      return { ok: true, permitId: 'permit_1', revision: 1 };
    },
    onPublish() {
      innerReasons.push(['publish', tx.commit(baseReq, ctx).reason]);
    },
    onPresentation() {
      innerReasons.push(['presentation', tx.retryPresentation({ worldId: WORLD_A, campId: CAMP_1, actorId: LIZARD_1 }).reason]);
      return { release() {} };
    },
  });

  const outer = tx.commit(baseReq, ctx);
  assert.equal(outer.ok, true);
  assert.ok(innerReasons.length >= 5);
  for (const [hook, reason] of innerReasons) {
    assert.equal(reason, 'reentrant_call', `hook ${hook} should get reentrant_call`);
  }
});

test('11. Command deduplication, payload conflict, and save/load round-trip replay', () => {
  const rules = makeRules();
  const members = makeMembersHarness([makeLizardMember()]);
  const ledger = makeLedgerHarness();
  const { inv, events } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] });
  let publishCount = 0;

  const tx1 = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
    onPublish: () => { publishCount += 1; },
  });

  const req = {
    worldId: WORLD_A,
    commandId: 'idem_01',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title:idem',
  };
  const ctx = { issuerId: ISSUER_A, day: 5 };
  const first = tx1.commit(req, ctx);
  assert.equal(first.ok, true);
  assert.equal(inv.getItemCount(ISSUER_A, 'drake_amber_core'), 0);
  assert.equal(publishCount, 1);

  // Same command with reversed key order, even when inventory is now 0 and revision moved to 1.
  const reversedReq = {
    titleId: 'title:idem',
    expectedRevision: 0,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    campId: CAMP_1,
    actorId: LIZARD_1,
    commandId: 'idem_01',
    worldId: WORLD_A,
  };
  const replay = tx1.commit(reversedReq, ctx);
  assert.equal(replay.ok, true);
  assert.equal(replay.idempotentReplay, true);
  assert.deepEqual(replay.receipt, first.receipt);
  assert.equal(publishCount, 1);
  assert.equal(events.length, 1);

  // Same commandId with different payload -> command_conflict.
  assert.equal(tx1.commit({ ...req, titleId: 'title:different' }, ctx).reason, 'command_conflict');
  assert.equal(tx1.commit({ ...req, actorId: LIZARD_2 }, ctx).reason, 'command_conflict');
  assert.equal(tx1.preview({ ...req, expectedRevision: 1 }, ctx).reason, 'command_conflict');

  // Save/load round-trip into brand new instances (no authorizeNaming even needed on replay).
  const savedLedger = ledger.serialize();
  const ledger2 = makeLedgerHarness();
  ledger2.restore(savedLedger);
  const members2 = makeMembersHarness([members.readMember({ campId: CAMP_1, actorId: LIZARD_1 })]);
  const { inv: inv2 } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 5 }] });
  const tx2 = createEvolutionTransaction({ rules, members: members2, inventory: inv2, ledger: ledger2 });
  const afterLoad = tx2.commit(req, ctx);
  assert.equal(afterLoad.ok, true);
  assert.equal(afterLoad.idempotentReplay, true);
  assert.equal(inv2.getItemCount(ISSUER_A, 'drake_amber_core'), 5, 'save/load replay must not deduct');
});

test('12. Post-commit publish error isolation, presentation failure never fails commit, retry without recharge, stale handle release', async () => {
  const rules = makeRules();
  const members = makeMembersHarness([makeLizardMember()]);
  const ledger = makeLedgerHarness();
  const { inv } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] });

  let resolveGen1;
  let resolveGen2;
  let gen1Released = false;
  let gen2Released = false;
  let presAttempt = 0;

  const tx = createEvolutionTransaction({
    rules,
    members,
    inventory: inv,
    ledger,
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
    onPublish() {
      throw new Error('listener_exploded');
    },
    onPresentation({ visualGeneration }) {
      presAttempt += 1;
      if (presAttempt === 1) throw new Error('mesh_load_failed');
      if (presAttempt === 2) {
        return new Promise(resolve => {
          resolveGen1 = () => resolve({ gen: visualGeneration, release() { gen1Released = true; } });
        });
      }
      return new Promise(resolve => {
        resolveGen2 = () => resolve({ gen: visualGeneration, release() { gen2Released = true; } });
      });
    },
  });

  const target = { worldId: WORLD_A, campId: CAMP_1, actorId: LIZARD_1 };
  const res = tx.commit(
    { ...target, commandId: 'pres_1', edgeId: 'lizardfolk_to_dragonkin_naming', expectedRevision: 0, titleId: 'title:p1' },
    { issuerId: ISSUER_A, day: 5 },
  );
  assert.equal(res.ok, true, 'publish & presentation errors must never flip domain commit');
  assert.equal(res.publishErrors.length, 1);
  assert.equal(res.presentation.status, 'failed');
  assert.equal(res.presentation.retryable, true);
  assert.equal(inv.getItemCount(ISSUER_A, 'drake_amber_core'), 0);

  // Retry presentation twice without re-charging inventory.
  const retry1 = tx.retryPresentation(target);
  assert.equal(retry1.ok, true);
  assert.equal(retry1.presentation.status, 'pending');
  assert.equal(retry1.presentation.generation, 2);

  const retry2 = tx.retryPresentation(target);
  assert.equal(retry2.ok, true);
  assert.equal(retry2.presentation.generation, 3);
  assert.equal(inv.getItemCount(ISSUER_A, 'drake_amber_core'), 0);

  // Newer generation resolves first, stale generation resolves late and is released automatically.
  resolveGen2();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(tx.getPresentationState(target).status, 'rebound');
  assert.equal(gen2Released, false);

  resolveGen1();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(gen1Released, true, 'late stale visual handle must be released');
  assert.equal(gen2Released, false);

  tx.dispose();
  assert.equal(gen2Released, true, 'active handle released on dispose');
});

test('13. TemporaryForm: werewolf timed status, no double-apply, expiry/removal/save-load revert, pause, and no moonPhase inference', () => {
  const statuses = compileStatuses([
    {
      id: 'actor.werewolf_feral_shift',
      targets: ['actor'],
      unit: 'gameSec',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [{ field: 'speed', op: 'mul', value: 1.5 }],
      tags: ['feral_shift'],
    },
    {
      id: 'actor.werewolf_alpha_howl',
      targets: ['actor'],
      unit: 'gameSec',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [],
      tags: ['alpha_howl'],
    },
    {
      id: 'actor.untimed_blessing',
      targets: ['actor'],
      unit: 'permanent',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [],
      tags: ['blessed'],
    },
  ]);

  const forms = [
    {
      id: 'werewolf_feral',
      effectId: 'actor.werewolf_feral_shift',
      speciesId: 'werewolf',
      form: 'heavy_mane',
      stance: 'feral',
      priority: 10,
      allowedSourcePrefixes: ['ritual:', 'curse:'],
      tags: ['beast_posture'],
    },
    {
      id: 'werewolf_alpha',
      effectId: 'actor.werewolf_alpha_howl',
      speciesId: 'werewolf',
      stance: 'alpha_stance',
      priority: 20,
    },
    {
      id: 'werewolf_untimed',
      effectId: 'actor.untimed_blessing',
      speciesId: 'werewolf',
      stance: 'calm',
    },
  ];

  const targetKey = skey(WORLD_A, 'actor', WOLF_1);
  const subject = { key: targetKey, kind: 'actor', tags: [], values: { speed: 10 } };
  const member = { actorId: WOLF_1, speciesId: 'werewolf', familyId: 'werewolf', form: 'base', stance: 'biped', alive: true, hpRatio: 0.45 };
  const memberBefore = cloneJson(member);

  // Unverified moonPhase / night phase with NO active status does NOT activate.
  const noStatus = projectTemporaryForm({
    forms,
    statuses,
    rows: [],
    subject,
    member,
    worldId: WORLD_A,
    frame: { worldId: WORLD_A, gameSec: 100, phase: 'night', moonPhase: 'full', simMs: 1000 },
  });
  assert.equal(noStatus.ok, true);
  assert.equal(noStatus.active, false);
  assert.equal(noStatus.permanent, false);
  assert.equal(noStatus.form, 'base');
  assert.equal(noStatus.stance, 'biped');
  assert.equal(noStatus.values.speed, 10);

  // Apply timed status [100, 160).
  const applied = statuses.reduce(
    [],
    [{ op: 'apply', targetKey, targetKind: 'actor', effectId: 'actor.werewolf_feral_shift', sourceKey: 'curse:silver_fang', durationSec: 60 }],
    { gameSec: 100 },
  );
  assert.equal(applied.ok, true);
  const windows = [{ targetKey, effectId: 'actor.werewolf_feral_shift', sourceKey: 'curse:silver_fang', startedAt: 100 }];

  // Before startedAt -> inactive & values withheld as stale.
  const beforeStart = projectTemporaryForm({
    forms, statuses, rows: applied.rows, subject, member, windows, frame: { gameSec: 95 },
  });
  assert.equal(beforeStart.ok, true);
  assert.equal(beforeStart.active, false);
  assert.equal(beforeStart.valuesStale, true);
  assert.equal(beforeStart.values, null);
  assert.equal(beforeStart.ignored[0].reason, 'before_start');

  // Inside window -> active, speed applied strictly once (15, never 22.5).
  const active1 = projectTemporaryForm({
    forms, statuses, rows: applied.rows, subject, member, windows, frame: { gameSec: 110 },
  });
  assert.equal(active1.ok, true);
  assert.equal(active1.active, true);
  assert.equal(active1.form, 'heavy_mane');
  assert.equal(active1.stance, 'feral');
  assert.equal(active1.transition, 'entered');
  assert.equal(active1.status.remainingSec, 50);
  assert.equal(active1.values.speed, 15);
  assert.equal(active1.valuesReapplied, false);
  assert.deepEqual(member, memberBefore, 'member and HP must never be mutated');

  // Paused frame with huge simMs jump retains active form.
  const paused = projectTemporaryForm({
    forms, statuses, rows: applied.rows, subject, member, windows, previous: active1,
    frame: { gameSec: 110, paused: true, simMs: 999999999 },
  });
  assert.equal(paused.active, true);
  assert.equal(paused.transition, 'retained');
  assert.equal(paused.status.remainingSec, 50);
  assert.equal(paused.values.speed, 15);

  // Mode B (pre-computed statusResult) does not re-apply modifiers; stale past expiry reverts and withholds values.
  const preQuery = statuses.query(subject, applied.rows, { gameSec: 120 });
  const modeB = projectTemporaryForm({
    forms, statusResult: preQuery, targetKey, member, windows, previous: active1, frame: { gameSec: 120 },
  });
  assert.equal(modeB.active, true);
  assert.equal(modeB.values.speed, 15);
  const modeBStale = projectTemporaryForm({
    forms, statusResult: preQuery, targetKey, member, windows, previous: modeB, frame: { gameSec: 200 },
  });
  assert.equal(modeBStale.active, false);
  assert.equal(modeBStale.reverted, true);
  assert.equal(modeBStale.revertReason, 'expired');
  assert.equal(modeBStale.values, null);
  assert.equal(modeBStale.valuesStale, true);

  // Save/load jump past expiry in Mode A reverts cleanly and restores base speed.
  const expired = projectTemporaryForm({
    forms, statuses, rows: cloneJson(applied.rows), subject, member, windows, previous: active1, frame: { gameSec: 160 },
  });
  assert.equal(expired.active, false);
  assert.equal(expired.form, 'base');
  assert.equal(expired.stance, 'biped');
  assert.equal(expired.reverted, true);
  assert.equal(expired.revertReason, 'expired');
  assert.equal(expired.values.speed, 10);

  // Explicit removal reverts with reason 'removed'.
  const removed = statuses.reduce(
    applied.rows,
    [{ op: 'remove', targetKey, targetKind: 'actor', effectId: 'actor.werewolf_feral_shift', sourceKey: 'curse:silver_fang' }],
    { gameSec: 120 },
  );
  const afterRemove = projectTemporaryForm({
    forms, statuses, rows: removed.rows, subject, member, previous: active1, frame: { gameSec: 120 },
  });
  assert.equal(afterRemove.active, false);
  assert.equal(afterRemove.reverted, true);
  assert.equal(afterRemove.revertReason, 'removed');
  assert.equal(afterRemove.values.speed, 10);

  // Untimed status rejected unless allowUntimed: true; disallowed source rejected; priority tie-breaking.
  const untimedApplied = statuses.reduce(
    [],
    [{ op: 'apply', targetKey, targetKind: 'actor', effectId: 'actor.untimed_blessing', sourceKey: 'shrine:1' }],
    { gameSec: 10 },
  );
  const untimedRes = projectTemporaryForm({
    forms, statuses, rows: untimedApplied.rows, targetKey, member, frame: { gameSec: 10 },
  });
  assert.equal(untimedRes.active, false);
  assert.equal(untimedRes.ignored[0].reason, 'untimed_disallowed');

  const badSource = statuses.reduce(
    [],
    [{ op: 'apply', targetKey, targetKind: 'actor', effectId: 'actor.werewolf_feral_shift', sourceKey: 'untrusted:client', durationSec: 30 }],
    { gameSec: 10 },
  );
  const badSourceRes = projectTemporaryForm({
    forms, statuses, rows: badSource.rows, targetKey, member, frame: { gameSec: 10 },
  });
  assert.equal(badSourceRes.active, false);
  assert.equal(badSourceRes.ignored[0].reason, 'source_disallowed');

  // Higher priority form switches cleanly.
  const both = statuses.reduce(
    applied.rows,
    [{ op: 'apply', targetKey, targetKind: 'actor', effectId: 'actor.werewolf_alpha_howl', sourceKey: 'pack:leader', durationSec: 30 }],
    { gameSec: 110 },
  );
  const switched = projectTemporaryForm({
    forms, statuses, rows: both.rows, targetKey, member, previous: active1, frame: { gameSec: 115 },
  });
  assert.equal(switched.active, true);
  assert.equal(switched.formId, 'werewolf_alpha');
  assert.equal(switched.transition, 'switched');
  assert.equal(switched.candidates.length, 2);

  // Dead actor does not activate temporary form.
  const deadRes = projectTemporaryForm({
    forms, statuses, rows: applied.rows, targetKey, member: { ...member, alive: false }, previous: active1, frame: { gameSec: 115 },
  });
  assert.equal(deadRes.active, false);
  assert.equal(deadRes.revertReason, 'actor_dead');

  // Forbidden form fields & async statuses & ambiguous sources rejected.
  for (const field of ['moonPhase', 'modifiers', 'hp', 'resetHp', 'when', 'permanent', 'targetSpeciesId']) {
    const r = projectTemporaryForm({
      forms: [{ id: 'bad', effectId: 'actor.werewolf_feral_shift', stance: 'feral', [field]: 'x' }],
      statuses,
      rows: [],
      targetKey,
      frame: { gameSec: 0 },
    });
    assert.equal(r.ok, false, `form field ${field} should be rejected`);
    assert.equal(r.reason, 'unknown_field');
  }
  assert.equal(
    projectTemporaryForm({ forms, statuses: { validate: async () => [] }, rows: [], targetKey, frame: { gameSec: 0 } }).reason,
    'async_statuses_not_supported',
  );
  assert.equal(
    projectTemporaryForm({ forms, statuses, rows: [], statusResult: { active: [] }, targetKey, frame: { gameSec: 0 } }).reason,
    'ambiguous_status_source',
  );
  assert.equal(
    projectTemporaryForm({ forms, statuses, rows: [], targetKey, worldId: WORLD_A, frame: { worldId: WORLD_B, gameSec: 0 } }).reason,
    'world_mismatch',
  );
});

test('14. Additional edge cases: preview-to-commit revocation, in-lock revocation, T4 missing ledger, snow_leopard tier gap, uninstancedOnly, async presentation reject, TemporaryForm revocation/untimed/getters', async () => {
  const rules = makeRules();
  const baseReq = {
    worldId: WORLD_A,
    commandId: 'edge_1',
    actorId: LIZARD_1,
    campId: CAMP_1,
    edgeId: 'lizardfolk_to_dragonkin_naming',
    expectedRevision: 0,
    titleId: 'title:edge1',
  };
  const ctx = { issuerId: ISSUER_A, day: 5 };

  // Revocation between preview and commit.
  let allowed = true;
  const txRev = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => (allowed ? { ok: true, permitId: 'permit_1', revision: 1 } : { ok: false, reason: 'revoked_by_elder' }),
  });
  assert.equal(txRev.preview(baseReq, ctx).ok, true);
  allowed = false;
  const revRes = txRev.commit(baseReq, ctx);
  assert.equal(revRes.ok, false);
  assert.equal(revRes.reason, 'revoked_by_elder');

  // Revocation inside lockMember (caught by commit re-check) rolls back cleanly.
  let allowedInLock = true;
  const ledgerInLock = makeLedgerHarness({
    hooks: {
      onLockMember() {
        allowedInLock = false;
        return undefined;
      },
    },
  });
  const snapLock = ledgerInLock.snapshot();
  const { inv: invInLock } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] });
  const txInLock = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: invInLock,
    ledger: ledgerInLock,
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => (allowedInLock ? { ok: true, permitId: 'permit_1', revision: 1 } : { ok: false, reason: 'revoked_mid_tx' }),
  });
  const inLockRes = txInLock.commit(baseReq, ctx);
  assert.equal(inLockRes.ok, false);
  assert.equal(inLockRes.reason, 'revoked_mid_tx');
  assert.equal(inLockRes.rollbackOk, true);
  assert.deepEqual(ledgerInLock.snapshot(), snapLock);
  assert.equal(invInLock.getItemCount(ISSUER_A, 'drake_amber_core'), 1);

  // T4 evolution fails closed when ledger lacks claimUniqueSlot.
  const drake = makeLizardMember({
    speciesId: 'dragonkin', familyId: 'dragonkin', form: 'base', tier: 3, parts: ['head'], brokenParts: [],
  });
  const ledgerNoSlot = makeLedgerHarness();
  delete ledgerNoSlot.claimUniqueSlot;
  const { inv: invNoSlot } = makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] });
  const txNoSlot = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([drake]),
    inventory: invNoSlot,
    ledger: ledgerNoSlot,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  const noSlotRes = txNoSlot.commit(
    { worldId: WORLD_A, commandId: 't4_noslot', actorId: LIZARD_1, campId: CAMP_1, edgeId: 'dragonkin_ascend_lord', expectedRevision: 0, titleId: 'title:t4' },
    ctx,
  );
  assert.equal(noSlotRes.ok, false);
  assert.equal(noSlotRes.reason, 'missing_unique_slot_ledger');
  assert.equal(invNoSlot.getItemCount(ISSUER_A, 'drake_amber_core'), 1);

  // Ledger worldId mismatch (data property) and accessor worldId are rejected fail-closed.
  const txOtherW = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
    ledger: makeLedgerHarness({ worldId: WORLD_B }),
  });
  assert.equal(txOtherW.commit(baseReq, ctx).reason, 'world_mismatch');

  const ledgerWithGetter = makeLedgerHarness();
  Object.defineProperty(ledgerWithGetter, 'worldId', { enumerable: true, get() { return WORLD_A; } });
  const txGetterW = createEvolutionTransaction({
    rules, members: makeMembersHarness([makeLizardMember()]), ledger: ledgerWithGetter,
  });
  assert.equal(txGetterW.commit(baseReq, ctx).reason, 'invalid_ledger_world_id');

  // Corrupt existing receipt in ledger is rejected.
  const ledgerCorrupt = makeLedgerHarness({
    hooks: {
      onGetReceipt: () => ({ payloadHash: 'v1:x', receipt: { worldId: WORLD_B, issuerId: ISSUER_A, commandId: 'edge_1' } }),
    },
  });
  const txCorrupt = createEvolutionTransaction({
    rules, members: makeMembersHarness([makeLizardMember()]), ledger: ledgerCorrupt,
  });
  assert.equal(txCorrupt.commit(baseReq, ctx).reason, 'invalid_ledger_receipt');

  // snow_leopard tier 2 null gap rejected against real expansionLooks.
  const snowRules = compileEvolution({
    nodes: [
      { id: 'sl_base', speciesId: 'snow_leopard', familyId: 'snow_leopard', form: 'base' },
      { id: 'sl_alt', speciesId: 'snow_leopard', familyId: 'snow_leopard', form: 'thick_ruff' },
    ],
    edges: [
      {
        id: 'sl_t2',
        from: 'sl_base',
        to: 'sl_alt',
        trigger: 'day_boundary',
        priority: 1,
        targetTier: 2,
        targetLook: { familyId: 'snow_leopard', rank: 'common', specialty: null, form: 'thick_ruff', regional: null },
        when: 'alive',
        cost: {},
      },
    ],
    conditions: [{ id: 'alive', source: 'member', path: 'alive', op: 'eq', value: true }],
  });
  const txSnow = createEvolutionTransaction({
    rules: snowRules,
    members: makeMembersHarness([{
      actorId: LIZARD_1, campId: CAMP_1, worldId: WORLD_A, revision: 0, alive: true,
      speciesId: 'snow_leopard', familyId: 'snow_leopard', form: 'base', tier: 1, parts: ['head'], brokenParts: [], equippedIds: [],
    }]),
    ledger: makeLedgerHarness(),
    looks: expansionLooks,
  });
  assert.equal(
    txSnow.commit(
      { worldId: WORLD_A, commandId: 'sl1', actorId: LIZARD_1, campId: CAMP_1, edgeId: 'sl_t2', expectedRevision: 0 },
      { issuerId: 'sys', day: 1 },
    ).reason,
    'unreachable_target_look',
  );

  // Tampered inventory returning wrong itemId or short quantity is rejected and rolled back.
  for (const [entries, expected] of [
    [[{ id: 'hearth_salt', quantity: 1 }], 'unexpected_removed_item'],
    [[{ id: 'drake_amber_core', quantity: 1 }, { id: 'drake_amber_core', quantity: 1 }], 'inventory_deduction_mismatch'],
  ]) {
    let rb = false;
    const txBadInv = createEvolutionTransaction({
      rules,
      members: makeMembersHarness([makeLizardMember()]),
      inventory: {
        getItemCount: () => 2,
        createSavepoint: () => ({}),
        rollbackToSavepoint: () => { rb = true; },
        removeItems: () => ({ ok: true, actorId: ISSUER_A, removedEntries: entries }),
      },
      ledger: makeLedgerHarness(),
      validateMigration: validDragonkinMigration,
      authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
    });
    const r = txBadInv.commit(baseReq, ctx);
    assert.equal(r.ok, false);
    assert.equal(r.reason, expected);
    assert.equal(rb, true);
  }

  // uninstancedOnly binding deducts only uninstanced stack.
  const { inv: invMix } = makeInventory({
    [ISSUER_A]: [
      { id: 'drake_amber_core', quantity: 1, instanceId: 'unique_core' },
      { id: 'drake_amber_core', quantity: 2 },
    ],
  });
  const txMix = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: invMix,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
  });
  const mixRes = txMix.commit(baseReq, {
    issuerId: ISSUER_A, day: 5, itemBindings: { drake_amber_core: { uninstancedOnly: true } },
  });
  assert.equal(mixRes.ok, true);
  assert.ok(invMix.getEntryByInstanceId(ISSUER_A, 'unique_core') !== null);
  assert.equal(invMix.getItemCount(ISSUER_A, { itemId: 'drake_amber_core', uninstancedOnly: true }), 1);

  // Async presentation rejection does not fail domain commit and records retryable error.
  const target = { worldId: WORLD_A, campId: CAMP_1, actorId: LIZARD_1 };
  const txAsyncFailPres = createEvolutionTransaction({
    rules,
    members: makeMembersHarness([makeLizardMember()]),
    inventory: makeInventory({ [ISSUER_A]: [{ id: 'drake_amber_core', quantity: 1 }] }).inv,
    ledger: makeLedgerHarness(),
    validateMigration: validDragonkinMigration,
    authorizeNaming: () => ({ ok: true, permitId: 'permit_1', revision: 1 }),
    onPresentation: () => Promise.reject(new Error('gpu_oom')),
  });
  const afRes = txAsyncFailPres.commit({ ...target, commandId: 'apf', edgeId: 'lizardfolk_to_dragonkin_naming', expectedRevision: 0, titleId: 'title:apf' }, ctx);
  assert.equal(afRes.ok, true);
  assert.equal(afRes.presentation.status, 'pending');
  await new Promise(r => setImmediate(r));
  const st = txAsyncFailPres.getPresentationState(target);
  assert.equal(st.status, 'failed');
  assert.equal(st.retryable, true);
  assert.equal(st.lastError, 'gpu_oom');

  // ticket.rollback() double-call idempotency.
  const mh = makeMembersHarness([makeLizardMember()]);
  const tk = mh.prepareMemberChange({
    campId: CAMP_1, actorId: LIZARD_1, expectedRevision: 0, next: { speciesId: 'dragonkin' },
  });
  assert.equal(tk.commit().ok, true);
  assert.equal(tk.rollback().ok, true);
  assert.equal(tk.rollback().ok, true);
  assert.equal(mh.readMember({ campId: CAMP_1, actorId: LIZARD_1 }).speciesId, 'lizardfolk_stalker');

  // TemporaryForm: window revoked: true, allowUntimed: true, duplicate form ID, getter, startedAt > expiresAt.
  const statuses = compileStatuses([
    { id: 'actor.shift', targets: ['actor'], unit: 'gameSec', policy: 'refresh', maxStacks: 1, modifiers: [], tags: [] },
    { id: 'actor.aura', targets: ['actor'], unit: 'permanent', policy: 'refresh', maxStacks: 1, modifiers: [], tags: [] },
  ]);
  const tKey = skey(WORLD_A, 'actor', WOLF_1);
  const red = statuses.reduce([], [{ op: 'apply', targetKey: tKey, targetKind: 'actor', effectId: 'actor.shift', sourceKey: 's1', durationSec: 50 }], { gameSec: 10 });
  const prev = { active: true, formId: 'f1', effectId: 'actor.shift', sourceKey: 's1' };
  const revoked = projectTemporaryForm({
    forms: [{ id: 'f1', effectId: 'actor.shift', stance: 'feral' }],
    statuses,
    rows: red.rows,
    targetKey: tKey,
    previous: prev,
    windows: [{ targetKey: tKey, effectId: 'actor.shift', sourceKey: 's1', startedAt: 10, revoked: true }],
    frame: { gameSec: 20 },
  });
  assert.equal(revoked.active, false);
  assert.equal(revoked.revertReason, 'source_revoked');

  const badWin = projectTemporaryForm({
    forms: [{ id: 'f1', effectId: 'actor.shift', stance: 'feral' }],
    statuses,
    rows: red.rows,
    targetKey: tKey,
    windows: [{ targetKey: tKey, effectId: 'actor.shift', sourceKey: 's1', startedAt: 999 }],
    frame: { gameSec: 20 },
  });
  assert.equal(badWin.ok, false);
  assert.equal(badWin.reason, 'invalid_window');

  const aura = statuses.reduce([], [{ op: 'apply', targetKey: tKey, targetKind: 'actor', effectId: 'actor.aura', sourceKey: 's2' }], { gameSec: 0 });
  const auraRes = projectTemporaryForm({
    forms: [{ id: 'f2', effectId: 'actor.aura', stance: 'calm', allowUntimed: true }],
    statuses,
    rows: aura.rows,
    targetKey: tKey,
    frame: { gameSec: 1000 },
  });
  assert.equal(auraRes.active, true);
  assert.equal(auraRes.status.remainingSec, null);

  assert.equal(
    projectTemporaryForm({
      forms: [
        { id: 'dup', effectId: 'actor.shift', stance: 'a' },
        { id: 'dup', effectId: 'actor.shift', stance: 'b' },
      ],
      statuses,
      rows: [],
      targetKey: tKey,
      frame: { gameSec: 0 },
    }).reason,
    'duplicate_form_id',
  );

  let tfGetter = false;
  const badInput = { forms: [], statuses, rows: [], targetKey: tKey, frame: { gameSec: 0 } };
  Object.defineProperty(badInput, 'worldId', { enumerable: true, get() { tfGetter = true; return WORLD_A; } });
  assert.equal(projectTemporaryForm(badInput).reason, 'invalid_input');
  assert.equal(tfGetter, false);
});
