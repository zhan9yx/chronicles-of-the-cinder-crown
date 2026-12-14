/**
 * @file tests/wp/WP-04-02/ui-runtime-modals.test.js
 * Comprehensive T(04-02) verification suite for WP-04-02:
 *   1. 3-layer nested ModalManager stack (ESC pops 1 layer, WorldClock PauseToken
 *      held until last layer closes, background inert=true, FocusManager.restore() LIFO)
 *   2. ViewBinding.patch single-Text-node mutation & sibling node identity preservation
 *   3. KeyedList.reconcile 1,000-item Virtual Windowing (mounted rows <= 80, P95 <= 1.0ms)
 *   4. InteractiveDialogueModalUI zero global keydown listener, zero z-index 4200,
 *      zero blur()/backdrop-filter, zero runtime innerHTML rebuilds, 100% export preservation
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { WorldClock } from '../../../src/time/WorldClock.js';

import {
  ModalManager,
  FocusManager,
  ViewBinding,
  KeyedList,
  computeVirtualListWindow,
  createHeadlessUiDom,
  MODAL_Z_INDEX_MIN,
  MODAL_Z_INDEX_MAX,
  HARD_MAX_VIRTUAL_MOUNTED_ROWS
} from '../../../src/ui/runtime/index.js';

import * as DialogueModalModule from '../../../src/ui/InteractiveDialogueModalUI.js';
import {
  InteractiveDialogueModalUI,
  INTERACTIVE_DIALOGUE_MODAL_CSS
} from '../../../src/ui/InteractiveDialogueModalUI.js';
import { DIALOGUE_TOPIC_CHIP_IDS } from '../../../src/systems/InteractiveNpcDialogueDirector.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const ORIGINAL_DIALOGUE_UI_EXPORTS_14 = [
  'DEFAULT_LEASED_PREMISES_ROLE_CHIPS',
  'INTERACTIVE_DIALOGUE_BAR_MAX_HEIGHT_PX',
  'INTERACTIVE_DIALOGUE_MODAL_CSS',
  'InteractiveDialogueModalUI',
  'QUALITATIVE_DEMEANOR_BADGES_ZH',
  'V19_FOURTEEN_SPECIALIST_ROLE_IDS',
  'createHeadlessDialogueDomEnvironment',
  'default',
  'filterGiftableInventoryItems',
  'formatSpecialistUnlockWhisperHtml',
  'renderInlineGiftStripHtml',
  'renderInlineHirelingRoleStripHtml',
  'renderSixTopicChipsBar',
  'renderVoxelPngImgTag'
];

/**
 * Minimal contract-conformant InputContextStack (src/contracts/Input.d.ts) for testing
 * ModalManager input context pushing, priority dispatch, and token release.
 */
function createMockInputRouter() {
  let seq = 1;
  const entries = [];

  function sortEntries() {
    entries.sort((a, b) => b.context.priority - a.context.priority || b.seq - a.seq);
  }

  return {
    push(context) {
      const id = `input_tok_${seq++}`;
      const record = { id, seq, context, released: false };
      entries.push(record);
      sortEntries();
      if (typeof context.onEnter === 'function') context.onEnter();

      const token = {
        get tokenId() {
          return id;
        },
        get contextId() {
          return context.id;
        },
        get priority() {
          return context.priority;
        },
        get released() {
          return record.released;
        },
        release() {
          if (record.released) return;
          record.released = true;
          const idx = entries.indexOf(record);
          if (idx >= 0) entries.splice(idx, 1);
          if (typeof context.onExit === 'function') context.onExit();
        }
      };
      return token;
    },
    pop(tokenOrId) {
      const targetId = typeof tokenOrId === 'string' ? tokenOrId : tokenOrId?.tokenId;
      const rec = entries.find((e) => e.id === targetId || e.context.id === targetId);
      if (!rec) return false;
      rec.released = true;
      entries.splice(entries.indexOf(rec), 1);
      if (typeof rec.context.onExit === 'function') rec.context.onExit();
      return true;
    },
    dispatch(action) {
      for (const entry of [...entries]) {
        const handled = entry.context.handle(action);
        if (handled || entry.context.blocking) return Boolean(handled);
      }
      return false;
    },
    getActiveContexts() {
      return Object.freeze(entries.map((e) => e.context));
    }
  };
}

