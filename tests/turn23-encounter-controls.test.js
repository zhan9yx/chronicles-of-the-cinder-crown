import test from 'node:test';
import assert from 'node:assert/strict';
import * as EncounterControlsModule from '../src/app/EncounterControls.js';
import { createEncounterControls } from '../src/app/EncounterControls.js';
import { HybridEncounter } from '../src/combat/hybrid/HybridEncounter.js';
import { compileSkills } from '../src/combat/hybrid/HybridSkillCatalog.js';
import { getAction } from '../src/combat/CombatActionRegistry.js';
import { CombatService } from '../src/domain/combat/CombatService.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';

function makeBaseState(overrides = {}) {
  return {
    version: 1,
    active: true,
    inCombat: true,
    sessionId: 'sess_1',
    worldId: 'world_1',
    worldEpoch: 1,
    encounterId: 'enc_1',
    epoch: 1,
    frameId: 10,
    simMs: 1000,
    round: 1,
    mode: 'TURN_BASED',
    paused: false,
    busy: false,
    transitioning: false,
    focused: true,
    modalOpen: false,
    online: false,
    authority: 'solo',
    activeActorId: 'hero_1',
    actor: {
      actorId: 'hero_1',
      name: '先锋',
      alive: true,
      hp: 40,
      maxHp: 40,
      faction: 'party',
      controller: 'human',
      peerId: 'local',
      controlRevision: 0,
      pos: { x: 0, y: 0, z: 0 },
      isActiveTurn: true,
      busy: false,
      budget: {
        actionsRemaining: 1,
        bonusActionsRemaining: 1,
        reactionsRemaining: 1,
        moveRemainingMeters: 9,
      },
    },
    skills: [
      {
        skillId: 'opening',
        actionId: 'basic_melee',
        name: '起手斩',
        domain: 'martial',
        cost: 'action',
        targeting: { kind: 'enemy', shape: 'single', rangeM: 3 },
      },
      {
        skillId: 'ward_self',
        actionId: 'act_dodge',
        name: '架势防御',
        domain: 'defense',
        cost: 'action',
        targeting: { kind: 'self', shape: 'single' },
      },
      {
        skillId: 'ember_zone',
        actionId: 'fire_bolt',
        name: '余烬落点',
        domain: 'element',
        cost: 'action',
        targeting: { kind: 'ground', shape: 'circle', rangeM: 12, radiusM: 2 },
      },
      {
        skillId: 'stride',
        actionId: 'move',
        name: '移动',
        domain: 'move',
        cost: 'movement',
        isMove: true,
      },
    ],
    ready: {
      opening: true,
      ward_self: true,
      ember_zone: true,
      stride: true,
    },
    targets: [
      {
        targetId: 'goblin_1',
        name: '荒原掠夺者',
        alive: true,
        hp: 20,
        maxHp: 20,
        relation: 'enemy',
        faction: 'hostile',
        pos: { x: 1.5, y: 0, z: 0 },
        parts: [
          { partId: 'head', name: '头部', broken: false, hp: 10, maxHp: 10 },
          { partId: 'wing', name: '左翼', broken: false, hp: 12, maxHp: 12 },
          { partId: 'tail', name: '尾部', broken: true, hp: 0, maxHp: 8 },
        ],
      },
      {
        targetId: 'goblin_2',
        name: '斥候',
        alive: true,
        hp: 16,
        maxHp: 16,
        relation: 'enemy',
        faction: 'hostile',
        pos: { x: 2, y: 0, z: 1 },
        parts: ['shield'],
      },
      {
        targetId: 'ally_1',
        name: '同伴',
        alive: true,
        hp: 30,
        maxHp: 30,
        relation: 'ally',
        faction: 'party',
        pos: { x: -1, y: 0, z: 0 },
      },
    ],
    walkablePoints: [
      { pointId: 'pt_a', x: 1, y: 0, z: 1, walkable: true, reachable: true, cost: 1.4 },
      { pointId: 'pt_b', x: 2, y: 0, z: 0, walkable: true, reachable: true, cost: 2 },
      { pointId: 'pt_blocked', x: 3, y: 0, z: 0, walkable: false, reachable: true, cost: 3 },
      { pointId: 'pt_far', x: 20, y: 0, z: 0, walkable: true, reachable: false, cost: 20 },
    ],
    ...overrides,
  };
}

function makeHarness(initialOverrides = {}, extraOptions = {}) {
  let state = makeBaseState(initialOverrides);
  let seq = 0;
  const submitted = [];
  const moved = [];
  const switched = [];
  const readyCalls = [];
  let readCount = 0;

  const controls = createEncounterControls({
    read: () => {
      readCount += 1;
      return state;
    },
    submit: (cmd) => {
      submitted.push(cmd);
      return { ok: true, value: { commandId: cmd.commandId ?? 'engine_cmd_1' } };
    },
    move: (cmd) => {
      moved.push(cmd);
      return { ok: true, commandId: cmd.commandId ?? 'engine_move_1' };
    },
    switchMode: (...args) => {
      switched.push(args);
      state.mode = args[0];
      return true;
    },
    nextId: () => `cmd_${++seq}`,
    ready: (actorId, skillId) => {
      readyCalls.push([actorId, skillId]);
      return true;
    },
    ...extraOptions,
  });

  return {
    controls,
    getState: () => state,
    setState: (next) => {
      state = next;
    },
    submitted,
    moved,
    switched,
    readyCalls,
    getSeq: () => seq,
    getReadCount: () => readCount,
  };
}

