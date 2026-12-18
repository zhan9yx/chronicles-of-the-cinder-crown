import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '306a.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function stripRustLineComments(src) {
  return src
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .join('\n');
}

// ============================================================================
// Deterministic 306A JS Reference Oracles (mirroring Rust seed_core 306A)
// ============================================================================

function resolveRoleOracle(tier, capabilities, previousRole = null) {
  const injuries = capabilities.temporary_injuries || [];
  const debuffs = capabilities.temporary_debuffs || [];
  const isImpaired =
    injuries.length > 0 ||
    debuffs.length > 0 ||
    Boolean(capabilities.impaired_melee) ||
    Boolean(capabilities.impaired_ranged) ||
    Boolean(capabilities.impaired_magic) ||
    Boolean(capabilities.impaired_healing);

  if (tier === 'Tier0') {
    return {
      tier,
      permanent_role: 'None',
      effective_role: 'None',
      effective_state: isImpaired ? 'Impaired' : 'FullCapacity',
      is_injured_or_debuffed: isImpaired,
      permanent_role_preserved: previousRole === 'None',
    };
  }

  let permanentRole = 'None';
  let preserved = false;
  if (previousRole && previousRole !== 'None') {
    permanentRole = previousRole;
    preserved = true;
  } else if (capabilities.preferred_role && capabilities.preferred_role !== 'None') {
    permanentRole = capabilities.preferred_role;
  } else if (capabilities.can_heal) {
    permanentRole = 'Healer';
  } else if (capabilities.can_tank) {
    permanentRole = 'Tank';
  } else if (capabilities.can_channel_magic) {
    permanentRole = 'Mage';
  } else if (capabilities.can_wield_ranged) {
    permanentRole = 'Ranger';
  } else if (capabilities.can_stealth) {
    permanentRole = 'Assassin';
  } else if (capabilities.can_wield_melee) {
    permanentRole = 'Warrior';
  }

  const isRoleBlocked = (role) => {
    if (role === 'Ranger') return Boolean(capabilities.impaired_ranged);
    if (role === 'Warrior' || role === 'Tank' || role === 'Assassin') {
      return Boolean(capabilities.impaired_melee);
    }
    if (role === 'Mage') return Boolean(capabilities.impaired_magic);
    if (role === 'Healer') return Boolean(capabilities.impaired_healing);
    return false;
  };

  let effectiveRole = permanentRole;
  let effectiveState = 'FullCapacity';
  if (isImpaired) {
    if (!isRoleBlocked(permanentRole)) {
      effectiveState = 'Impaired';
    } else {
      let fallback = 'None';
      if (capabilities.can_heal && !capabilities.impaired_healing) fallback = 'Healer';
      else if (capabilities.can_tank && !capabilities.impaired_melee) fallback = 'Tank';
      else if (capabilities.can_channel_magic && !capabilities.impaired_magic) fallback = 'Mage';
      else if (capabilities.can_wield_ranged && !capabilities.impaired_ranged) fallback = 'Ranger';
      else if (capabilities.can_stealth && !capabilities.impaired_melee) fallback = 'Assassin';
      else if (capabilities.can_wield_melee && !capabilities.impaired_melee) fallback = 'Warrior';

      effectiveRole = fallback;
      effectiveState = fallback === 'None' ? 'Incapacitated' : 'Impaired';
    }
  }

  return {
    tier,
    permanent_role: permanentRole,
    effective_role: effectiveRole,
    effective_state: effectiveState,
    is_injured_or_debuffed: isImpaired,
    permanent_role_preserved: preserved,
  };
}

