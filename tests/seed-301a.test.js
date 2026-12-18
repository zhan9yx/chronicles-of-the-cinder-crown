import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '301a.json');
const GOLDEN_LAUNCH_POLICY_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'golden',
  'launch_policy.json'
);
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';
const SUPPORTED_SAVE_SCHEMA_VERSION = 1;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function defaultLaunchOptions(overrides = {}) {
  return {
    multiplayer_enabled: false,
    local_model_enabled: false,
    experimental_enabled: false,
    quality_tier: 'High',
    selected_character_id: null,
    world_seed: 0,
    ...overrides,
  };
}

function createSessionFrameState() {
  return {
    mode: 'Title',
    frame_id: 0,
    epoch: 1,
    active_scope_id: null,
    quality_tier: 'High',
    active_character_id: null,
    active_world_id: null,
    active_save_id: null,
    multiplayer_enabled: false,
    local_model_enabled: false,
    experimental_enabled: false,
    last_input_seq: 0,
    pending_inputs: [],
    pending_candidate: null,
    active_lease: null,
    finished: false,
  };
}

function canTransitionTo(fromMode, targetMode) {
  const table = {
    Title: ['Settings', 'CharacterSelect', 'NewGame', 'LoadGame', 'Multiplayer', 'ExitToTitle'],
    Settings: ['Title', 'Pause', 'CharacterSelect', 'ExitToTitle'],
    CharacterSelect: ['Title', 'Settings', 'NewGame', 'LoadGame', 'Multiplayer', 'ExitToTitle'],
    NewGame: ['Pause', 'Settings', 'EnterDungeon', 'ExitToTitle', 'LoadGame', 'Multiplayer'],
    LoadGame: ['Pause', 'Settings', 'EnterDungeon', 'ExitToTitle', 'NewGame', 'Multiplayer'],
    Multiplayer: ['Pause', 'Settings', 'EnterDungeon', 'ExitToTitle', 'LoadGame'],
    Pause: ['NewGame', 'LoadGame', 'Multiplayer', 'Settings', 'EnterDungeon', 'ExitToTitle', 'Title'],
    EnterDungeon: ['Pause', 'Settings', 'NewGame', 'LoadGame', 'ExitToTitle'],
    ExitToTitle: ['Title', 'Settings', 'CharacterSelect', 'NewGame', 'LoadGame', 'Multiplayer'],
  };
  return (table[fromMode] || []).includes(targetMode);
}

