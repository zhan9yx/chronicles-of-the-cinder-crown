import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { compileSlicePlan } from '../src/save/slices/SlicePlan.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '204a.json');
const WARFRONT_GOLDEN_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'golden',
  'warfront_boundary.json'
);
const BASELINE_SHA = '2e846ab1bcd066e41c79bf5fa11d552bdb4d6d75';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function buildStatusOracleDefinitions() {
  return [
    {
      id: 'burning',
      targets: ['entity'],
      unit: 'gameSec',
      policy: 'stack',
      maxStacks: 3,
      modifiers: [{ field: 'fire_dps', op: 'add', value: 4 }],
      tags: ['elemental', 'fire', 'burning'],
    },
    {
      id: 'warm_meal',
      targets: ['entity'],
      unit: 'gameSec',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [
        { field: 'cold_resist', op: 'add', value: 15 },
        { field: 'stamina_regen', op: 'mul', value: 1.2 },
      ],
      tags: ['food', 'buff', 'warmth'],
    },
    {
      id: 'hearth_blessing',
      targets: ['entity'],
      unit: 'permanent',
      policy: 'refresh',
      maxStacks: 1,
      modifiers: [{ field: 'morale', op: 'add', value: 5 }],
      tags: ['buff', 'hearth'],
    },
  ];
}

function runSlicePlanTransaction(plan, payload, ctx) {
  const staged = [];
  for (const def of plan) {
    try {
      const step = def.prepare(payload[def.key], ctx);
      if (!step || step.ok === false) {
        throw new Error(step?.code || 'SLICE_STAGE_FAILED');
      }
      staged.push(step);
    } catch (err) {
      for (let i = staged.length - 1; i >= 0; i -= 1) {
        if (typeof staged[i].abort === 'function') {
          staged[i].abort();
        }
      }
      return { ok: false, phase: 'stage', reason: err.message };
    }
  }

  const applied = [];
  for (let i = 0; i < staged.length; i += 1) {
    const step = staged[i];
    const res = step.apply();
    if (!res || res.ok === false) {
      for (let j = applied.length - 1; j >= 0; j -= 1) {
        applied[j].rollback();
      }
      for (let j = staged.length - 1; j >= i; j -= 1) {
        if (typeof staged[j].abort === 'function') {
          staged[j].abort();
        }
      }
      return { ok: false, phase: 'apply', reason: res?.code || 'SLICE_APPLY_FAILED' };
    }
    applied.push(step);
  }
  return { ok: true };
}

