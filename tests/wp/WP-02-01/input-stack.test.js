/**
 * @file tests/wp/WP-02-01/input-stack.test.js
 * WP-02-01 Automated Verification Suite T(02-01):
 *   InputContextStack, InputRouter, KeyBindingMap & GamepadAdapter.
 *
 * Run with: node scripts/engineering/run-wp.mjs WP-02-01
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  InputContextStack,
  createInputContextStack,
  InputContextPriority,
  INPUT_CONTEXT_ORDER,
  KeyBindingMap,
  createKeyBindingMap,
  INPUT_ACTIONS,
  normalizeBinding,
  GamepadAdapter,
  createGamepadAdapter,
  DEFAULT_LEFT_STICK_DEADZONE,
  DEFAULT_DPAD_INITIAL_DELAY_SEC,
  DEFAULT_DPAD_REPEAT_INTERVAL_SEC,
  STANDARD_GAMEPAD_BUTTONS,
  applyRadialDeadzone,
  computeCameraForwardFromYaw,
  projectStickToCameraWorldVector,
  InputRouter,
  createInputRouter,
  isTextInputTarget,
} from '../../../src/input/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

/**
 * Lightweight deterministic EventTarget mock that tracks exact registered listeners.
 */
function createMockEventTarget(extraProps = {}) {
  const listeners = new Map();
  const capturedPointers = new Set();

  return {
    ...extraProps,
    _listeners: listeners,
    _capturedPointers: capturedPointers,
    addEventListener(type, fn, options) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push({ fn, options });
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type);
      if (!list) return;
      const idx = list.findIndex((entry) => entry.fn === fn);
      if (idx !== -1) list.splice(idx, 1);
      if (list.length === 0) listeners.delete(type);
    },
    dispatchEvent(type, eventObj = {}) {
      const evt = {
        type,
        defaultPrevented: false,
        preventDefault() {
          this.defaultPrevented = true;
        },
        ...eventObj,
      };
      const list = (listeners.get(type) || []).slice();
      for (const entry of list) {
        entry.fn(evt);
      }
      return evt;
    },
    setPointerCapture(pointerId) {
      capturedPointers.add(pointerId);
    },
    hasPointerCapture(pointerId) {
      return capturedPointers.has(pointerId);
    },
    releasePointerCapture(pointerId) {
      capturedPointers.delete(pointerId);
    },
    getListenerCount(type = null) {
      if (type !== null) return (listeners.get(type) || []).length;
      let total = 0;
      for (const list of listeners.values()) total += list.length;
      return total;
    },
  };
}

function createMockGamepad({
  index = 0,
  id = 'Steam Deck Controller (STANDARD GAMEPAD Vendor: 28de)',
  connected = true,
  axes = [0, 0, 0, 0],
  pressedButtons = [],
} = {}) {
  const buttons = Array.from({ length: 18 }, (_, i) => {
    const down = pressedButtons.includes(i);
    return { pressed: down, value: down ? 1 : 0 };
  });
  return {
    index,
    id,
    connected,
    axes: axes.slice(),
    buttons,
  };
}