test('module exports only createEncounterControls and validates factory options strictly', () => {
  assert.deepEqual(Object.keys(EncounterControlsModule), ['createEncounterControls']);

  assert.throws(() => createEncounterControls(), TypeError);
  assert.throws(() => createEncounterControls(null), TypeError);
  assert.throws(() => createEncounterControls([]), TypeError);
  assert.throws(() => createEncounterControls({}), TypeError);
  assert.throws(() => createEncounterControls({ read: () => null }), TypeError);
  assert.throws(() => createEncounterControls({ submit: () => ({ ok: true }) }), TypeError);
  assert.throws(() => createEncounterControls({ read: () => null, submit: () => ({ ok: true }), move: 42 }), TypeError);
  assert.throws(() => createEncounterControls({ read: () => null, submit: () => ({ ok: true }), switchMode: 'no' }), TypeError);
  assert.throws(() => createEncounterControls({ read: () => null, submit: () => ({ ok: true }), nextId: {} }), TypeError);
  assert.throws(() => createEncounterControls({ read: () => null, submit: () => ({ ok: true }), ready: true }), TypeError);
  assert.throws(() => createEncounterControls({ read: () => null, submit: () => ({ ok: true }), extra: 1 }), TypeError);

  const getterOpts = { submit: () => ({ ok: true }) };
  let getterHit = false;
  Object.defineProperty(getterOpts, 'read', {
    enumerable: true,
    get() {
      getterHit = true;
      return () => null;
    },
  });
  assert.throws(() => createEncounterControls(getterOpts), TypeError);
  assert.equal(getterHit, false);

  const ctrl = createEncounterControls({ read: () => null, submit: () => ({ ok: true }) });
  assert.deepEqual(Object.keys(ctrl).sort(), [
    'cancel',
    'changeMode',
    'confirm',
    'dispose',
    'selectSkill',
    'snapshot',
    'target',
  ]);
  assert.equal(Object.isFrozen(ctrl), true);
});

test('snapshot is deeply frozen and never calls nextId/submit/move/switchMode', () => {
  const h = makeHarness();
  const snap = h.controls.snapshot();
  assert.equal(snap.active, true);
  assert.equal(snap.valid, true);
  assert.equal(snap.disposed, false);
  assert.equal(snap.draft.status, 'idle');
  assert.equal(snap.canAct, true);
  assert.equal(snap.canConfirm, false);
  assert.equal(snap.canConfirmReason, 'no_draft');
  assert.equal(snap.canCancel, false);
  assert.equal(h.getSeq(), 0);
  assert.equal(h.submitted.length, 0);
  assert.equal(h.moved.length, 0);
  assert.equal(h.switched.length, 0);

  assert.throws(() => {
    snap.mode = 'REALTIME';
  }, TypeError);
  assert.throws(() => {
    snap.skills[0].ready = false;
  }, TypeError);
  assert.throws(() => {
    snap.targets[0].parts[0].available = true;
  }, TypeError);
  assert.throws(() => {
    snap.draft.status = 'accepted';
  }, TypeError);
});

test('rejects adversarial read() snapshots without invoking getters or crashing', () => {
  const badCases = [
    () => {
      const s = makeBaseState();
      let hit = false;
      Object.defineProperty(s, 'trap', {
        enumerable: true,
        get() {
          hit = true;
          return 1;
        },
      });
      return { state: s, check: () => assert.equal(hit, false) };
    },
    () => {
      const s = makeBaseState();
      Object.defineProperty(s, '__proto__', { enumerable: true, value: { evil: true } });
      return { state: s };
    },
    () => {
      const s = makeBaseState();
      s.selfCycle = s;
      return { state: s };
    },
    () => {
      const s = makeBaseState();
      const sparse = [s.skills[0]];
      sparse.length = 2;
      s.skills = sparse;
      return { state: s };
    },
    () => {
      const s = makeBaseState();
      s.targets.extraProp = 'bad';
      return { state: s };
    },
    () => {
      const s = makeBaseState();
      s.actor = new Map([['actorId', 'hero_1']]);
      return { state: s };
    },
    () => ({ state: makeBaseState({ epoch: '1' }) }),
    () => ({ state: makeBaseState({ sessionId: 123 }) }),
    () => ({ state: makeBaseState({ mode: 'HYPER' }) }),
    () => ({ state: makeBaseState({ version: 2 }), reason: 'unsupported_version' }),
    () => ({ state: makeBaseState({ capabilities: undefined }) }),
    () => {
      const s = makeBaseState();
      s.skills.push({ ...s.skills[0] });
      return { state: s };
    },
    () => {
      const s = makeBaseState();
      s.targets.push({ ...s.targets[0] });
      return { state: s };
    },
    () => {
      const s = makeBaseState();
      s.targets[0].parts = ['wing', 'wing'];
      return { state: s };
    },
    () => {
      const s = makeBaseState();
      s.walkablePoints.push({ ...s.walkablePoints[0] });
      return { state: s };
    },
  ];

  for (const build of badCases) {
    const item = build();
    const ctrl = createEncounterControls({ read: () => item.state, submit: () => ({ ok: true }) });
    const snap = ctrl.snapshot();
    assert.equal(snap.valid, false);
    assert.equal(snap.active, false);
    assert.equal(snap.error, item.reason ?? 'invalid_state');
    const sel = ctrl.selectSkill('opening');
    assert.equal(sel.ok, false);
    assert.equal(sel.reason, item.reason ?? 'invalid_state');
    item.check?.();
  }

  const throwing = createEncounterControls({
    read: () => {
      throw new Error('boom');
    },
    submit: () => ({ ok: true }),
  });
  const snap = throwing.snapshot();
  assert.equal(snap.valid, false);
  assert.equal(snap.error, 'read_failed');
});

test('draft lifecycle transitions idle -> skill_selected -> target_ready -> submitting -> accepted', () => {
  const observedStatuses = [];
  let h;
  h = makeHarness({}, {
    submit: (cmd) => {
      observedStatuses.push(h.controls.snapshot().draft.status);
      h.submitted.push(cmd);
      return { ok: true, value: { commandId: cmd.commandId } };
    },
  });

  assert.equal(h.controls.snapshot().draft.status, 'idle');

  const s = h.controls.selectSkill('opening');
  assert.equal(s.ok, true);
  assert.equal(s.status, 'skill_selected');
  assert.equal(h.controls.snapshot().canConfirm, false);

  const t = h.controls.target('goblin_1');
  assert.equal(t.ok, true);
  assert.equal(t.status, 'target_ready');
  assert.equal(h.controls.snapshot().canConfirm, true);

  // Re-target to goblin_2 before confirm
  const t2 = h.controls.target({ targetId: 'goblin_2' });
  assert.equal(t2.ok, true);
  assert.equal(t2.targetId, 'goblin_2');

  assert.equal(h.getSeq(), 0);
  const c = h.controls.confirm();
  assert.equal(c.ok, true);
  assert.equal(c.status, 'accepted');
  assert.equal(c.commandId, 'cmd_1');
  assert.equal(h.getSeq(), 1);
  assert.deepEqual(observedStatuses, ['submitting']);
  assert.equal(h.submitted.length, 1);
  assert.equal(h.submitted[0].skillId, 'opening');
  assert.deepEqual(h.submitted[0].targetIds, ['goblin_2']);
  assert.equal(h.submitted[0].expectedRevision, 1);
  assert.equal(h.controls.snapshot().draft.status, 'accepted');
  assert.equal(h.controls.snapshot().lastOutcome.commandId, 'cmd_1');

  // Verify no faction/cost/damage leaked into command
  for (const forbidden of ['faction', 'cost', 'damage', 'hp', 'roll', 'authorized', 'peerId']) {
    assert.equal(Object.hasOwn(h.submitted[0], forbidden), false);
  }
});