export function record204aFixture() {
  const cases = [];
  const engine = compileStatuses(buildStatusOracleDefinitions());

  // 1. Per-source serial stacking, refresh never shortens, independent expiry across sources, selective remove
  const r1 = engine.reduce(
    [],
    [
      {
        op: 'apply',
        targetKey: 'entity:42',
        targetKind: 'entity',
        effectId: 'burning',
        sourceKey: 'src_torch',
        durationSec: 40,
      },
      {
        op: 'apply',
        targetKey: 'entity:42',
        targetKind: 'entity',
        effectId: 'burning',
        sourceKey: 'src_brazier',
        durationSec: 90,
      },
      {
        op: 'apply',
        targetKey: 'entity:42',
        targetKind: 'entity',
        effectId: 'burning',
        sourceKey: 'src_torch',
        durationSec: 20,
      },
    ],
    { gameSec: 10, paused: false }
  );
  assert.equal(r1.ok, true);

  // At gameSec=50: src_torch expires (10+40=50), src_brazier survives (10+90=100)
  const r2 = engine.reduce(r1.rows, [], { gameSec: 50, paused: false });
  assert.equal(r2.ok, true);

  // At gameSec=50 again (simulating restore at same tick watermark): zero double-expiry
  const r2Repeat = engine.reduce(r2.rows, [], { gameSec: 50, paused: false });
  assert.equal(r2Repeat.ok, true);

  // Selective remove of src_brazier at gameSec=60
  const r3 = engine.reduce(
    r2.rows,
    [
      {
        op: 'remove',
        targetKey: 'entity:42',
        targetKind: 'entity',
        effectId: 'burning',
        sourceKey: 'src_brazier',
      },
    ],
    { gameSec: 60, paused: false }
  );
  assert.equal(r3.ok, true);

  cases.push({
    caseId: 'status_per_source_serial_and_independent_expiry',
    input: {
      targetKey: 'entity:42',
      applyAtSec: 10,
      torchDurationSec: 40,
      brazierDurationSec: 90,
      torchShorterRefreshSec: 20,
      stepAtSec: 50,
      removeAtSec: 60,
    },
    expected: {
      afterApplyRowCount: r1.rows.length,
      torchRow: r1.rows.find((row) => row.sourceKey === 'src_torch'),
      brazierRow: r1.rows.find((row) => row.sourceKey === 'src_brazier'),
      at50ExpiredCount: r2.changes.filter((c) => c.operation === 'expired').length,
      at50RemainingSources: r2.rows.map((row) => row.sourceKey),
      at50RepeatChangesCount: r2Repeat.changes.length,
      afterSelectiveRemoveRowCount: r3.rows.length,
    },
    observation: 'compileStatuses from src/domain/world/StatusEffects.js',
  });

  // 2. Query modifier aggregation + pause survival + restore idempotency
  const qInit = engine.reduce(
    [],
    [
      {
        op: 'apply',
        targetKey: 'entity:77',
        targetKind: 'entity',
        effectId: 'warm_meal',
        sourceKey: 'kitchen_hearth',
        durationSec: 60,
      },
      {
        op: 'apply',
        targetKey: 'entity:77',
        targetKind: 'entity',
        effectId: 'hearth_blessing',
        sourceKey: 'shrine_01',
      },
    ],
    { gameSec: 20, paused: false }
  );
  assert.equal(qInit.ok, true);

  const qPaused = engine.reduce(qInit.rows, [], { gameSec: 20, paused: true });
  const qProj = engine.query(
    {
      key: 'entity:77',
      kind: 'entity',
      tags: ['hero'],
      values: { cold_resist: 10, stamina_regen: 10, morale: 0 },
    },
    qPaused.rows,
    { gameSec: 20, paused: true }
  );
  const qExpired = engine.reduce(qPaused.rows, [], { gameSec: 80, paused: false });
  const qAfterRestore = engine.reduce(qExpired.rows, [], { gameSec: 80, paused: false });

  cases.push({
    caseId: 'status_query_pause_and_no_double_expiry',
    input: {
      targetKey: 'entity:77',
      applyAtSec: 20,
      warmMealDurationSec: 60,
      expirySec: 80,
    },
    expected: {
      pausedChangesCount: qPaused.changes.length,
      projectedValues: qProj.values,
      projectedTags: qProj.tags,
      activeCountBeforeExpiry: qProj.active.length,
      expiredChangesAt80: qExpired.changes.map((c) => `${c.operation}:${c.effectId}`),
      remainingEffectsAt80: qExpired.rows.map((r) => r.effectId),
      repeatAt80ChangesCount: qAfterRestore.changes.length,
    },
    observation: 'compileStatuses query, pause survival, and post-restore idempotent expiry',
  });

  // 3. Invalid edit rejection reasons from StatusEffects.js
  const badUnknown = engine.reduce(
    [],
    [
      {
        op: 'apply',
        targetKey: 'entity:1',
        targetKind: 'entity',
        effectId: 'unknown_hex',
        sourceKey: 'src_1',
        durationSec: 10,
      },
    ],
    { gameSec: 0 }
  );
  const badDuration = engine.reduce(
    [],
    [
      {
        op: 'apply',
        targetKey: 'entity:1',
        targetKind: 'entity',
        effectId: 'warm_meal',
        sourceKey: 'src_1',
        durationSec: 0,
      },
    ],
    { gameSec: 0 }
  );
  const badTargetKind = engine.reduce(
    [],
    [
      {
        op: 'apply',
        targetKey: 'voxel:1',
        targetKind: 'voxel',
        effectId: 'warm_meal',
        sourceKey: 'src_1',
        durationSec: 10,
      },
    ],
    { gameSec: 0 }
  );

  cases.push({
    caseId: 'status_invalid_edits_rejected',
    input: {
      cases: ['unknown_effect', 'zero_duration', 'wrong_target_kind'],
    },
    expected: {
      unknownEffect: badUnknown,
      zeroDuration: badDuration,
      wrongTargetKind: badTargetKind,
    },
    observation: 'StatusEffects.js runtime rejection codes',
  });

  // 4. Warfront boundary golden fixture alignment (cross-world, guest, zero passport_id, continuity)
  const warfrontRaw = fs.readFileSync(WARFRONT_GOLDEN_PATH, 'utf8');
  const warfront = JSON.parse(warfrontRaw);
  const byId = new Map(warfront.cases.map((c) => [c.caseId, c]));

  const acceptCase = byId.get('validate_region_port_accept');
  const crossWorldCase = byId.get('validate_region_port_reject_cross_world');
  const publicOpsCase = byId.get('public_campaign_ops_zero_passport_id');
  const hashMismatchCase = byId.get('read_continuity_hash_mismatch_rejected');
  const missingRegionCase = byId.get('read_continuity_missing_region_rejected');
  const guestRejectCase = byId.get('guest_authority_mutation_rejected');

  assert.ok(
    acceptCase &&
      crossWorldCase &&
      publicOpsCase &&
      hashMismatchCase &&
      missingRegionCase &&
      guestRejectCase
  );

  cases.push({
    caseId: 'warfront_boundary_golden_gates',
    input: {
      goldenModule: warfront.module,
      goldenCaseCount: warfront.cases.length,
      crossWorldExpectedId: crossWorldCase.input.expected.worldId,
      crossWorldPortId: crossWorldCase.input.portWorldId,
      guestAuthority: guestRejectCase.input.authority,
    },
    expected: {
      acceptOk: acceptCase.expected.ok,
      crossWorldCode: crossWorldCase.expected.code,
      crossWorldReason: crossWorldCase.expected.reason,
      hasPassportIdInPublicOps: publicOpsCase.expected.hasPassportIdInPublicOps,
      hashMismatchReason: hashMismatchCase.expected.reason,
      missingRegionReason: missingRegionCase.expected.reason,
      guestRejectCode: guestRejectCase.expected.code,
      guestRejectReason: guestRejectCase.expected.reason,
    },
    observation: 'Cross-checked directly against rust/seed_core/fixtures/golden/warfront_boundary.json',
  });

  // 5. SlicePlan compilation + strict reverse-order rollback on Nth step apply failure
  const liveState = {
    alpha: { count: 10 },
    beta: { count: 20 },
    gamma: { count: 30 },
  };
  const rollbackOrder = [];
  const abortOrder = [];

  const plan = compileSlicePlan([
    {
      key: 'alpha',
      version: 1,
      read: (ctx) => ({ count: ctx.alpha.count }),
      prepare: (value, ctx) => {
        const prev = ctx.alpha.count;
        return {
          apply: () => {
            ctx.alpha.count = value.count;
            return { ok: true };
          },
          rollback: () => {
            ctx.alpha.count = prev;
            rollbackOrder.push('alpha');
            return { ok: true };
          },
          abort: () => {
            abortOrder.push('alpha');
            return { ok: true };
          },
        };
      },
    },
    {
      key: 'beta',
      version: 1,
      read: (ctx) => ({ count: ctx.beta.count }),
      prepare: (value, ctx) => {
        const prev = ctx.beta.count;
        return {
          apply: () => {
            ctx.beta.count = value.count;
            return { ok: true };
          },
          rollback: () => {
            ctx.beta.count = prev;
            rollbackOrder.push('beta');
            return { ok: true };
          },
          abort: () => {
            abortOrder.push('beta');
            return { ok: true };
          },
        };
      },
    },
    {
      key: 'gamma',
      version: 1,
      read: (ctx) => ({ count: ctx.gamma.count }),
      prepare: (value, ctx) => {
        const prev = ctx.gamma.count;
        return {
          apply: () => {
            if (value.failApply) {
              return { ok: false, code: 'STEP_3_APPLY_FAIL' };
            }
            ctx.gamma.count = value.count;
            return { ok: true };
          },
          rollback: () => {
            ctx.gamma.count = prev;
            rollbackOrder.push('gamma');
            return { ok: true };
          },
          abort: () => {
            abortOrder.push('gamma');
            return { ok: true };
          },
        };
      },
    },
  ]);

  const failApply = runSlicePlanTransaction(
    plan,
    {
      alpha: { count: 999 },
      beta: { count: 888 },
      gamma: { count: 777, failApply: true },
    },
    liveState
  );

  cases.push({
    caseId: 'slice_plan_nth_failure_reverse_rollback',
    input: {
      sliceKeys: plan.map((p) => p.key),
      initialCounts: { alpha: 10, beta: 20, gamma: 30 },
      candidateCounts: { alpha: 999, beta: 888, gamma: 777, failApply: true },
    },
    expected: {
      failApplyOk: failApply.ok,
      failApplyPhase: failApply.phase,
      failApplyReason: failApply.reason,
      rollbackOrder,
      abortOrder,
      restoredLiveState: {
        alpha: liveState.alpha.count,
        beta: liveState.beta.count,
        gamma: liveState.gamma.count,
      },
    },
    observation: 'compileSlicePlan from src/save/slices/SlicePlan.js with reverse-order rollback/abort',
  });

  return {
    baselineSha: BASELINE_SHA,
    module: '204a_session_tx_status_delta',
    source: 'js_oracle',
    version: 1,
    status: 'verified',
    cases,
  };
}

export function verifyFixtureMatchesOracle(fixtureObj) {
  const fresh = record204aFixture();
  assert.equal(fixtureObj.module, fresh.module);
  assert.equal(fixtureObj.version, fresh.version);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);
  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(
      fixtureObj.cases[i].expected,
      fresh.cases[i].expected,
      `Mismatch in case ${fresh.cases[i].caseId}`
    );
  }
}

if (process.env.SEED_RECORD_204A === '1') {
  const payload = `${JSON.stringify(record204aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('204A double-record produces identical SHA-256 and matches committed native fixture', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-204a-'));
  try {
    const rec1 = `${JSON.stringify(record204aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record204aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/204a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(
      sha256Hex(committedText),
      h1,
      'committed 204a.json must match fresh oracle recording'
    );

    const parsed = JSON.parse(committedText);
    verifyFixtureMatchesOracle(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('204A negative test: inverting an expected value causes verification to fail', () => {
  const tampered = record204aFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'status_per_source_serial_and_independent_expiry'
  );
  assert.ok(target, 'expected status_per_source_serial_and_independent_expiry case');
  target.expected.at50RepeatChangesCount = 1;
  assert.throws(() => verifyFixtureMatchesOracle(tampered));
});
