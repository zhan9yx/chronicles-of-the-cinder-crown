import test from 'node:test';
import assert from 'node:assert/strict';
import { createFiveStateInputRouter, isTextInputTarget } from '../src/input/InputRouter.js';
import { INPUT_ACTIONS as actions } from '../src/input/KeyBindingMap.js';
import { PC_INPUT_STATES as states } from '../src/input/InputContextStack.js';
import { STANDARD_GAMEPAD_BUTTONS as buttons } from '../src/input/GamepadAdapter.js';
import { UnifiedWorldRuntime } from '../src/app/UnifiedWorldRuntime.js';
import { interactWithInterior } from '../src/app/InteriorFurnishingRuntimeAdapter.js';
import { chooseIntent } from '../src/input/prompts/IntentPriority.js';
import { projectPrompts } from '../src/input/prompts/PromptProjection.js';

const press = Object.freeze({ id: actions.INTERACT, phase: 'pressed', device: 'keyboard' });
const intent = (intentId, layer, targetId, overrides = {}) => Object.freeze({
  intentId, actionId: actions.INTERACT, targetId, layer, priority: 0, distanceM: 0,
  enabled: true, labelKey: 'hud.' + intentId, ...overrides,
});
const seat = intent('sit', 'interaction', 'chair', { priority: 90, distanceM: 1 });
const exit = intent('stand', 'exit', 'chair', { priority: -1 });
const quest = intent('talk', 'quest', 'guide', { priority: -5, distanceM: 2 });
const fight = intent('target', 'combat', 'enemy');
const journal = intent('journal', 'shortcut', null, { actionId: actions.PANEL_JOURNAL });
const view = intent('view', 'shortcut', null, { actionId: 'toggle_view' });
const cancel = intent('close', 'modal', null, { actionId: actions.CANCEL_OR_MENU });
const rows = Object.freeze([seat, journal, exit, quest, view, cancel, fight]);

function harness(t) {
  const pad = { index: 0, buttons: [], axes: [] };
  const router = createFiveStateInputRouter({ now: () => 0, gamepadOptions: { getGamepads: () => [pad] } });
  t.after(() => router.dispose());
  const events = [];
  const handle = action => { events.push(action); return true; };
  router.stack.pushStateContext(states.EXPLORATION, { handle });
  const context = () => ({
    pcState: router.getActivePcState(), subMode: router.getActiveSubMode(), device: router.getLastActiveDevice(),
  });
  const hints = () => router.getActiveKeyHints({ includeMouse: false });
  return { router, events, handle, pad, context, hints };
}

function addViewBinding(router) {
  // Shift+V still lives in UnifiedWorldRuntime.shortcut at the seat baseline.
  const result = router.keyBindings.registerAction({
    id: view.actionId, bindings: ['Shift+KeyV'], states: [states.EXPLORATION, states.COMBAT_TURN],
    toggle: true, allowModifierFallback: false,
  });
  assert.equal(result.ok, true);
}

function expectBlocked(result, reason) {
  assert.deepEqual(result, { winner: null, blocked: true, reason });
}

test('F, J and Shift+V prompts agree with discrete actions delivered by the router', t => {
  const { router, events, context, hints } = harness(t);
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'KeyV', shiftKey: true }), null);
  addViewBinding(router);
  const prompts = projectPrompts(rows, context(), hints());
  assert.deepEqual(prompts, [
    { intentId: 'talk', labelKey: 'hud.talk', device: 'keyboard', binding: 'F' },
    { intentId: 'journal', labelKey: 'hud.journal', device: 'keyboard', binding: 'J' },
    { intentId: 'view', labelKey: 'hud.view', device: 'keyboard', binding: 'Shift+V' },
  ]);
  const keys = [{ code: 'KeyF' }, { code: 'KeyJ' }, { code: 'KeyV', shiftKey: true }];
  for (const [i, event] of keys.entries()) {
    assert.ok(router.handleKeyDown(event));
    const action = events.at(-1);
    const result = chooseIntent(action, rows, context());
    assert.equal(result.winner.intentId, prompts[i].intentId);
    assert.equal(result.winner.labelKey, prompts[i].labelKey);
    assert.deepEqual(chooseIntent(router.keyBindings.resolveKeyboardEvent(event), rows, context()), result);
    assert.equal(router.handleKeyDown({ ...event, repeat: true }), false);
    expectBlocked(chooseIntent({ ...action, repeat: true }, rows, context()), 'REPEAT');
    assert.ok(router.handleKeyUp(event));
    assert.equal(events.at(-1).id, action.id);
    expectBlocked(chooseIntent(events.at(-1), rows, context()), 'NOT_PRESSED');
  }
});