test('self and ground targeting work and reject spoofed UI fields', () => {
  const h = makeHarness();

  // Self skill jumps directly to target_ready
  const sSelf = h.controls.selectSkill('ward_self');
  assert.equal(sSelf.ok, true);
  assert.equal(sSelf.status, 'target_ready');
  assert.equal(sSelf.targetId, 'hero_1');
  const cSelf = h.controls.confirm();
  assert.equal(cSelf.ok, true);
  assert.deepEqual(h.submitted[0].targetIds, ['hero_1']);

  // Ground skill requires valid finite point in range
  const sGround = h.controls.selectSkill('ember_zone');
  assert.equal(sGround.ok, true);
  assert.equal(sGround.status, 'skill_selected');
  assert.equal(h.controls.confirm().reason, 'target_required');
  assert.equal(h.controls.target({ targetId: 'goblin_1' }).reason, 'point_required');
  assert.equal(h.controls.target({ point: { x: 50, y: 0, z: 0 } }).reason, 'out_of_range');
  assert.equal(h.controls.target({ point: { x: NaN, y: 0, z: 0 } }).reason, 'invalid_point');
  assert.equal(h.controls.target({ point: { x: 1, y: undefined, z: 0 } }).reason, 'invalid_point');

  // Spoofed faction/damage/cost rejected
  assert.equal(h.controls.target({ point: { x: 2, z: 2 }, damage: 9999 }).reason, 'unexpected_field');
  assert.equal(h.controls.target({ point: { x: 2, z: 2 }, faction: 'enemy' }).reason, 'unexpected_field');
  assert.equal(h.controls.selectSkill('opening', { cost: 'free' }).reason, 'unexpected_field');
  assert.equal(h.controls.confirm({ authorized: true }).reason, 'unexpected_field');

  // Valid ground point with omitted y defaults to 0
  const tGround = h.controls.target({ point: { x: 3, z: 4 } });
  assert.equal(tGround.ok, true);
  assert.deepEqual(tGround.targetPoint, { x: 3, y: 0, z: 4 });
  const cGround = h.controls.confirm();
  assert.equal(cGround.ok, true);
  assert.deepEqual(h.submitted[1].targetPoint, { x: 3, y: 0, z: 4 });
});

test('parts and combos fail closed by default and never silently downgrade', () => {
  // Default: capabilities omitted -> parts: false, combo: false
  const h = makeHarness();
  const snap = h.controls.snapshot();
  assert.equal(snap.capabilities.parts, false);
  assert.equal(snap.capabilities.combo, false);
  for (const part of snap.targets[0].parts) {
    assert.equal(part.available, false);
    assert.equal(part.reason, 'parts_unsupported');
  }

  h.controls.selectSkill('opening');
  const partFail = h.controls.target({ targetId: 'goblin_1', partId: 'wing' });
  assert.equal(partFail.ok, false);
  assert.equal(partFail.reason, 'parts_unsupported');
  // Must NOT silently confirm against whole body
  assert.equal(h.controls.confirm().ok, false);
  assert.equal(h.submitted.length, 0);
  assert.equal(h.getSeq(), 0);

  // Combo rejected when unsupported
  h.controls.selectSkill('opening');
  const comboFail = h.controls.target({ targetId: 'goblin_1', comboActorIds: ['ally_1'] });
  assert.equal(comboFail.ok, false);
  assert.equal(comboFail.reason, 'combo_unsupported');

  // Explicit capabilities: { parts: true, combo: true }
  const h2 = makeHarness({
    capabilities: { parts: true, combo: true },
  });
  h2.getState().skills.push({
    skillId: 'chorus',
    actionId: 'basic_melee',
    domain: 'team',
    cost: 'action',
    combo: true,
    minActors: 2,
    maxActors: 4,
    targeting: { kind: 'enemy', rangeM: 3 },
  });
  h2.getState().ready.chorus = true;

  h2.controls.selectSkill('opening');
  assert.equal(h2.controls.target({ targetId: 'goblin_1', partId: 'tail' }).reason, 'part_broken');
  assert.equal(h2.controls.target({ targetId: 'goblin_1', partId: 'missing' }).reason, 'part_unavailable');
  assert.equal(h2.controls.target({ partId: 'wing' }).reason, 'missing_target');

  const okPart = h2.controls.target({ targetId: 'goblin_1', partId: 'wing' });
  assert.equal(okPart.ok, true);
  assert.equal(okPart.partId, 'wing');

  // Cycle part on already-selected target
  const okCycle = h2.controls.target({ partId: 'head' });
  assert.equal(okCycle.ok, true);
  assert.equal(okCycle.targetId, 'goblin_1');
  assert.equal(okCycle.partId, 'head');

  // Switching target clears partId
  const switchedTarget = h2.controls.target('goblin_2');
  assert.equal(switchedTarget.ok, true);
  assert.equal(switchedTarget.partId, null);

  // Part breaks between target() and confirm()
  h2.controls.target({ targetId: 'goblin_1', partId: 'wing' });
  h2.getState().targets[0].parts[1].broken = true;
  const confirmBroken = h2.controls.confirm();
  assert.equal(confirmBroken.ok, false);
  assert.equal(confirmBroken.reason, 'part_broken');
  assert.equal(h2.submitted.length, 0);
  assert.equal(h2.getSeq(), 0);

  // Valid combo skill
  h2.controls.selectSkill('chorus');
  assert.equal(h2.controls.target({ targetId: 'goblin_1' }).reason, 'invalid_combo');
  assert.equal(h2.controls.target({ targetId: 'goblin_1', comboActorIds: ['hero_1'] }).reason, 'invalid_combo');
  assert.equal(h2.controls.target({ targetId: 'goblin_1', comboActorIds: ['goblin_2'] }).reason, 'invalid_combo');
  const okCombo = h2.controls.target({ targetId: 'goblin_1', partId: 'head', comboActorIds: ['ally_1'] });
  assert.equal(okCombo.ok, true);
  const resCombo = h2.controls.confirm();
  assert.equal(resCombo.ok, true);
  assert.equal(h2.submitted[0].partId, 'head');
  assert.deepEqual(h2.submitted[0].comboActorIds, ['ally_1']);

  // allowPart: false and requiresPart: true
  h2.getState().skills.push(
    {
      skillId: 'sweep',
      cost: 'action',
      targeting: { kind: 'enemy', rangeM: 3, allowPart: false },
    },
    {
      skillId: 'snipe_part',
      cost: 'action',
      targeting: { kind: 'enemy', rangeM: 3, requiresPart: true },
    }
  );
  h2.getState().ready.sweep = true;
  h2.getState().ready.snipe_part = true;
  h2.controls.selectSkill('sweep');
  assert.equal(h2.controls.target({ targetId: 'goblin_1', partId: 'head' }).reason, 'part_not_allowed');
  h2.controls.selectSkill('snipe_part');
  assert.equal(h2.controls.target({ targetId: 'goblin_1' }).reason, 'part_required');
  assert.equal(h2.controls.target({ targetId: 'goblin_1', partId: 'head' }).ok, true);
});