function validateEvolutionDagOracle(edges) {
  const nodes = new Set();
  const adj = new Map();
  for (const e of edges) {
    const from = (e.from_species || '').trim();
    const to = (e.to_species || '').trim();
    if (!from || !to) return { ok: false, error: 'EmptySpeciesId' };
    nodes.add(from);
    nodes.add(to);
    if (!adj.has(from)) adj.set(from, []);
    adj.get(from).push(to);
  }
  for (const list of adj.values()) {
    list.sort();
  }
  const sortedNodes = [...nodes].sort();
  const state = new Map(sortedNodes.map((n) => [n, 0])); // 0=unvisited, 1=visiting, 2=visited
  const stack = [];
  const post = [];

  function dfs(u) {
    state.set(u, 1);
    stack.push(u);
    for (const v of adj.get(u) || []) {
      const st = state.get(v) || 0;
      if (st === 1) {
        const idx = stack.indexOf(v);
        return { ok: false, error: 'CycleDetected', cycle: [...stack.slice(idx), v] };
      }
      if (st === 0) {
        const res = dfs(v);
        if (!res.ok) return res;
      }
    }
    stack.pop();
    state.set(u, 2);
    post.push(u);
    return { ok: true };
  }

  for (const n of sortedNodes) {
    if (state.get(n) === 0) {
      const res = dfs(n);
      if (!res.ok) return res;
    }
  }
  post.reverse();
  return { ok: true, topo: post };
}

class EvolutionWorldOracle {
  constructor(edges, allowedNamers) {
    this.edges = edges;
    this.allowedNamers = new Set(allowedNamers);
    this.targets = new Map();
    this.catalysts = new Map();
    this.occupiedSeats = new Map();
    this.lastDayByEntity = new Map();
    this.commitSeq = 0;
  }

  registerTarget(entityId, species) {
    this.targets.set(entityId, { entity_id: entityId, current_species: species, given_name: null });
  }

  grantCatalyst(entityId, catalystId, qty) {
    if (!this.catalysts.has(entityId)) this.catalysts.set(entityId, new Map());
    const inv = this.catalysts.get(entityId);
    inv.set(catalystId, (inv.get(catalystId) || 0) + qty);
  }

  catalystQty(entityId, catalystId) {
    return this.catalysts.get(entityId)?.get(catalystId) || 0;
  }

  previewEvolution(req) {
    const dagCheck = validateEvolutionDagOracle(this.edges);
    if (!dagCheck.ok) return { ok: false, error: dagCheck.error };

    const target = this.targets.get(req.entity_id);
    if (!target) return { ok: false, error: 'TargetNotFound' };
    if (target.current_species !== req.from_species) return { ok: false, error: 'SpeciesMismatch' };
    if (this.lastDayByEntity.get(req.entity_id) === req.day_index) {
      return { ok: false, error: 'DuplicateSameDayEvolution' };
    }
    const edge = this.edges.find(
      (e) => e.from_species === req.from_species && e.to_species === req.to_species
    );
    if (!edge) return { ok: false, error: 'EdgeNotFound' };

    // Gate (a): naming rights + tier + jurisdiction
    if (!this.allowedNamers.has(req.naming.namer_id)) {
      return { ok: false, error: 'NamingUnauthorized' };
    }
    if (req.naming.namer_tier < req.naming.required_tier) {
      return { ok: false, error: 'NamingTierInsufficient' };
    }
    if (
      req.naming.required_jurisdiction &&
      req.naming.namer_jurisdiction !== req.naming.required_jurisdiction
    ) {
      return { ok: false, error: 'NamingJurisdictionDenied' };
    }

    // Gate (b): proximity
    if (req.proximity.distance_mm > req.proximity.max_distance_mm) {
      return { ok: false, error: 'OutOfRange' };
    }

    // Gate (c): evidence & witnesses
    const uniqueWitnesses = new Set((req.evidence.witness_ids || []).filter((s) => s.trim()));
    const presented = new Set((req.evidence.presented_evidence_ids || []).filter((s) => s.trim()));
    const missing = (req.evidence.required_evidence_ids || []).filter((id) => !presented.has(id));
    if (uniqueWitnesses.size < req.evidence.required_witness_count || missing.length > 0) {
      return { ok: false, error: 'InsufficientEvidence' };
    }

    // Gate (d): catalyst
    if (req.catalyst.required_qty > 0) {
      const avail = this.catalystQty(req.entity_id, req.catalyst.catalyst_id);
      if (avail < req.catalyst.required_qty) {
        return { ok: false, error: 'CatalystUnavailable' };
      }
    }

    // Gate (e): T4 unique seat
    const seatKey = req.unique_seat?.seat_key || null;
    if (seatKey && this.occupiedSeats.has(seatKey)) {
      return {
        ok: false,
        error: 'UniqueSeatOccupied',
        holder: this.occupiedSeats.get(seatKey),
      };
    }

    // Gate (f): body-fit / habitat clearance
    const habitatOk =
      req.body_fit.required_habitats.length === 0 ||
      req.body_fit.required_habitats.includes(req.body_fit.current_habitat);
    if (req.body_fit.available_clearance_mm < req.body_fit.required_clearance_mm || !habitatOk) {
      return { ok: false, error: 'BodyFitClearanceDenied' };
    }

    return {
      ok: true,
      validated_gates: [
        'naming_jurisdiction',
        'proximity',
        'evidence_witness',
        'catalyst',
        't4_unique_seat',
        'body_fit_habitat',
      ],
      seat_to_claim: seatKey,
    };
  }