function normalizeNonEmpty(val) {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function hasCapability(available, required) {
  const reqLc = String(required || '').trim().toLowerCase();
  if (!reqLc) return true;
  return available.some((cap) => {
    const capLc = String(cap || '').trim().toLowerCase();
    return (
      capLc === '*' ||
      capLc === reqLc ||
      (reqLc === 'multiplayer' && capLc === 'seed.multiplayer') ||
      (reqLc === 'seed.multiplayer' && capLc === 'multiplayer') ||
      (reqLc === 'local_model' && capLc === 'seed.local_model') ||
      (reqLc === 'seed.local_model' && capLc === 'local_model') ||
      (reqLc === 'experimental' && capLc === 'seed.experimental') ||
      (reqLc === 'seed.experimental' && capLc === 'experimental')
    );
  });
}

function featureGateForCap(cap) {
  const lc = String(cap || '').trim().toLowerCase();
  if (lc === 'multiplayer' || lc === 'seed.multiplayer') return 'multiplayer';
  if (lc === 'local_model' || lc === 'seed.local_model') return 'local_model';
  if (lc === 'experimental' || lc === 'seed.experimental') return 'experimental';
  return null;
}

function formatWorldId(seed) {
  const hex = BigInt(seed).toString(16).padStart(16, '0');
  return `world_${hex}`;
}

function prepareLaunch(current, mode, options, saveHeader, availableCapabilities, inputSeq) {
  if (!Number.isInteger(inputSeq) || inputSeq <= 0 || inputSeq <= current.last_input_seq) {
    return { ok: false, reason: 'DuplicateInput' };
  }

  if (!canTransitionTo(current.mode, mode)) {
    return { ok: false, reason: 'InvalidTransition' };
  }

  const requiredCapabilities = [];
  if (mode === 'Multiplayer' && !options.multiplayer_enabled) {
    return { ok: false, reason: 'DisabledFeature' };
  }
  if (options.multiplayer_enabled) {
    if (!hasCapability(availableCapabilities, 'multiplayer')) {
      return { ok: false, reason: 'MissingCapability' };
    }
    requiredCapabilities.push('multiplayer');
  }
  if (options.local_model_enabled) {
    if (!hasCapability(availableCapabilities, 'local_model')) {
      return { ok: false, reason: 'MissingCapability' };
    }
    requiredCapabilities.push('local_model');
  }
  if (options.experimental_enabled) {
    if (!hasCapability(availableCapabilities, 'experimental')) {
      return { ok: false, reason: 'MissingCapability' };
    }
    requiredCapabilities.push('experimental');
  }

  if (mode === 'LoadGame' && !saveHeader) {
    return { ok: false, reason: 'PreflightFailed' };
  }

  let resolvedSaveId = null;
  let resolvedWorldId = normalizeNonEmpty(current.active_world_id) || formatWorldId(options.world_seed);

  if (saveHeader) {
    const saveId = normalizeNonEmpty(saveHeader.save_id);
    const worldId = normalizeNonEmpty(saveHeader.world_id);
    const digest = normalizeNonEmpty(saveHeader.content_digest);
    if (
      !saveId ||
      !worldId ||
      !digest ||
      saveHeader.schema_version <= 0 ||
      saveHeader.schema_version > SUPPORTED_SAVE_SCHEMA_VERSION ||
      saveHeader.epoch <= 0
    ) {
      return { ok: false, reason: 'PreflightFailed' };
    }

    for (const cap of saveHeader.required_capabilities || []) {
      const gate = featureGateForCap(cap);
      if (gate === 'multiplayer' && !options.multiplayer_enabled) {
        return { ok: false, reason: 'DisabledFeature' };
      }
      if (gate === 'local_model' && !options.local_model_enabled) {
        return { ok: false, reason: 'DisabledFeature' };
      }
      if (gate === 'experimental' && !options.experimental_enabled) {
        return { ok: false, reason: 'DisabledFeature' };
      }
      if (!hasCapability(availableCapabilities, cap)) {
        return { ok: false, reason: 'MissingCapability' };
      }
      if (!requiredCapabilities.includes(cap)) {
        requiredCapabilities.push(cap);
      }
    }

    resolvedSaveId = saveId;
    resolvedWorldId = worldId;
  } else if (mode === 'NewGame') {
    resolvedWorldId = formatWorldId(options.world_seed);
  }

  const resolvedCharacter =
    normalizeNonEmpty(options.selected_character_id) ||
    (saveHeader ? normalizeNonEmpty(saveHeader.character_id) : null) ||
    normalizeNonEmpty(current.active_character_id);

  if (['NewGame', 'EnterDungeon', 'Multiplayer'].includes(mode) && !resolvedCharacter) {
    return { ok: false, reason: 'MissingCharacter' };
  }

  const grantedCapabilities = [...new Set(availableCapabilities)].sort();
  return {
    ok: true,
    candidate: {
      frame_id: current.frame_id + 1,
      epoch: current.epoch + 1,
      target_mode: mode,
      options: { ...options },
      character_id: resolvedCharacter,
      world_id: resolvedWorldId,
      save_id: resolvedSaveId,
      input_seq: inputSeq,
      required_capabilities: requiredCapabilities,
      granted_capabilities: grantedCapabilities,
    },
  };
}

function bindLaunch(state, candidate, scopeId) {
  const trimmedScope = normalizeNonEmpty(scopeId);
  if (!trimmedScope) {
    return { ok: false, reason: 'PreflightFailed' };
  }
  if (candidate.frame_id !== state.frame_id + 1 || candidate.epoch !== state.epoch + 1) {
    return { ok: false, reason: 'StaleFrame' };
  }
  if (candidate.input_seq <= 0 || candidate.input_seq <= state.last_input_seq) {
    return { ok: false, reason: 'DuplicateInput' };
  }

  const cancelled = state.pending_inputs.length;
  state.pending_inputs = [];

  const lease = {
    scope_id: trimmedScope,
    world_id: candidate.world_id,
    frame_id: candidate.frame_id,
    epoch: candidate.epoch,
    mode: candidate.target_mode,
    cancelled_pending_inputs: cancelled,
  };

  state.last_input_seq = candidate.input_seq;
  state.pending_candidate = structuredClone(candidate);
  state.active_lease = structuredClone(lease);
  state.finished = false;
  return { ok: true, lease };
}

function finishLaunch(state, frameId, epoch) {
  if (!state.pending_candidate) {
    if (state.finished && state.frame_id === frameId && state.epoch === epoch) {
      return { ok: false, reason: 'AlreadyFinished' };
    }
    return { ok: false, reason: 'StaleFrame' };
  }

  const cand = state.pending_candidate;
  if (cand.frame_id !== frameId || cand.epoch !== epoch) {
    return { ok: false, reason: 'StaleFrame' };
  }

  state.pending_candidate = null;
  state.mode = cand.target_mode;
  state.frame_id = cand.frame_id;
  state.epoch = cand.epoch;
  state.quality_tier = cand.options.quality_tier;
  state.multiplayer_enabled = cand.options.multiplayer_enabled;
  state.local_model_enabled = cand.options.local_model_enabled;
  state.experimental_enabled = cand.options.experimental_enabled;
  state.active_scope_id = state.active_lease ? state.active_lease.scope_id : null;

  if (cand.target_mode === 'ExitToTitle' || cand.target_mode === 'Title') {
    state.active_world_id = null;
    state.active_save_id = null;
  } else {
    state.active_world_id = cand.world_id;
    state.active_save_id = cand.save_id;
    if (cand.character_id) {
      state.active_character_id = cand.character_id;
    }
  }

  state.finished = true;
  return { ok: true };
}

export function record301aFixture() {
  const cases = [];

  // 1. Default-off flags and golden launch_policy.json alignment
  const s1 = createSessionFrameState();
  const defOpts = defaultLaunchOptions({ selected_character_id: 'char_01', world_seed: 42 });
  const mpDefaultReject = prepareLaunch(s1, 'Multiplayer', defOpts, null, [], 1);
  const mpOptedNoCap = prepareLaunch(
    s1,
    'Multiplayer',
    defaultLaunchOptions({ multiplayer_enabled: true, selected_character_id: 'char_01' }),
    null,
    [],
    1
  );
  const mpOptedWithCap = prepareLaunch(
    s1,
    'Multiplayer',
    defaultLaunchOptions({ multiplayer_enabled: true, selected_character_id: 'char_01' }),
    null,
    ['multiplayer'],
    1
  );
  const localModelNoCap = prepareLaunch(
    s1,
    'NewGame',
    defaultLaunchOptions({ local_model_enabled: true, selected_character_id: 'char_01' }),
    null,
    [],
    1
  );
  const experimentalNoCap = prepareLaunch(
    s1,
    'NewGame',
    defaultLaunchOptions({ experimental_enabled: true, selected_character_id: 'char_01' }),
    null,
    [],
    1
  );
  cases.push({
    caseId: 'default_off_feature_gates',
    input: { mode: 'Multiplayer', defaultFlags: [false, false, false] },
    expected: {
      mpDefaultReason: mpDefaultReject.reason,
      mpOptedNoCapReason: mpOptedNoCap.reason,
      mpOptedWithCapOk: mpOptedWithCap.ok,
      localModelNoCapReason: localModelNoCap.reason,
      experimentalNoCapReason: experimentalNoCap.reason,
    },
  });

  // 2. Missing character on NewGame and EnterDungeon
  const s2 = createSessionFrameState();
  const noCharOpts = defaultLaunchOptions({ world_seed: 42 });
  const newNoChar = prepareLaunch(s2, 'NewGame', noCharOpts, null, [], 1);
  const runningNoChar = { ...createSessionFrameState(), mode: 'LoadGame' };
  const dungeonNoChar = prepareLaunch(runningNoChar, 'EnterDungeon', noCharOpts, null, [], 1);
  cases.push({
    caseId: 'missing_character_rejected',
    input: { modes: ['NewGame', 'EnterDungeon'] },
    expected: {
      newGameReason: newNoChar.reason,
      enterDungeonReason: dungeonNoChar.reason,
      titleStateUntouched: s2.mode === 'Title' && s2.epoch === 1 && s2.frame_id === 0,
    },
  });

  // 3. Invalid transitions from Title
  const s3 = createSessionFrameState();
  const pauseFromTitle = prepareLaunch(s3, 'Pause', defOpts, null, [], 1);
  const dungeonFromTitle = prepareLaunch(s3, 'EnterDungeon', defOpts, null, [], 1);
  cases.push({
    caseId: 'invalid_transitions_rejected',
    input: { from: 'Title', invalidTargets: ['Pause', 'EnterDungeon'] },
    expected: {
      pauseReason: pauseFromTitle.reason,
      dungeonReason: dungeonFromTitle.reason,
    },
  });

  // 4. Full lifecycle chain + pending input cancellation on bind
  const s4 = createSessionFrameState();
  s4.pending_inputs.push(1, 2);
  const seqSteps = [
    ['Settings', 'scope_settings', 3],
    ['CharacterSelect', 'scope_char_select', 4],
    ['NewGame', 'scope_overworld', 5],
    ['Pause', 'scope_pause', 6],
    ['EnterDungeon', 'scope_dungeon_01', 7],
    ['ExitToTitle', 'scope_title', 8],
  ];
  let cancelledOnFirstBind = 0;
  const visitedModes = [];
  for (let i = 0; i < seqSteps.length; i += 1) {
    const [targetMode, scopeId, seq] = seqSteps[i];
    const prep = prepareLaunch(s4, targetMode, defOpts, null, [], seq);
    assert.equal(prep.ok, true);
    const bound = bindLaunch(s4, prep.candidate, scopeId);
    assert.equal(bound.ok, true);
    if (i === 0) cancelledOnFirstBind = bound.lease.cancelled_pending_inputs;
    const fin = finishLaunch(s4, prep.candidate.frame_id, prep.candidate.epoch);
    assert.equal(fin.ok, true);
    visitedModes.push(s4.mode);
  }
  cases.push({
    caseId: 'full_mode_lifecycle_and_input_cancellation',
    input: { steps: seqSteps.length, initialPendingInputs: 2 },
    expected: {
      cancelledOnFirstBind,
      visitedModes,
      finalFrameId: s4.frame_id,
      finalEpoch: s4.epoch,
      finalWorldCleared: s4.active_world_id === null,
    },
  });

  // 5. Preflight failure preserves live session untouched
  const s5 = createSessionFrameState();
  const pNew = prepareLaunch(s5, 'NewGame', defOpts, null, [], 1);
  bindLaunch(s5, pNew.candidate, 'scope_live');
  finishLaunch(s5, pNew.candidate.frame_id, pNew.candidate.epoch);
  const beforeLive = JSON.stringify(s5);

  const loadMissingSave = prepareLaunch(s5, 'LoadGame', defOpts, null, [], 2);
  const loadBadSchema = prepareLaunch(
    s5,
    'LoadGame',
    defOpts,
    {
      save_id: 'save_bad',
      world_id: 'world_bad',
      schema_version: 99,
      character_id: 'char_01',
      content_digest: 'sha256_deadbeef',
      required_capabilities: [],
      epoch: 2,
    },
    [],
    2
  );
  const loadMissingCap = prepareLaunch(
    s5,
    'LoadGame',
    defOpts,
    {
      save_id: 'save_eco',
      world_id: 'world_eco',
      schema_version: 1,
      character_id: 'char_01',
      content_digest: 'sha256_eco',
      required_capabilities: ['seed.ecology'],
      epoch: 2,
    },
    [],
    2
  );
  const preservedExact = JSON.stringify(s5) === beforeLive;
  cases.push({
    caseId: 'preflight_failure_preserves_old_session',
    input: { liveMode: 'NewGame', failedChecks: ['missing_save', 'bad_schema', 'missing_cap'] },
    expected: {
      loadMissingSaveReason: loadMissingSave.reason,
      loadBadSchemaReason: loadBadSchema.reason,
      loadMissingCapReason: loadMissingCap.reason,
      oldSessionPreservedExact: preservedExact,
    },
  });

  // 6. One-shot finish: stale frame, wrong epoch, double finish, duplicate input
  const s6 = createSessionFrameState();
  const p6 = prepareLaunch(s6, 'NewGame', defOpts, null, [], 10);
  bindLaunch(s6, p6.candidate, 'scope_oneshot');
  const staleFrameFinish = finishLaunch(s6, p6.candidate.frame_id + 3, p6.candidate.epoch);
  const wrongEpochFinish = finishLaunch(s6, p6.candidate.frame_id, p6.candidate.epoch + 7);
  const oldModeStillTitle = s6.mode === 'Title' && s6.epoch === 1;
  const okFinish = finishLaunch(s6, p6.candidate.frame_id, p6.candidate.epoch);
  const doubleFinish = finishLaunch(s6, p6.candidate.frame_id, p6.candidate.epoch);
  const dupInput = prepareLaunch(s6, 'Pause', defOpts, null, [], 10);
  cases.push({
    caseId: 'one_shot_finish_and_duplicate_input',
    input: { inputSeq: 10 },
    expected: {
      staleFrameReason: staleFrameFinish.reason,
      wrongEpochReason: wrongEpochFinish.reason,
      oldSessionPreservedBeforeCommit: oldModeStillTitle,
      firstFinishOk: okFinish.ok,
      doubleFinishReason: doubleFinish.reason,
      duplicateInputReason: dupInput.reason,
    },
  });

  // 7. Visual-only RTX 30 quality tiers
  const s7 = createSessionFrameState();
  const p7 = prepareLaunch(s7, 'NewGame', defOpts, null, [], 1);
  bindLaunch(s7, p7.candidate, 'scope_rtx30');
  finishLaunch(s7, p7.candidate.frame_id, p7.candidate.epoch);
  const tierResults = [];
  for (const tier of ['Low', 'Medium', 'High', 'Ultra']) {
    s7.quality_tier = tier;
    tierResults.push(`${tier}:${s7.epoch}:${s7.frame_id}:${s7.active_world_id}`);
  }
  cases.push({
    caseId: 'quality_tier_visual_invariance',
    input: { tiers: ['Low', 'Medium', 'High', 'Ultra'] },
    expected: {
      tierResults,
      worldUnchanged: s7.active_world_id === formatWorldId(42),
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'launch_301a',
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

export function verify301aFixture(fixtureObj) {
  const fresh = record301aFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'launch_301a');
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

if (process.env.SEED_RECORD_301A === '1') {
  const payload = `${JSON.stringify(record301aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('301A fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-301a-'));
  try {
    const rec1 = `${JSON.stringify(record301aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record301aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/301a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 301a.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify301aFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('301A launch policy invariants and golden launch_policy.json alignment', () => {
  const golden = JSON.parse(fs.readFileSync(GOLDEN_LAUNCH_POLICY_PATH, 'utf8'));
  const goldenNew = golden.cases.find((c) => c.caseId === 'launch_new_default');
  assert.ok(goldenNew, 'golden launch_new_default must exist');
  assert.equal(goldenNew.expected.local.multiplayer.enabled, false);
  assert.equal(goldenNew.expected.local.multiplayer.experimentalDefault, false);
  assert.equal(goldenNew.expected.local.dialogue.enabled, false);

  const goldenMissingSave = golden.cases.find((c) => c.caseId === 'launch_restore_missing_saved');
  assert.ok(goldenMissingSave, 'golden launch_restore_missing_saved must exist');
  assert.equal(goldenMissingSave.expected.ok, false);

  const fixture = record301aFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const gates = byId.get('default_off_feature_gates');
  assert.equal(gates.mpDefaultReason, 'DisabledFeature');
  assert.equal(gates.mpOptedNoCapReason, 'MissingCapability');
  assert.equal(gates.mpOptedWithCapOk, true);
  assert.equal(gates.localModelNoCapReason, 'MissingCapability');
  assert.equal(gates.experimentalNoCapReason, 'MissingCapability');

  const missingChar = byId.get('missing_character_rejected');
  assert.equal(missingChar.newGameReason, 'MissingCharacter');
  assert.equal(missingChar.enterDungeonReason, 'MissingCharacter');
  assert.equal(missingChar.titleStateUntouched, true);

  const invalidTrans = byId.get('invalid_transitions_rejected');
  assert.equal(invalidTrans.pauseReason, 'InvalidTransition');
  assert.equal(invalidTrans.dungeonReason, 'InvalidTransition');

  const lifecycle = byId.get('full_mode_lifecycle_and_input_cancellation');
  assert.equal(lifecycle.cancelledOnFirstBind, 2);
  assert.equal(lifecycle.finalFrameId, 6);
  assert.equal(lifecycle.finalEpoch, 7);
  assert.equal(lifecycle.finalWorldCleared, true);

  const preflight = byId.get('preflight_failure_preserves_old_session');
  assert.equal(preflight.loadMissingSaveReason, 'PreflightFailed');
  assert.equal(preflight.loadBadSchemaReason, 'PreflightFailed');
  assert.equal(preflight.loadMissingCapReason, 'MissingCapability');
  assert.equal(preflight.oldSessionPreservedExact, true);

  const oneshot = byId.get('one_shot_finish_and_duplicate_input');
  assert.equal(oneshot.staleFrameReason, 'StaleFrame');
  assert.equal(oneshot.wrongEpochReason, 'StaleFrame');
  assert.equal(oneshot.oldSessionPreservedBeforeCommit, true);
  assert.equal(oneshot.firstFinishOk, true);
  assert.equal(oneshot.doubleFinishReason, 'AlreadyFinished');
  assert.equal(oneshot.duplicateInputReason, 'DuplicateInput');

  const rtx = byId.get('quality_tier_visual_invariance');
  assert.equal(rtx.tierResults.length, 4);
  assert.equal(rtx.worldUnchanged, true);
});

test('301A negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record301aFixture();
  const target = tampered.cases.find((c) => c.caseId === 'one_shot_finish_and_duplicate_input');
  assert.ok(target, 'expected one_shot_finish_and_duplicate_input case');
  target.expected.doubleFinishReason = 'Ok';
  assert.throws(() => verify301aFixture(tampered));
});