test('move flow enforces walkablePoints, coordinates, budget, and re-checks before confirm', () => {
  const h = makeHarness();

  // Bad coordinates rejected
  assert.equal(h.controls.target({ kind: 'move', point: { x: Infinity, y: 0, z: 0 } }).reason, 'invalid_point');
  assert.equal(h.controls.target({ kind: 'move', point: { x: '1', y: 0, z: 1 } }).reason, 'invalid_point');
  assert.equal(h.controls.target({ kind: 'move', point: { x: 1, y: null, z: 1 } }).reason, 'invalid_point');
  assert.equal(h.controls.target({ kind: 'move', point: { x: 1e12, y: 0, z: 0 } }).reason, 'invalid_point');

  // Blocked / unreachable / unlisted points rejected
  assert.equal(h.controls.target({ kind: 'move', pointId: 'pt_blocked' }).reason, 'point_not_walkable');
  assert.equal(h.controls.target({ kind: 'move', pointId: 'pt_far' }).reason, 'point_not_walkable');
  assert.equal(h.controls.target({ kind: 'move', point: { x: 5, y: 0, z: 5 } }).reason, 'point_not_walkable');

  // Valid point snaps to canonical coordinates via direct point target without skill
  const tm = h.controls.target({ point: { x: 1.001, y: 0, z: 0.999 } });
  assert.equal(tm.ok, true);
  assert.equal(tm.kind, 'move');
  assert.deepEqual(tm.targetPoint, { x: 1, y: 0, z: 1 });
  assert.equal(tm.pointId, 'pt_a');

  // Destination becomes blocked before confirm
  h.getState().walkablePoints[0].walkable = false;
  assert.equal(h.controls.confirm().reason, 'point_not_walkable');
  assert.equal(h.moved.length, 0);
  assert.equal(h.getSeq(), 0);

  // Move via move skill + pointId
  h.controls.selectSkill('stride');
  assert.equal(h.controls.target('pt_b').ok, true);
  const cm = h.controls.confirm();
  assert.equal(cm.ok, true);
  assert.equal(h.moved.length, 1);
  assert.deepEqual(h.moved[0].targetPoint, { x: 2, y: 0, z: 0 });
  assert.equal(h.moved[0].pointId, 'pt_b');
  assert.equal(h.moved[0].commandId, 'cmd_1');

  // Omitted walkablePoints delegates walkability to move()
  h.getState().walkablePoints = null;
  assert.equal(h.controls.target({ kind: 'move', point: { x: 4.5, y: 0, z: -2.2 } }).ok, true);
  assert.equal(h.controls.confirm().ok, true);
  assert.equal(h.moved.length, 2);

  // Zero movement rejected
  h.getState().actor.budget.moveRemainingMeters = 0;
  assert.equal(h.controls.target({ kind: 'move', point: { x: 1, y: 0, z: 0 } }).reason, 'no_movement');

  // Missing move callback rejected
  const noMove = makeHarness({}, { move: null });
  assert.equal(noMove.controls.target({ kind: 'move', pointId: 'pt_a' }).reason, 'move_unsupported');
});

test('nextId is omitted when not supplied and captures returned commandId; failures reject cleanly', () => {
  const seen = [];
  const ctrl = createEncounterControls({
    read: () => makeBaseState(),
    submit: (cmd) => {
      seen.push(cmd);
      return { ok: true, value: { commandId: 'live:1:7' } };
    },
  });
  ctrl.selectSkill('opening');
  ctrl.target('goblin_1');
  const res = ctrl.confirm();
  assert.equal(res.ok, true);
  assert.equal(res.commandId, 'live:1:7');
  assert.equal(Object.hasOwn(seen[0], 'commandId'), false);

  // Throwing nextId does not call submit
  let submitCalls = 0;
  const badNext = createEncounterControls({
    read: () => makeBaseState(),
    submit: () => {
      submitCalls += 1;
      return { ok: true };
    },
    nextId: () => {
      throw new Error('seq failed');
    },
  });
  badNext.selectSkill('opening');
  badNext.target('goblin_1');
  const badRes = badNext.confirm();
  assert.equal(badRes.ok, false);
  assert.equal(badRes.reason, 'invalid_command_id');
  assert.equal(submitCalls, 0);

  // Invalid submit return (e.g. undefined) fails closed
  const badSubmit = createEncounterControls({
    read: () => makeBaseState(),
    submit: () => undefined,
  });
  badSubmit.selectSkill('opening');
  badSubmit.target('goblin_1');
  const badSubRes = badSubmit.confirm();
  assert.equal(badSubRes.ok, false);
  assert.equal(badSubRes.reason, 'invalid_submit_result');
  assert.equal(badSubmit.snapshot().draft.status, 'rejected');

  // Throwing submit fails closed and does not stick in submitting
  const throwSubmit = createEncounterControls({
    read: () => makeBaseState(),
    submit: () => {
      throw new Error('kaboom');
    },
  });
  throwSubmit.selectSkill('opening');
  throwSubmit.target('goblin_1');
  const throwRes = throwSubmit.confirm();
  assert.equal(throwRes.ok, false);
  assert.equal(throwRes.reason, 'submit_threw');
  assert.equal(throwSubmit.snapshot().draft.status, 'rejected');
  assert.equal(throwSubmit.selectSkill('ward_self').ok, true);
});