  commitEvolution(req) {
    const prev = this.previewEvolution(req);
    if (!prev.ok) return prev;

    if (req.catalyst.required_qty > 0) {
      const inv = this.catalysts.get(req.entity_id);
      inv.set(req.catalyst.catalyst_id, inv.get(req.catalyst.catalyst_id) - req.catalyst.required_qty);
    }
    if (prev.seat_to_claim) {
      this.occupiedSeats.set(prev.seat_to_claim, req.entity_id);
    }
    const target = this.targets.get(req.entity_id);
    const previousSpecies = target.current_species;
    target.current_species = req.to_species;
    if (req.naming.assigned_name) {
      target.given_name = req.naming.assigned_name;
    }
    this.lastDayByEntity.set(req.entity_id, req.day_index);
    this.commitSeq += 1;
    return {
      ok: true,
      receipt_id: `evo_${this.commitSeq}_${req.entity_id}_${req.to_species}`,
      previous_species: previousSpecies,
      new_species: req.to_species,
      claimed_unique_seat: prev.seat_to_claim,
    };
  }
}

function advanceGrowthOracle(state, targetTick, rawXpDelta) {
  if (targetTick < state.last_tick) {
    return { ok: false, error: 'NonMonotonicTick' };
  }
  const clearedInjuries = [];
  state.active_injuries = state.active_injuries.filter((inj) => {
    if (inj.expires_at_tick !== null && targetTick >= inj.expires_at_tick) {
      clearedInjuries.push(inj.injury_id);
      return false;
    }
    return true;
  });

  let restoredFromOverlay = null;
  if (state.temporary_overlay && targetTick >= state.temporary_overlay.expires_at_tick) {
    restoredFromOverlay = state.temporary_overlay.form_id;
    state.base_species_id = state.temporary_overlay.base_species_id;
    state.temporary_overlay = null;
  }

  const penaltyBps = Math.min(
    8000,
    state.active_injuries.reduce((acc, inj) => acc + Math.min(10000, inj.severity_bps), 0)
  );
  const xpGained = Math.floor((rawXpDelta * (10000 - penaltyBps)) / 10000);
  state.growth_xp += xpGained;
  state.last_tick = targetTick;

  let stage = 'Juvenile';
  if (state.growth_xp >= 1500) stage = 'Apex';
  else if (state.growth_xp >= 800) stage = 'Elder';
  else if (state.growth_xp >= 300) stage = 'Adult';
  else if (state.growth_xp >= 100) stage = 'Adolescent';
  state.stage = stage;

  const activeFormId =
    state.temporary_overlay && targetTick < state.temporary_overlay.expires_at_tick
      ? state.temporary_overlay.form_id
      : state.base_species_id;

  return {
    ok: true,
    tick: targetTick,
    xp_gained: xpGained,
    total_xp: state.growth_xp,
    stage,
    active_form_id: activeFormId,
    base_species_id: state.base_species_id,
    permanent_role: state.permanent_role,
    restored_from_overlay: restoredFromOverlay,
    cleared_injuries: clearedInjuries,
  };
}