test('the exact perspective chord matches the old shortcut and does not toggle the mount', t => {
  const { router, events, context, hints } = harness(t);
  addViewBinding(router);
  const mount = intent('ride', 'shortcut', null, { actionId: actions.MOUNT_TOGGLE });
  const actors = [{ id: 'hero' }];
  let toggles = 0;
  const runtime = {
    game: { party: actors, worldEntities: actors, combat: {}, renderer3d: { camera: {} } },
    paused: () => false, view: { rig: { toggle() { toggles++; } } },
  };
  for (const extra of [{}, { ctrlKey: true }, { metaKey: true }, { altKey: true }, { shiftKey: false }]) {
    const event = { code: 'KeyV', shiftKey: true, ...extra };
    const before = toggles;
    UnifiedWorldRuntime.prototype.shortcut.call(runtime, { ...event, preventDefault() {}, stopImmediatePropagation() {} });
    const sent = router.handleKeyDown(event);
    const winner = sent ? chooseIntent(events.at(-1), [view, mount], context()).winner : null;
    assert.equal(winner === view, toggles > before);
    assert.equal(winner === mount, extra.shiftKey === false);
    router.handleKeyUp(event);
  }
  assert.equal(toggles, 1);
  for (const blocked of ['paused', 'inTitleFlythrough', 'playbarOpen', 'fishingOverlayOpen']) {
    const ctx = { [blocked]: true };
    expectBlocked(chooseIntent({ id: view.actionId }, rows, ctx), 'WORLD_BLOCKED');
    assert.deepEqual(projectPrompts(rows, ctx, hints()), []);
  }
  // The owner can withdraw a view with no camera, a mounted hero or a tactical turn.
  assert.deepEqual(projectPrompts([{ ...view, enabled: false }], context(), hints()), []);
});

test('IME composition and text focus suppress both decisions and prompts', t => {
  const { router, events, hints } = harness(t);
  for (const input of [{ isComposing: true }, { key: 'Process' }, { keyCode: 229 }]) {
    assert.equal(router.handleKeyDown({ code: 'KeyF', ...input }), false);
    expectBlocked(chooseIntent({ ...press, ...input }, rows, {}), 'IME');
  }
  for (const target of [{ tagName: 'input' }, { tagName: 'TEXTAREA' }, { tagName: 'select' },
    { parentElement: { isContentEditable: true } }]) {
    assert.equal(router.handleKeyDown({ code: 'KeyF', target }), false);
    const ctx = { textFocused: isTextInputTarget(target) };
    expectBlocked(chooseIntent(press, rows, ctx), 'TEXT_FOCUS');
    assert.deepEqual(projectPrompts(rows, ctx, hints()), []);
  }
  assert.deepEqual(events, []);
  assert.deepEqual(projectPrompts(rows, { isComposing: true }, hints()), []);
  expectBlocked(chooseIntent(press, rows, { subMode: 'text_entry' }), 'TEXT_FOCUS');
  expectBlocked(chooseIntent({ ...press, textFocused: true }, rows, {}), 'TEXT_FOCUS');
});

test('focused modal admits only the router Escape exception, never while composing', t => {
  const { router, events, handle, context, hints } = harness(t);
  router.stack.pushStateContext(states.MODAL_UI, { handle, subMode: 'text_entry' });
  const event = { code: 'Escape', target: { tagName: 'INPUT' } };
  assert.equal(router.handleKeyDown({ ...event, isComposing: true }), false);
  assert.ok(router.handleKeyDown(event));
  assert.equal(chooseIntent(events[0], rows, context()).winner, cancel);
  assert.deepEqual(projectPrompts(rows, context(), hints()), [
    { intentId: 'close', labelKey: 'hud.close', device: 'keyboard', binding: 'Esc' },
  ]);
  for (const ctx of [{ isComposing: true }, { allowEscapeInTextInputForModal: false }]) {
    assert.ok(chooseIntent(events[0], rows, { ...context(), ...ctx }).blocked);
    assert.deepEqual(projectPrompts(rows, { ...context(), ...ctx }, hints()), []);
  }
});