test('double-click, synchronous re-entrancy, and async stale completions are blocked', async () => {
  // Sync double-click after accept
  const h = makeHarness();
  h.controls.selectSkill('opening');
  h.controls.target('goblin_1');
  assert.equal(h.controls.confirm().ok, true);
  assert.equal(h.controls.confirm().reason, 'already_submitted');
  assert.equal(h.submitted.length, 1);
  assert.equal(h.getSeq(), 1);

  // Sync double-click after reject (no auto-retry)
  const hRej = makeHarness({}, {
    submit: (cmd) => {
      hRej.submitted.push(cmd);
      return { ok: false, code: 'OUT_OF_RANGE', reason: 'out_of_range' };
    },
  });
  hRej.controls.selectSkill('opening');
  hRej.controls.target('goblin_1');
  assert.equal(hRej.controls.confirm().reason, 'out_of_range');
  assert.equal(hRej.controls.confirm().reason, 'draft_rejected');
  assert.equal(hRej.submitted.length, 1);

  // Sync re-entrancy inside submit
  const reentrantResults = {};
  let hRe;
  hRe = makeHarness({}, {
    submit: (cmd) => {
      hRe.submitted.push(cmd);
      reentrantResults.confirm = hRe.controls.confirm().reason;
      reentrantResults.select = hRe.controls.selectSkill('ward_self').reason;
      reentrantResults.target = hRe.controls.target('goblin_2').reason;
      reentrantResults.cancel = hRe.controls.cancel().reason;
      reentrantResults.mode = hRe.controls.changeMode('REALTIME').reason;
      return { ok: true };
    },
  });
  hRe.controls.selectSkill('opening');
  hRe.controls.target('goblin_1');
  assert.equal(hRe.controls.confirm().ok, true);
  assert.deepEqual(reentrantResults, {
    confirm: 'submitting',
    select: 'submitting',
    target: 'submitting',
    cancel: 'cannot_cancel_submitting',
    mode: 'submitting',
  });
  assert.equal(hRe.submitted.length, 1);

  // Async double-click + stale resolution after epoch change
  let resolveFirst;
  const hAsync = makeHarness({}, {
    submit: (cmd) => {
      hAsync.submitted.push(cmd);
      return new Promise((resolve) => {
        resolveFirst = resolve;
      });
    },
  });
  hAsync.controls.selectSkill('opening');
  hAsync.controls.target('goblin_1');
  const first = hAsync.controls.confirm();
  assert.equal(first.ok, true);
  assert.equal(first.pending, true);
  assert.equal(first.status, 'submitting');
  assert.equal(hAsync.controls.confirm().reason, 'submitting');
  assert.equal(hAsync.controls.cancel().reason, 'cannot_cancel_submitting');
  assert.equal(hAsync.submitted.length, 1);

  // Epoch changes while in-flight -> clears draft and invalidates generation
  hAsync.getState().epoch = 2;
  assert.equal(hAsync.controls.snapshot().draft.status, 'idle');
  resolveFirst({ ok: true });
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(hAsync.controls.snapshot().draft.status, 'idle');
  assert.equal(hAsync.controls.snapshot().lastOutcome, null);

  // Async rejection is handled without unhandled rejection
  let rejectSecond;
  const hAsyncErr = makeHarness({}, {
    submit: () =>
      new Promise((_, reject) => {
        rejectSecond = reject;
      }),
  });
  hAsyncErr.controls.selectSkill('ward_self');
  hAsyncErr.controls.confirm();
  rejectSecond(new Error('network_drop'));
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(hAsyncErr.controls.snapshot().draft.status, 'rejected');
  assert.equal(hAsyncErr.controls.snapshot().draft.reason, 'submit_threw');
});

test('cancel clears only uncommitted drafts and never clears submitted actions', () => {
  const h = makeHarness();
  assert.equal(h.controls.cancel().reason, 'nothing_to_cancel');

  h.controls.selectSkill('opening');
  assert.equal(h.controls.cancel().ok, true);
  assert.equal(h.controls.snapshot().draft.status, 'idle');

  h.controls.selectSkill('opening');
  h.controls.target('goblin_1');
  assert.equal(h.controls.cancel().ok, true);
  assert.equal(h.controls.snapshot().draft.status, 'idle');

  // After accepted submit, cancel must fail and preserve accepted state
  h.controls.selectSkill('opening');
  h.controls.target('goblin_1');
  assert.equal(h.controls.confirm().ok, true);
  assert.equal(h.controls.cancel().reason, 'cannot_cancel_submitted');
  assert.equal(h.controls.snapshot().draft.status, 'accepted');
  assert.equal(h.controls.snapshot().draft.commandId, 'cmd_1');
});