export function record306aFixture() {
  const cases = [];

  // 1. resolve_role injury permanence + mixed-camp coexistence
  const healthyCaps = {
    can_wield_ranged: true,
    can_wield_melee: true,
    preferred_role: 'Ranger',
    temporary_injuries: [],
    temporary_debuffs: [],
  };
  const baseRes = resolveRoleOracle('Tier2', healthyCaps, null);
  const injuredRes = resolveRoleOracle(
    'Tier2',
    {
      ...healthyCaps,
      temporary_injuries: ['bow_arm_fracture'],
      temporary_debuffs: ['fatigue'],
      impaired_ranged: true,
    },
    baseRes.permanent_role
  );
  const incapRes = resolveRoleOracle(
    'Tier2',
    {
      ...healthyCaps,
      temporary_injuries: ['bow_arm_fracture', 'concussion'],
      impaired_ranged: true,
      impaired_melee: true,
    },
    baseRes.permanent_role
  );
  const minionRes = resolveRoleOracle('Tier0', healthyCaps, null);

  cases.push({
    caseId: 'taxonomy_resolve_role_injury_permanence_and_mixed_camp',
    input: { tier: 'Tier2', injury: 'bow_arm_fracture', campId: 'camp_ashwatch' },
    expected: {
      baselinePermanentRole: baseRes.permanent_role,
      baselineEffectiveRole: baseRes.effective_role,
      injuredPermanentRole: injuredRes.permanent_role,
      injuredEffectiveRole: injuredRes.effective_role,
      injuredEffectiveState: injuredRes.effective_state,
      incapacitatedPermanentRole: incapRes.permanent_role,
      incapacitatedEffectiveRole: incapRes.effective_role,
      incapacitatedState: incapRes.effective_state,
      tier0PermanentRole: minionRes.permanent_role,
    },
  });

  // 2. Acyclic evolution DAG validation
  const validDag = validateEvolutionDagOracle([
    { from_species: 'lizardfolk', to_species: 'dragonkin' },
    { from_species: 'dragonkin', to_species: 'cinder_sovereign' },
  ]);
  const cyclicDag = validateEvolutionDagOracle([
    { from_species: 'lizardfolk', to_species: 'dragonkin' },
    { from_species: 'dragonkin', to_species: 'cinder_sovereign' },
    { from_species: 'cinder_sovereign', to_species: 'lizardfolk' },
  ]);
  const selfLoopDag = validateEvolutionDagOracle([
    { from_species: 'slime', to_species: 'slime' },
  ]);

  cases.push({
    caseId: 'species_registry_acyclic_evolution_dag',
    input: { validEdges: 2, cyclicEdges: 3, selfLoopEdges: 1 },
    expected: {
      validDagOk: validDag.ok,
      validTopoOrder: validDag.topo,
      cyclicDagError: cyclicDag.error,
      selfLoopError: selfLoopDag.error,
    },
  });

  // 3. preview_evolution zero-mutation vs commit_evolution atomic 6-gate commit + T4 contention
  const edges = [
    { from_species: 'lizardfolk', to_species: 'dragonkin' },
    { from_species: 'dragonkin', to_species: 'cinder_sovereign' },
  ];
  const world = new EvolutionWorldOracle(edges, ['archon_valen']);
  world.registerTarget('contender_a', 'dragonkin');
  world.registerTarget('contender_b', 'dragonkin');
  world.grantCatalyst('contender_a', 'crown_shard', 1);
  world.grantCatalyst('contender_b', 'crown_shard', 1);

  const makeReq = (entityId, name, tick) => ({
    entity_id: entityId,
    from_species: 'dragonkin',
    to_species: 'cinder_sovereign',
    day_index: 20,
    tick,
    naming: {
      namer_id: 'archon_valen',
      namer_tier: 4,
      required_tier: 3,
      namer_jurisdiction: 'cinder_march',
      required_jurisdiction: 'cinder_march',
      assigned_name: name,
    },
    proximity: { distance_mm: 2400, max_distance_mm: 5000 },
    evidence: {
      required_witness_count: 2,
      witness_ids: ['witness_kael', 'witness_lyra'],
      required_evidence_ids: ['ev_caldera_oath'],
      presented_evidence_ids: ['ev_caldera_oath', 'ev_ember_seal'],
    },
    catalyst: { catalyst_id: 'crown_shard', required_qty: 1 },
    unique_seat: { seat_key: 'seat_t4_cinder_sovereign' },
    body_fit: {
      required_clearance_mm: 5000,
      available_clearance_mm: 6400,
      required_habitats: ['cinder_caldera', 'obsidian_spire'],
      current_habitat: 'cinder_caldera',
    },
  });

  const reqA = makeReq('contender_a', 'IgnisRex', 900);
  const previewA = world.previewEvolution(reqA);
  const catalystAfterPreview = world.catalystQty('contender_a', 'crown_shard');

  const badJurReq = makeReq('contender_a', 'IgnisRex', 900);
  badJurReq.naming.namer_jurisdiction = 'harbor_ward';
  const badJurRes = world.commitEvolution(badJurReq);

  const badDistReq = makeReq('contender_a', 'IgnisRex', 900);
  badDistReq.proximity.distance_mm = 7500;
  const badDistRes = world.commitEvolution(badDistReq);

  const badEvReq = makeReq('contender_a', 'IgnisRex', 900);
  badEvReq.evidence.witness_ids = ['witness_kael'];
  const badEvRes = world.commitEvolution(badEvReq);

  const badFitReq = makeReq('contender_a', 'IgnisRex', 900);
  badFitReq.body_fit.available_clearance_mm = 2200;
  const badFitRes = world.commitEvolution(badFitReq);

  const commitA = world.commitEvolution(reqA);
  const reqB = makeReq('contender_b', 'CinderVex', 901);
  const commitB = world.commitEvolution(reqB);

  cases.push({
    caseId: 'evolution_six_gate_atomic_commit_and_t4_contention',
    input: { seatKey: 'seat_t4_cinder_sovereign', contenders: ['contender_a', 'contender_b'] },
    expected: {
      previewOk: previewA.ok,
      validatedGateCount: previewA.validated_gates.length,
      catalystUntouchedAfterPreview: catalystAfterPreview === 1,
      badJurisdictionError: badJurRes.error,
      badProximityError: badDistRes.error,
      badEvidenceError: badEvRes.error,
      badBodyFitError: badFitRes.error,
      winnerOk: commitA.ok,
      winnerReceiptId: commitA.receipt_id,
      winnerCatalystRemaining: world.catalystQty('contender_a', 'crown_shard'),
      loserError: commitB.error,
      loserHolder: commitB.holder,
      loserCatalystRemaining: world.catalystQty('contender_b', 'crown_shard'),
      loserSpeciesUnchanged: world.targets.get('contender_b').current_species,
    },
  });

  // 4. Growth maturity curve + TemporaryFormOverlay exact expiry restore + injury safety
  const creature = {
    entity_id: 'wild_wolf_07',
    base_species_id: 'wolf',
    permanent_role: 'Ranger',
    growth_xp: 0,
    stage: 'Juvenile',
    last_tick: 100,
    temporary_overlay: {
      form_id: 'lunar_berserk',
      base_species_id: 'wolf',
      applied_at_tick: 100,
      expires_at_tick: 250,
      scale_multiplier_milli: 1250,
    },
    active_injuries: [
      { injury_id: 'leg_sprain', severity_bps: 5000, expires_at_tick: 300 },
    ],
  };

  const g1 = advanceGrowthOracle(creature, 200, 200);
  const g2 = advanceGrowthOracle(creature, 250, 100);
  const g3 = advanceGrowthOracle(creature, 300, 200);

  cases.push({
    caseId: 'growth_temporary_overlay_expiry_restore_and_injury_safety',
    input: { entityId: 'wild_wolf_07', baseSpecies: 'wolf', overlayForm: 'lunar_berserk', expiresAtTick: 250 },
    expected: {
      tick200ActiveForm: g1.active_form_id,
      tick200XpGained: g1.xp_gained,
      tick200Stage: g1.stage,
      tick200PermanentRole: g1.permanent_role,
      tick250ActiveForm: g2.active_form_id,
      tick250RestoredFrom: g2.restored_from_overlay,
      tick250BaseSpecies: g2.base_species_id,
      tick250PermanentRole: g2.permanent_role,
      tick300ClearedInjuries: g3.cleared_injuries,
      tick300TotalXp: g3.total_xp,
      tick300Stage: g3.stage,
      tick300PermanentRole: g3.permanent_role,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'taxonomy_species_evolution_growth_306a',
    status: 'recorded',
    version: 1,
    cases,
  };
  const canonicalPayload = JSON.stringify(body);
  return {
    ...body,
    sha256: sha256Hex(canonicalPayload),
  };
}

export function verify306aFixture(fixtureObj) {
  const fresh = record306aFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'taxonomy_species_evolution_growth_306a');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_306A === '1') {
  const payload = `${JSON.stringify(record306aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('306A fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-306a-'));
  try {
    const rec1 = `${JSON.stringify(record306aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record306aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/306a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 306a.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify306aFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('306A Rust source contracts, static safety guardrails, and backward compatibility', () => {
  const srcFiles = ['taxonomy.rs', 'species_registry.rs', 'evolution.rs', 'growth.rs'];
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

  for (const name of srcFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', name), 'utf8');
    const codeOnly = stripRustLineComments(content);
    assert.equal(/\.unwrap\s*\(/.test(codeOnly), false, `${name} must not call .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(codeOnly), false, `${name} must not call .expect()`);
    assert.equal(/\bunsafe\b/.test(codeOnly), false, `${name} must not use unsafe`);
    assert.equal(/std::time/.test(codeOnly), false, `${name} must not use std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${name} must not contain spaced middle dot`);
    assert.equal(emojiRegex.test(content), false, `${name} must not contain Unicode emoji`);
  }

  // taxonomy.rs: M1/M2 preserved + 306A resolve_role & mixed-camp
  const taxRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'taxonomy.rs'), 'utf8');
  for (const sym of [
    'pub enum TaxonomyError',
    'pub enum Rank',
    'pub enum CombatRole',
    'pub enum SubTag',
    'pub struct UnitTaxonomy',
    'pub enum RoleTier',
    'pub struct UnitCapabilities',
    'pub enum EffectiveRoleState',
    'pub struct RoleResolution',
    'pub fn resolve_role(',
    'pub struct CampMemberSpec',
    'pub struct MixedCampResolution',
    'pub fn resolve_mixed_camp(',
  ]) {
    assert.ok(taxRs.includes(sym), `taxonomy.rs must define '${sym}'`);
  }

  // species_registry.rs: M1/M2 preserved + 306A DAG & T4/body-fit/naming metadata
  const spRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'species_registry.rs'),
    'utf8'
  );
  for (const sym of [
    'pub enum SpeciesError',
    'pub struct SpeciesRecord',
    'pub struct SpeciesRegistry',
    'pub fn from_json_str(',
    'pub fn from_file(',
    'pub enum SpeciesDagError',
    'pub enum BodySizeClass',
    'pub enum NamingRightsTier',
    'pub struct SpeciesEvolutionMeta',
    'pub struct SpeciesEvolutionEdgeSpec',
    'pub struct SpeciesMetadataTable',
    'pub fn validate_evolution_dag(',
  ]) {
    assert.ok(spRs.includes(sym), `species_registry.rs must define '${sym}'`);
  }

  // evolution.rs: M1/M2 preserved + 306A preview_evolution & atomic 6-gate commit_evolution
  const evoRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'evolution.rs'),
    'utf8'
  );
  for (const sym of [
    'pub enum EvolutionError',
    'pub struct EvolutionCondition',
    'pub struct EvolutionEdge',
    'pub struct EvolutionGraph',
    'pub trait NamingAuthority',
    'pub struct AllowListNamingAuthority',
    'pub struct TemporaryForm',
    'pub struct EvolutionContext',
    'pub struct EvolutionTarget',
    'pub struct EvolutionTransaction',
    'pub struct EvolutionRequest',
    'pub struct EvolutionWorldState',
    'pub struct EvolutionPreview',
    'pub struct EvolutionCommitReceipt',
    'pub fn preview_evolution<',
    'pub fn commit_evolution<',
    'NamingJurisdictionDenied',
    'OutOfRange',
    'InsufficientEvidence',
    'CatalystUnavailable',
    'UniqueSeatOccupied',
    'BodyFitClearanceDenied',
  ]) {
    assert.ok(evoRs.includes(sym), `evolution.rs must define '${sym}'`);
  }

  // growth.rs: curves, TemporaryFormOverlay, injury-safe growth
  const growthRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'growth.rs'),
    'utf8'
  );
  for (const sym of [
    'pub enum GrowthError',
    'pub enum MaturityStage',
    'pub struct GrowthCurve',
    'pub struct TemporaryFormOverlay',
    'pub struct GrowthInjuryRecord',
    'pub struct GrowthAdvanceReport',
    'pub struct CreatureGrowthState',
    'pub fn apply_temporary_overlay(',
    'pub fn advance_to_tick(',
    'pub fn advance_dormant_days(',
  ]) {
    assert.ok(growthRs.includes(sym), `growth.rs must define '${sym}'`);
  }

  // wp_306a.rs: required acceptance tests and no forbidden tokens
  const testRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_306a.rs'),
    'utf8'
  );
  assert.equal(testRs.includes(' \u00b7 '), false, 'wp_306a.rs must not contain spaced middle dot');
  assert.equal(emojiRegex.test(testRs), false, 'wp_306a.rs must not contain Unicode emoji');
  for (const sym of [
    'ticket_306a_is_registered_by_build_rs',
    'm1_m2_backward_compatibility_preserved_across_taxonomy_species_evolution',
    'resolve_role_injury_permanence_and_mixed_camp_coexistence',
    'species_registry_acyclic_evolution_dag_and_t4_metadata',
    'preview_evolution_zero_mutation_and_commit_evolution_six_gates',
    't4_unique_seat_contention_single_winner_loser_keeps_catalyst',
    'growth_curves_temporary_form_overlay_expiry_restore_and_injury_safety',
  ]) {
    assert.ok(testRs.includes(sym), `wp_306a.rs must contain test '${sym}'`);
  }
});

test('306A oracle scenario invariants all hold', () => {
  const fixture = record306aFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const tax = byId.get('taxonomy_resolve_role_injury_permanence_and_mixed_camp');
  assert.equal(tax.baselinePermanentRole, 'Ranger');
  assert.equal(tax.injuredPermanentRole, 'Ranger');
  assert.equal(tax.injuredEffectiveRole, 'Warrior');
  assert.equal(tax.incapacitatedPermanentRole, 'Ranger');
  assert.equal(tax.incapacitatedEffectiveRole, 'None');
  assert.equal(tax.tier0PermanentRole, 'None');

  const dag = byId.get('species_registry_acyclic_evolution_dag');
  assert.equal(dag.validDagOk, true);
  assert.deepEqual(dag.validTopoOrder, ['lizardfolk', 'dragonkin', 'cinder_sovereign']);
  assert.equal(dag.cyclicDagError, 'CycleDetected');
  assert.equal(dag.selfLoopError, 'CycleDetected');

  const evo = byId.get('evolution_six_gate_atomic_commit_and_t4_contention');
  assert.equal(evo.previewOk, true);
  assert.equal(evo.validatedGateCount, 6);
  assert.equal(evo.catalystUntouchedAfterPreview, true);
  assert.equal(evo.badJurisdictionError, 'NamingJurisdictionDenied');
  assert.equal(evo.badProximityError, 'OutOfRange');
  assert.equal(evo.badEvidenceError, 'InsufficientEvidence');
  assert.equal(evo.badBodyFitError, 'BodyFitClearanceDenied');
  assert.equal(evo.winnerOk, true);
  assert.equal(evo.winnerCatalystRemaining, 0);
  assert.equal(evo.loserError, 'UniqueSeatOccupied');
  assert.equal(evo.loserHolder, 'contender_a');
  assert.equal(evo.loserCatalystRemaining, 1);
  assert.equal(evo.loserSpeciesUnchanged, 'dragonkin');

  const gr = byId.get('growth_temporary_overlay_expiry_restore_and_injury_safety');
  assert.equal(gr.tick200ActiveForm, 'lunar_berserk');
  assert.equal(gr.tick200XpGained, 100);
  assert.equal(gr.tick200PermanentRole, 'Ranger');
  assert.equal(gr.tick250ActiveForm, 'wolf');
  assert.equal(gr.tick250RestoredFrom, 'lunar_berserk');
  assert.equal(gr.tick250PermanentRole, 'Ranger');
  assert.deepEqual(gr.tick300ClearedInjuries, ['leg_sprain']);
  assert.equal(gr.tick300TotalXp, 350);
  assert.equal(gr.tick300Stage, 'Adult');
  assert.equal(gr.tick300PermanentRole, 'Ranger');
});

test('306A negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record306aFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'evolution_six_gate_atomic_commit_and_t4_contention'
  );
  assert.ok(target, 'expected evolution_six_gate_atomic_commit_and_t4_contention case');
  target.expected.loserCatalystRemaining = 0;
  assert.throws(() => verify306aFixture(tampered));
});