test('a secondary Escape binding remains available when focus masks the primary key', t => {
  const { router, handle, context, hints, events } = harness(t);
  router.stack.pushStateContext(states.MODAL_UI, { handle });
  assert.ok(router.keyBindings.rebind(actions.CANCEL_OR_MENU, ['KeyG', 'Escape']).ok);
  const target = { tagName: 'TEXTAREA' };
  const focused = { ...context(), textFocused: isTextInputTarget(target) };
  assert.equal(projectPrompts([cancel], context(), hints())[0].binding, 'G');
  assert.equal(router.handleKeyDown({ code: 'KeyG', target }), false);
  assert.ok(router.handleKeyDown({ code: 'Escape', target }));
  const { winner } = chooseIntent(events.at(-1), [cancel], focused);
  assert.equal(winner, cancel);
  assert.deepEqual(projectPrompts([cancel], focused, hints()), [
    { intentId: winner.intentId, labelKey: winner.labelKey, device: 'keyboard', binding: 'Esc' },
  ]);
});

test('held, repeated and stale releases cannot choose a second target across menu changes', t => {
  const { router, events, context, handle } = harness(t);
  const event = { code: 'KeyF' };
  assert.ok(router.handleKeyDown(event));
  assert.equal(router.handleKeyDown(event), false);
  assert.equal(router.handleKeyDown({ ...event, repeat: true }), false);
  assert.equal(router.isKeyHeld(event.code), true);
  for (const extra of [{ repeat: true }, { phase: 'held' }, { device: 'gamepad', repeat: true }])
    expectBlocked(chooseIntent({ ...press, ...extra }, rows, {}), 'REPEAT');
  const token = router.stack.pushStateContext(states.MODAL_UI, { handle });
  expectBlocked(chooseIntent(events[0], rows, context()), 'STALE_CONTEXT');
  assert.equal(router.isKeyHeld(event.code), false);
  token.release();
  assert.equal(router.handleKeyDown({ ...event, repeat: true }), false);
  assert.equal(router.handleKeyUp(event), false);
  assert.equal(events.length, 1);
  assert.ok(router.handleKeyDown(event));
  assert.equal(chooseIntent(events[1], rows, context()).winner, quest);
});

test('menus and dialogue mask every world layer even with no matching modal candidate', t => {
  const { hints } = harness(t);
  const confirm = intent('approve', 'modal', null, { priority: -1000 });
  for (const mask of [{ menuOpen: true }, { modalOpen: true }, { pcState: states.DIALOGUE },
    { pcState: states.MODAL_UI }]) {
    const ctx = { ...mask, activeSocketId: 'chair', inCombat: true };
    expectBlocked(chooseIntent(press, rows, ctx), 'MODAL');
    assert.equal(chooseIntent(press, [...rows, confirm], ctx).winner, confirm);
    assert.deepEqual(projectPrompts([seat, exit, fight, quest, journal], ctx, hints()), []);
  }
  assert.equal(chooseIntent(press, [...rows, confirm], {}).winner, quest);
  assert.deepEqual(projectPrompts([...rows, confirm], { menuOpen: true }, hints()).map(p => p.intentId),
    ['close', 'approve']);
});

test('the occupied socket exits before a nearby quest, then quest before furniture', t => {
  const { hints } = harness(t);
  const other = intent('leave_other', 'exit', 'other', { priority: 100 });
  for (const [activeSocketId, available, expected] of [
    ['chair', true, exit], [null, true, quest], [null, false, seat],
  ]) {
    const hero = { position: { x: 0, y: 0, z: 0 }, activeSocketId };
    const calls = [];
    const game = {
      party: [hero],
      seedQuestRuntime: { interact() { calls.push('talk'); return available; } },
      interiorFurnitureController: { handleKeyFInteraction(actor) {
        calls.push(actor.activeSocketId ? 'stand' : 'sit');
        return { ok: true };
      } },
    };
    const ctx = { activeSocketId };
    const choices = [other, seat, exit, { ...quest, enabled: available }];
    const { winner } = chooseIntent(press, choices, ctx);
    assert.deepEqual(winner, expected);
    assert.equal(projectPrompts(choices, ctx, hints())[0].intentId, winner.intentId);
    assert.deepEqual(calls, []);
    assert.ok(interactWithInterior(game));
    assert.equal(calls.at(-1), winner.intentId);
    if (activeSocketId) assert.deepEqual(calls, ['stand']);
  }
});