test('context changes, encounter end, and stale frames clear draft and reject confirm', () => {
  const transitions = [
    ['encounter end', (s) => { s.inCombat = false; }, 'encounter_ended'],
    ['session change', (s) => { s.sessionId = 'sess_2'; }, 'session_changed'],
    ['world change', (s) => { s.worldId = 'world_2'; }, 'world_changed'],
    ['worldEpoch change', (s) => { s.worldEpoch = 2; }, 'world_changed'],
    ['epoch change', (s) => { s.epoch = 2; }, 'epoch_changed'],
    ['encounterId change', (s) => { s.encounterId = 'enc_2'; }, 'epoch_changed'],
    ['actor switch', (s) => { s.actor.actorId = 'hero_2'; s.activeActorId = 'hero_2'; }, 'actor_changed'],
    ['controlRevision change', (s) => { s.actor.controlRevision = 3; }, 'control_changed'],
  ];

  for (const [label, mutate, expectedReason] of transitions) {
    const h = makeHarness();
    h.controls.selectSkill('opening');
    h.controls.target('goblin_1');
    mutate(h.getState());
    const res = h.controls.confirm();
    assert.equal(res.ok, false, label);
    assert.equal(res.reason, expectedReason, label);
    assert.equal(h.controls.snapshot().draft.status, 'idle', label);
    assert.equal(h.submitted.length, 0, label);
    assert.equal(h.getSeq(), 0, label);
  }

  // Stale explicit frameId and backwards frameId regression
  const h = makeHarness();
  assert.equal(h.controls.selectSkill('opening', { frameId: 9 }).reason, 'stale_frame');
  assert.equal(h.controls.selectSkill('opening', { sessionId: 'other' }).reason, 'stale_session');
  assert.equal(h.controls.selectSkill('opening', { epoch: 99 }).reason, 'stale_epoch');
  assert.equal(h.controls.selectSkill('opening', { frameId: 10 }).ok, true);
  h.getState().frameId = 11;
  assert.equal(h.controls.target('goblin_1', { frameId: 10 }).reason, 'stale_frame');
  assert.equal(h.controls.target('goblin_1', { frameId: 11 }).ok, true);
  h.getState().frameId = 10; // regression
  assert.equal(h.controls.confirm().reason, 'stale_frame');
  assert.equal(h.submitted.length, 0);
});

test('enforces ownership, guest rules, focus, modal, pause, transition, busy, and mode switches', () => {
  // Focus / modal / external pause / active pause / transition / no actor / dead / npc_ai
  const h = makeHarness();
  h.getState().focused = false;
  assert.equal(h.controls.selectSkill('opening').reason, 'unfocused');
  assert.equal(h.controls.changeMode('REALTIME').reason, 'unfocused');
  h.getState().focused = true;

  h.getState().modalOpen = true;
  assert.equal(h.controls.selectSkill('opening').reason, 'modal_open');
  assert.equal(h.controls.changeMode('REALTIME').reason, 'modal_open');
  h.getState().modalOpen = false;

  h.getState().paused = true; // external pause in TURN_BASED
  assert.equal(h.controls.selectSkill('opening').reason, 'paused');
  assert.equal(h.controls.changeMode('REALTIME').reason, 'paused');

  // ACTIVE_PAUSE allows aiming, confirming, and resuming even when paused: true
  h.getState().mode = 'ACTIVE_PAUSE';
  // Actor busy blocks confirm; encounter-only busy with actor.busy === false allows another actor to queue
  h.controls.selectSkill('opening');
  h.controls.target('goblin_1');
  h.getState().actor.busy = true;
  assert.equal(h.controls.confirm().reason, 'actor_busy');
  h.getState().actor.busy = false;
  h.controls.selectSkill('opening');
  h.controls.target('goblin_1');
  h.getState().busy = true;
  assert.equal(h.controls.confirm().ok, true);
  // Encounter busy with actor.busy omitted fails closed as busy
  delete h.getState().actor.busy;
  h.controls.selectSkill('opening');
  h.controls.target('goblin_1');
  assert.equal(h.controls.confirm().reason, 'busy');
  // Resuming ACTIVE_PAUSE -> REALTIME while busy IS allowed (so queued actions can play)
  assert.equal(h.controls.changeMode('REALTIME').ok, true);
  assert.deepEqual(h.switched[0], ['REALTIME']);
  h.getState().paused = false;
  // Crossing REALTIME -> TURN_BASED while busy is blocked
  assert.equal(h.controls.changeMode('TURN_BASED').reason, 'busy');
  h.getState().busy = false;
  assert.equal(h.controls.changeMode('TURN_BASED').ok, true);
  // In TURN_BASED, encounter busy blocks even when actor.busy === false
  h.getState().paused = false;
  h.getState().actor.busy = false;
  h.controls.selectSkill('opening');
  h.controls.target('goblin_1');
  h.getState().busy = true;
  assert.equal(h.controls.confirm().reason, 'busy');
  h.getState().busy = false;
  // TURN_BASED -> ACTIVE_PAUSE is blocked (must go through REALTIME)
  assert.equal(h.controls.changeMode('ACTIVE_PAUSE').reason, 'mode_transition_invalid');
  assert.equal(h.controls.changeMode('TURN_BASED').reason, 'same_mode');
  assert.equal(h.controls.changeMode('BOGUS').reason, 'invalid_mode');

  // Transitioning / dead / no actor / npc_ai / disconnected / unauthorized
  h.getState().transitioning = true;
  assert.equal(h.controls.selectSkill('opening').reason, 'transitioning');
  assert.equal(h.controls.changeMode('REALTIME').reason, 'transitioning');
  h.getState().transitioning = false;

  h.getState().actor.controller = 'npc_ai';
  assert.equal(h.controls.selectSkill('opening').reason, 'actor_not_human_controlled');
  h.getState().actor.controller = 'human';

  h.getState().actor.alive = false;
  assert.equal(h.controls.selectSkill('opening').reason, 'actor_dead');
  assert.equal(h.controls.changeMode('REALTIME').reason, 'actor_dead');
  h.getState().actor.alive = true;

  h.getState().actor = null;
  assert.equal(h.controls.selectSkill('opening').reason, 'no_actor');
  assert.equal(h.controls.changeMode('REALTIME').reason, 'no_actor');

  // Guest ownership & mode switch prohibition
  const guest = makeHarness({
    online: true,
    authority: 'guest',
    localPeerId: 'peer_guest',
    localActorId: 'hero_guest',
    activeActorId: 'hero_guest',
  });
  guest.getState().actor.actorId = 'hero_host';
  guest.getState().actor.peerId = 'peer_host';
  assert.equal(guest.controls.selectSkill('opening').reason, 'not_owner');
  assert.equal(guest.controls.changeMode('REALTIME').reason, 'not_owner');

  guest.getState().actor.actorId = 'hero_guest';
  guest.getState().actor.peerId = 'peer_guest';
  assert.equal(guest.controls.changeMode('REALTIME').reason, 'guest_forbidden');
  assert.equal(guest.controls.selectSkill('opening').ok, true);
  assert.equal(guest.controls.target('goblin_1').ok, true);
  assert.equal(guest.controls.confirm().ok, true);

  // Disconnected / unauthorized / observer
  guest.getState().disconnected = true;
  assert.equal(guest.controls.selectSkill('opening').reason, 'disconnected');
  guest.getState().disconnected = false;
  guest.getState().admitted = false;
  assert.equal(guest.controls.selectSkill('opening').reason, 'unauthorized');
  guest.getState().admitted = true;
  guest.getState().authority = 'observer';
  assert.equal(guest.controls.selectSkill('opening').reason, 'unauthorized');

  // Online host without onlineRealtime cannot switch to REALTIME
  const host = makeHarness({ online: true, authority: 'host', localPeerId: 'local', localActorId: 'hero_1' });
  assert.equal(host.controls.changeMode('REALTIME').reason, 'online_mode_locked');

  // Off-turn TURN_BASED rejects action skills, allows reaction skills
  const offTurn = makeHarness({ activeActorId: 'goblin_1' });
  offTurn.getState().actor.isActiveTurn = false;
  offTurn.getState().skills.push({
    skillId: 'ward_react',
    actionId: 'shield_reaction',
    cost: 'reaction',
    targeting: { kind: 'self' },
  });
  offTurn.getState().ready.ward_react = true;
  assert.equal(offTurn.controls.selectSkill('opening').reason, 'not_actors_turn');
  assert.equal(offTurn.controls.selectSkill('ward_react').ok, true);

  // switchMode missing / returning false / object failure / throwing / re-entrancy
  const noSwitch = makeHarness({}, { switchMode: null });
  assert.equal(noSwitch.controls.changeMode('REALTIME').reason, 'mode_switch_unsupported');
  const falseSwitch = makeHarness({}, { switchMode: () => false });
  assert.equal(falseSwitch.controls.changeMode('REALTIME').reason, 'mode_switch_rejected');
  const throwSwitch = makeHarness({}, {
    switchMode: () => {
      throw new Error('switch fail');
    },
  });
  assert.equal(throwSwitch.controls.changeMode('REALTIME').reason, 'mode_switch_threw');
  assert.equal(throwSwitch.controls.selectSkill('opening').ok, true);
  let reSwitch;
  let reReason = null;
  reSwitch = makeHarness({}, {
    switchMode: () => {
      reReason = reSwitch.controls.changeMode('REALTIME').reason;
      return true;
    },
  });
  assert.equal(reSwitch.controls.changeMode('REALTIME').ok, true);
  assert.equal(reReason, 'submitting');
});

