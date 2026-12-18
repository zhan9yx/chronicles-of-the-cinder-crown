import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CombatClockController } from '../src/combat/hybrid/CombatClockController.js';
import { startTimeline, sampleTimeline, crossedPhases } from '../src/combat/hybrid/ActionTimeline.js';
import { defenseAt, projectImpact, resolveSurfaceChain } from '../src/combat/hybrid/CombatImpact.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '309a.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
const LONG_REST_SECONDS = 8 * 3600;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

// --- Hybrid Encounter Oracle (mirrors rust/seed_core/src/encounter.rs + action_timeline.rs) ---

function createEncounterOracle(encounterId, initialMode, actors) {
  return {
    encounter_id: encounterId,
    active: true,
    clock: new CombatClockController({ mode: initialMode }),
    pending_mode_switch: null,
    mode_switches: 0,
    next_action_id: 1,
    actions: new Map(),
    settled_actions: new Set(),
    actors: new Map(actors.map((a) => [a.actor_id, { ...a }])),
    unsettled_receipts: new Map(),
    settled_action_count: 0,
    long_rest_count: 0,
    cached_end_receipt: null,
  };
}

function queueActionOracle(enc, actorId, skillId, timing) {
  const id = enc.next_action_id++;
  const startMs = enc.clock.simMs;
  const tl = startTimeline(
    { commandId: `act:${actorId}:${skillId}:${id}`, actorId, skillId },
    {
      actionId: `act_${id}`,
      clip: skillId,
      windupMs: timing.windup_ms,
      activeMs: timing.active_ms,
      recoveryMs: timing.recovery_ms,
    },
    startMs,
  );
  const flight = timing.is_projectile ? timing.projectile_flight_ms : 0;
  enc.actions.set(id, {
    ...tl,
    action_id: id,
    is_projectile: Boolean(timing.is_projectile),
    projectile_flight_ms: flight,
    impact_at_ms: tl.activeAtMs + flight,
    interruptible_during_windup: timing.interruptible_during_windup !== false,
    cancelled_reason: null,
  });
  return id;
}

function requestModeSwitchOracle(enc, targetMode, authorized) {
  if (!authorized && targetMode !== 'REALTIME') {
    return { ok: false, code: 'UNAUTHORIZED' };
  }
  enc.pending_mode_switch = targetMode;
  return { ok: true, mode: targetMode };
}

function interruptCastOracle(enc, actionId, reason) {
  if (enc.settled_actions.has(actionId)) return { ok: false, error: 'AlreadySettled' };
  const entry = enc.actions.get(actionId);
  if (!entry) return { ok: false, error: 'UnknownAction' };
  const sampled = sampleTimeline(entry, enc.clock.simMs);
  if (sampled.phase !== 'WINDUP' || !entry.interruptible_during_windup) {
    return { ok: false, error: 'NotInterruptible' };
  }
  Object.assign(entry, sampled, { phase: 'CANCELLED', cancelled_reason: reason });
  return { ok: true, phase: entry.phase };
}

function stepEncounterOracle(enc, realDtMs, planning = false, speed = 1) {
  let switched = null;
  if (enc.pending_mode_switch !== null) {
    const nextMode = enc.pending_mode_switch;
    enc.pending_mode_switch = null;
    if (nextMode !== enc.clock.mode) {
      const r = enc.clock.setMode(nextMode, true);
      assert.equal(r.ok, true);
      enc.mode_switches += 1;
      switched = nextMode;
    }
  }
  const clockStep = enc.clock.advance(realDtMs, { planning, speed });
  const due = [];
  for (const [id, entry] of enc.actions.entries()) {
    if (entry.phase === 'CANCELLED') continue;
    const sampled = sampleTimeline(entry, clockStep.simMs);
    Object.assign(entry, sampled);
    if (!entry.settled && !enc.settled_actions.has(id) && clockStep.simMs >= entry.impact_at_ms) {
      due.push([entry.impact_at_ms, id]);
    }
  }
  due.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const settledNow = [];
  for (const [, id] of due) {
    const entry = enc.actions.get(id);
    entry.settled = true;
    enc.settled_actions.add(id);
    enc.settled_action_count += 1;
    const receiptId = `rcpt:${enc.encounter_id}:${id}:${entry.impact_at_ms}`;
    enc.unsettled_receipts.set(receiptId, {
      receipt_id: receiptId,
      action_id: id,
      actor_id: entry.actorId,
      skill_id: entry.skillId,
      impact_sim_ms: entry.impact_at_ms,
      is_projectile: entry.is_projectile,
      mode_at_settlement: enc.clock.mode,
    });
    settledNow.push(id);
  }

  const inFlight = [...enc.actions.values()]
    .filter((a) => a.is_projectile && a.phase !== 'CANCELLED' && !a.settled && clockStep.simMs >= a.activeAtMs && clockStep.simMs < a.impact_at_ms)
    .map((a) => a.action_id);

  return {
    active_mode: enc.clock.mode,
    barrier_switched_mode: switched,
    sim_ms: clockStep.simMs,
    dt_ms: clockStep.dtMs,
    settled_actions: settledNow,
    in_flight_projectiles: inFlight,
  };
}

