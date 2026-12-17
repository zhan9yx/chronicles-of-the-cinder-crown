/**
 * @file tests/turn23-encounter-hud.test.js
 * Turn 23 WP-23W verification suite for EncounterActionView and
 * DiegeticHudController.bindEncounterControls(controls | null).
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createEncounterControls } from '../src/app/EncounterControls.js';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { InputContextPriority, InputContextStack } from '../src/input/InputContextStack.js';
import { createFiveStateInputRouter } from '../src/input/InputRouter.js';
import { FocusManager } from '../src/ui/runtime/FocusManager.js';
import { createHeadlessUiDom, HeadlessElement } from '../src/ui/runtime/HeadlessDom.js';
import { ModalManager } from '../src/ui/runtime/ModalManager.js';
import * as EncounterViewModule from '../src/ui/hud/EncounterActionView.js';
import { createEncounterActionView } from '../src/ui/hud/EncounterActionView.js';
import * as HudModule from '../src/ui/DiegeticHudController.js';
import { DiegeticHudController } from '../src/ui/DiegeticHudController.js';
import { auditUiJsContent } from '../scripts/engineering/check-astra-standards.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function makeState(overrides = {}) {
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
    capabilities: {
      parts: true,
      combo: false,
      move: true,
      realtime: true,
      switchMode: true,
      onlineRealtime: false,
    },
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
        targeting: { kind: 'enemy', shape: 'single', rangeM: 3, allowPart: true },
      },
      {
        skillId: 'frost_lance',
        actionId: 'frost_lance',
        name: '寒霜枪',
        domain: 'element',
        cost: 'action',
        cooldownRounds: 2,
        targeting: { kind: 'enemy', shape: 'single', rangeM: 12 },
      },
      {
        skillId: 'pinpoint',
        actionId: 'pinpoint',
        name: '破甲刺',
        domain: 'martial',
        cost: 'action',
        targeting: { kind: 'enemy', shape: 'single', rangeM: 5, allowPart: true, requiresPart: true },
      },
      {
        skillId: 'stride',
        actionId: 'move',
        name: '移动',
        domain: 'move',
        cost: 'movement',
        isMove: true,
      },
      {
        skillId: 'ward_self',
        actionId: 'act_dodge',
        name: '架势防御',
        domain: 'defense',
        cost: 'action',
        targeting: { kind: 'self', shape: 'single' },
      },
    ],
    ready: {
      opening: true,
      frost_lance: true,
      pinpoint: true,
      stride: true,
      ward_self: true,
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
          { partId: 'head', name: '头部', broken: false, exposed: true, hp: 10, maxHp: 10 },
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
        parts: [{ partId: 'shield', name: '圆盾', broken: false }],
      },
    ],
    walkablePoints: [
      { pointId: 'pt_a', x: 1, y: 0, z: 1, walkable: true, reachable: true, cost: 1.4 },
      { pointId: 'pt_b', x: 2, y: 0, z: 0, walkable: true, reachable: true, cost: 2.0 },
      { pointId: 'pt_blocked', x: 3, y: 0, z: 0, walkable: false, reachable: true, cost: 3.0 },
      { pointId: 'pt_far', x: 20, y: 0, z: 0, walkable: true, reachable: false, cost: 20.0 },
    ],
    queue: [],
    ...overrides,
  };
}

function makeControlsHarness(initialOverrides = {}, extraOpts = {}) {
  let state = makeState(initialOverrides);
  let seq = 0;
  let disposeCalls = 0;
  const submitted = [];
  const moved = [];
  const switched = [];

  const raw = createEncounterControls({
    read: () => state,
    submit: (cmd) => {
      submitted.push(cmd);
      return { ok: true, value: { commandId: cmd.commandId ?? `cmd_${seq}` } };
    },
    move: (cmd) => {
      moved.push(cmd);
      return { ok: true, commandId: cmd.commandId ?? `move_${seq}` };
    },
    switchMode: (mode) => {
      switched.push(mode);
      state.mode = mode;
      return true;
    },
    nextId: () => `cmd_${++seq}`,
    ...extraOpts,
  });

  const controls = Object.freeze({
    snapshot: raw.snapshot,
    selectSkill: raw.selectSkill,
    target: raw.target,
    confirm: raw.confirm,
    cancel: raw.cancel,
    changeMode: raw.changeMode,
    dispose: () => {
      disposeCalls += 1;
      return raw.dispose();
    },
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
    getDisposeCalls: () => disposeCalls,
  };
}

function countElementListeners(el) {
  let total = 0;
  for (const set of el._listeners.values()) total += set.size;
  return total;
}

function makeKeyEvent(props = {}) {
  const evt = {
    type: 'keydown',
    key: '',
    code: '',
    shiftKey: false,
    ctrlKey: false,
    altKey: false,
    metaKey: false,
    repeat: false,
    isComposing: false,
    keyCode: 0,
    defaultPrevented: false,
    propagationStopped: false,
    preventDefault() {
      evt.defaultPrevented = true;
    },
    stopPropagation() {
      evt.propagationStopped = true;
    },
    ...props,
  };
  return evt;
}

function installShellHeadlessDom() {
  const doc = createHeadlessUiDom();
  const windowListeners = new Map();
  const innerHtmlDesc = Object.getOwnPropertyDescriptor(HeadlessElement.prototype, 'innerHTML');

  // Lightweight hook-tag parser used only when buildGameDomShell assigns uiLayer.innerHTML.
  class ShellElement extends HeadlessElement {
    get innerHTML() {
      return innerHtmlDesc.get.call(this);
    }
    set innerHTML(val) {
      innerHtmlDesc.set.call(this, val);
      const str = String(val ?? '');
      if (this.id === 'crpg-ui-layer' && str.includes('data-hook=')) {
        const tagRe = /<([a-zA-Z0-9]+)\b([^>]*\bdata-hook="([^"]+)"[^>]*)>/g;
        let m;
        while ((m = tagRe.exec(str)) !== null) {
          const el = new ShellElement(m[1], this.ownerDocument);
          const attrs = m[2];
          const attrRe = /([a-zA-Z0-9_:-]+)(?:="([^"]*)")?/g;
          let am;
          while ((am = attrRe.exec(attrs)) !== null) {
            el.setAttribute(am[1], am[2] ?? '');
          }
          this.appendChild(el);
        }
      }
    }
  }

  doc.createElement = (tag) => new ShellElement(tag, doc);
  doc.documentElement = new ShellElement('HTML', doc);
  doc.head = new ShellElement('HEAD', doc);
  doc.body = new ShellElement('BODY', doc);
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);
  doc.activeElement = doc.body;
  doc.resetMutationStats();

  const win = {
    innerWidth: 1280,
    innerHeight: 800,
    document: doc,
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      windowListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      windowListeners.get(type)?.delete(fn);
    },
    dispatchEvent(evt) {
      for (const fn of [...(windowListeners.get(evt?.type) || [])]) fn(evt);
    },
    getListenerCount(type) {
      if (type !== undefined) return windowListeners.get(type)?.size || 0;
      let total = 0;
      for (const set of windowListeners.values()) total += set.size;
      return total;
    },
    getComputedStyle() {
      return { display: 'block', visibility: 'visible' };
    },
  };

  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  const prevHtmlEl = globalThis.HTMLElement;
  globalThis.document = doc;
  globalThis.window = win;
  globalThis.HTMLElement = ShellElement;

  return {
    doc,
    win,
    restore() {
      if (prevDoc === undefined) delete globalThis.document;
      else globalThis.document = prevDoc;
      if (prevWin === undefined) delete globalThis.window;
      else globalThis.window = prevWin;
      if (prevHtmlEl === undefined) delete globalThis.HTMLElement;
      else globalThis.HTMLElement = prevHtmlEl;
    },
  };
}

test('1. Export surface, zero clocks/timers/global listeners, and hygiene redlines', () => {
  assert.deepEqual(Object.keys(EncounterViewModule), ['createEncounterActionView']);
  assert.equal(typeof HudModule.DiegeticHudController.prototype.bindEncounterControls, 'function');
  assert.equal(typeof HudModule.DiegeticHudController.prototype.refreshEncounterControls, 'function');

  const viewSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/hud/EncounterActionView.js'), 'utf8');
  const viewCodeOnly = viewSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  assert.equal(/\bsetInterval\b|\bsetTimeout\b|\brequestAnimationFrame\b|\bWorldClock\b/.test(viewCodeOnly), false);
  assert.equal(/\bwindow\.addEventListener\b|\bdocument\.addEventListener\b/.test(viewCodeOnly), false);
  assert.equal(/\.innerHTML\b/.test(viewCodeOnly), false);
  assert.deepEqual(auditUiJsContent(viewSrc, 'src/ui/hud/EncounterActionView.js'), []);

  const hudSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/DiegeticHudController.js'), 'utf8');
  const testSrc = fs.readFileSync(__filename, 'utf8');
  for (const [label, src] of [
    ['EncounterActionView.js', viewSrc],
    ['DiegeticHudController.js', hudSrc],
    ['turn23-encounter-hud.test.js', testSrc],
  ]) {
    const res = validateTextHygiene(src, label);
    assert.equal(res.ok, true, `${label} failed text hygiene: ${JSON.stringify(res.errors)}`);
    assert.equal(/\s\u00b7|\u00b7\s/.test(src), false, `${label} contains spaced middle-dot`);
  }
});

test('2. HeadlessDom zero-rebuild & zero DOM mutations on unchanged refresh and frameId tick', () => {
  const doc = createHeadlessUiDom();
  const container = doc.createElement('div');
  doc.body.appendChild(container);
  const harness = makeControlsHarness();

  const view = createEncounterActionView({
    controls: harness.controls,
    container,
    documentRef: doc,
  });

  assert.equal(doc.mutationStats.innerHTMLAssignments, 0);
  const skillBtnBefore = view.element.querySelector('[data-skill-id="opening"]');
  const targetBtnBefore = view.element.querySelector('[data-target-id="goblin_1"]');
  const partBtnBefore = view.element.querySelector('[data-part-id="head"]');
  const confirmBtnBefore = view.element.querySelector('[data-encounter-action="confirm"]');
  const modeBtnBefore = view.element.querySelector('[data-mode="REALTIME"]');
  assert.ok(skillBtnBefore && targetBtnBefore && partBtnBefore && confirmBtnBefore && modeBtnBefore);

  doc.resetMutationStats();
  harness.getState().frameId = 11;
  harness.getState().simMs = 1016;
  view.refresh();
  view.refresh();

  assert.equal(doc.getTotalMutations(), 0, `Expected 0 mutations, got ${JSON.stringify(doc.mutationStats)}`);
  assert.equal(doc.mutationStats.innerHTMLAssignments, 0);
  assert.equal(view.element.querySelector('[data-skill-id="opening"]'), skillBtnBefore);
  assert.equal(view.element.querySelector('[data-target-id="goblin_1"]'), targetBtnBefore);
  assert.equal(view.element.querySelector('[data-part-id="head"]'), partBtnBefore);
  assert.equal(view.element.querySelector('[data-encounter-action="confirm"]'), confirmBtnBefore);
  assert.equal(view.element.querySelector('[data-mode="REALTIME"]'), modeBtnBefore);

  // Changing only cooldown mutates text/attrs without recreating nodes (childListMutations === 0).
  doc.resetMutationStats();
  harness.getState().skills[1].cooldownRounds = 1;
  view.refresh();
  assert.equal(doc.mutationStats.childListMutations, 0);
  assert.equal(doc.mutationStats.innerHTMLAssignments, 0);
  assert.equal(doc.mutationStats.textMutations > 0, true);
  assert.equal(
    view.element.querySelector('[data-skill-id="frost_lance"] [data-encounter-role="cooldown"]').textContent,
    '冷却 1回合'
  );

  // Cooldown in milliseconds formatting.
  harness.getState().skills[1].cooldownRounds = 0;
  harness.getState().skills[1].cooldownMs = 1450;
  view.refresh();
  assert.equal(
    view.element.querySelector('[data-skill-id="frost_lance"] [data-encounter-role="cooldown"]').textContent,
    '冷却 1.5秒'
  );

  view.dispose();
  assert.equal(harness.getDisposeCalls(), 0);
});

test('3. Displays cooldown, unavailable reasons, pause badges, parts unsupported, and queue/outcome', () => {
  const doc = createHeadlessUiDom();
  const container = doc.createElement('div');
  doc.body.appendChild(container);
  const harness = makeControlsHarness({
    mode: 'ACTIVE_PAUSE',
    capabilities: { parts: false, combo: false, move: true, realtime: true, switchMode: true, onlineRealtime: false },
    queue: [{ commandId: 'q_1', actorId: 'hero_1', skillId: 'opening', phase: 'queued' }],
  });

  const view = createEncounterActionView({ controls: harness.controls, container, documentRef: doc });
  const root = view.element;

  const pauseEl = root.querySelector('[data-encounter-field="pause"]');
  assert.equal(pauseEl.hidden, false);
  assert.equal(pauseEl.textContent, '战术暂停');

  const frostBtn = root.querySelector('[data-skill-id="frost_lance"]');
  assert.equal(frostBtn.disabled, true);
  assert.equal(frostBtn.getAttribute('aria-disabled'), 'true');
  assert.equal(frostBtn.getAttribute('data-reason'), 'cooldown');
  assert.equal(frostBtn.querySelector('[data-encounter-role="cooldown"]').textContent, '冷却 2回合');
  assert.equal(frostBtn.querySelector('[data-encounter-role="reason"]').textContent, '技能仍在冷却中。');

  const headPartBtn = root.querySelector('[data-part-id="head"]');
  assert.equal(headPartBtn.disabled, true);
  assert.equal(headPartBtn.getAttribute('data-reason'), 'parts_unsupported');
  assert.equal(root.getAttribute('data-parts-supported'), 'false');

  const queueCount = root.querySelector('[data-encounter-field="queueCount"]');
  assert.equal(queueCount.hidden, false);
  assert.equal(queueCount.textContent, '排队 1');
  const queueItems = root.querySelectorAll('[data-encounter-queue-item="true"]');
  assert.equal(queueItems.length, 1);
  assert.match(queueItems[0].textContent, /先锋.*起手斩.*排队中/);

  // Queue an action during ACTIVE_PAUSE and verify outcome banner + resume via Shift+P.
  root.querySelector('[data-skill-id="opening"]').dispatchEvent({ type: 'click' });
  root.querySelector('[data-target-id="goblin_1"]').dispatchEvent({ type: 'click' });
  // Attempting to select a part while capabilities.parts === false must reject, never downgrade.
  const prevTargetId = harness.controls.snapshot().draft.targetId;
  view.handleKeyDown(makeKeyEvent({ key: ']', code: 'BracketRight' }));
  assert.equal(root.querySelector('[data-encounter-field="rejection"]').getAttribute('data-rejection-reason'), 'parts_unsupported');
  assert.equal(harness.controls.snapshot().draft.partId, null);
  assert.equal(harness.controls.snapshot().draft.targetId, prevTargetId);

  root.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });
  assert.equal(harness.submitted.length, 1);
  assert.equal(harness.submitted[0].skillId, 'opening');
  assert.equal(harness.submitted[0].partId, undefined);
  assert.equal(root.querySelector('[data-encounter-field="outcome"]').textContent, '已提交 起手斩');
  assert.equal(root.querySelector('[data-encounter-field="rejection"]').hidden, true);

  assert.equal(view.handleKeyDown(makeKeyEvent({ key: 'P', code: 'KeyP', shiftKey: true })), true);
  assert.equal(harness.getState().mode, 'REALTIME');
  assert.equal(root.querySelector('[data-encounter-field="pause"]').hidden, true);

  // External pause blocks input.
  harness.getState().paused = true;
  view.refresh();
  assert.equal(root.querySelector('[data-encounter-field="pause"]').textContent, '已暂停');
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' })), false);
  assert.equal(harness.submitted.length, 1);

  view.dispose();
});

test('4. Pointer and keyboard equivalence for skill, target, part, required-part, move, and cancel', () => {
  // 4a. Pointer path
  const docPtr = createHeadlessUiDom();
  const cPtr = docPtr.createElement('div');
  docPtr.body.appendChild(cPtr);
  const hPtr = makeControlsHarness();
  const vPtr = createEncounterActionView({ controls: hPtr.controls, container: cPtr, documentRef: docPtr });

  vPtr.element.querySelector('[data-skill-id="opening"]').dispatchEvent({ type: 'click' });
  vPtr.element.querySelector('[data-target-id="goblin_1"]').dispatchEvent({ type: 'click' });
  vPtr.element.querySelector('[data-part-id="head"]').dispatchEvent({ type: 'click' });
  assert.match(vPtr.element.querySelector('[data-encounter-field="currentTarget"]').textContent, /荒原掠夺者.*头部/);
  vPtr.element.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });

  // 4b. Keyboard path
  const docKb = createHeadlessUiDom();
  const cKb = docKb.createElement('div');
  docKb.body.appendChild(cKb);
  const hKb = makeControlsHarness();
  const vKb = createEncounterActionView({ controls: hKb.controls, container: cKb, documentRef: docKb });

  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' })), true);
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: 'Tab', code: 'Tab' })), true);
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: ']', code: 'BracketRight' })), true);
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: 'Enter', code: 'Enter' })), true);

  assert.equal(hPtr.submitted.length, 1);
  assert.equal(hKb.submitted.length, 1);
  assert.deepEqual(hKb.submitted[0], hPtr.submitted[0]);
  assert.equal(hKb.submitted[0].skillId, 'opening');
  assert.equal(hKb.submitted[0].targetId, 'goblin_1');
  assert.equal(hKb.submitted[0].partId, 'head');

  // 4c. Required-part skill & skipping broken part
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: '3', code: 'Digit3' })), true);
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: 'Tab', code: 'Tab' })), true);
  assert.equal(vKb.element.querySelector('[data-encounter-field="rejection"]').getAttribute('data-rejection-reason'), 'part_required');
  assert.equal(vKb.element.querySelector('[data-part-id="tail"]').disabled, true);
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: ']', code: 'BracketRight' })), true);
  assert.equal(hKb.controls.snapshot().draft.partId, 'head');
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: ']', code: 'BracketRight' })), true);
  assert.equal(hKb.controls.snapshot().draft.partId, 'wing');
  // Wraps back to head, skipping broken tail.
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: ']', code: 'BracketRight' })), true);
  assert.equal(hKb.controls.snapshot().draft.partId, 'head');
  // Shift+Tab cycles target backwards to goblin_2.
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: 'Tab', code: 'Tab', shiftKey: true })), true);
  assert.equal(vKb.element.querySelector('[data-part-id="shield"]')?.disabled, false);

  // Cancel via Escape returns draft to idle.
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: 'Escape', code: 'Escape' })), true);
  assert.equal(hKb.controls.snapshot().draft.status, 'idle');
  // Escape while idle returns false (does not steal pause menu).
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: 'Escape', code: 'Escape' })), false);

  // 4d. Move skill pointer vs keyboard equivalence
  vPtr.element.querySelector('[data-skill-id="stride"]').dispatchEvent({ type: 'click' });
  assert.equal(vPtr.element.querySelector('[data-point-id="pt_blocked"]').disabled, true);
  assert.equal(vPtr.element.querySelector('[data-point-id="pt_far"]').disabled, true);
  vPtr.element.querySelector('[data-point-id="pt_a"]').dispatchEvent({ type: 'click' });
  vPtr.element.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });

  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: '4', code: 'Digit4' })), true);
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: 'Tab', code: 'Tab' })), true);
  assert.equal(vKb.handleKeyDown(makeKeyEvent({ key: 'Enter', code: 'Enter' })), true);

  assert.equal(hPtr.moved.length, 1);
  assert.equal(hKb.moved.length, 1);
  assert.equal(hPtr.moved[0].pointId, 'pt_a');
  assert.equal(hKb.moved[0].pointId, 'pt_a');
  assert.deepEqual(hKb.moved[0].targetPoint, hPtr.moved[0].targetPoint);

  vPtr.dispose();
  vKb.dispose();
});

test('5. Modal, FocusManager, InputContextStack, text input, drag, and shortcut isolation', () => {
  const doc = createHeadlessUiDom();
  const worldRoot = doc.createElement('div');
  const container = doc.createElement('div');
  worldRoot.appendChild(container);
  doc.body.appendChild(worldRoot);

  const focusManager = new FocusManager({ documentRef: doc });
  const inputStack = new InputContextStack();
  const modalManager = new ModalManager({
    documentRef: doc,
    worldRoot,
    focusManager,
    inputRouter: inputStack,
  });
  const harness = makeControlsHarness();
  const view = createEncounterActionView({
    controls: harness.controls,
    container,
    documentRef: doc,
    focusManager,
    modalManager,
    inputStack,
  });

  // Select skill + target + part via keyboard (focus lands on head button).
  assert.equal(inputStack.size, 1);
  assert.equal(inputStack.getTopContext().priority, InputContextPriority.COMBAT);
  view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' }));
  assert.equal(inputStack.size, 1);
  assert.equal(inputStack.getTopContext().priority, InputContextPriority.COMBAT_TARGETING);
  view.handleKeyDown(makeKeyEvent({ key: 'Tab', code: 'Tab' }));
  view.handleKeyDown(makeKeyEvent({ key: ']', code: 'BracketRight' }));
  const headBtn = view.element.querySelector('[data-part-id="head"]');
  assert.equal(doc.activeElement, headBtn);

  // Open modal -> confirm key MUST NOT leak into combat (via stack, direct keydown, or click).
  const modalContent = doc.createElement('div');
  const modalConfirmBtn = doc.createElement('button');
  modalConfirmBtn.textContent = '弹窗确认';
  modalContent.appendChild(modalConfirmBtn);
  const handle = modalManager.open({
    id: 'confirm_menu',
    owner: 'test',
    ariaLabel: '测试弹窗',
    element: modalContent,
  });
  assert.equal(doc.activeElement, modalConfirmBtn);
  assert.equal(worldRoot.inert, true);

  inputStack.dispatch({ id: 'confirm', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 1 });
  inputStack.dispatch({ id: 'end_turn', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 2 });
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: 'Enter', code: 'Enter' })), false);
  view.element.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });
  assert.equal(harness.submitted.length, 0);

  // Close modal -> FocusManager restores exact head button DOM node; Enter now confirms once.
  handle.close('cancelled');
  assert.equal(doc.activeElement, headBtn);
  assert.equal(worldRoot.inert, false);
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: 'Enter', code: 'Enter' })), true);
  assert.equal(harness.submitted.length, 1);

  // Text input isolation (<input>, <textarea>, contenteditable).
  const inputEl = doc.createElement('input');
  doc.body.appendChild(inputEl);
  inputEl.focus();
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1', target: inputEl })), false);
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: 'Y', code: 'KeyY', shiftKey: true, target: inputEl })), false);
  assert.equal(view.handleAction({ id: 'action_bar_1', phase: 'pressed', textFocused: true }), false);
  assert.equal(harness.controls.snapshot().draft.status, 'accepted');
  inputEl.releaseFocus();

  const editable = doc.createElement('div');
  editable.setAttribute('contenteditable', 'true');
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1', target: editable })), false);

  // Drag (>5px) suppresses subsequent click; short click succeeds.
  const skillBtn = view.element.querySelector('[data-skill-id="opening"]');
  view.element.dispatchEvent({ type: 'pointerdown', button: 0, pointerId: 1, clientX: 10, clientY: 10 });
  view.element.dispatchEvent({ type: 'pointermove', button: 0, pointerId: 1, clientX: 30, clientY: 10 });
  view.element.dispatchEvent({ type: 'pointerup', button: 0, pointerId: 1, clientX: 30, clientY: 10 });
  skillBtn.dispatchEvent({ type: 'click' });
  assert.equal(harness.controls.snapshot().draft.status, 'accepted');

  // InputRouter active drag suppresses keyboard; release restores.
  const router = createFiveStateInputRouter({ stack: inputStack, documentTarget: doc });
  view.setControls(harness.controls, { inputRouter: router, inputStack });
  router.handlePointerDown({ button: 2, clientX: 100, clientY: 100 });
  router.handlePointerMove({ button: 2, clientX: 120, clientY: 100 });
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' })), false);
  assert.equal(view.handleAction({ id: 'context_action', phase: 'pressed', isDrag: true }), false);
  router.handlePointerUp({ button: 2, clientX: 120, clientY: 100 });

  // Unrelated shortcuts & defaultPrevented & repeat & idle Enter are never stolen.
  harness.controls.selectSkill('opening');
  harness.controls.cancel();
  view.refresh();
  for (const evt of [
    makeKeyEvent({ key: 'w', code: 'KeyW' }),
    makeKeyEvent({ key: 'i', code: 'KeyI' }),
    makeKeyEvent({ key: 'p', code: 'KeyP' }),
    makeKeyEvent({ key: 's', code: 'KeyS', ctrlKey: true }),
    makeKeyEvent({ key: 'V', code: 'KeyV', shiftKey: true }),
    makeKeyEvent({ key: 'Enter', code: 'Enter' }),
    makeKeyEvent({ key: '1', code: 'Digit1', repeat: true }),
    makeKeyEvent({ key: 'Y', code: 'KeyY', shiftKey: true, defaultPrevented: true }),
  ]) {
    assert.equal(view.handleKeyDown(evt), false, `Should not consume ${evt.code || evt.key}`);
  }
  assert.equal(harness.switched.length, 0);

  // snapshot.modalOpen / snapshot.focused === false also blocks.
  harness.getState().modalOpen = true;
  view.refresh();
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' })), false);
  harness.getState().modalOpen = false;
  harness.getState().focused = false;
  view.refresh();
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' })), false);

  view.dispose();
  assert.equal(inputStack.size, 0);
  modalManager.dispose();
  router.dispose();
  inputStack.dispose();
});

test('6. IME composition rejects keyboard, semantic action, and click without preventDefault', () => {
  const doc = createHeadlessUiDom();
  const container = doc.createElement('div');
  doc.body.appendChild(container);
  let extComposing = false;
  const harness = makeControlsHarness();
  const view = createEncounterActionView({
    controls: harness.controls,
    container,
    documentRef: doc,
    isComposing: () => extComposing,
  });

  for (const evt of [
    makeKeyEvent({ key: '1', code: 'Digit1', isComposing: true }),
    makeKeyEvent({ key: 'Process', code: 'Digit1' }),
    makeKeyEvent({ key: '1', code: 'Digit1', keyCode: 229 }),
  ]) {
    assert.equal(view.handleKeyDown(evt), false);
    assert.equal(evt.defaultPrevented, false);
  }
  assert.equal(view.handleAction({ id: 'action_bar_1', phase: 'pressed', isComposing: true }), false);

  view.element.dispatchEvent({ type: 'compositionstart' });
  const duringComp = makeKeyEvent({ key: '1', code: 'Digit1' });
  assert.equal(view.handleKeyDown(duringComp), false);
  assert.equal(duringComp.defaultPrevented, false);
  view.element.querySelector('[data-skill-id="opening"]').dispatchEvent({ type: 'click' });
  assert.equal(harness.controls.snapshot().draft.status, 'idle');
  view.element.dispatchEvent({ type: 'compositionend' });

  extComposing = true;
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' })), false);
  extComposing = false;
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' })), true);

  view.dispose();
});

test('7. Mode switching via Shift+Y/Shift+P & buttons; blocked when busy/transitioning/dead/offline/guest', () => {
  const doc = createHeadlessUiDom();
  const container = doc.createElement('div');
  doc.body.appendChild(container);
  const harness = makeControlsHarness();
  const view = createEncounterActionView({ controls: harness.controls, container, documentRef: doc });

  // TURN_BASED -> Shift+P rejected (mode_transition_invalid).
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: 'P', code: 'KeyP', shiftKey: true })), true);
  assert.equal(harness.switched.length, 0);
  assert.equal(
    view.element.querySelector('[data-encounter-field="rejection"]').getAttribute('data-rejection-reason'),
    'mode_transition_invalid'
  );

  // TURN_BASED -> REALTIME -> ACTIVE_PAUSE -> TURN_BASED.
  view.handleKeyDown(makeKeyEvent({ key: 'Y', code: 'KeyY', shiftKey: true }));
  assert.equal(harness.getState().mode, 'REALTIME');
  view.handleKeyDown(makeKeyEvent({ key: 'P', code: 'KeyP', shiftKey: true }));
  assert.equal(harness.getState().mode, 'ACTIVE_PAUSE');
  view.element.querySelector('[data-mode="TURN_BASED"]').dispatchEvent({ type: 'click' });
  assert.equal(harness.getState().mode, 'TURN_BASED');
  assert.deepEqual(harness.switched, ['REALTIME', 'ACTIVE_PAUSE', 'TURN_BASED']);

  // Blocked states must never call switchMode.
  const baseCount = harness.switched.length;
  for (const [patch, expectedReason] of [
    [{ transitioning: true }, 'transitioning'],
    [{ busy: true }, 'busy'],
    [{ actor: { ...makeState().actor, alive: false, hp: 0 } }, 'actor_dead'],
    [{ online: true, authority: 'guest', localPeerId: 'p2', disconnected: true }, 'disconnected'],
    [{ online: true, authority: 'guest', localPeerId: 'p2', localActorId: 'hero_1', disconnected: false }, 'not_owner'],
    [{ online: true, authority: 'guest', localPeerId: 'p2', localActorId: 'hero_1', disconnected: false, actor: { ...makeState().actor, peerId: 'p2' } }, 'guest_forbidden'],
    [{ online: true, authority: 'host', localPeerId: 'p1', actor: { ...makeState().actor, peerId: 'p1' }, capabilities: { ...makeState().capabilities, onlineRealtime: false } }, 'online_mode_locked'],
  ]) {
    harness.setState(makeState(patch));
    view.refresh();
    const rtBtn = view.element.querySelector('[data-mode="REALTIME"]');
    assert.equal(rtBtn.disabled, true, `REALTIME should be disabled for ${expectedReason}`);
    rtBtn.dispatchEvent({ type: 'click' });
    assert.equal(harness.switched.length, baseCount, `switchMode must not run for ${expectedReason}`);
    assert.equal(
      view.element.querySelector('[data-encounter-field="rejection"]').getAttribute('data-rejection-reason'),
      expectedReason
    );
  }

  view.dispose();
});

test('8. Same-frame target death, no-actor, double-click, re-entrancy, async confirm, and stale click', async () => {
  const doc = createHeadlessUiDom();
  const container = doc.createElement('div');
  doc.body.appendChild(container);

  let reentrantAttempted = false;
  let view;
  const harness = makeControlsHarness({}, {
    submit: (cmd) => {
      harness.submitted.push(cmd);
      if (!reentrantAttempted && view) {
        reentrantAttempted = true;
        view.element.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });
        view.handleKeyDown(makeKeyEvent({ key: 'Enter', code: 'Enter' }));
      }
      return { ok: true, commandId: cmd.commandId };
    },
  });
  view = createEncounterActionView({ controls: harness.controls, container, documentRef: doc });

  // Re-entrancy + double-click only submit once.
  view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' }));
  view.handleKeyDown(makeKeyEvent({ key: 'Tab', code: 'Tab' }));
  view.handleKeyDown(makeKeyEvent({ key: 'Enter', code: 'Enter' }));
  view.element.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });
  assert.equal(reentrantAttempted, true);
  assert.equal(harness.submitted.length, 1);

  // Same-frame target death (without calling refresh before confirm).
  view.handleKeyDown(makeKeyEvent({ key: '1', code: 'Digit1' }));
  view.handleKeyDown(makeKeyEvent({ key: 'Tab', code: 'Tab' }));
  harness.getState().targets[0].alive = false;
  harness.getState().targets[0].hp = 0;
  view.element.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });
  assert.equal(harness.submitted.length, 1);
  assert.equal(
    view.element.querySelector('[data-encounter-field="rejection"]').getAttribute('data-rejection-reason'),
    'target_dead'
  );
  assert.equal(view.element.querySelector('[data-encounter-action="confirm"]').disabled, true);

  // Stale rendered skill click after session switch before refresh().
  harness.getState().sessionId = 'sess_2';
  view.element.querySelector('[data-skill-id="opening"]').dispatchEvent({ type: 'click' });
  assert.equal(harness.controls.snapshot().draft.status, 'idle');
  assert.equal(harness.controls.snapshot().sessionId, 'sess_2');

  // Async submit: stays submitting, blocks duplicate confirm & cancel, refreshes on resolve.
  let resolveAsync;
  const asyncHarness = makeControlsHarness({}, {
    submit: (cmd) => {
      asyncHarness.submitted.push(cmd);
      return new Promise((resolve) => {
        resolveAsync = resolve;
      });
    },
  });
  view.setControls(asyncHarness.controls);
  view.handleKeyDown(makeKeyEvent({ key: '5', code: 'Digit5' }));
  view.handleKeyDown(makeKeyEvent({ key: 'Enter', code: 'Enter' }));
  assert.equal(asyncHarness.submitted.length, 1);
  assert.equal(view.element.getAttribute('data-draft-status'), 'submitting');
  assert.equal(view.element.querySelector('[data-encounter-action="confirm"]').disabled, true);
  assert.equal(view.element.querySelector('[data-encounter-action="cancel"]').disabled, true);
  view.element.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: 'Escape', code: 'Escape' })), false);
  assert.equal(asyncHarness.submitted.length, 1);

  resolveAsync({ ok: true, commandId: 'async_1' });
  await Promise.resolve();
  await Promise.resolve();
  view.refresh();
  assert.equal(view.element.getAttribute('data-draft-status'), 'accepted');
  assert.equal(view.element.querySelector('[data-encounter-field="outcome"]').textContent, '已提交 架势防御');

  // No-actor state.
  asyncHarness.getState().actor = null;
  view.refresh();
  assert.equal(view.element.querySelector('[data-encounter-field="actor"]').textContent, '无可控角色');
  assert.equal(view.element.querySelector('[data-skill-id="opening"]').disabled, true);

  // Click after controls.dispose() (without refresh) fails closed and hides view.
  const dispHarness = makeControlsHarness();
  view.setControls(dispHarness.controls);
  view.handleKeyDown(makeKeyEvent({ key: '5', code: 'Digit5' }));
  dispHarness.controls.dispose();
  view.element.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });
  assert.equal(dispHarness.submitted.length, 0);
  assert.equal(view.element.hidden, true);
  assert.equal(view.element.getAttribute('data-encounter-state'), 'disposed');

  view.dispose();
});

test('9. Invalid controller/options/snapshot rejection preserves live binding', () => {
  const doc = createHeadlessUiDom();
  const container = doc.createElement('div');
  doc.body.appendChild(container);
  const good = makeControlsHarness();
  const view = createEncounterActionView({ controls: good.controls, container, documentRef: doc });

  let getterInvoked = false;
  const getterCtrl = {
    ...good.controls,
    get evil() {
      getterInvoked = true;
      return 1;
    },
  };
  const getterOpt = {
    get isModalOpen() {
      getterInvoked = true;
      return () => false;
    },
  };
  const protoKeyCtrl = { ...good.controls };
  Object.defineProperty(protoKeyCtrl, 'constructor', { value: () => {}, enumerable: true });
  const symCtrl = { ...good.controls, [Symbol('x')]: 1 };

  for (const bad of [
    undefined,
    null,
    42,
    'bad',
    [],
    {},
    new Map(),
    { ...good.controls, confirm: 'not-a-fn' },
    { snapshot: () => null },
    getterCtrl,
    protoKeyCtrl,
    symCtrl,
  ]) {
    assert.throws(() => view.setControls(bad), TypeError);
  }
  assert.equal(getterInvoked, false);

  for (const badOpt of [
    null,
    [],
    getterOpt,
    { unknownKey: 1 },
    { container: doc.createElement('div') },
    { inputStack: {} },
    { focusManager: {} },
    { modalManager: {} },
    { isModalOpen: 'nope' },
  ]) {
    assert.throws(() => view.setControls(good.controls, badOpt), TypeError);
  }
  assert.equal(getterInvoked, false);

  // Live binding still works after all rejected setControls calls.
  assert.equal(view.handleKeyDown(makeKeyEvent({ key: '5', code: 'Digit5' })), true);
  assert.equal(good.controls.snapshot().draft.skillId, 'ward_self');

  // Invalid snapshots fail closed without throwing or invoking getters.
  let snapGetterHit = false;
  const badSnaps = [
    () => null,
    () => {
      throw new Error('boom');
    },
    () => new Date(),
    () => {
      const s = { ...good.controls.snapshot() };
      Object.defineProperty(s, 'evil', {
        enumerable: true,
        get() {
          snapGetterHit = true;
          return 1;
        },
      });
      return s;
    },
    () => {
      const cyc = { disposed: false, active: true, valid: true };
      cyc.self = cyc;
      return cyc;
    },
    () => ({ disposed: false, active: true, valid: true, draft: { status: 'bogus' } }),
  ];
  for (const fn of badSnaps) {
    const fakeCtrl = {
      snapshot: fn,
      selectSkill: () => ({ ok: false }),
      target: () => ({ ok: false }),
      confirm: () => ({ ok: false }),
      cancel: () => ({ ok: false }),
      changeMode: () => ({ ok: false }),
      dispose: () => {},
    };
    view.setControls(fakeCtrl);
    assert.equal(view.element.hidden, true);
    assert.equal(view.element.getAttribute('data-encounter-valid'), 'false');
    assert.ok(view.element.getAttribute('data-encounter-error'));
  }
  assert.equal(snapGetterHit, false);

  view.dispose();
});

test('10. DiegeticHudController.bindEncounterControls lifecycle, save switch, zero duplicate listeners, and modal/mode gating', () => {
  const env = installShellHeadlessDom();
  const inputStack = new InputContextStack();
  const focusManager = new FocusManager({ documentRef: env.doc });
  const modalManager = new ModalManager({
    documentRef: env.doc,
    focusManager,
    inputRouter: inputStack,
  });

  try {
    const hud = new DiegeticHudController({ rootEl: env.doc.body });
    assert.ok(hud.els.encounterActionHost, 'buildGameDomShell must create encounterActionHost hook');
    assert.equal(hud.els.encounterActionHost.hidden, true);

    const winListenersBefore = env.win.getListenerCount();
    const docListenersBefore = env.doc.getListenerCount();

    const saveA = makeControlsHarness({ sessionId: 'save_A', worldId: 'w_A' });
    const saveB = makeControlsHarness({ sessionId: 'save_B', worldId: 'w_B' });

    // Invalid input rejects without creating view or mutating host.
    assert.throws(() => hud.bindEncounterControls(undefined), TypeError);
    assert.throws(() => hud.bindEncounterControls({}), TypeError);
    assert.throws(() => hud.bindEncounterControls(saveA.controls, { bogus: true }), TypeError);
    assert.equal(hud.els.encounterActionHost.children.length, 0);

    // Bind in title mode -> view mounted but suppressed/hidden and input stack untouched.
    const offA1 = hud.bindEncounterControls(saveA.controls, { inputStack, focusManager, modalManager });
    assert.equal(hud.els.encounterActionHost.hidden, true);
    assert.equal(inputStack.size, 0);
    assert.equal(env.win.getListenerCount(), winListenersBefore);
    assert.equal(env.doc.getListenerCount(), docListenersBefore);

    // Switch to combat mode -> visible, 1 input context pushed.
    hud.setHudMode('combat');
    assert.equal(hud.els.encounterActionHost.hidden, false);
    assert.equal(inputStack.size, 1);

    const rootEl = hud.els.encounterActionHost.querySelector('[data-encounter-view="root"]');
    const listenerCountAfterBind = countElementListeners(rootEl);
    assert.equal(listenerCountAfterBind, 8);
    const skillNode = rootEl.querySelector('[data-skill-id="opening"]');

    // Re-binding same controller is idempotent (no duplicate listeners, no DOM rebuild, same unbind).
    const offA2 = hud.bindEncounterControls(saveA.controls, { inputStack, focusManager, modalManager });
    assert.equal(offA2, offA1);
    assert.equal(hud.els.encounterActionHost.children.length, 1);
    assert.equal(rootEl.querySelector('[data-skill-id="opening"]'), skillNode);
    assert.equal(countElementListeners(rootEl), listenerCountAfterBind);
    assert.equal(inputStack.size, 1);
    assert.equal(env.win.getListenerCount(), winListenersBefore);
    assert.equal(env.doc.getListenerCount(), docListenersBefore);

    // dispatchHudAction selects skill and target, respects HUD settings modal.
    assert.equal(hud.dispatchHudAction('hotbar.slot.5'), true);
    assert.equal(saveA.controls.snapshot().draft.skillId, 'ward_self');
    hud.openSettingsPopover();
    assert.equal(hud.dispatchHudAction('confirm'), false);
    assert.equal(saveA.submitted.length, 0);
    // Escape closes settings popover first, NOT the encounter draft.
    assert.equal(hud.dispatchHudAction('ui.escape'), true);
    assert.equal(hud.state.settingsOpen, false);
    assert.equal(saveA.controls.snapshot().draft.skillId, 'ward_self');
    // Second Escape cancels encounter draft without reopening settings.
    assert.equal(hud.dispatchHudAction('ui.escape'), true);
    assert.equal(saveA.controls.snapshot().draft.status, 'idle');
    assert.equal(hud.state.settingsOpen, false);

    // Trigger rejection on saveA then switch to saveB -> stale rejection cleared, saveA NOT disposed.
    saveA.controls.selectSkill('frost_lance');
    hud.refreshEncounterControls();
    assert.equal(rootEl.querySelector('[data-encounter-field="rejection"]').hidden, false);

    const offB = hud.bindEncounterControls(saveB.controls, { inputStack, focusManager, modalManager });
    assert.notEqual(offB, offA1);
    assert.equal(saveA.getDisposeCalls(), 0);
    assert.equal(rootEl.querySelector('[data-encounter-field="rejection"]').hidden, true);
    assert.equal(countElementListeners(rootEl), listenerCountAfterBind);
    assert.equal(inputStack.size, 1);

    // Stale unbind from saveA must NOT unbind saveB.
    offA1();
    assert.equal(hud.els.encounterActionHost.children.length, 1);
    assert.equal(hud.dispatchHudAction('hotbar.slot.5'), true);
    assert.equal(saveB.controls.snapshot().draft.skillId, 'ward_self');
    assert.equal(hud.dispatchHudAction('confirm'), true);
    assert.equal(saveB.submitted.length, 1);

    // Switching to dialogue/title hides view and pops input context.
    hud.setHudMode('dialogue');
    assert.equal(hud.els.encounterActionHost.hidden, true);
    assert.equal(inputStack.size, 0);
    hud.setHudMode('combat');
    assert.equal(hud.els.encounterActionHost.hidden, false);
    assert.equal(inputStack.size, 1);

    // renderActionDeck (innerHTML rebuild of actionDeck) preserves encounterActionHost root & refreshes snapshot.
    const saveBSkillBeforeDeck = rootEl.querySelector('[data-skill-id="opening"]');
    saveB.getState().skills[1].cooldownRounds = 4;
    hud.renderActionDeck({ id: 'hero_1', name: '先锋', hp: 40, maxHp: 40, moveRemainingMeters: 9 }, { active: true });
    assert.equal(rootEl.querySelector('[data-skill-id="opening"]'), saveBSkillBeforeDeck);
    assert.equal(
      rootEl.querySelector('[data-skill-id="frost_lance"] [data-encounter-role="cooldown"]').textContent,
      '冷却 4回合'
    );

    // hud.createInputContext() routes encounter actions and respects IME & codex modal.
    const hudCtx = hud.createInputContext({ priority: 100 });
    assert.equal(hudCtx.handle({ id: 'hotbar.slot.5', phase: 'pressed', isComposing: true }), false);
    assert.equal(hudCtx.handle({ id: 'hotbar.slot.5', phase: 'pressed' }), true);
    assert.equal(saveB.controls.snapshot().draft.skillId, 'ward_self');
    hud.openCodex('inventory');
    assert.equal(hudCtx.handle({ id: 'confirm', phase: 'pressed' }), false);
    assert.equal(saveB.submitted.length, 1);
    hud.closeCodex();
    assert.equal(hudCtx.handle({ id: 'ui.escape', phase: 'pressed' }), true);
    assert.equal(saveB.controls.snapshot().draft.status, 'idle');

    // Explicit invalid bind on active HUD preserves saveB.
    assert.throws(() => hud.bindEncounterControls(null, { bad: 1 }), TypeError);
    assert.throws(() => hud.bindEncounterControls({}), TypeError);
    assert.equal(hud.els.encounterActionHost.children.length, 1);
    assert.equal(inputStack.size, 1);

    // Unbind via null cleans up listeners, stack token, DOM; does NOT dispose saveB.
    hud.bindEncounterControls(null);
    assert.equal(countElementListeners(rootEl), 0);
    assert.equal(hud.els.encounterActionHost.children.length, 0);
    assert.equal(hud.els.encounterActionHost.hidden, true);
    assert.equal(inputStack.size, 0);
    assert.equal(saveB.getDisposeCalls(), 0);
    // Repeated unbind / stale offB are safe no-ops.
    hud.bindEncounterControls(null);
    offB();

    // Clicking detached button after unbind triggers zero submissions.
    rootEl.querySelector('[data-encounter-action="confirm"]').dispatchEvent({ type: 'click' });
    assert.equal(saveB.submitted.length, 1);

    // Re-bind then destroy HUD -> detaches cleanly without disposing borrowed controller.
    hud.bindEncounterControls(saveB.controls, { inputStack, focusManager, modalManager });
    assert.equal(inputStack.size, 1);
    hud.destroy();
    assert.equal(inputStack.size, 0);
    assert.equal(saveB.getDisposeCalls(), 0);
    assert.equal(hud.refreshEncounterControls(), null);
    assert.throws(() => hud.bindEncounterControls(saveB.controls), Error);
    assert.doesNotThrow(() => hud.bindEncounterControls(null));

    assert.equal(env.win.getListenerCount(), winListenersBefore);
    assert.equal(env.doc.getListenerCount(), 0);
  } finally {
    modalManager.dispose();
    focusManager.dispose();
    inputStack.dispose();
    env.restore();
  }
});