test('ready callback and readiness map intersect fail-closed', () => {
  let externalReady = true;
  const h = makeHarness({}, {
    ready: () => externalReady,
  });
  assert.equal(h.controls.selectSkill('opening').ok, true);
  externalReady = false;
  assert.equal(h.controls.target('goblin_1').reason, 'skill_not_ready');
  externalReady = true;
  h.getState().ready.opening = { ok: false, code: 'CUSTOM', reason: 'silenced', reasonZh: '沉默中。' };
  const res = h.controls.selectSkill('opening');
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'silenced');
  assert.equal(res.code, 'CUSTOM');
});

test('dispose is idempotent and suppresses all subsequent callback invocations', () => {
  const h = makeHarness();
  h.controls.selectSkill('opening');
  h.controls.target('goblin_1');
  const readsBefore = h.getReadCount();
  const readyBefore = h.readyCalls.length;

  h.controls.dispose();
  h.controls.dispose();

  const snap = h.controls.snapshot();
  assert.equal(snap.disposed, true);
  assert.equal(snap.active, false);
  assert.equal(snap.valid, false);
  assert.equal(snap.error, 'disposed');
  assert.equal(h.controls.selectSkill('opening').reason, 'disposed');
  assert.equal(h.controls.target('goblin_1').reason, 'disposed');
  assert.equal(h.controls.confirm().reason, 'disposed');
  assert.equal(h.controls.cancel().reason, 'disposed');
  assert.equal(h.controls.changeMode('REALTIME').reason, 'disposed');
  assert.equal(h.getReadCount(), readsBefore);
  assert.equal(h.readyCalls.length, readyBefore);
  assert.equal(h.getSeq(), 0);
  assert.equal(h.submitted.length, 0);
});

function findMeleeHitSeed() {
  for (let i = 1; i <= 200; i += 1) {
    const seed = `t23d_melee_${i}`;
    const combat = new CombatService({ sessionId: 'probe', seed, enforceTurnOrder: false });
    const hero = createCharacter({
      id: 'hero',
      name: 'hero',
      classId: 'fighter',
      level: 5,
      faction: 'party',
      position: { x: 0, y: 0, z: 0 },
    });
    const foe = createCharacter({
      id: 'foe',
      name: 'foe',
      classId: 'fighter',
      level: 1,
      faction: 'hostile',
      baseAC: 8,
      hp: 60,
      maxHp: 60,
      position: { x: 1.2, y: 0, z: 0 },
    });
    foe.autoUseShieldReaction = false;
    combat.startEncounter([hero, foe]);
    const res = combat.resolveAction({
      commandId: 'probe_1',
      actorId: 'hero',
      actionId: 'basic_melee',
      targetIds: ['foe'],
      enforceTurnOrder: false,
    });
    combat.dispose();
    if (res.ok && res.hit && res.totalDamage > 0) return seed;
  }
  throw new Error('Could not find deterministic hit seed');
}

const MELEE_HIT_SEED = findMeleeHitSeed();