test('absent, wrong or disabled exits never hand the occupied interact key to another action', t => {
  const { hints } = harness(t);
  const fallback = intent('inspect', 'shortcut', null);
  const choices = [seat, quest, journal, fallback];
  const ctx = { activeSocketId: 'chair' };
  for (const extra of [[], [{ ...exit, targetId: 'other' }], [{ ...exit, enabled: false }]]) {
    expectBlocked(chooseIntent(press, [...choices, ...extra], ctx), 'OCCUPIED');
    assert.deepEqual(projectPrompts([...choices, ...extra], ctx, hints()).map(p => p.intentId), ['journal']);
  }
  expectBlocked(chooseIntent(press, rows, { ...ctx, liveTargetIds: ['guide'] }), 'TARGET_GONE');
});

test('combat owns its action, world targets are masked and independent panel bindings survive', t => {
  const { router, handle, context, hints } = harness(t);
  router.stack.pushStateContext(states.COMBAT_TURN, { handle });
  for (const ctx of [context(), { inCombat: true }]) {
    assert.equal(chooseIntent(press, rows, ctx).winner, fight);
    assert.deepEqual(projectPrompts(rows, ctx, hints()).map(p => p.intentId), ['target', 'journal']);
    assert.equal(chooseIntent(press, [quest, seat], ctx).winner, null);
    assert.equal(chooseIntent(press, rows, { ...ctx, activeSocketId: 'chair' }).winner, exit);
  }
  assert.equal(chooseIntent(press, [fight, seat], {}).winner, seat);
});

test('same action ranks layer, descending priority, metres, intent and target IDs in order', t => {
  const { hints } = harness(t);
  const make = (id, target, priority, distanceM) => intent(id, 'interaction', target, { priority, distanceM });
  const best = make('open', 'a', 3, 1);
  const ordered = [best, make('open', 'b', 3, 1), make('read', 'a', 3, 1),
    make('inspect', 'a', 3, 2), make('inspect', 'b', 2, 0), intent('fallback', 'shortcut', null, { priority: 999 })];
  for (let i = 0; i < ordered.length; i++) {
    const list = ordered.slice(i);
    for (const choices of [list, list.toReversed(), [...list.slice(1), list[0], list[0]]]) {
      const actual = chooseIntent(press, Object.freeze(choices), {});
      assert.deepEqual(actual, { winner: ordered[i], blocked: false, reason: null });
      assert.deepEqual(projectPrompts(choices, {}, hints()).map(p => p.intentId), [ordered[i].intentId]);
    }
  }
  assert.equal(chooseIntent(press, [best, quest], {}).winner, quest);
});

test('disappearing targets are rechecked for fresh presses and a stale prompt cannot retarget', t => {
  const { hints } = harness(t);
  const candidates = [seat, quest];
  const ctx = { liveTargetIds: new Set(['chair']) };
  assert.equal(chooseIntent(press, candidates, ctx).winner, seat);
  assert.deepEqual(projectPrompts(candidates, ctx, hints()).map(p => p.intentId), ['sit']);
  for (const pinned of [{ intentId: quest.intentId }, { targetId: quest.targetId }])
    expectBlocked(chooseIntent({ ...press, ...pinned }, candidates, ctx), 'STALE_PROMPT');
  expectBlocked(chooseIntent(press, candidates, { liveTargetIds: [] }), 'TARGET_GONE');
  assert.deepEqual(projectPrompts(candidates, { liveTargetIds: [] }, hints()), []);
  assert.equal(chooseIntent(press, candidates, { liveTargetIds: ['guide'] }).winner, quest);
  assert.deepEqual(chooseIntent(press, [], ctx), { winner: null, blocked: false, reason: 'NO_MATCH' });
});

test('keyboard rebinds immediately change both action dispatch and the projected primary key', t => {
  const { router, events, context, hints } = harness(t);
  const map = router.keyBindings;
  assert.ok(map.rebind(actions.INTERACT, ['KeyG', 'KeyH']).ok);
  assert.equal(router.handleKeyDown({ code: 'KeyF' }), false);
  assert.ok(router.handleKeyDown({ code: 'KeyG' }));
  const prompt = projectPrompts([quest], context(), hints());
  assert.deepEqual(prompt, [{ intentId: 'talk', labelKey: 'hud.talk', device: 'keyboard', binding: 'G' }]);
  assert.equal(chooseIntent(events.at(-1), rows, context()).winner.intentId, prompt[0].intentId);
  router.handleKeyUp({ code: 'KeyG' });
  assert.ok(map.rebind(actions.INTERACT, []).ok);
  assert.deepEqual(projectPrompts([quest], context(), hints()), []);
});