test('WP-04-02 Hygiene & Static Red-Line Audit: zero emoji, zero spaced middle dots, zero blur(), zero z-index 4200, zero global keydown', () => {
  for (const expName of ORIGINAL_DIALOGUE_UI_EXPORTS_14) {
    assert.ok(
      expName in DialogueModalModule,
      `Missing original export "${expName}" in InteractiveDialogueModalUI.js`
    );
  }

  assert.equal(ModalManager.name, 'ModalManager');
  assert.equal(FocusManager.name, 'FocusManager');
  assert.equal(ViewBinding.name, 'ViewBinding');
  assert.equal(KeyedList.name, 'KeyedList');
  assert.equal(InteractiveDialogueModalUI.name, 'InteractiveDialogueModalUI');

  const wpFiles = [
    'src/ui/runtime/HeadlessDom.js',
    'src/ui/runtime/FocusManager.js',
    'src/ui/runtime/ModalManager.js',
    'src/ui/runtime/ViewBinding.js',
    'src/ui/runtime/KeyedList.js',
    'src/ui/runtime/index.js',
    'src/ui/InteractiveDialogueModalUI.js',
    'docs/engineering/handoffs/WP-04-02.md'
  ];

  for (const rel of wpFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const source = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(source, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );

    if (rel.startsWith('src/')) {
      assert.equal(
        /backdrop-filter|blur\s*\(/i.test(source),
        false,
        `Forbidden blur() or backdrop-filter found in ${rel}`
      );
      assert.equal(
        /z-index\s*:\s*(?:4200|9999)\b/.test(source),
        false,
        `Forbidden hardcoded z-index 4200/9999 found in ${rel}`
      );
      assert.equal(
        /(?:window|document|this\.doc)\s*\??\.\s*addEventListener\s*\??\.\s*\(\s*['"]keydown['"]|(?:window|document|this\.doc)\.addEventListener\(\s*['"]keydown['"]/.test(
          source
        ),
        false,
        `Forbidden global window/document keydown listener found in ${rel}`
      );
    }
  }

  assert.equal(/4200/.test(INTERACTIVE_DIALOGUE_MODAL_CSS), false);
});

test('ModalManager + FocusManager + WorldClock + InputRouter: 3-layer nested modals close 1 layer per ESC with inert lock, PauseToken retention, and exact focus restore', async () => {
  const doc = createHeadlessUiDom();
  const worldClock = new WorldClock();
  const inputRouter = createMockInputRouter();

  const worldRoot = doc.createElement('main');
  worldRoot.id = 'world-viewport';
  const btnInteractNpc = doc.createElement('button');
  btnInteractNpc.id = 'btn-world-talk-npc';
  btnInteractNpc.textContent = '与铁匠交谈';
  worldRoot.appendChild(btnInteractNpc);
  doc.body.appendChild(worldRoot);

  // Focus world trigger button before opening Layer 1
  btnInteractNpc.focus();
  assert.equal(doc.activeElement, btnInteractNpc);
  assert.equal(worldClock.isPaused(), false);

  const modalManager = new ModalManager({
    documentRef: doc,
    worldRoot,
    worldClock,
    inputRouter
  });

  assert.equal(doc.getListenerCount('keydown'), 0, 'ModalManager must register 0 global keydown listeners');

  // --- Layer 1: dialogue ---
  const dlgPanel = doc.createElement('div');
  const btnOpenTrade = doc.createElement('button');
  btnOpenTrade.id = 'btn-open-trade';
  btnOpenTrade.textContent = '浏览锻铁铺货物';
  const btnDlgLeave = doc.createElement('button');
  btnDlgLeave.id = 'btn-dlg-leave';
  btnDlgLeave.textContent = '告辞';
  dlgPanel.appendChild(btnOpenTrade);
  dlgPanel.appendChild(btnDlgLeave);

  const handle1 = modalManager.open({
    id: 'dialogue',
    owner: 'session_1',
    layer: 'modal',
    pauseWorld: true,
    blockWorldInput: true,
    closeOnEscape: true,
    restoreFocus: true,
    element: dlgPanel
  });

  assert.equal(modalManager.getStack().length, 1);
  assert.equal(handle1.zIndex >= MODAL_Z_INDEX_MIN && handle1.zIndex <= MODAL_Z_INDEX_MAX, true);
  assert.equal(worldClock.isPaused(), true);
  assert.equal(worldRoot.inert, true);
  assert.equal(doc.activeElement, btnOpenTrade);

  // --- Layer 2: trade_preview (triggered from btnOpenTrade) ---
  btnOpenTrade.focus();
  const tradePanel = doc.createElement('div');
  const btnCancelTrade = doc.createElement('button');
  btnCancelTrade.id = 'btn-trade-cancel';
  btnCancelTrade.textContent = '返回对话';
  const btnBuySword = doc.createElement('button');
  btnBuySword.id = 'btn-buy-sword';
  btnBuySword.textContent = '购买冷锻长剑';
  tradePanel.appendChild(btnCancelTrade);
  tradePanel.appendChild(btnBuySword);

  const handle2 = modalManager.open({
    id: 'trade_preview',
    owner: 'session_1',
    layer: 'modal',
    pausesWorld: true,
    blockWorldInput: true,
    closeOnEscape: true,
    restoreFocus: true,
    element: tradePanel
  });

  assert.equal(modalManager.getStack().length, 2);
  assert.ok(handle2.zIndex > handle1.zIndex && handle2.zIndex <= MODAL_Z_INDEX_MAX);
  assert.equal(handle1.element.inert, true, 'Underlying dialogue layer must be locked inert');
  assert.equal(handle1.element.getAttribute('aria-hidden'), 'true');
  assert.equal(handle2.element.inert, false);
  assert.equal(doc.activeElement, btnCancelTrade);

  // Move focus to btnBuySword inside Layer 2 before opening Layer 3
  btnBuySword.focus();
  assert.equal(doc.activeElement, btnBuySword);

  // --- Layer 3: confirm_dialog (triggered from btnBuySword) ---
  const confirmPanel = doc.createElement('div');
  const btnConfirmYes = doc.createElement('button');
  btnConfirmYes.id = 'btn-confirm-yes';
  btnConfirmYes.textContent = '确认支付';
  const btnConfirmNo = doc.createElement('button');
  btnConfirmNo.id = 'btn-confirm-no';
  btnConfirmNo.textContent = '再想想';
  confirmPanel.appendChild(btnConfirmYes);
  confirmPanel.appendChild(btnConfirmNo);

  const handle3 = modalManager.open({
    id: 'confirm_dialog',
    owner: 'session_1',
    layer: 'confirm',
    pauseWorld: true,
    blockWorldInput: true,
    closeOnEscape: true,
    restoreFocus: true,
    element: confirmPanel
  });

  const stack3 = modalManager.getStack();
  assert.equal(stack3.length, 3);
  assert.deepEqual(modalManager.getOpenModalIds(), ['dialogue', 'trade_preview', 'confirm_dialog']);
  assert.ok(stack3[0].zIndex < stack3[1].zIndex && stack3[1].zIndex < stack3[2].zIndex);
  for (const s of stack3) {
    assert.ok(s.zIndex >= MODAL_Z_INDEX_MIN && s.zIndex <= MODAL_Z_INDEX_MAX);
    // All 3 layers reside inside the single shared Portal container
    assert.equal(s.element.parentNode, modalManager.getPortalRoot());
  }
  assert.equal(stack3[0].inert, true);
  assert.equal(stack3[1].inert, true);
  assert.equal(stack3[2].inert, false);
  assert.equal(doc.activeElement, btnConfirmYes);

  // Verify Tab focus trap stays strictly inside confirm_dialog
  inputRouter.dispatch({ id: 'Tab', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 10 });
  assert.equal(doc.activeElement, btnConfirmNo);
  inputRouter.dispatch({ id: 'Tab', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 20 });
  assert.equal(doc.activeElement, btnConfirmYes);

  // Verify wheel & pointerup inside modal do NOT bubble out to world body
  let worldWheelLeaked = false;
  let worldPointerUpLeaked = false;
  doc.body.addEventListener('wheel', () => {
    worldWheelLeaked = true;
  });
  doc.body.addEventListener('pointerup', () => {
    worldPointerUpLeaked = true;
  });
  btnConfirmYes.dispatchEvent({ type: 'wheel', bubbles: true });
  btnConfirmYes.dispatchEvent({ type: 'pointerup', bubbles: true });
  assert.equal(worldWheelLeaked, false, 'Wheel inside modal must not leak to 3D camera zoom');
  assert.equal(worldPointerUpLeaked, false, 'PointerUp inside modal must not leak to world click-move');

  // --- ESC #1: closes ONLY confirm_dialog ---
  const esc1Consumed = inputRouter.dispatch({
    id: 'ui_cancel',
    phase: 'pressed',
    device: 'keyboard',
    value: 1,
    timestamp: 100
  });
  assert.equal(esc1Consumed, true);
  const closeRes3 = await handle3;
  assert.deepEqual(closeRes3, { modalId: 'confirm_dialog', reason: 'escape' });

  assert.deepEqual(modalManager.getOpenModalIds(), ['dialogue', 'trade_preview']);
  assert.equal(handle2.element.inert, false, 'trade_preview must unlock from inert');
  assert.equal(handle1.element.inert, true, 'dialogue underneath must remain inert');
  assert.equal(worldClock.isPaused(), true, 'WorldClock must stay paused while 2 layers remain open');
  assert.equal(worldClock.tick(1.0), null, 'WorldClock.tick must return null while paused');
  assert.equal(
    doc.activeElement,
    btnBuySword,
    'FocusManager.restore() must restore focus to btnBuySword in trade_preview'
  );

  // --- ESC #2: closes ONLY trade_preview ---
  const esc2Consumed = inputRouter.dispatch({
    id: 'ui_cancel',
    phase: 'pressed',
    device: 'keyboard',
    value: 1,
    timestamp: 200
  });
  assert.equal(esc2Consumed, true);
  const closeRes2 = await handle2;
  assert.deepEqual(closeRes2, { modalId: 'trade_preview', reason: 'escape' });

  assert.deepEqual(modalManager.getOpenModalIds(), ['dialogue']);
  assert.equal(handle1.element.inert, false, 'dialogue must unlock from inert');
  assert.equal(worldClock.isPaused(), true, 'WorldClock must stay paused while dialogue remains open');
  assert.equal(
    doc.activeElement,
    btnOpenTrade,
    'FocusManager.restore() must restore focus to btnOpenTrade in dialogue'
  );

  // --- ESC #3: closes dialogue (final layer) ---
  const esc3Consumed = inputRouter.dispatch({
    id: 'ui_cancel',
    phase: 'pressed',
    device: 'keyboard',
    value: 1,
    timestamp: 300
  });
  assert.equal(esc3Consumed, true);
  const closeRes1 = await handle1;
  assert.deepEqual(closeRes1, { modalId: 'dialogue', reason: 'escape' });

  assert.deepEqual(modalManager.getOpenModalIds(), []);
  assert.equal(modalManager.isAnyOpen(), false);
  assert.equal(worldRoot.inert, false, 'World root must unlock once all modals close');
  assert.equal(inputRouter.getActiveContexts().length, 0, 'All modal InputContexts must be released');
  assert.equal(worldClock.isPaused(), false, 'WorldClock must unpause after final PauseToken releases');
  assert.notEqual(worldClock.tick(1.0), null, 'WorldClock advances again once unpaused');
  assert.equal(
    doc.activeElement,
    btnInteractNpc,
    'FocusManager.restore() must restore focus to original world trigger button'
  );

  modalManager.dispose();
  worldClock.dispose();
});

test('ViewBinding.patch(): updating goldGp mutates strictly 1 Text node with 100% sibling node reference identity and 0 innerHTML assignments', () => {
  const doc = createHeadlessUiDom();
  const hudBar = doc.createElement('header');

  const nameSpan = doc.createElement('span');
  nameSpan.setAttribute('data-bind-text', 'characterName');

  const goldSpan = doc.createElement('span');
  goldSpan.setAttribute('data-bind-text', 'goldGp');

  const hpSpan = doc.createElement('span');
  hpSpan.setAttribute('data-bind-text', 'hpDisplay');
  hpSpan.setAttribute('data-bind-class-critical', 'isCriticalHp');

  const hpMeter = doc.createElement('div');
  hpMeter.setAttribute('data-bind-style-width', 'hpWidthPct');
  hpMeter.setAttribute('data-bind-attr-aria-valuenow', 'hpCurrent');

  const moveSpan = doc.createElement('span');
  moveSpan.setAttribute('data-bind-text', 'moveRemainingMeters');

  const warningPill = doc.createElement('span');
  warningPill.setAttribute('data-bind-visible', 'isCriticalHp');
  warningPill.textContent = '濒危';

  hudBar.appendChild(nameSpan);
  hudBar.appendChild(goldSpan);
  hudBar.appendChild(hpSpan);
  hudBar.appendChild(hpMeter);
  hudBar.appendChild(moveSpan);
  hudBar.appendChild(warningPill);
  doc.body.appendChild(hudBar);

  const initialState = {
    characterName: '洛伦',
    goldGp: '250 GP',
    hpDisplay: '38 / 40',
    hpCurrent: 38,
    hpWidthPct: '95%',
    isCriticalHp: false,
    moveRemainingMeters: '9.0m'
  };

  ViewBinding.patch(hudBar, initialState);

  const nameTextNode = nameSpan.firstChild;
  const goldTextNode = goldSpan.firstChild;
  const hpTextNode = hpSpan.firstChild;
  const moveTextNode = moveSpan.firstChild;
  assert.equal(goldTextNode.nodeType, 3);
  assert.equal(goldTextNode.data, '250 GP');
  assert.equal(warningPill.hidden, true);

  // Reset telemetry before updating ONLY goldGp
  doc.resetMutationStats();

  const goldOnlyNextState = {
    ...initialState,
    goldGp: '375 GP'
  };
  const patchReport = ViewBinding.patch(hudBar, goldOnlyNextState);

  assert.equal(patchReport.patchedCount, 1);
  assert.deepEqual(patchReport.patchedKeys, ['goldGp']);
  assert.equal(doc.mutationStats.textMutations, 1, 'Must mutate strictly 1 Text node');
  assert.equal(doc.mutationStats.attributeMutations, 0);
  assert.equal(doc.mutationStats.classMutations, 0);
  assert.equal(doc.mutationStats.styleMutations, 0);
  assert.equal(doc.mutationStats.childListMutations, 0);
  assert.equal(doc.mutationStats.innerHTMLAssignments, 0);
  assert.equal(doc.getTotalMutations(), 1);

  // Verify 100% node & sibling identity preservation
  assert.equal(goldSpan.textContent, '375 GP');
  assert.equal(goldSpan.firstChild, goldTextNode, 'Text node instance itself must be mutated in-place');
  assert.equal(nameSpan.firstChild, nameTextNode);
  assert.equal(hpSpan.firstChild, hpTextNode);
  assert.equal(moveSpan.firstChild, moveTextNode);
  assert.equal(hudBar.children[0], nameSpan);
  assert.equal(hudBar.children[1], goldSpan);
  assert.equal(hudBar.children[2], hpSpan);
  assert.equal(hudBar.children[3], hpMeter);
  assert.equal(hudBar.children[4], moveSpan);
  assert.equal(hudBar.children[5], warningPill);

  // Re-patching identical state performs 0 DOM mutations
  doc.resetMutationStats();
  const noopReport = ViewBinding.patch(hudBar, goldOnlyNextState);
  assert.equal(noopReport.patchedCount, 0);
  assert.equal(doc.getTotalMutations(), 0);
});

test('KeyedList.reconcile(): 1,000-item inventory mounts strictly <= 80 DOM rows, reuses keyed nodes, and achieves P95 <= 1.0ms', () => {
  const doc = createHeadlessUiDom();
  const listContainer = doc.createElement('div');
  listContainer.clientHeight = 468; // ~13 visible rows at 36px
  doc.body.appendChild(listContainer);

  const items1000 = Array.from({ length: 1000 }, (_, i) => ({
    id: `inv_item_${String(i).padStart(4, '0')}`,
    name: `冷锻钢锭 #${i + 1}`,
    quantity: (i % 20) + 1,
    priceGp: (i + 1) * 5
  }));

  const listOpts = {
    documentRef: doc,
    virtual: true,
    rowHeightPx: 36,
    viewportHeightPx: 468,
    overscan: 6,
    maxMountedRows: 64,
    keyFn: (it) => it.id,
    createRow: (_item, _idx, d) => {
      const row = d.createElement('div');
      row.className = 'inv-row';
      const title = d.createElement('span');
      title.setAttribute('data-bind-text', 'name');
      const qty = d.createElement('span');
      qty.setAttribute('data-bind-text', 'quantity');
      const price = d.createElement('span');
      price.setAttribute('data-bind-text', 'priceGp');
      row.appendChild(title);
      row.appendChild(qty);
      row.appendChild(price);
      return row;
    },
    patchRow: (rowEl, item) => {
      ViewBinding.patch(rowEl, item);
    }
  };

  doc.resetMutationStats();
  const initialRes = KeyedList.reconcile(listContainer, items1000, {
    ...listOpts,
    scrollTopPx: 0
  });

  const mountedInitial = KeyedList.getMountedRowCount(listContainer);
  assert.ok(
    mountedInitial > 0 && mountedInitial <= HARD_MAX_VIRTUAL_MOUNTED_ROWS,
    `Mounted rows must be in (0, 80], got ${mountedInitial}`
  );
  assert.equal(initialRes.mountedCount, mountedInitial);
  assert.equal(initialRes.window.totalHeightPx, 1000 * 36);
  assert.equal(doc.mutationStats.innerHTMLAssignments, 0, 'Zero innerHTML usage allowed');

  // Verify stable key element reuse across overlap scroll
  const runway = listContainer.firstElementChild;
  const item5ElBefore = runway.querySelector('[data-list-key="inv_item_0005"]');
  assert.ok(item5ElBefore, 'inv_item_0005 should be mounted near top');

  KeyedList.reconcile(listContainer, items1000, {
    ...listOpts,
    scrollTopPx: 36 * 2 // scroll down 2 rows; item 5 remains inside window
  });
  const item5ElAfter = runway.querySelector('[data-list-key="inv_item_0005"]');
  assert.equal(item5ElAfter, item5ElBefore, 'KeyedList must preserve exact DOM element for in-window key');
  assert.ok(KeyedList.getMountedRowCount(listContainer) <= HARD_MAX_VIRTUAL_MOUNTED_ROWS);

  // Even extreme overscan config is clamped strictly to <= 80 rows
  const extremeWin = computeVirtualListWindow({
    totalCount: 1000,
    rowHeightPx: 20,
    viewportHeightPx: 900,
    scrollTopPx: 4000,
    overscan: 50,
    maxMountedRows: 120
  });
  assert.ok(extremeWin.mountedCount <= 80, `Hard ceiling <= 80 violated: ${extremeWin.mountedCount}`);

  // Benchmark 200 routine scroll + item quantity update frames and assert P95 <= 1.0ms
  const durationsMs = [];
  doc.resetMutationStats();

  for (let frame = 0; frame < 200; frame += 1) {
    // Mutate one visible item immutably + advance virtual scroll position smoothly
    const scrollRow = (frame * 3) % 950;
    const scrollTopPx = scrollRow * 36;
    const targetIdx = scrollRow + 2;
    items1000[targetIdx] = {
      ...items1000[targetIdx],
      quantity: items1000[targetIdx].quantity + 1
    };

    const t0 = performance.now();
    const stepRes = KeyedList.reconcile(listContainer, items1000, {
      ...listOpts,
      scrollTopPx
    });
    const elapsed = performance.now() - t0;
    durationsMs.push(elapsed);

    assert.ok(
      stepRes.mountedCount <= HARD_MAX_VIRTUAL_MOUNTED_ROWS,
      `Frame ${frame} mounted ${stepRes.mountedCount} rows (> 80)`
    );
  }

  assert.equal(doc.mutationStats.innerHTMLAssignments, 0, 'Zero innerHTML rebuilds across 200 frames');

  durationsMs.sort((a, b) => a - b);
  const p95Index = Math.min(durationsMs.length - 1, Math.floor(durationsMs.length * 0.95));
  const p95Ms = durationsMs[p95Index];
  assert.ok(
    p95Ms <= 1.0,
    `Expected routine UI refresh P95 <= 1.0ms for 1,000-item list, got P95=${p95Ms.toFixed(4)}ms`
  );
});

test('InteractiveDialogueModalUI: ModalManager integration, controlled handleDialogueKeyAction, zero global keydown, and zero innerHTML updates', () => {
  const doc = createHeadlessUiDom();
  const worldClock = new WorldClock();
  const inputRouter = createMockInputRouter();
  const modalManager = new ModalManager({
    documentRef: doc,
    worldClock,
    inputRouter
  });

  const worldTrigger = doc.createElement('button');
  worldTrigger.id = 'world-npc-talk-trigger';
  doc.body.appendChild(worldTrigger);
  worldTrigger.focus();

  const dialogueUi = new InteractiveDialogueModalUI({
    seed: 'wp0402-dialogue-modal-test',
    documentRef: doc,
    modalManager,
    pauseWorld: true
  });

  // Strictly 0 private global keydown listeners on document
  assert.equal(doc.getListenerCount('keydown'), 0);

  doc.resetMutationStats();

  const snapOpen = dialogueUi.openDialogue(
    {
      npcId: 'npc_luthier_master',
      nameZh: '琴师温德尔',
      occupationId: 'master_luthier_artisan'
    },
    {
      triggerElement: worldTrigger,
      inventory: [
        { id: 'fresh_flower_bouquet', nameZh: '晨露花束', quantity: 2 }
      ],
      leasedPremises: [
        { id: 'riverside_hearth_tavern', nameZh: '临河暖炉酒馆' }
      ]
    }
  );

  assert.equal(snapOpen.isOpen, true);
  assert.equal(modalManager.isOpen('interactive_npc_dialogue'), true);
  const topModal = modalManager.getTopModal();
  assert.ok(topModal.zIndex >= MODAL_Z_INDEX_MIN && topModal.zIndex <= MODAL_Z_INDEX_MAX);
  assert.equal(worldClock.isPaused(), true);
  assert.equal(doc.mutationStats.innerHTMLAssignments, 0, 'openDialogue must perform 0 innerHTML assignments');

  // Capture chip button DOM identity before triggering multiple dialogue turns
  const firstChipBtn = dialogueUi.elements.chipsBar.children[0];
  assert.ok(firstChipBtn);

  // Trigger topic chip #1 via controlled handleDialogueKeyAction('1') (routed through InputRouter!)
  doc.resetMutationStats();
  inputRouter.dispatch({ id: 'dialogue_choice_1', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 50 });
  assert.equal(doc.mutationStats.innerHTMLAssignments, 0, 'Topic chip turn must perform 0 innerHTML assignments');
  assert.equal(
    dialogueUi.elements.chipsBar.children[0],
    firstChipBtn,
    'Topic chip button DOM node must be reused incrementally across turns'
  );

  // Open gift sub-drawer, verify ESC closes sub-drawer FIRST without closing the dialogue modal!
  dialogueUi.triggerTopicChip(DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING);
  assert.equal(dialogueUi.getUiSnapshot().activeSubDrawer, DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING);
  assert.equal(doc.mutationStats.innerHTMLAssignments, 0, 'Sub-drawer open must use KeyedList, not innerHTML');

  inputRouter.dispatch({ id: 'ui_cancel', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 60 });
  assert.equal(dialogueUi.getUiSnapshot().isOpen, true, 'First ESC closes sub-drawer only');
  assert.equal(dialogueUi.getUiSnapshot().activeSubDrawer, '');
  assert.equal(worldClock.isPaused(), true);

  // Second ESC closes the dialogue modal, unpauses WorldClock, and restores focus to worldTrigger!
  inputRouter.dispatch({ id: 'ui_cancel', phase: 'pressed', device: 'keyboard', value: 1, timestamp: 70 });
  assert.equal(dialogueUi.getUiSnapshot().isOpen, false);
  assert.equal(modalManager.isAnyOpen(), false);
  assert.equal(worldClock.isPaused(), false);
  assert.equal(doc.activeElement, worldTrigger);

  const htmlDump = dialogueUi.serializeMountedHtml();
  assert.equal(validateTextHygiene(htmlDump, 'serializedDialogueHtml').ok, true);

  dialogueUi.destroy();
  modalManager.dispose();
  worldClock.dispose();
});