test('real HybridEncounter integration: pause aim -> target dies; double-click -> single queue -> resume -> single hit', () => {
  const combat = new CombatService({ sessionId: 'sess_real', seed: MELEE_HIT_SEED, enforceTurnOrder: false });
  const hero = createCharacter({
    id: 'hero',
    name: '先锋',
    classId: 'fighter',
    level: 5,
    faction: 'party',
    isPlayer: true,
    position: { x: 0, y: 0, z: 0 },
  });
  hero.knownActions = ['basic_melee'];
  hero.availableActions = ['basic_melee'];

  const foeA = createCharacter({
    id: 'foe_a',
    name: '残兵',
    classId: 'fighter',
    level: 1,
    faction: 'hostile',
    baseAC: 8,
    hp: 10,
    maxHp: 10,
    position: { x: 1.2, y: 0, z: 0 },
  });
  const foeB = createCharacter({
    id: 'foe_b',
    name: '翼兽',
    classId: 'fighter',
    level: 1,
    faction: 'hostile',
    baseAC: 8,
    hp: 60,
    maxHp: 60,
    position: { x: 1.1, y: 0, z: 0.4 },
  });
  foeB.parts = ['wing'];
  foeB.brokenParts = [];
  foeB.autoUseShieldReaction = false;

  combat.startEncounter([hero, foeA, foeB]);
  const catalog = compileSkills(undefined, getAction);
  const openingSkill = catalog.get('opening');
  assert.ok(openingSkill);

  const encounter = new HybridEncounter({
    combat,
    epoch: 3,
    mode: 'ACTIVE_PAUSE',
    catalog,
    control: (id) => (id === 'hero' ? { controller: 'human', peerId: 'local', role: 'DPS', squadIndex: 0 } : null),
  });

  let frameId = 1;
  const readSnapshot = (allowParts = false) => {
    const actor = encounter.actor('hero');
    const budget = combat.getBudgetSnapshot('hero');
    const foes = [foeA, foeB].map((u) => {
      const a = encounter.actor(u.id);
      return {
        targetId: u.id,
        alive: a.alive,
        hp: a.hp,
        maxHp: a.maxHp,
        relation: 'enemy',
        pos: { ...a.pos },
        parts: [...a.parts],
        brokenParts: [...a.brokenParts],
      };
    });
    return {
      version: 1,
      inCombat: combat.engine.inCombat,
      sessionId: 'sess_real',
      epoch: encounter.epoch,
      frameId,
      simMs: encounter.clock.simMs,
      mode: encounter.mode,
      paused: encounter.mode === 'ACTIVE_PAUSE',
      busy: encounter.busy,
      capabilities: { parts: allowParts, combo: false },
      actor: {
        actorId: actor.actorId,
        alive: actor.alive,
        hp: actor.hp,
        maxHp: actor.maxHp,
        controller: actor.controller,
        peerId: actor.peerId,
        pos: { ...actor.pos },
        budget: {
          actionsRemaining: budget.actionsRemaining,
          bonusActionsRemaining: budget.bonusActionsRemaining,
          reactionsRemaining: budget.reactionsRemaining,
          moveRemainingMeters: budget.moveRemainingMeters,
        },
      },
      skills: [
        {
          skillId: openingSkill.skillId,
          actionId: openingSkill.actionId,
          cost: openingSkill.cost,
          cooldownRounds: encounter.pipeline.cooldownRounds('hero', openingSkill.skillId),
          targeting: { kind: 'enemy', rangeM: 3 },
        },
      ],
      targets: foes,
    };
  };

  let partsEnabled = false;
  const controls = createEncounterControls({
    read: () => readSnapshot(partsEnabled),
    ready: (actorId, skillId) => encounter.ready(actorId, skillId),
    nextId: () => encounter.nextId(),
    submit: (cmd) =>
      encounter.submit({
        commandId: cmd.commandId,
        actorId: cmd.actorId,
        skillId: cmd.skillId,
        targetIds: [...cmd.targetIds],
        targetPoint: cmd.targetPoint,
        ...(cmd.partId ? { partId: cmd.partId } : {}),
      }),
    switchMode: (mode) => encounter.clock.setMode(mode, true),
  });

  // 1. Pause aim -> target dies same frame before confirm
  assert.equal(controls.selectSkill('opening').ok, true);
  assert.equal(controls.target('foe_a').ok, true);
  foeA.hp = 0;
  const deadRes = controls.confirm();
  assert.equal(deadRes.ok, false);
  assert.equal(deadRes.reason, 'target_dead');
  assert.equal(encounter.pipeline.queue.size, 0);
  assert.equal(encounter.sequence, 0);
  assert.equal(combat.getBudgetSnapshot('hero').actionsRemaining, 1);

  // 2. Part target fails closed when partsEnabled is false
  assert.equal(controls.selectSkill('opening').ok, true);
  assert.equal(controls.target({ targetId: 'foe_b', partId: 'wing' }).reason, 'parts_unsupported');
  assert.equal(encounter.pipeline.queue.size, 0);

  // 3. Pause aim -> double-click confirm -> single queued entry with partId forwarded
  partsEnabled = true;
  frameId += 1;
  assert.equal(controls.selectSkill('opening', { frameId }).ok, true);
  assert.equal(controls.target({ targetId: 'foe_b', partId: 'wing' }, { frameId }).ok, true);
  const first = controls.confirm({ frameId });
  const second = controls.confirm({ frameId });
  assert.equal(first.ok, true);
  assert.equal(first.commandId, 'live:3:1');
  assert.equal(second.ok, false);
  assert.equal(second.reason, 'already_submitted');
  assert.equal(encounter.sequence, 1);
  assert.equal(encounter.pipeline.queue.size, 1);
  const queued = encounter.pipeline.queue.get('live:3:1');
  assert.equal(queued.intent.partId, 'wing');

  // 4. Cancel after confirm does NOT remove the queued action
  assert.equal(controls.cancel().reason, 'cannot_cancel_submitted');
  assert.equal(encounter.pipeline.queue.size, 1);

  // 5. While paused, stepping does not resolve the queued action
  const hpBefore = foeB.hp;
  const pausedStep = encounter.step(500);
  assert.equal(pausedStep.receipts.length, 0);
  assert.equal(foeB.hp, hpBefore);

  // 6. Resume ACTIVE_PAUSE -> REALTIME while queued action exists; step resolves once
  assert.equal(controls.changeMode('REALTIME').ok, true);
  assert.equal(encounter.mode, 'REALTIME');
  // Cannot switch to TURN_BASED while queued action is in flight
  assert.equal(controls.changeMode('TURN_BASED').reason, 'busy');

  const liveStep = encounter.step(300);
  assert.equal(liveStep.receipts.length, 1);
  assert.equal(liveStep.receipts[0].ok, true);
  assert.equal(liveStep.receipts[0].hit, true);
  assert.equal(foeB.hp, hpBefore - liveStep.receipts[0].totalDamage);
  assert.equal(combat.getBudgetSnapshot('hero').actionsRemaining, 0);

  // Extra step produces no second hit
  const hpAfter = foeB.hp;
  const extraStep = encounter.step(500);
  assert.equal(extraStep.receipts.length, 0);
  assert.equal(foeB.hp, hpAfter);

  controls.dispose();
  encounter.dispose();
  combat.dispose();
});