test('device changes follow the live gamepad map and never reuse a keyboard hint', t => {
  const { router, pad, context, hints, events } = harness(t);
  const bindings = () => {
    const map = router.gamepad.getButtonMap();
    return [...hints(), ...[[buttons.SOUTH, 'A'], [buttons.WEST, 'X']].map(([index, binding]) =>
      ({ actionId: map[index], device: 'gamepad', binding }))];
  };
  assert.equal(projectPrompts(rows, context(), bindings())[0].binding, 'F');
  for (const [button, binding] of [[buttons.SOUTH, 'A'], [buttons.WEST, 'X']]) {
    pad.buttons[button] = 1;
    router.pollGamepad();
    assert.equal(context().device, 'gamepad');
    const winner = chooseIntent(events.at(-1), rows, context()).winner;
    assert.equal(winner, quest);
    assert.deepEqual(projectPrompts(rows, context(), bindings()), [
      { intentId: winner.intentId, labelKey: winner.labelKey, device: 'gamepad', binding },
    ]);
    assert.deepEqual(projectPrompts(rows, context(), hints()), []);
    pad.buttons[button] = 0;
    router.pollGamepad();
    expectBlocked(chooseIntent(events.at(-1), rows, context()), 'NOT_PRESSED');
    router.gamepad.rebindButton(buttons.SOUTH, null);
    router.gamepad.rebindButton(buttons.WEST, actions.INTERACT);
  }
  assert.ok(router.handleKeyDown({ code: 'KeyJ' }));
  assert.equal(context().device, 'keyboard');
  assert.deepEqual(projectPrompts(rows, context(), bindings()).map(p => p.binding), ['F', 'J']);
});

test('unknown, incomplete, disabled and non-finite candidates cannot claim a control', t => {
  const { hints } = harness(t);
  const invalid = [null, ...[
    { enabled: false }, { enabled: 'true' }, { layer: 'unknown' }, { intentId: ' ' },
    { targetId: null }, { targetId: {} }, { actionId: '' }, { labelKey: '' },
    { priority: Infinity }, { priority: NaN }, { distanceM: -1 }, { distanceM: NaN }, { distanceM: Infinity },
  ].map(change => ({ ...quest, ...change }))];
  assert.equal(chooseIntent(press, invalid, {}).winner, null);
  assert.deepEqual(projectPrompts(invalid, {}, hints()), []);
  assert.equal(chooseIntent(press, [...invalid, seat], {}).winner, seat);
  for (const input of [null, {}, { code: 'KeyF' }, { actionId: ' ' }])
    expectBlocked(chooseIntent(input, rows, {}), 'INVALID_INPUT');
  expectBlocked(chooseIntent(press, rows, { liveTargetIds: {} }), 'INVALID_INPUT');
  assert.deepEqual(projectPrompts(rows, {}, []), []);
});

test('projection only exposes four fields and stays stable across duplicates, permutations and sessions', t => {
  const { hints } = harness(t);
  const choices = Object.freeze([{ ...quest, execute: assert.fail, privateData: { note: 'hidden' } }, ...rows]);
  const bindings = Object.freeze([...hints(), ...hints()].map(Object.freeze));
  const ctx = Object.freeze({ sessionId: 'a', device: 'keyboard', liveTargetIds: Object.freeze(['guide']) });
  const expected = [
    { intentId: 'talk', labelKey: quest.labelKey, device: 'keyboard', binding: 'F' },
    { intentId: 'journal', labelKey: journal.labelKey, device: 'keyboard', binding: 'J' },
  ];
  assert.deepEqual(projectPrompts(choices, ctx, bindings), expected);
  assert.deepEqual(projectPrompts(choices, { sessionId: 'b', activeSocketId: 'chair' }, bindings)
    .map(p => p.intentId), ['stand', 'journal']);
  assert.deepEqual(projectPrompts(choices.toReversed(), ctx, bindings.toReversed()), expected);
  assert.deepEqual(projectPrompts(choices, ctx, bindings), expected);
});
