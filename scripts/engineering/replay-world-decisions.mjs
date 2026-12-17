#!/usr/bin/env node
/**
 * @file scripts/engineering/replay-world-decisions.mjs
 * Read-only CLI for verifying and comparing Turn 20 causal trace snapshots
 * (docs/TURN20_SEED_AND_NPC_AI_PLAN.md section 3.6).
 *
 * Guarantees:
 * - Strictly read-only: never writes files, executes trades/combat, or opens network sockets.
 * - Re-evaluates saved decision inputs through `DecisionPolicy.chooseIntent` rather than
 *   comparing stored final hashes alone.
 * - Deduplicates retries and duplicate receipts (never double-counting them, never collapsing conflicts).
 * - Exits 0 ONLY on `--help`, passing `--self-check`, or `complete_match`.
 * - Exits 1 on divergence, version mismatch, or incomplete traces (truncated, missing antecedent,
 *   mid-run restore, or uncovered private/opaque decision).
 * - Exits 2 on invalid arguments, missing/unreadable files, oversized files, invalid JSON, or
 *   schema/sensitive-field violations.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { chooseIntent } from '../../src/ai/DecisionPolicy.js';
import {
  compareCausalTraces,
  createCausalTrace,
  replayCausalTrace,
} from '../../src/app/CausalTrace.js';
import { createConsequences } from '../../src/app/WorldConsequences.js';
import { computeDeterministicHash128 } from '../../src/core/IdentityIds.js';
import { InventoryService } from '../../src/domain/inventory/InventoryService.js';
import { subjectKey, worldFact } from '../../src/domain/world/WorldContext.js';

const DEFAULT_MAX_BYTES = 8 * 1024 * 1024;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const PAIRED_KEYS = new Set(['baseline', 'candidate']);

const USAGE = [
  'Usage: node scripts/engineering/replay-world-decisions.mjs [options]',
  '  --self-check                      Run deterministic zero-file self-check',
  '  --trace <file>                    Replay and verify a single causal trace snapshot JSON',
  '  --baseline <file>                 Baseline trace snapshot JSON (requires --candidate)',
  '  --candidate <file>                Candidate trace snapshot JSON (requires --baseline)',
  '  --paired <file>                   Paired { baseline, candidate } trace snapshot JSON',
  '  --expected-policy-version <ver>   Override expected DecisionPolicy version',
  '  --expected-generator-version <n>  Require matching non-negative integer generatorVersion',
  '  --max-bytes <n>                   Maximum input JSON byte length (default: 8388608)',
  '  --json                            Emit machine-readable JSON output',
  '  --help                            Show this help text',
].join('\n');

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function parseNonNegIntFlag(raw, name) {
  if (raw === undefined) return { ok: true, value: undefined };
  if (typeof raw !== 'string' || !/^(?:0|[1-9][0-9]*)$/.test(raw.trim())) {
    return { ok: false, reason: `invalid_${name}`, value: raw };
  }
  const num = Number(raw.trim());
  if (!Number.isSafeInteger(num) || num < 0) {
    return { ok: false, reason: `invalid_${name}`, value: raw };
  }
  return { ok: true, value: num };
}

function readJsonFile(filePath, label, maxBytes) {
  if (typeof filePath !== 'string' || filePath.trim().length === 0 || filePath.includes('\0')) {
    return { ok: false, reason: `${label}_invalid_path`, file: filePath };
  }
  const abs = path.resolve(filePath);
  let stat;
  try {
    stat = fs.statSync(abs);
  } catch {
    return { ok: false, reason: `${label}_not_found`, file: filePath };
  }
  if (!stat.isFile()) {
    return { ok: false, reason: `${label}_not_file`, file: filePath };
  }
  if (stat.size > maxBytes) {
    return { ok: false, reason: `${label}_too_large`, file: filePath, bytes: stat.size, maxBytes };
  }
  let text;
  try {
    text = fs.readFileSync(abs, 'utf8');
  } catch (err) {
    return {
      ok: false,
      reason: `${label}_read_failed`,
      file: filePath,
      error: err instanceof Error ? err.message : String(err),
    };
  }
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch (err) {
    return {
      ok: false,
      reason: `${label}_invalid_json`,
      file: filePath,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

function readPairedEnvelope(data) {
  if (!isPlainObject(data)) return { ok: false, reason: 'invalid_paired_file' };
  const keys = Object.getOwnPropertyNames(data);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (DANGEROUS_KEYS.has(k)) return { ok: false, reason: 'dangerous_property', field: k };
    if (!PAIRED_KEYS.has(k)) return { ok: false, reason: 'invalid_paired_file', field: k };
  }
  if (!Object.prototype.hasOwnProperty.call(data, 'baseline') ||
      !Object.prototype.hasOwnProperty.call(data, 'candidate')) {
    return { ok: false, reason: 'invalid_paired_file' };
  }
  return { ok: true, baseline: data.baseline, candidate: data.candidate };
}

function formatReportText(report) {
  const lines = [];
  lines.push(`mode=${report.mode ?? 'unknown'} status=${report.status ?? (report.ok ? 'ok' : 'error')} ok=${Boolean(report.ok)}`);
  if (report.reason) lines.push(`reason=${report.reason}`);
  if (report.side) lines.push(`side=${report.side}`);
  if (report.file) lines.push(`file=${report.file}`);
  if (Array.isArray(report.checks)) {
    for (let i = 0; i < report.checks.length; i += 1) {
      const c = report.checks[i];
      lines.push(`  [${c.ok ? 'PASS' : 'FAIL'}] ${c.id}: ${c.detail}`);
    }
  }
  if (report.summary && report.mode === 'replay') {
    const s = report.summary;
    lines.push(
      `entries=${s.retainedCount}/${s.totalRecorded} dropped=${s.droppedCount} decisions=${s.decisionCount} ` +
      `recomputed=${s.recomputedMatchedCount}/${s.recomputableCount} uncovered=${s.uncoveredCount} ` +
      `uniqueSettlements=${s.uniqueSettlementCount} duplicates=${s.duplicateCount} retries=${s.retryCount} ` +
      `pending=${s.pendingCount} conflicts=${s.conflictCount} missingAntecedents=${s.missingAntecedentCount}`
    );
  }
  if (report.mode === 'compare' && report.baseline && report.candidate) {
    lines.push(
      `baseline: retained=${report.baseline.retainedCount} decisions=${report.baseline.decisionCount} ` +
      `uniqueSettlements=${report.baseline.uniqueSettlementCount} duplicates=${report.baseline.duplicateCount}`
    );
    lines.push(
      `candidate: retained=${report.candidate.retainedCount} decisions=${report.candidate.decisionCount} ` +
      `uniqueSettlements=${report.candidate.uniqueSettlementCount} duplicates=${report.candidate.duplicateCount}`
    );
    if (Array.isArray(report.incompleteReasons) && report.incompleteReasons.length > 0) {
      lines.push(`incomplete=${report.incompleteReasons.join(',')}`);
    }
  } else if (Array.isArray(report.incompleteReasons) && report.incompleteReasons.length > 0) {
    lines.push(`incomplete=${report.incompleteReasons.join(',')}`);
  }
  if (report.firstDivergence) {
    lines.push(`firstDivergence=${report.firstDivergence.summary ?? report.firstDivergence.category}`);
  }
  if (report.firstChoiceDivergence && report.firstChoiceDivergence !== report.firstDivergence) {
    lines.push(`firstChoiceDivergence=${report.firstChoiceDivergence.summary}`);
  }
  return lines.join('\n');
}

function emit(payload, asJson) {
  if (asJson) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    process.stdout.write(`${formatReportText(payload)}\n`);
  }
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value === 0 ? 0 : value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  const out = {};
  for (const k of Object.keys(value).sort()) {
    if (value[k] !== undefined) out[k] = canonicalSort(value[k]);
  }
  return out;
}

function hashChoice(choice) {
  return computeDeterministicHash128(JSON.stringify(canonicalSort(choice)));
}

function makeSelfCheckBus() {
  let seq = 0;
  return {
    sessionId: 'sess_causal_self_check',
    disposed: false,
    getLastSequence: () => seq,
    publish() { seq += 1; },
    publishBatch(events) { seq += events.length; },
  };
}

function runSelfCheck() {
  const checks = [];
  const check = (id, condition, detail) => {
    checks.push({ id, ok: Boolean(condition), detail });
  };

  const worldId = 'world_self_check_001';
  const actorId = 'actor_harvester_01';
  const partnerId = 'actor_trader_02';
  const actorKey = subjectKey({ worldId, kind: 'actor', id: actorId });
  const partnerKey = subjectKey({ worldId, kind: 'actor', id: partnerId });
  const siteKey = subjectKey({ worldId, kind: 'site', id: 'grove_berry_01' });
  const frame = { worldId, authority: 'solo', tick: 10, gameSec: 36000, simMs: 10000, round: 0, phase: 'morning', hour: 10 };

  // 1. Real harvest retry via WorldConsequences + InventoryService (pending -> retry settled -> duplicate -> conflict).
  const bus = makeSelfCheckBus();
  const inv = new InventoryService({ sessionId: bus.sessionId, eventBus: bus });
  inv.ensureActor(actorId, [], { maxSlots: 0 });
  const trace = createCausalTrace({ limit: 64, worldId, generatorVersion: 1 });
  const consequences = createConsequences({
    worldId,
    authority: 'solo',
    inventory: inv,
    verifySource: false,
    onOutcome: trace.onOutcome,
  });

  const harvestFact = worldFact({
    eventId: 'ev_harvest_1',
    type: 'resource.gathered',
    actorId,
    sourceKey: siteKey,
    targetKey: actorKey,
    gameSec: 36000,
    payload: { siteId: 'grove_berry_01', itemId: 'sweet_forest_berry', quantity: 1, credited: false },
  });
  const rPending = consequences.consume(harvestFact, { frame });
  inv.configureActor(actorId, { maxSlots: 4 });
  const rSettled = consequences.consume(harvestFact, { frame: { ...frame, tick: 11 } });
  const rDup = consequences.consume(harvestFact, { frame: { ...frame, tick: 12 } });
  const rConflict = consequences.consume({
    ...harvestFact,
    payload: { ...harvestFact.payload, quantity: 99 },
  }, { frame: { ...frame, tick: 13 } });

  const invRevBefore = inv.getRevision();
  const invSnapBefore = JSON.stringify(inv.getInventory(actorId));
  const harvestSnap = trace.snapshot();
  const harvestReplay = replayCausalTrace(harvestSnap);
  const invRevAfter = inv.getRevision();
  const invSnapAfter = JSON.stringify(inv.getInventory(actorId));
  const statuses = harvestReplay.digestOnly.map((d) => d.status);
  const cmdIds = new Set(harvestReplay.digestOnly.slice(0, 3).map((d) => d.commandId).filter(Boolean));
  const conflictRow = harvestReplay.digestOnly[3];
  const allSameSource = harvestReplay.digestOnly.every((d) => d.sourceKey === siteKey && d.eventId === 'ev_harvest_1');

  check(
    'harvest_retry_and_dedupe',
    rPending.reason === 'inventory_full' &&
      rSettled.ok === true &&
      rSettled.retried === true &&
      rDup.duplicate === true &&
      rConflict.reason === 'conflicting_event_payload' &&
      harvestReplay.valid === true &&
      harvestReplay.summary.uniqueSettlementCount === 1 &&
      harvestReplay.summary.duplicateCount === 1 &&
      harvestReplay.summary.retryCount === 1 &&
      harvestReplay.summary.conflictCount === 1 &&
      cmdIds.size === 1 &&
      allSameSource &&
      conflictRow?.parentSeq !== null &&
      conflictRow?.commandId === null &&
      statuses.join(',') === 'pending,settled,duplicate,conflict' &&
      invRevBefore === invRevAfter &&
      invSnapBefore === invSnapAfter,
    `statuses=${statuses.join(',')} unique=${harvestReplay.summary.uniqueSettlementCount} cmds=${cmdIds.size} invRev=${invRevBefore}->${invRevAfter}`
  );
  trace.dispose();
  consequences.dispose();

  // 2. Single observable known fact change flips chooseIntent; compareCausalTraces locates first choice divergence.
  const selfSubj = {
    key: actorKey,
    kind: 'actor',
    tags: ['diurnal'],
    values: { intelligence: 10, morale: 0.5, hunger: 0.5, boldness: 0.5, sociability: 0.5 },
  };
  const candidates = [
    { id: 'share', verb: 'share', targetKey: partnerKey, score: 1, features: {} },
    { id: 'warn', verb: 'warn', targetKey: partnerKey, score: 1, features: {} },
  ];
  const makeRun = (known, extraDup) => {
    const t = createCausalTrace({ limit: 32, worldId, generatorVersion: 1 });
    const decide = t.wrapDecide(chooseIntent, { meta: { decisionId: 'dec_social_1' } });
    const dFrame = { gameSec: 36000, phase: 'morning', hour: 10, tick: 20 };
    decide({ self: selfSubj, known, candidates, frame: dFrame, roll: () => 0.25 });
    const c = createConsequences({ worldId, authority: 'solo', verifySource: false, onOutcome: t.onOutcome });
    const f = worldFact({
      eventId: 'ev_done_1',
      type: 'resource.gathered',
      actorId,
      sourceKey: siteKey,
      targetKey: actorKey,
      gameSec: 36000,
      payload: { siteId: 'grove_berry_01', itemId: 'sweet_forest_berry', quantity: 1, credited: true, commandId: 'cmd_1' },
    });
    c.consume(f, { frame });
    if (extraDup) c.consume(f, { frame });
    const snap = t.snapshot();
    t.dispose();
    c.dispose();
    return snap;
  };
  const friendlySnap = makeRun([
    { key: partnerKey, observedAt: 35000, expiresAt: 40000, relation: 'ally', outcome: 'shared', role: 'partner' },
  ], false);
  const friendlyDupSnap = makeRun([
    { key: partnerKey, observedAt: 35000, expiresAt: 40000, relation: 'ally', outcome: 'shared', role: 'partner' },
  ], true);
  const warySnap = makeRun([
    { key: partnerKey, observedAt: 35000, expiresAt: 40000, kind: 'theft', outcome: 'stolen', role: 'witness' },
  ], false);

  const sameCmp = compareCausalTraces(friendlySnap, friendlyDupSnap);
  const diffCmp = compareCausalTraces(friendlySnap, warySnap);
  check(
    'duplicate_receipt_collapsed',
    sameCmp.ok === true && sameCmp.status === 'complete_match' && sameCmp.candidate.uniqueSettlementCount === 1 && sameCmp.candidate.duplicateCount === 1,
    `status=${sameCmp.status} unique=${sameCmp.candidate.uniqueSettlementCount} dup=${sameCmp.candidate.duplicateCount}`
  );
  check(
    'observable_fact_first_divergence',
    diffCmp.status === 'diverged' &&
      diffCmp.firstDivergence?.category === 'choice' &&
      diffCmp.firstDivergence?.baselineChoice?.id === 'share' &&
      diffCmp.firstDivergence?.candidateChoice?.id === 'warn' &&
      diffCmp.firstDivergence?.diffs?.inputs?.known?.length === 1,
    `category=${diffCmp.firstDivergence?.category} choice=${diffCmp.firstDivergence?.baselineChoice?.id}->${diffCmp.firstDivergence?.candidateChoice?.id}`
  );

  // 3. Re-evaluation catches tampered recordedChoice even when choiceDigest matches the fake choice.
  const tampered = JSON.parse(JSON.stringify(friendlySnap));
  tampered.entries[0].recordedChoice = {
    id: 'warn',
    reason: null,
    reasons: ['prior_distrust'],
    status: 'selected',
    targetKey: partnerKey,
    verb: 'warn',
  };
  tampered.entries[0].choiceDigest = hashChoice(tampered.entries[0].recordedChoice);
  const tamperStrict = replayCausalTrace(tampered);
  const tamperRecompute = replayCausalTrace(tampered, { verifyDigests: false });
  check(
    'recompute_not_hash_only',
    tamperStrict.ok === false &&
      tamperStrict.reason === 'invalid_entry_digest' &&
      tamperRecompute.status === 'diverged' &&
      tamperRecompute.firstDivergence?.category === 'recompute_mismatch',
    `strict=${tamperStrict.reason} recompute=${tamperRecompute.firstDivergence?.category}`
  );

  // 4. Truncation, missing antecedent, version mismatch, mid-run restore, and uncovered private block complete_match.
  const truncTrace = createCausalTrace({ limit: 1, worldId });
  const decT = truncTrace.wrapDecide(chooseIntent);
  decT({ self: selfSubj, known: [], candidates, frame: { gameSec: 100, tick: 1 }, roll: () => 0.1 });
  decT({ self: selfSubj, known: [], candidates, frame: { gameSec: 200, tick: 2 }, roll: () => 0.1 });
  const truncRep = replayCausalTrace(truncTrace.snapshot());
  truncTrace.dispose();

  const missTrace = createCausalTrace({ limit: 8, worldId });
  missTrace.record({
    kind: 'consequence',
    status: 'settled',
    ok: true,
    applied: true,
    eventId: 'ev_child_1',
    parentEventId: 'ev_unseen_parent',
    type: 'world.yield_collected',
    actorId,
    sourceKey: siteKey,
    targetKey: actorKey,
    gameSec: 100,
    commandId: 'cmd_child_1',
  });
  const missRep = replayCausalTrace(missTrace.snapshot());
  missTrace.dispose();

  const verRep = replayCausalTrace(friendlySnap, { expectedPolicyVersion: 'decision_policy_v999' });

  const restoreTrace = createCausalTrace({ limit: 8, worldId });
  const c1 = createConsequences({ worldId, authority: 'solo', verifySource: false });
  c1.consume(worldFact({
    eventId: 'ev_pre_restore',
    type: 'resource.gathered',
    actorId,
    sourceKey: siteKey,
    targetKey: actorKey,
    gameSec: 100,
    payload: { siteId: 'grove_berry_01', itemId: 'sweet_forest_berry', quantity: 1, credited: true },
  }));
  const c2 = createConsequences({ worldId, authority: 'solo', verifySource: false, onOutcome: restoreTrace.onOutcome });
  const prep = c2.prepare(c1.snapshot());
  prep.apply();
  const restoreRep = replayCausalTrace(restoreTrace.snapshot());
  c1.dispose();
  c2.dispose();
  restoreTrace.dispose();

  const privTrace = createCausalTrace({ limit: 8, worldId });
  privTrace.wrapDecide(chooseIntent)({
    self: selfSubj,
    known: [{ key: partnerKey, observedAt: 10, expiresAt: 500, kind: 'theft', role: 'secret', tags: ['secret'] }],
    candidates,
    frame: { gameSec: 100, tick: 1 },
  });
  const privSnap = privTrace.snapshot();
  const privText = JSON.stringify(privSnap);
  const privRep = replayCausalTrace(privSnap);
  privTrace.dispose();

  check(
    'incomplete_guards',
    truncRep.complete === false && truncRep.incompleteReasons.includes('truncated') &&
      missRep.complete === false && missRep.incompleteReasons.includes('missing_antecedent') &&
      verRep.complete === false && verRep.status === 'version_mismatch' &&
      restoreRep.complete === false && restoreRep.incompleteReasons.includes('mid_run_restore') &&
      privRep.complete === false && privRep.incompleteReasons.includes('uncovered_private') &&
      !privText.includes('"theft"'),
    `trunc=${truncRep.status} miss=${missRep.status} ver=${verRep.status} restore=${restoreRep.status} priv=${privRep.status}`
  );

  // 5. Bad input rejection.
  const badProto = JSON.parse('{"__proto__":{"polluted":true}}');
  const badSecret = JSON.parse(JSON.stringify(friendlySnap));
  badSecret.worldSnapshot = {};
  const badProtoRes = replayCausalTrace(badProto);
  const badSecretRes = replayCausalTrace(badSecret);
  check(
    'bad_input_rejected',
    badProtoRes.ok === false && badProtoRes.reason === 'dangerous_property' &&
      badSecretRes.ok === false && badSecretRes.reason === 'forbidden_sensitive_field',
    `proto=${badProtoRes.reason} secret=${badSecretRes.reason}`
  );

  inv.dispose();
  const allOk = checks.every((c) => c.ok);
  return {
    ok: allOk,
    mode: 'self-check',
    status: allOk ? 'complete_match' : 'failed',
    complete: allOk,
    passed: checks.filter((c) => c.ok).length,
    total: checks.length,
    checks,
  };
}

function main() {
  let parsed;
  try {
    parsed = parseArgs({
      args: process.argv.slice(2),
      allowPositionals: true,
      strict: true,
      options: {
        'self-check': { type: 'boolean', default: false },
        trace: { type: 'string' },
        baseline: { type: 'string' },
        candidate: { type: 'string' },
        paired: { type: 'string' },
        'expected-policy-version': { type: 'string' },
        'expected-generator-version': { type: 'string' },
        'max-bytes': { type: 'string' },
        json: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
    });
  } catch (err) {
    emit({ ok: false, mode: 'cli', status: 'invalid_args', reason: err instanceof Error ? err.message : 'invalid_args' }, false);
    process.stderr.write(`${USAGE}\n`);
    process.exitCode = 2;
    return;
  }

  const { values, positionals } = parsed;
  const asJson = values.json === true;

  if (values.help) {
    process.stdout.write(`${USAGE}\n`);
    process.exitCode = 0;
    return;
  }

  if (positionals.length > 0) {
    emit({ ok: false, mode: 'cli', status: 'invalid_args', reason: 'unexpected_positional_arguments', positionals }, asJson);
    process.exitCode = 2;
    return;
  }

  const maxBytesR = parseNonNegIntFlag(values['max-bytes'], 'max_bytes');
  if (!maxBytesR.ok || (maxBytesR.value !== undefined && maxBytesR.value < 1)) {
    emit({ ok: false, mode: 'cli', status: 'invalid_args', reason: 'invalid_max_bytes' }, asJson);
    process.exitCode = 2;
    return;
  }
  const maxBytes = maxBytesR.value ?? DEFAULT_MAX_BYTES;

  const expGenR = parseNonNegIntFlag(values['expected-generator-version'], 'expected_generator_version');
  if (!expGenR.ok) {
    emit({ ok: false, mode: 'cli', status: 'invalid_args', reason: expGenR.reason }, asJson);
    process.exitCode = 2;
    return;
  }
  const expPolicy = values['expected-policy-version'];
  const verifyOpts = {
    ...(expPolicy !== undefined ? { expectedPolicyVersion: expPolicy } : {}),
    ...(expGenR.value !== undefined ? { expectedGeneratorVersion: expGenR.value } : {}),
  };

  const hasSelf = values['self-check'] === true;
  const hasTrace = values.trace !== undefined;
  const hasBase = values.baseline !== undefined;
  const hasCand = values.candidate !== undefined;
  const hasPaired = values.paired !== undefined;
  const modeCount = (hasSelf ? 1 : 0) + (hasTrace ? 1 : 0) + ((hasBase || hasCand) ? 1 : 0) + (hasPaired ? 1 : 0);

  if (modeCount !== 1 || (hasBase !== hasCand)) {
    emit({
      ok: false,
      mode: 'cli',
      status: 'invalid_args',
      reason: modeCount === 0 ? 'missing_mode' : (hasBase !== hasCand ? 'baseline_requires_candidate' : 'conflicting_modes'),
    }, asJson);
    if (!asJson) process.stderr.write(`${USAGE}\n`);
    process.exitCode = 2;
    return;
  }

  if (hasSelf) {
    const report = runSelfCheck();
    emit(report, asJson);
    process.exitCode = report.ok ? 0 : 1;
    return;
  }

  if (hasTrace) {
    const loaded = readJsonFile(values.trace, 'trace', maxBytes);
    if (!loaded.ok) {
      emit({ mode: 'replay', status: 'invalid_input', ...loaded }, asJson);
      process.exitCode = 2;
      return;
    }
    const result = replayCausalTrace(loaded.data, verifyOpts);
    if (!result.valid) {
      emit({ mode: 'replay', status: 'invalid_input', file: values.trace, ...result }, asJson);
      process.exitCode = 2;
      return;
    }
    emit({ mode: 'replay', file: values.trace, ...result }, asJson);
    process.exitCode = result.complete ? 0 : 1;
    return;
  }

  let baselineData;
  let candidateData;
  if (hasPaired) {
    const loaded = readJsonFile(values.paired, 'paired', maxBytes);
    if (!loaded.ok) {
      emit({ mode: 'compare', status: 'invalid_input', ...loaded }, asJson);
      process.exitCode = 2;
      return;
    }
    const env = readPairedEnvelope(loaded.data);
    if (!env.ok) {
      emit({ mode: 'compare', status: 'invalid_input', file: values.paired, ...env }, asJson);
      process.exitCode = 2;
      return;
    }
    baselineData = env.baseline;
    candidateData = env.candidate;
  } else {
    const baseLoaded = readJsonFile(values.baseline, 'baseline', maxBytes);
    if (!baseLoaded.ok) {
      emit({ mode: 'compare', status: 'invalid_input', side: 'baseline', ...baseLoaded }, asJson);
      process.exitCode = 2;
      return;
    }
    const candLoaded = readJsonFile(values.candidate, 'candidate', maxBytes);
    if (!candLoaded.ok) {
      emit({ mode: 'compare', status: 'invalid_input', side: 'candidate', ...candLoaded }, asJson);
      process.exitCode = 2;
      return;
    }
    baselineData = baseLoaded.data;
    candidateData = candLoaded.data;
  }

  const cmp = compareCausalTraces(baselineData, candidateData, verifyOpts);
  if (!cmp.valid) {
    emit({ mode: 'compare', status: 'invalid_input', ...cmp }, asJson);
    process.exitCode = 2;
    return;
  }
  emit({ mode: 'compare', ...cmp }, asJson);
  process.exitCode = cmp.complete ? 0 : 1;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  main();
}