function applyLongRestOracle(enc, restSeconds) {
  const isFull = restSeconds >= LONG_REST_SECONDS;
  let restored = 0;
  if (isFull) {
    for (const actor of enc.actors.values()) {
      if (actor.alive) {
        actor.hp = actor.max_hp;
        restored += 1;
      }
    }
    enc.long_rest_count += 1;
  }
  return {
    is_full_long_rest: isFull,
    restored_actor_count: restored,
    preserved_unsettled_receipt_count: enc.unsettled_receipts.size,
  };
}

function endEncounterOracle(enc, reason) {
  if (enc.cached_end_receipt) {
    return { ...enc.cached_end_receipt, was_already_ended: true };
  }
  enc.active = false;
  enc.pending_mode_switch = null;
  const receipt = {
    encounter_id: enc.encounter_id,
    reason,
    ended_sim_ms: enc.clock.simMs,
    final_mode: enc.clock.mode,
    mode_switches: enc.mode_switches,
    settled_action_count: enc.settled_action_count,
    unsettled_receipt_count: enc.unsettled_receipts.size,
    was_already_ended: false,
  };
  enc.cached_end_receipt = receipt;
  return receipt;
}

export function record309aFixture() {
  const cases = [];

  // Case 1: Active-frame barrier mode switch never double-judges (using real CombatClockController + ActionTimeline)
  const enc1 = createEncounterOracle('enc_barrier_01', 'REALTIME', [
    { actor_id: 'hero_1', hp: 100, max_hp: 100, alive: true },
    { actor_id: 'goblin_1', hp: 60, max_hp: 60, alive: true },
  ]);
  const unauthSwitch = requestModeSwitchOracle(enc1, 'ACTIVE_PAUSE', false);
  const slashId = queueActionOracle(enc1, 'hero_1', 'sword_slash', {
    windup_ms: 300,
    active_ms: 150,
    recovery_ms: 250,
    is_projectile: false,
  });
  const s1 = stepEncounterOracle(enc1, 250, false, 1);
  requestModeSwitchOracle(enc1, 'TURN_BASED', true);
  const s2 = stepEncounterOracle(enc1, 50, false, 1);
  requestModeSwitchOracle(enc1, 'ACTIVE_PAUSE', true);
  const s3 = stepEncounterOracle(enc1, 1000, false, 1);
  const tlSlash = enc1.actions.get(slashId);
  const phases = crossedPhases(tlSlash, 0, 700);

  cases.push({
    caseId: 'active_frame_barrier_mode_switch_no_double_judge',
    input: { windup_ms: 300, active_ms: 150, recovery_ms: 250, steps: [250, 50, 1000] },
    expected: {
      unauthorized_switch_rejected: !unauthSwitch.ok,
      step1_settled_count: s1.settled_actions.length,
      step2_switched_mode: s2.barrier_switched_mode,
      step2_settled_actions: s2.settled_actions,
      step3_switched_mode: s3.barrier_switched_mode,
      step3_sim_ms: s3.sim_ms,
      step3_settled_count: s3.settled_actions.length,
      total_settled_actions: enc1.settled_action_count,
      crossed_phases_full: phases,
    },
  });

  // Case 2: Bow projectile flight, cast interruption during windup, long rest preserves unsettled receipts, idempotent end_encounter
  const enc2 = createEncounterOracle('enc_proj_rest_01', 'REALTIME', [
    { actor_id: 'archer_1', hp: 80, max_hp: 80, alive: true },
    { actor_id: 'mage_1', hp: 70, max_hp: 70, alive: true },
  ]);
  const arrowId = queueActionOracle(enc2, 'archer_1', 'longbow_shot', {
    windup_ms: 200,
    active_ms: 50,
    recovery_ms: 150,
    is_projectile: true,
    projectile_flight_ms: 400,
  });
  const spellId = queueActionOracle(enc2, 'mage_1', 'cinder_bolt', {
    windup_ms: 500,
    active_ms: 100,
    recovery_ms: 200,
    is_projectile: false,
  });
  const p1 = stepEncounterOracle(enc2, 300, false, 1);
  const interruptRes = interruptCastOracle(enc2, spellId, 'stun_hit');
  const p2 = stepEncounterOracle(enc2, 350, false, 1);
  const lateInterruptRes = interruptCastOracle(enc2, arrowId, 'too_late');
  enc2.actors.get('archer_1').hp = 15;
  const restRes = applyLongRestOracle(enc2, LONG_REST_SECONDS);
  const end1 = endEncounterOracle(enc2, 'victory');
  const end2 = endEncounterOracle(enc2, 'flee_override_ignored');

  cases.push({
    caseId: 'bow_projectile_cast_interrupt_long_rest_and_idempotent_end',
    input: { arrow_flight_ms: 400, spell_windup_ms: 500, long_rest_seconds: LONG_REST_SECONDS },
    expected: {
      step1_in_flight_projectiles: p1.in_flight_projectiles,
      spell_interrupted_ok: interruptRes.ok,
      spell_interrupted_phase: interruptRes.phase,
      step2_settled_actions: p2.settled_actions,
      step2_in_flight_after_impact: p2.in_flight_projectiles.length,
      late_interrupt_rejected: !lateInterruptRes.ok && lateInterruptRes.error === 'AlreadySettled',
      rest_restored_actors: restRes.restored_actor_count,
      rest_preserved_unsettled_receipts: restRes.preserved_unsettled_receipt_count,
      archer_hp_after_rest: enc2.actors.get('archer_1').hp,
      end1_was_already_ended: end1.was_already_ended,
      end2_was_already_ended: end2.was_already_ended,
      end2_preserved_reason: end2.reason,
      end2_unsettled_receipt_count: end2.unsettled_receipt_count,
    },
  });

  // Case 3: Direct JS Oracle verification against CombatImpact.js (defenseAt, projectImpact, resolveSurfaceChain)
  const guardDef = { kind: 'guard', startMs: 1000 };
  const dodgeDef = { kind: 'dodge', startMs: 2000 };
  const impactRes = projectImpact(
    { actorId: 'boss_1', poise: 25, link: 90, parts: { horn: 30 }, brokenParts: [] },
    { ok: true, hit: true, totalDamage: 45, partId: 'horn' },
    { impact: { poise: 30, part: 35, link: 15 } },
  );
  const surfaceMap = { tile_a: ['tile_b', 'tile_c'], tile_b: ['tile_d'] };
  const chain = resolveSurfaceChain('tile_a', (id) => surfaceMap[id] ?? []);

  cases.push({
    caseId: 'combat_impact_defense_windows_part_break_and_surface_chain',
    input: { guard_start_ms: 1000, dodge_start_ms: 2000, poise_damage: 30, part_damage: 35 },
    expected: {
      guard_at_1100: defenseAt(guardDef, 1100),
      guard_at_1180: defenseAt(guardDef, 1180),
      dodge_at_2279: defenseAt(dodgeDef, 2279),
      dodge_at_2280: defenseAt(dodgeDef, 2280),
      impact_staggered: impactRes.staggered,
      impact_broken_parts: impactRes.brokenParts,
      impact_link_after: impactRes.state.link,
      impact_link_delta: impactRes.linkDelta,
      surface_chain: chain,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'combat_timeline_rules_encounter_309a',
    source: 'src/combat/hybrid/{CombatClockController,ActionTimeline,CombatImpact}.js',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify309aFixture(fixtureObj) {
  const fresh = record309aFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'combat_timeline_rules_encounter_309a');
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

if (process.env.SEED_RECORD_309A === '1') {
  const payload = `${JSON.stringify(record309aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('309A fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-309a-'));
  try {
    const rec1 = `${JSON.stringify(record309aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record309aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/309a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 309a.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify309aFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('309A Rust static safety checks: zero unwrap/expect/unsafe/std::time/middle-dot/emoji and valid crate imports', () => {
  const srcDir = path.join(REPO_ROOT, 'rust', 'seed_core', 'src');
  const ownModules = ['combat.rs', 'action_timeline.rs', 'combat_rules.rs', 'encounter.rs'];

  for (const file of ownModules) {
    const fullPath = path.join(srcDir, file);
    assert.equal(fs.existsSync(fullPath), true, `${file} must exist`);
    const content = fs.readFileSync(fullPath, 'utf8');
    const codeOnly = content
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, ''))
      .join('\n');

    assert.equal(/\.unwrap\s*\(/.test(codeOnly), false, `${file} must not contain .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(codeOnly), false, `${file} must not contain .expect()`);
    assert.equal(/\bunsafe\b/.test(codeOnly), false, `${file} must not contain unsafe`);
    assert.equal(/std::time/.test(codeOnly), false, `${file} must not reference std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${file} must not contain spaced middle dot`);

    const useRegex = /use\s+crate::([a-z0-9_]+)::(?:\{([^}]+)\}|([A-Za-z0-9_]+))\s*;/g;
    let match;
    while ((match = useRegex.exec(content)) !== null) {
      const targetMod = match[1];
      const targetPath = path.join(srcDir, `${targetMod}.rs`);
      assert.equal(fs.existsSync(targetPath), true, `${file} imports unknown module crate::${targetMod}`);
      const targetSrc = fs.readFileSync(targetPath, 'utf8');
      const rawSymbols = match[2] ? match[2].split(',') : [match[3]];
      for (const rawSym of rawSymbols) {
        const sym = rawSym.trim().split(/\s+as\s+/)[0].trim();
        if (!sym) continue;
        const pubDecl = new RegExp(`pub\\s+(?:struct|enum|fn|type|const|trait|mod)\\s+${sym}\\b`);
        assert.equal(
          pubDecl.test(targetSrc),
          true,
          `${file} imports crate::${targetMod}::${sym} which is not declared pub in ${targetMod}.rs`,
        );
      }
    }
  }

  const wpPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_309a.rs');
  assert.equal(fs.existsSync(wpPath), true, 'wp_309a.rs must exist');
  const wpContent = fs.readFileSync(wpPath, 'utf8');
  assert.equal(wpContent.includes('INSTALLED_TICKETS.contains(&"309A")'), true);
  assert.equal(wpContent.includes(' \u00b7 '), false);
});

test('309A invariants: barrier switch no double-judge, projectile flight, cast interrupt, long rest receipt preservation, idempotent end_encounter', () => {
  const fixture = record309aFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const c1 = byId.get('active_frame_barrier_mode_switch_no_double_judge');
  assert.equal(c1.unauthorized_switch_rejected, true);
  assert.equal(c1.step1_settled_count, 0);
  assert.equal(c1.step2_switched_mode, 'TURN_BASED');
  assert.deepEqual(c1.step2_settled_actions, [1]);
  assert.equal(c1.step3_switched_mode, 'ACTIVE_PAUSE');
  assert.equal(c1.step3_sim_ms, 350);
  assert.equal(c1.step3_settled_count, 0);
  assert.equal(c1.total_settled_actions, 1);

  const c2 = byId.get('bow_projectile_cast_interrupt_long_rest_and_idempotent_end');
  assert.deepEqual(c2.step1_in_flight_projectiles, [1]);
  assert.equal(c2.spell_interrupted_ok, true);
  assert.equal(c2.spell_interrupted_phase, 'CANCELLED');
  assert.deepEqual(c2.step2_settled_actions, [1]);
  assert.equal(c2.step2_in_flight_after_impact, 0);
  assert.equal(c2.late_interrupt_rejected, true);
  assert.equal(c2.rest_restored_actors, 2);
  assert.equal(c2.rest_preserved_unsettled_receipts, 1);
  assert.equal(c2.archer_hp_after_rest, 80);
  assert.equal(c2.end1_was_already_ended, false);
  assert.equal(c2.end2_was_already_ended, true);
  assert.equal(c2.end2_preserved_reason, 'victory');
  assert.equal(c2.end2_unsettled_receipt_count, 1);

  const c3 = byId.get('combat_impact_defense_windows_part_break_and_surface_chain');
  assert.equal(c3.guard_at_1100, 'parry');
  assert.equal(c3.guard_at_1180, 'guard');
  assert.equal(c3.dodge_at_2279, 'dodge');
  assert.equal(c3.dodge_at_2280, 'none');
  assert.equal(c3.impact_staggered, true);
  assert.deepEqual(c3.impact_broken_parts, ['horn']);
  assert.equal(c3.impact_link_after, 100);
  assert.equal(c3.impact_link_delta, 10);
  assert.deepEqual(c3.surface_chain, ['tile_b', 'tile_c', 'tile_d']);
});

test('309A negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record309aFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'bow_projectile_cast_interrupt_long_rest_and_idempotent_end',
  );
  assert.ok(target, 'expected bow_projectile_cast_interrupt_long_rest_and_idempotent_end case');
  target.expected.rest_preserved_unsettled_receipts = 0;
  assert.throws(() => verify309aFixture(tampered));
});