test('T(02-01)-1: Static import isolation, zero ad-hoc global listeners, zero Mesh mutation & text hygiene', () => {
  const ownedSourceFiles = [
    'src/input/InputContextStack.js',
    'src/input/KeyBindingMap.js',
    'src/input/GamepadAdapter.js',
    'src/input/InputRouter.js',
    'src/input/index.js',
  ];

  const forbiddenImportPatterns = [
    /main\.js/i,
    /\/world\//i,
    /\/systems\//i,
    /\/ui\//i,
    /\/engine\//i,
    /\/platform\//i,
    /\/dungeons\//i,
    /['"]three['"]/,
  ];

  for (const rel of ownedSourceFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');

    const hygiene = validateTextHygiene(src, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed for ${rel}: ${JSON.stringify(hygiene.errors)}`);

    const imports = [...src.matchAll(/import\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
    for (const spec of imports) {
      for (const forbidden of forbiddenImportPatterns) {
        assert.equal(
          forbidden.test(spec),
          false,
          `${rel} must not import "${spec}"`
        );
      }
    }

    // Only InputRouter may touch DOM listener APIs via ResourceScope (never GamepadAdapter/Stack/KeyBindingMap)
    if (rel !== 'src/input/InputRouter.js') {
      assert.equal(
        /\baddEventListener\b/.test(src),
        false,
        `${rel} must not register global addEventListener directly`
      );
    }
  }

  // GamepadAdapter must never mutate Three.js mesh or actor positions
  const gpSource = fs.readFileSync(path.join(REPO_ROOT, 'src/input/GamepadAdapter.js'), 'utf8');
  assert.equal(/\.mesh\.position|\.position\.set\b|faceDirection/.test(gpSource), false);
});

test('T(02-01)-2: Strict 7-tier InputContextPriority ordering, LIFO tie-break & blocking suppression', () => {
  const stack = createInputContextStack();
  const trace = [];

  // Assert exact numeric priority contract
  assert.ok(InputContextPriority.MODAL_UI > InputContextPriority.CUTSCENE_DIALOGUE);
  assert.ok(InputContextPriority.CUTSCENE_DIALOGUE > InputContextPriority.COMBAT_TARGETING);
  assert.ok(InputContextPriority.COMBAT_TARGETING > InputContextPriority.COMBAT);
  assert.ok(InputContextPriority.COMBAT > InputContextPriority.VEHICLE_SHIP);
  assert.ok(InputContextPriority.VEHICLE_SHIP > InputContextPriority.MOUNTED);
  assert.ok(InputContextPriority.MOUNTED > InputContextPriority.EXPLORATION);
  assert.deepEqual(INPUT_CONTEXT_ORDER, [
    'MODAL_UI',
    'CUTSCENE_DIALOGUE',
    'COMBAT_TARGETING',
    'COMBAT',
    'VEHICLE_SHIP',
    'MOUNTED',
    'EXPLORATION',
  ]);

  // Push all 7 tiers deliberately out of order (non-blocking to observe full traversal order)
  const tiers = [
    { id: 'ship', priority: InputContextPriority.VEHICLE_SHIP },
    { id: 'exploration', priority: InputContextPriority.EXPLORATION },
    { id: 'modal_ui', priority: InputContextPriority.MODAL_UI },
    { id: 'mounted', priority: InputContextPriority.MOUNTED },
    { id: 'combat', priority: InputContextPriority.COMBAT },
    { id: 'dialogue', priority: InputContextPriority.CUTSCENE_DIALOGUE },
    { id: 'combat_targeting', priority: InputContextPriority.COMBAT_TARGETING },
  ];

  for (const tier of tiers) {
    stack.push({
      id: tier.id,
      priority: tier.priority,
      blocking: false,
      handle() {
        trace.push(tier.id);
        return false;
      },
    });
  }

  assert.deepEqual(
    stack.getActiveContexts().map((c) => c.id),
    ['modal_ui', 'dialogue', 'combat_targeting', 'combat', 'ship', 'mounted', 'exploration']
  );

  stack.dispatch({ id: 'probe', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 1 });
  assert.deepEqual(trace, [
    'modal_ui',
    'dialogue',
    'combat_targeting',
    'combat',
    'ship',
    'mounted',
    'exploration',
  ]);

  // Equal-priority LIFO: Escape closes ONLY the topmost modal!
  const modalStack = createInputContextStack();
  const closedOrder = [];
  let tokA = null;
  let tokB = null;
  let explorationLeaks = 0;

  modalStack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    handle() {
      explorationLeaks += 1;
      return true;
    },
  });

  tokA = modalStack.push({
    id: 'modal_inventory',
    priority: InputContextPriority.MODAL_UI,
    blocking: true,
    handle(action) {
      if (action.id === INPUT_ACTIONS.CANCEL_OR_MENU && action.phase === 'pressed') {
        closedOrder.push('modal_inventory');
        tokA.release();
        return true;
      }
      return false;
    },
  });

  tokB = modalStack.push({
    id: 'modal_confirm',
    priority: InputContextPriority.MODAL_UI,
    blocking: true,
    handle(action) {
      if (action.id === INPUT_ACTIONS.CANCEL_OR_MENU && action.phase === 'pressed') {
        closedOrder.push('modal_confirm');
        tokB.release();
        return true;
      }
      return false;
    },
  });

  // Unbound action W hits modal_confirm (returns false) and is stopped by blocking=true
  const blockedRes = modalStack.dispatchWithMeta({
    id: INPUT_ACTIONS.MOVE_FORWARD,
    phase: 'pressed',
    device: 'keyboard',
    value: 1,
    timestamp: 2,
  });
  assert.equal(blockedRes.consumed, true);
  assert.equal(blockedRes.blocked, true);
  assert.equal(blockedRes.handled, false);
  assert.equal(explorationLeaks, 0);

  // First Escape closes ONLY modal_confirm
  modalStack.dispatch({
    id: INPUT_ACTIONS.CANCEL_OR_MENU,
    phase: 'pressed',
    device: 'keyboard',
    value: 1,
    timestamp: 3,
  });
  assert.deepEqual(closedOrder, ['modal_confirm']);
  assert.equal(tokB.released, true);
  assert.equal(tokA.released, false);
  assert.equal(modalStack.getTopContext().id, 'modal_inventory');

  // Second Escape closes modal_inventory
  modalStack.dispatch({
    id: INPUT_ACTIONS.CANCEL_OR_MENU,
    phase: 'pressed',
    device: 'keyboard',
    value: 1,
    timestamp: 4,
  });
  assert.deepEqual(closedOrder, ['modal_confirm', 'modal_inventory']);
  assert.equal(tokA.released, true);
  assert.equal(modalStack.getTopContext().id, 'exploration');
  assert.equal(explorationLeaks, 0);

  stack.dispose();
  modalStack.dispose();
});

test('T(02-01)-3: Out-of-order token pops, duplicate context IDs, idempotent release & owner cleanup', () => {
  const stack = createInputContextStack();
  const lifecycle = [];

  const tokExp = stack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    owner: 'session_1',
    handle: () => true,
    onEnter: () => lifecycle.push('enter:exp'),
    onExit: () => lifecycle.push('exit:exp'),
  });

  const tokDup1 = stack.push({
    id: 'modal_dialog',
    priority: InputContextPriority.MODAL_UI,
    blocking: true,
    owner: 'modal_mgr',
    handle: () => false,
    onEnter: () => lifecycle.push('enter:dup1'),
    onExit: () => lifecycle.push('exit:dup1'),
  });

  const tokDialogue = stack.push({
    id: 'dialogue',
    priority: InputContextPriority.CUTSCENE_DIALOGUE,
    blocking: true,
    owner: 'dialogue_mgr',
    handle: () => false,
    onEnter: () => lifecycle.push('enter:dlg'),
    onExit: () => lifecycle.push('exit:dlg'),
  });

  const tokDup2 = stack.push({
    id: 'modal_dialog',
    priority: InputContextPriority.MODAL_UI,
    blocking: true,
    owner: 'modal_mgr',
    handle: () => false,
    onEnter: () => lifecycle.push('enter:dup2'),
    onExit: () => lifecycle.push('exit:dup2'),
  });

  // Distinct unique tokens even with identical contextId
  assert.notEqual(tokDup1.tokenId, tokDup2.tokenId);
  assert.equal(stack.size, 4);

  // Out-of-order pop of middle layer (tokDup1) must NOT disturb tokDup2 or tokDialogue
  assert.equal(stack.pop(tokDup1), true);
  assert.equal(tokDup1.released, true);
  assert.equal(tokDup2.released, false);
  assert.equal(stack.has(tokDup1), false);
  assert.equal(stack.has(tokDup2), true);
  assert.equal(stack.has(tokDialogue), true);
  assert.equal(stack.size, 3);

  // Repeat release/pop on already-released tokDup1 MUST be a no-op (never pops tokDup2!)
  assert.equal(stack.pop(tokDup1), false);
  tokDup1.release();
  assert.equal(tokDup2.released, false);
  assert.equal(stack.has(tokDup2), true);
  assert.equal(stack.size, 3);

  // Out-of-order pop of dialogue underneath modal_dialog
  tokDialogue.release();
  assert.equal(tokDialogue.released, true);
  assert.equal(stack.has(tokDup2), true);
  assert.equal(stack.has(tokExp), true);
  assert.equal(stack.size, 2);

  // popByOwner removes only modal_mgr contexts
  const poppedByOwner = stack.popByOwner('modal_mgr');
  assert.equal(poppedByOwner, 1);
  assert.equal(tokDup2.released, true);
  assert.equal(stack.size, 1);
  assert.equal(stack.getTopToken().tokenId, tokExp.tokenId);

  // dispose() exits remaining contexts cleanly and is idempotent
  stack.dispose();
  stack.dispose();
  assert.equal(stack.disposed, true);
  assert.equal(stack.size, 0);
  assert.equal(tokExp.released, true);
  assert.deepEqual(lifecycle, [
    'enter:exp',
    'enter:dup1',
    'enter:dlg',
    'enter:dup2',
    'exit:dup1',
    'exit:dlg',
    'exit:dup2',
    'exit:exp',
  ]);
});

test('T(02-01)-4: 1,000 modal open/close/keypress cycles produce 0 world input leaks and 0 stuck keys', () => {
  const win = createMockEventTarget();
  const doc = createMockEventTarget({ hidden: false, visibilityState: 'visible', activeElement: null });
  const viewport = createMockEventTarget();

  let currentPad = createMockGamepad({ axes: [0, 0, 0, 0], pressedButtons: [] });

  const router = createInputRouter({
    windowTarget: win,
    documentTarget: doc,
    viewportElement: viewport,
    gamepadOptions: {
      getGamepads: () => [currentPad],
    },
  });

  let modalOpen = false;
  let worldLeaksDuringModal = 0;
  let worldActionsWhileOpenWorld = 0;
  let modalCancelHandled = 0;

  router.stack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    handle(action) {
      if (modalOpen) {
        worldLeaksDuringModal += 1;
      } else {
        worldActionsWhileOpenWorld += 1;
      }
      return true;
    },
  });

  const worldProbeKeys = [
    { code: 'KeyW', key: 'w' },
    { code: 'KeyA', key: 'a' },
    { code: 'KeyS', key: 's' },
    { code: 'KeyD', key: 'd' },
    { code: 'KeyQ', key: 'q' },
    { code: 'KeyE', key: 'e' },
    { code: 'KeyF', key: 'f' },
    { code: 'Space', key: ' ' },
    { code: 'Digit1', key: '1' },
    { code: 'Digit5', key: '5' },
    { code: 'KeyI', key: 'i' },
  ];

  for (let i = 0; i < 1000; i += 1) {
    // 1. Occasionally hold W before opening the modal to test mid-movement modal open
    const heldBeforeModal = i % 3 === 0;
    if (heldBeforeModal) {
      win.dispatchEvent('keydown', { code: 'KeyW', key: 'w', repeat: false });
      assert.equal(router.isKeyHeld('KeyW'), true);
    }

    // 2. Open ModalUI
    modalOpen = true;
    let tok = null;
    tok = router.stack.push({
      id: `modal_cycle_${i}`,
      priority: InputContextPriority.MODAL_UI,
      blocking: true,
      handle(action) {
        if (action.id === INPUT_ACTIONS.CANCEL_OR_MENU && action.phase === 'pressed') {
          modalCancelHandled += 1;
          tok.release();
          return true;
        }
        return false;
      },
    });

    // Opening modal MUST immediately clear held keys (0 stuck keys)
    assert.equal(router.getHeldKeys().size, 0, `Stuck key on modal open at cycle ${i}`);
    assert.deepEqual(router.getKeyboardMoveAxes(), { x: 0, y: 0 });

    // 3. Fire world keys, mouse click/drag, wheel zoom, and gamepad stick while modal is active
    const probeKey = worldProbeKeys[i % worldProbeKeys.length];
    win.dispatchEvent('keydown', { code: probeKey.code, key: probeKey.key, repeat: false });
    win.dispatchEvent('keydown', { code: probeKey.code, key: probeKey.key, repeat: true });
    viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 1, clientX: 100, clientY: 100 });
    viewport.dispatchEvent('pointermove', { clientX: 140, clientY: 120 });
    viewport.dispatchEvent('wheel', { deltaY: -120, deltaMode: 0, clientX: 140, clientY: 120 });

    if (i % 10 === 0) {
      currentPad = createMockGamepad({ axes: [0.85, -0.75, 0.5, 0], pressedButtons: [0] });
      router.pollGamepad(1 / 60, i * 16);
      assert.deepEqual(router.getCombinedMoveAxes(), { x: 0, y: 0 });
    }

    // 4. Close modal (half via Escape key, half via direct token release)
    if (i % 2 === 0) {
      win.dispatchEvent('keydown', { code: 'Escape', key: 'Escape', repeat: false });
      modalOpen = false;
      // Release Escape after modal already closed -> must NOT leak into exploration
      win.dispatchEvent('keyup', { code: 'Escape', key: 'Escape' });
    } else {
      tok.release();
      modalOpen = false;
    }

    // 5. Release probe key & pre-modal W key after close -> must NOT leak or stick
    if (!(heldBeforeModal && probeKey.code === 'KeyW')) {
      win.dispatchEvent('keyup', { code: probeKey.code, key: probeKey.key });
    }
    viewport.dispatchEvent('pointerup', { button: 2, pointerId: 1, clientX: 140, clientY: 120 });
    if (heldBeforeModal) {
      // OS repeat of pre-modal W after closing modal must be suppressed (no auto-run!)
      const beforeRepeatCount = worldActionsWhileOpenWorld;
      win.dispatchEvent('keydown', { code: 'KeyW', key: 'w', repeat: true });
      assert.equal(
        worldActionsWhileOpenWorld,
        beforeRepeatCount,
        `Stale KeyW repeat auto-ran after modal close on cycle ${i}`
      );
      win.dispatchEvent('keyup', { code: 'KeyW', key: 'w' });
    }

    assert.equal(router.getHeldKeys().size, 0, `Stuck key after cycle ${i}`);
    assert.equal(router.getHeldPointerButtons().size, 0, `Stuck pointer button after cycle ${i}`);
  }

  assert.equal(worldLeaksDuringModal, 0, 'Expected strictly 0 world input leaks across 1,000 modal cycles');
  assert.equal(modalCancelHandled, 500);
  assert.ok(worldActionsWhileOpenWorld > 0, 'World exploration must still receive legitimate pre-modal input');

  router.dispose();
});

test('T(02-01)-5: Blur, visibilitychange, pointercancel & context switch recovery clear all held state (0 stuck keys)', () => {
  const win = createMockEventTarget();
  const doc = createMockEventTarget({ hidden: false, visibilityState: 'visible', activeElement: null });
  const viewport = createMockEventTarget();
  let pad = createMockGamepad({ axes: [0.9, -0.8, 0.7, 0], pressedButtons: [0, 12] });

  const router = createInputRouter({
    windowTarget: win,
    documentTarget: doc,
    viewportElement: viewport,
    gamepadOptions: { getGamepads: () => [pad] },
  });

  const resetReasons = [];
  router.stack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    handle: () => true,
    onResetTransientInput(reason) {
      resetReasons.push(reason);
    },
  });

  // 1. Hold multiple keys + mouse right-drag + gamepad stick, then trigger window.blur
  win.dispatchEvent('keydown', { code: 'KeyW', key: 'w' });
  win.dispatchEvent('keydown', { code: 'KeyD', key: 'd' });
  win.dispatchEvent('keydown', { code: 'ShiftLeft', key: 'Shift' });
  viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 7, clientX: 50, clientY: 50 });
  viewport.dispatchEvent('pointermove', { clientX: 90, clientY: 60 });
  router.pollGamepad(1 / 60, 100);

  assert.equal(router.getHeldKeys().size, 3);
  assert.equal(router.getHeldPointerButtons().size, 1);
  assert.equal(viewport._capturedPointers.has(7), true);
  assert.ok(router.getKeyboardMoveAxes().x > 0 && router.getKeyboardMoveAxes().y > 0);
  assert.equal(router.gamepad.getLeftStick().active, true);

  win.dispatchEvent('blur');

  assert.equal(router.getHeldKeys().size, 0, 'window.blur must clear all held keys');
  assert.equal(router.getHeldActions().size, 0, 'window.blur must clear all held actions');
  assert.equal(router.getHeldPointerButtons().size, 0, 'window.blur must clear all held pointer buttons');
  assert.equal(viewport._capturedPointers.size, 0, 'window.blur must release pointer capture');
  assert.deepEqual(router.getKeyboardMoveAxes(), { x: 0, y: 0 });
  assert.deepEqual(router.getCombinedMoveAxes(), { x: 0, y: 0 });
  assert.equal(router.gamepad.getLeftStick().active, false);
  assert.equal(router.gamepad.getHeldButtons().size, 0);
  assert.equal(resetReasons.at(-1), 'window_blur');

  // Fresh press after returning from blur must work immediately
  win.dispatchEvent('keydown', { code: 'KeyW', key: 'w', repeat: false });
  assert.equal(router.isKeyHeld('KeyW'), true);

  // 2. document.visibilitychange -> hidden must clear all held keys
  doc.hidden = true;
  doc.visibilityState = 'hidden';
  doc.dispatchEvent('visibilitychange');

  assert.equal(router.getHeldKeys().size, 0, 'visibilitychange(hidden) must clear all held keys');
  assert.deepEqual(router.getKeyboardMoveAxes(), { x: 0, y: 0 });
  assert.equal(resetReasons.at(-1), 'visibility_hidden');

  // Visibility becoming visible again should not break subsequent input
  doc.hidden = false;
  doc.visibilityState = 'visible';
  doc.dispatchEvent('visibilitychange');

  // 3. pointercancel must clear held pointer buttons and keys
  viewport.dispatchEvent('pointerdown', { button: 0, pointerId: 9, clientX: 10, clientY: 10 });
  assert.equal(router.isPointerButtonHeld(0), true);
  viewport.dispatchEvent('pointercancel', { button: 0, pointerId: 9 });
  assert.equal(router.getHeldPointerButtons().size, 0, 'pointercancel must clear held pointer buttons');
  assert.equal(viewport._capturedPointers.size, 0);
  assert.equal(resetReasons.at(-1), 'pointer_cancel');

  router.dispose();
});

test('T(02-01)-6: Text inputs, contentEditable, IME composition & Dialogue/Modal block W/E/F & world functions', () => {
  const win = createMockEventTarget();
  const doc = createMockEventTarget({ hidden: false, visibilityState: 'visible', activeElement: null });
  const viewport = createMockEventTarget();
  const router = createInputRouter({
    windowTarget: win,
    documentTarget: doc,
    viewportElement: viewport,
  });

  const worldReceived = [];
  const dialogueReceived = [];

  router.stack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    handle(action) {
      worldReceived.push(action);
      return true;
    },
  });

  // 1. Text inputs: <input>, <textarea>, <select>, contentEditable, and nested span inside contentEditable
  const textTargets = [
    { tagName: 'INPUT', type: 'text' },
    { tagName: 'INPUT', type: 'search' },
    { tagName: 'INPUT' }, // default type=text
    { tagName: 'TEXTAREA' },
    { tagName: 'SELECT' },
    { tagName: 'DIV', isContentEditable: true },
    { tagName: 'DIV', contentEditable: 'true' },
    { tagName: 'SPAN', parentElement: { tagName: 'DIV', isContentEditable: true } },
  ];

  const blockedKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'KeyF', 'Space', 'Digit1', 'KeyI', 'Escape'];

  for (const target of textTargets) {
    assert.equal(isTextInputTarget(target), true);
    for (const code of blockedKeys) {
      const evt = win.dispatchEvent('keydown', { code, key: code, target });
      assert.equal(evt.defaultPrevented, false, `Must not preventDefault on text input for ${code}`);
    }
  }
  assert.equal(worldReceived.length, 0, 'Text inputs must leak 0 world actions');

  // Also test document.activeElement fallback even when event.target is window/body
  doc.activeElement = { tagName: 'INPUT', type: 'text' };
  win.dispatchEvent('keydown', { code: 'KeyW', key: 'w', target: { tagName: 'BODY' } });
  win.dispatchEvent('keydown', { code: 'KeyE', key: 'e', target: { tagName: 'BODY' } });
  win.dispatchEvent('keydown', { code: 'KeyF', key: 'f', target: { tagName: 'BODY' } });
  assert.equal(worldReceived.length, 0, 'Focused document.activeElement text input must block world actions');
  doc.activeElement = null;

  // 2. IME composition guard (compositionstart..compositionend, isComposing, keyCode 229)
  doc.dispatchEvent('compositionstart');
  win.dispatchEvent('keydown', { code: 'KeyW', key: 'w' });
  win.dispatchEvent('keydown', { code: 'KeyF', key: 'f' });
  win.dispatchEvent('keydown', { code: 'Space', key: ' ' });
  doc.dispatchEvent('compositionend');

  win.dispatchEvent('keydown', { code: 'KeyE', key: 'e', isComposing: true });
  win.dispatchEvent('keydown', { code: 'KeyW', key: 'Process', keyCode: 229 });
  assert.equal(worldReceived.length, 0, 'IME composition must leak 0 world actions');

  // 3. Dialogue context blocks W/E/F from reaching world exploration
  const dlgToken = router.stack.push({
    id: 'dialogue',
    priority: InputContextPriority.CUTSCENE_DIALOGUE,
    blocking: true,
    handle(action) {
      dialogueReceived.push(action.id);
      return action.id === INPUT_ACTIONS.CONFIRM || action.id === INPUT_ACTIONS.CANCEL_OR_MENU;
    },
  });

  win.dispatchEvent('keydown', { code: 'KeyW', key: 'w' });
  win.dispatchEvent('keydown', { code: 'KeyE', key: 'e' });
  win.dispatchEvent('keydown', { code: 'KeyF', key: 'f' });
  win.dispatchEvent('keydown', { code: 'Space', key: ' ' });
  assert.equal(worldReceived.length, 0, 'Dialogue context must block W/E/F/Space from world');
  assert.deepEqual(dialogueReceived, [
    INPUT_ACTIONS.MOVE_FORWARD,
    INPUT_ACTIONS.CAMERA_ORBIT_RIGHT,
    INPUT_ACTIONS.INTERACT,
    INPUT_ACTIONS.PAUSE_TOGGLE,
  ]);
  dlgToken.release();

  // 4. Verify W/E/F semantics & absence of unauthorized debug/weather/encounter/time bindings in defaults
  assert.equal(router.keyBindings.getActionForBinding('KeyW'), INPUT_ACTIONS.MOVE_FORWARD);
  assert.equal(router.keyBindings.getActionForBinding('KeyE'), INPUT_ACTIONS.CAMERA_ORBIT_RIGHT);
  assert.equal(router.keyBindings.getActionForBinding('KeyF'), INPUT_ACTIONS.INTERACT);

  // Legacy unauthorized/debug keys must NOT be bound in default player KeyBindingMap
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'F3', key: 'F3' }), null);
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'KeyN', key: 'n' }), null);
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'KeyT', key: 't', shiftKey: true }), null);
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'KeyB', key: 'b' }), null);
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'KeyG', key: 'g' }), null);
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'KeyH', key: 'h' }), null);
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'KeyK', key: 'k' }), null);
  assert.equal(router.keyBindings.resolveKeyboardEvent({ code: 'KeyU', key: 'u' }), null);

  // Shift+W must resolve to move_forward (sprint-move), NEVER weather popover!
  const shiftW = router.keyBindings.resolveKeyboardEvent({ code: 'KeyW', key: 'W', shiftKey: true });
  assert.equal(shiftW?.actionId, INPUT_ACTIONS.MOVE_FORWARD);

  router.dispose();
});

test('T(02-01)-7: KeyBindingMap defaults, conflict detection, rebind/swap, repeat guard & serialization', () => {
  const map = createKeyBindingMap();

  // Default map must have 0 conflicts and cover every required CRPG/ARPG control
  const audit = map.validateAllConflicts();
  assert.equal(audit.ok, true, `Default keybindings have conflicts: ${JSON.stringify(audit.conflicts)}`);

  const expectedDefaults = {
    [INPUT_ACTIONS.MOVE_FORWARD]: 'KeyW',
    [INPUT_ACTIONS.MOVE_BACKWARD]: 'KeyS',
    [INPUT_ACTIONS.MOVE_LEFT]: 'KeyA',
    [INPUT_ACTIONS.MOVE_RIGHT]: 'KeyD',
    [INPUT_ACTIONS.CAMERA_ORBIT_LEFT]: 'KeyQ',
    [INPUT_ACTIONS.CAMERA_ORBIT_RIGHT]: 'KeyE',
    [INPUT_ACTIONS.CAMERA_ORBIT_DRAG]: 'MouseRight',
    [INPUT_ACTIONS.CAMERA_ZOOM]: 'WheelY',
    [INPUT_ACTIONS.INTERACT]: 'KeyF',
    [INPUT_ACTIONS.PRIMARY_CLICK]: 'MouseLeft',
    [INPUT_ACTIONS.PAUSE_TOGGLE]: 'Space',
    [INPUT_ACTIONS.CANCEL_OR_MENU]: 'Escape',
    [INPUT_ACTIONS.PANEL_INVENTORY]: 'KeyI',
    [INPUT_ACTIONS.PANEL_CHARACTER]: 'KeyC',
    [INPUT_ACTIONS.PANEL_MAP]: 'KeyM',
    [INPUT_ACTIONS.PANEL_JOURNAL]: 'KeyJ',
    [INPUT_ACTIONS.PANEL_PARTY_OVERVIEW]: 'Tab',
    [INPUT_ACTIONS.QUICK_SAVE]: 'F5',
    [INPUT_ACTIONS.QUICK_LOAD]: 'F9',
  };
  for (const [actionId, expectedKey] of Object.entries(expectedDefaults)) {
    assert.ok(
      map.getBindingsForAction(actionId).includes(expectedKey),
      `Expected ${actionId} to include default binding ${expectedKey}`
    );
  }
  // Pause also bound to P; action bar 1..9 bound to Digit1..Digit9
  assert.ok(map.getBindingsForAction(INPUT_ACTIONS.PAUSE_TOGGLE).includes('KeyP'));
  for (let slot = 1; slot <= 9; slot += 1) {
    assert.deepEqual(map.getBindingsForAction(`action_bar_${slot}`), [`Digit${slot}`]);
  }

  // Binding normalization
  assert.equal(normalizeBinding('w'), 'KeyW');
  assert.equal(normalizeBinding('shift+ctrl+f'), 'Ctrl+Shift+KeyF');
  assert.equal(normalizeBinding('rmb'), 'MouseRight');
  assert.equal(normalizeBinding(' '), 'Space');

  // Strict conflict detection rejects overlapping rebind without mutating map
  const conflictRes = map.rebind(INPUT_ACTIONS.INTERACT, ['KeyE']);
  assert.equal(conflictRes.ok, false);
  assert.equal(conflictRes.conflicts.length, 1);
  assert.equal(conflictRes.conflicts[0].conflictingActionId, INPUT_ACTIONS.CAMERA_ORBIT_RIGHT);
  assert.deepEqual(map.getBindingsForAction(INPUT_ACTIONS.INTERACT), ['KeyF']);

  // Swap mode exchanges bindings cleanly with 0 conflicts
  const swapRes = map.rebind(INPUT_ACTIONS.INTERACT, ['KeyE'], { swap: true });
  assert.equal(swapRes.ok, true);
  assert.deepEqual(map.getBindingsForAction(INPUT_ACTIONS.INTERACT), ['KeyE']);
  assert.deepEqual(map.getBindingsForAction(INPUT_ACTIONS.CAMERA_ORBIT_RIGHT), ['KeyF']);
  assert.equal(map.validateAllConflicts().ok, true);

  // Ctrl+C / Meta+R must NOT accidentally fire panel_character / quick_rest
  assert.equal(map.resolveKeyboardEvent({ code: 'KeyC', key: 'c', ctrlKey: true }), null);
  assert.equal(map.resolveKeyboardEvent({ code: 'KeyR', key: 'r', metaKey: true }), null);

  // Serialize / deserialize round-trip into a fresh KeyBindingMap
  const snapshot = map.serialize();
  const restored = createKeyBindingMap();
  const restoreRes = restored.deserialize(snapshot, { unbindConflicts: true });
  assert.equal(restoreRes.ok, true);
  assert.deepEqual(restored.getBindingsForAction(INPUT_ACTIONS.INTERACT), ['KeyE']);
  assert.deepEqual(restored.getBindingsForAction(INPUT_ACTIONS.CAMERA_ORBIT_RIGHT), ['KeyF']);

  // keydown.repeat must NOT re-trigger toggle actions (panel_inventory, pause_toggle)
  const router = createInputRouter({ keyBindings: createKeyBindingMap() });
  let inventoryPresses = 0;
  let moveEvents = 0;
  router.stack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    handle(action) {
      if (action.id === INPUT_ACTIONS.PANEL_INVENTORY) inventoryPresses += 1;
      if (action.id === INPUT_ACTIONS.MOVE_FORWARD) moveEvents += 1;
      return true;
    },
  });

  router.handleKeyDown({ code: 'KeyI', key: 'i', repeat: false });
  router.handleKeyDown({ code: 'KeyI', key: 'i', repeat: true });
  router.handleKeyDown({ code: 'KeyI', key: 'i', repeat: true });
  assert.equal(inventoryPresses, 1, 'keydown.repeat must never repeat-trigger toggle actions');

  router.handleKeyDown({ code: 'KeyW', key: 'w', repeat: false });
  router.handleKeyDown({ code: 'KeyW', key: 'w', repeat: true });
  assert.equal(moveEvents, 2, 'Continuous movement may emit held updates on repeat');

  router.dispose();
});

test('T(02-01)-8: Single authoritative DOM listener hub, pointer drag/zoom & zero leaked listeners on dispose', () => {
  const win = createMockEventTarget();
  const doc = createMockEventTarget({ hidden: false, visibilityState: 'visible', activeElement: null });
  const viewport = createMockEventTarget();

  const router = createInputRouter({
    windowTarget: win,
    documentTarget: doc,
    viewportElement: viewport,
    dragThresholdPx: 5,
  });

  // Exactly 1 listener per managed event on each target
  assert.equal(win.getListenerCount('keydown'), 1);
  assert.equal(win.getListenerCount('keyup'), 1);
  assert.equal(win.getListenerCount('blur'), 1);
  assert.equal(doc.getListenerCount('visibilitychange'), 1);
  assert.equal(viewport.getListenerCount('pointerdown'), 1);
  assert.equal(viewport.getListenerCount('pointermove'), 1);
  assert.equal(viewport.getListenerCount('wheel'), 1);

  const actions = [];
  router.stack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    handle(action) {
      actions.push(action);
      return true;
    },
  });

  // Right-drag camera orbit
  viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 1, clientX: 200, clientY: 200 });
  viewport.dispatchEvent('pointermove', { clientX: 215, clientY: 205 });
  const sharedUpEvt = {
    type: 'pointerup',
    button: 2,
    pointerId: 1,
    clientX: 215,
    clientY: 205,
    preventDefault() {},
  };
  // Simulate event bubbling from viewport -> window (must deduplicate!)
  for (const entry of viewport._listeners.get('pointerup')) entry.fn(sharedUpEvt);
  for (const entry of win._listeners.get('pointerup')) entry.fn(sharedUpEvt);

  const orbitActions = actions.filter((a) => a.id === INPUT_ACTIONS.CAMERA_ORBIT_DRAG);
  assert.equal(orbitActions.length, 3); // pressed, held (drag), released (deduplicated!)
  assert.equal(orbitActions[0].phase, 'pressed');
  assert.equal(orbitActions[1].phase, 'held');
  assert.equal(orbitActions[1].axisX, 15);
  assert.equal(orbitActions[1].axisY, 5);
  assert.equal(orbitActions[2].phase, 'released');
  assert.equal(router.wasPointerDrag(2), true);

  // Wheel zoom in exploration -> handled + preventDefault
  const wheelEvt = viewport.dispatchEvent('wheel', { deltaY: 100, deltaMode: 0, clientX: 215, clientY: 205 });
  assert.equal(wheelEvt.defaultPrevented, true);
  assert.equal(actions.at(-1).id, INPUT_ACTIONS.CAMERA_ZOOM);
  assert.equal(actions.at(-1).value, 100);

  // Wheel zoom while ModalUI is open -> blocked (never reaches exploration, never prevents modal scroll)
  const beforeModalCount = actions.length;
  const modalTok = router.stack.push({
    id: 'modal_bag',
    priority: InputContextPriority.MODAL_UI,
    blocking: true,
    handle: () => false,
  });
  const modalWheelEvt = viewport.dispatchEvent('wheel', { deltaY: 120, deltaMode: 0 });
  assert.equal(actions.length, beforeModalCount, 'Wheel event must not leak to world during ModalUI');
  assert.equal(modalWheelEvt.defaultPrevented, false, 'Unconsumed modal wheel must allow native modal scrolling');
  modalTok.release();

  // Dispose must remove 100% of listeners from window, document, and viewport
  router.dispose();
  assert.equal(win.getListenerCount(), 0);
  assert.equal(doc.getListenerCount(), 0);
  assert.equal(viewport.getListenerCount(), 0);
  assert.equal(router.disposed, true);
});

test('T(02-01)-9: GamepadAdapter radial deadzone, camera-relative projection, edge buttons, D-Pad repeat & remapping', () => {
  // 1. Radial deadzone math (default 0.16)
  const inside = applyRadialDeadzone(0.11, -0.11, DEFAULT_LEFT_STICK_DEADZONE); // hypot ~ 0.1555 <= 0.16
  assert.equal(inside.active, false);
  assert.equal(inside.x, 0);
  assert.equal(inside.y, 0);
  assert.equal(inside.magnitude, 0);

  const edge = applyRadialDeadzone(0.16, 0, DEFAULT_LEFT_STICK_DEADZONE);
  assert.equal(edge.active, false);

  const outside = applyRadialDeadzone(0.57, 0, DEFAULT_LEFT_STICK_DEADZONE, 0.98);
  assert.equal(outside.active, true);
  assert.ok(Math.abs(outside.x - 0.5) < 1e-6);
  assert.equal(outside.y, 0);

  const fullDiag = applyRadialDeadzone(1, 1, DEFAULT_LEFT_STICK_DEADZONE, 0.98);
  assert.equal(fullDiag.active, true);
  assert.ok(Math.abs(Math.hypot(fullDiag.x, fullDiag.y) - 1) < 1e-6);

  // 2. Camera-relative stick projection (Three.js +Y up right-handed)
  // Camera facing -Z (yaw = 0): pushing stick UP (y=-1) moves -Z; pushing RIGHT (x=+1) moves +X
  const fwdNegZ = computeCameraForwardFromYaw(0);
  const moveFwd = projectStickToCameraWorldVector(0, -1, fwdNegZ);
  assert.ok(Math.abs(moveFwd.x - 0) < 1e-6);
  assert.ok(Math.abs(moveFwd.z - -1) < 1e-6);

  const moveRight = projectStickToCameraWorldVector(1, 0, fwdNegZ);
  assert.ok(Math.abs(moveRight.x - 1) < 1e-6);
  assert.ok(Math.abs(moveRight.z - 0) < 1e-6);

  // Camera facing +X: pushing UP moves +X, pushing RIGHT moves +Z
  const moveFwdPosX = projectStickToCameraWorldVector(0, -1, { x: 1, z: 0 });
  assert.ok(Math.abs(moveFwdPosX.x - 1) < 1e-6);
  assert.ok(Math.abs(moveFwdPosX.z - 0) < 1e-6);

  const moveRightPosX = projectStickToCameraWorldVector(1, 0, { x: 1, z: 0 });
  assert.ok(Math.abs(moveRightPosX.x - 0) < 1e-6);
  assert.ok(Math.abs(moveRightPosX.z - 1) < 1e-6);

  // Near-vertical top-down camera look vector (0, -1, 0) -> horizontal projection is (0, 0) -> uses fallback cleanly!
  const fallbackVec = projectStickToCameraWorldVector(0, -1, { x: 0, z: 0 }, {
    fallbackForwardXZ: { x: 0, z: -1 },
  });
  assert.equal(fallbackVec.usedFallback, true);
  assert.ok(Math.abs(fallbackVec.z - -1) < 1e-6);

  // 3. Full GamepadAdapter routed through InputRouter & InputContextStack
  let pad = createMockGamepad({ axes: [0.05, -0.05, 0, 0], pressedButtons: [] });
  let fakeNow = 1000;
  const router = createInputRouter({
    now: () => fakeNow,
    gamepadOptions: {
      getGamepads: () => [pad],
      getCameraForwardXZ: () => ({ x: 0, z: -1 }),
    },
  });

  const received = [];
  router.stack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    handle(action) {
      received.push(action);
      return true;
    },
  });

  // Drift inside deadzone produces 0 actions
  router.pollGamepad(1 / 60);
  assert.equal(received.length, 0);

  // Push stick outside deadzone + press South button (A -> interact)
  fakeNow = 1016;
  pad = createMockGamepad({ axes: [0, -0.8, 0, 0], pressedButtons: [STANDARD_GAMEPAD_BUTTONS.SOUTH] });
  router.pollGamepad(1 / 60);
  assert.equal(received.length, 2);
  assert.equal(received[0].id, INPUT_ACTIONS.MOVE_AXIS);
  assert.equal(received[0].phase, 'pressed');
  assert.ok(received[0].axisY > 0.7);
  assert.equal(received[1].id, INPUT_ACTIONS.INTERACT);
  assert.equal(received[1].phase, 'pressed');
  assert.equal(received[1].device, 'gamepad');

  // Camera-relative world move vector matches forward (-Z)
  const worldVec = router.gamepad.getCameraRelativeMoveVector();
  assert.ok(worldVec.z < -0.7);

  // Holding South button on next poll must NOT re-fire pressed (strict edge-trigger!)
  received.length = 0;
  fakeNow = 1032;
  router.pollGamepad(1 / 60);
  assert.equal(received.filter((a) => a.id === INPUT_ACTIONS.INTERACT).length, 0);
  assert.equal(received[0].id, INPUT_ACTIONS.MOVE_AXIS);
  assert.equal(received[0].phase, 'held');

  // Releasing South + returning stick to deadzone emits clean released edges
  received.length = 0;
  fakeNow = 1048;
  pad = createMockGamepad({ axes: [0, 0, 0, 0], pressedButtons: [] });
  router.pollGamepad(1 / 60);
  assert.deepEqual(
    received.map((a) => `${a.id}:${a.phase}`),
    [`${INPUT_ACTIONS.MOVE_AXIS}:released`, `${INPUT_ACTIONS.INTERACT}:released`]
  );

  // 4. Deterministic D-Pad repeat timing (initialDelay = 0.34s, repeatInterval = 0.11s)
  received.length = 0;
  pad = createMockGamepad({ pressedButtons: [STANDARD_GAMEPAD_BUTTONS.DPAD_DOWN] });
  router.pollGamepad(0.016, 2000); // initial press
  assert.equal(received.length, 1);
  assert.equal(received[0].id, INPUT_ACTIONS.DPAD_DOWN);
  assert.equal(received[0].repeat, false);

  // Hold for 0.33s (just shy of 0.34s) -> 0 repeats
  received.length = 0;
  router.pollGamepad(0.20, 2200);
  router.pollGamepad(0.13, 2330);
  assert.equal(received.length, 0);

  // Step 0.02s -> crosses 0.34s threshold (residual 0.01s) -> 1st repeat!
  router.pollGamepad(0.02, 2350);
  assert.equal(received.length, 1);
  assert.equal(received[0].id, INPUT_ACTIONS.DPAD_DOWN);
  assert.equal(received[0].repeat, true);

  // Step 0.10s (0.01 + 0.10 = 0.11s) -> 2nd repeat!
  received.length = 0;
  router.pollGamepad(0.10, 2450);
  assert.equal(received.length, 1);
  assert.equal(received[0].repeat, true);

  // Verify default constants
  assert.equal(DEFAULT_DPAD_INITIAL_DELAY_SEC, 0.34);
  assert.equal(DEFAULT_DPAD_REPEAT_INTERVAL_SEC, 0.11);

  // Release D-Pad
  received.length = 0;
  pad = createMockGamepad({ pressedButtons: [] });
  router.pollGamepad(0.016, 2466);
  assert.equal(received.length, 1);
  assert.equal(received[0].phase, 'released');

  // 5. Gamepad button remapping
  received.length = 0;
  assert.equal(router.gamepad.rebindButton(STANDARD_GAMEPAD_BUTTONS.WEST, INPUT_ACTIONS.QUICK_SAVE), true);
  pad = createMockGamepad({ pressedButtons: [STANDARD_GAMEPAD_BUTTONS.WEST] });
  router.pollGamepad(0.016, 3000);
  assert.equal(received.length, 1);
  assert.equal(received[0].id, INPUT_ACTIONS.QUICK_SAVE);
  assert.equal(received[0].phase, 'pressed');

  // 6. Disconnect clears held state cleanly
  let lastConn = null;
  const gpStandalone = createGamepadAdapter({
    onConnectionChange: (info) => {
      lastConn = info;
    },
  });
  gpStandalone.handleConnected({ index: 0, id: 'DualSense Wireless Controller' });
  assert.equal(lastConn.connected, true);
  assert.equal(lastConn.profile, 'dualsense');
  gpStandalone.handleDisconnected({ index: 0, id: 'DualSense Wireless Controller' });
  assert.equal(lastConn.connected, false);
  gpStandalone.dispose();

  router.dispose();
});

test('T(02-01)-10: Per-key owning-context isolation, modal-input Escape/IME semantics & gameplay tier transitions', () => {
  const win = createMockEventTarget();
  const doc = createMockEventTarget({ hidden: false, visibilityState: 'visible', activeElement: null });
  const viewport = createMockEventTarget();
  const router = createInputRouter({
    windowTarget: win,
    documentTarget: doc,
    viewportElement: viewport,
  });

  const explorationEvents = [];
  const combatEvents = [];
  const targetingEvents = [];

  router.stack.push({
    id: 'exploration',
    priority: InputContextPriority.EXPLORATION,
    blocking: false,
    handle(action) {
      explorationEvents.push(`${action.id}:${action.phase}`);
      return true;
    },
  });

  // 1. Escape inside <input> when ModalUI IS open closes ModalUI with 0 world leaks,
  //    but during IME composition even Escape does NOT close ModalUI.
  let modalClosed = false;
  let modalTok = null;
  modalTok = router.stack.push({
    id: 'modal_search',
    priority: InputContextPriority.MODAL_UI,
    blocking: true,
    handle(action) {
      if (action.id === INPUT_ACTIONS.CANCEL_OR_MENU && action.phase === 'pressed') {
        modalClosed = true;
        modalTok.release();
        return true;
      }
      return false;
    },
  });

  const inputEl = { tagName: 'INPUT', type: 'text' };
  doc.activeElement = inputEl;

  // During IME composition: Escape must NOT close the modal or leak to world
  doc.dispatchEvent('compositionstart');
  win.dispatchEvent('keydown', { code: 'Escape', key: 'Escape', target: inputEl });
  assert.equal(modalClosed, false);
  assert.equal(explorationEvents.length, 0);
  doc.dispatchEvent('compositionend');

  // After IME composition ends: Escape closes ModalUI, and subsequent keyup does NOT leak to Exploration
  win.dispatchEvent('keydown', { code: 'Escape', key: 'Escape', target: inputEl });
  assert.equal(modalClosed, true);
  win.dispatchEvent('keyup', { code: 'Escape', key: 'Escape', target: inputEl });
  assert.equal(explorationEvents.length, 0);
  doc.activeElement = null;

  // 2. Key held inside an upper context that pops mid-hold must NEVER leak keyup into Exploration
  let shipTok = null;
  shipTok = router.stack.push({
    id: 'vehicle_ship',
    priority: InputContextPriority.VEHICLE_SHIP,
    blocking: true,
    handle(action) {
      return action.id === INPUT_ACTIONS.MOVE_FORWARD;
    },
  });
  win.dispatchEvent('keydown', { code: 'KeyW', key: 'w' });
  assert.equal(router.isKeyHeld('KeyW'), true);
  assert.equal(explorationEvents.length, 0);
  shipTok.release();
  // KeyW release after leaving ship must NOT leak move_forward:released to Exploration
  win.dispatchEvent('keyup', { code: 'KeyW', key: 'w' });
  assert.equal(explorationEvents.length, 0);

  // 3. CombatTargeting (800) > Combat (750) > Exploration (100) blocking cascade
  const combatTok = router.stack.push({
    id: 'combat',
    priority: InputContextPriority.COMBAT,
    blocking: true,
    handle(action) {
      combatEvents.push(`${action.id}:${action.phase}`);
      return true;
    },
  });
  const targetingTok = router.stack.push({
    id: 'combat_targeting',
    priority: InputContextPriority.COMBAT_TARGETING,
    blocking: true,
    handle(action) {
      targetingEvents.push(`${action.id}:${action.phase}`);
      return action.id === INPUT_ACTIONS.PRIMARY_CLICK || action.id === INPUT_ACTIONS.CANCEL_OR_MENU;
    },
  });

  // In CombatTargeting: W is blocked from BOTH Combat and Exploration
  win.dispatchEvent('keydown', { code: 'KeyW', key: 'w' });
  assert.equal(targetingEvents.at(-1), `${INPUT_ACTIONS.MOVE_FORWARD}:pressed`);
  assert.equal(combatEvents.length, 0);
  assert.equal(explorationEvents.length, 0);

  // Cancel targeting -> control returns strictly to Combat (still blocking Exploration)
  targetingTok.release();
  win.dispatchEvent('keydown', { code: 'Digit1', key: '1' });
  assert.deepEqual(combatEvents, [`${INPUT_ACTIONS.ACTION_BAR_1}:pressed`]);
  assert.equal(explorationEvents.length, 0);

  // End combat -> control returns cleanly to Exploration
  combatTok.release();
  win.dispatchEvent('keydown', { code: 'KeyF', key: 'f' });
  assert.deepEqual(explorationEvents, [`${INPUT_ACTIONS.INTERACT}:pressed`]);

  router.dispose();
});

