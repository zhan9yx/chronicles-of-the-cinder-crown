import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveWorldLaunch } from '../src/app/WorldLaunchPolicy.js';
import { validateTextHygiene } from '../src/contracts/validators.js';
import { createHeadlessUiDom } from '../src/ui/runtime/HeadlessDom.js';
import { FocusManager } from '../src/ui/runtime/FocusManager.js';
import { ModalManager } from '../src/ui/runtime/ModalManager.js';
import {
  STANDARD_TITLE_MENU_ITEMS,
  renderStandardTitleMenuHtml,
  resolveTitleMenuState,
} from '../src/ui/hud/TitleMenuView.js';
import * as WorldOptionsModule from '../src/ui/hud/WorldOptionsView.js';
import { createWorldOptionsView } from '../src/ui/hud/WorldOptionsView.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function withNetworkAndStorageTraps(fn) {
  const keys = ['fetch', 'XMLHttpRequest', 'WebSocket', 'localStorage', 'sessionStorage', 'indexedDB'];
  const saved = new Map();
  const hits = [];

  for (const key of keys) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, {
      configurable: true,
      get() {
        hits.push(key);
        throw new Error(`Forbidden global access to ${key}`);
      },
    });
  }

  try {
    fn(hits);
    assert.deepEqual(hits, [], `Expected zero network/storage accesses, got: ${hits.join(', ')}`);
  } finally {
    for (const key of keys) {
      const desc = saved.get(key);
      if (desc) {
        Object.defineProperty(globalThis, key, desc);
      } else {
        delete globalThis[key];
      }
    }
  }
}

function makeFullCapabilities(overrides = {}) {
  return {
    worldSystems: true,
    seed: {
      residents: true,
      ecology: true,
      tactics: true,
      dormant: true,
      growth: {
        roles: true,
        expansion: false,
        evolution: true,
        professions: true,
        motion: true,
      },
    },
    local: {
      dialogue: {
        available: true,
        transport: true,
        providers: ['ollama'],
        explicitlyDisabled: false,
        allowedByPolicy: true,
        hasModel: false,
      },
      trace: true,
      multiplayer: false,
      surfaceFrame: {
        available: true,
        isSoftwareRenderer: false,
        hasStandardDerivatives: true,
        atmosphereThermal: true,
        cloudWind: true,
        secondaryRainbow: false,
        curtainTier: false,
      },
      plants: {
        hybrid: true,
        development: false,
        storageSupported: false,
        forage: true,
      },
      worker: {
        available: true,
        isHeadless: false,
        isSoftwareRenderer: false,
        microVegetationEvidence: false,
      },
      avatarExpressions: true,
    },
    expansionPackApproved: false,
    expansionPackEnabled: false,
    ...overrides,
  };
}

function setCheckbox(el, checked) {
  el.checked = checked;
  el.dispatchEvent({ type: 'change', bubbles: true });
}

function setTextInput(el, value) {
  el.value = value;
  el.dispatchEvent({ type: 'input', bubbles: true });
}

function clickEl(el) {
  el.dispatchEvent({ type: 'click', bubbles: true });
}

function makeHostHarness() {
  const doc = createHeadlessUiDom();
  const worldRoot = doc.createElement('main');
  worldRoot.id = 'world-root';
  const triggerBtn = doc.createElement('button');
  triggerBtn.id = 'btn-open-world-options';
  triggerBtn.textContent = '世界选项';
  worldRoot.appendChild(triggerBtn);
  doc.body.appendChild(worldRoot);
  const focusManager = new FocusManager({ documentRef: doc });
  const modalManager = new ModalManager({
    documentRef: doc,
    worldRoot,
    focusManager,
  });
  return { doc, worldRoot, triggerBtn, focusManager, modalManager };
}

test('TitleMenuView preserves 5 canonical items by default and exposes opt-in world_options safely', () => {
  assert.equal(STANDARD_TITLE_MENU_ITEMS.length, 5);
  assert.deepEqual(
    STANDARD_TITLE_MENU_ITEMS.map((i) => i.id),
    ['continue_game', 'new_game', 'load_save', 'open_settings', 'exit_game']
  );

  const defaultState = resolveTitleMenuState({ hasSave: false });
  assert.equal(defaultState.showWorldOptionsItem, false);
  const defaultHtml = renderStandardTitleMenuHtml({ hasSave: false });
  assert.equal(defaultHtml.includes('data-title-action="world_options"'), false);

  for (const badVal of ['yes', 'true', 1, {}, []]) {
    assert.equal(resolveTitleMenuState({ enableWorldOptions: badVal }).showWorldOptionsItem, false);
    assert.equal(
      renderStandardTitleMenuHtml({ enableWorldOptions: badVal }).includes('data-title-action="world_options"'),
      false
    );
  }

  let getterCalled = 0;
  const getterCfg = {};
  Object.defineProperty(getterCfg, 'enableWorldOptions', {
    enumerable: true,
    get() {
      getterCalled += 1;
      return true;
    },
  });
  assert.equal(resolveTitleMenuState(getterCfg).showWorldOptionsItem, false);
  assert.equal(
    renderStandardTitleMenuHtml(getterCfg).includes('data-title-action="world_options"'),
    false
  );
  assert.equal(getterCalled, 0, 'TitleMenuView must never invoke enableWorldOptions getter');

  const enabledState = resolveTitleMenuState({ hasSave: false, enableWorldOptions: true });
  assert.equal(enabledState.showWorldOptionsItem, true);
  const enabledHtml = renderStandardTitleMenuHtml({ hasSave: false, enableWorldOptions: true });
  assert.ok(enabledHtml.includes('data-title-action="world_options"'));
  assert.ok(enabledHtml.includes('data-title-cmd="open_world_options"'));
  assert.ok(enabledHtml.includes('世界选项'));
  assert.equal(enabledHtml.includes('[Esc]'), false);
  assert.equal(validateTextHygiene(enabledHtml, 'TitleMenuView').ok, true);

  const bothHtml = renderStandardTitleMenuHtml({
    hasSave: false,
    enableMultiplayer: true,
    enableWorldOptions: true,
  });
  const actions = [...bothHtml.matchAll(/data-title-action="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(actions, [
    'continue_game',
    'new_game',
    'load_save',
    'multiplayer',
    'world_options',
    'open_settings',
    'exit_game',
  ]);
});

test('Exemplar flow: enable residents + local dialogue, revoke permission, switch save without requests or writes', () => {
  withNetworkAndStorageTraps(() => {
    const { doc, triggerBtn, modalManager } = makeHostHarness();
    const caps = makeFullCapabilities();

    let mode = 'new';
    let saved;
    let currentRequested = {};
    let current = resolveWorldLaunch({ mode, requested: currentRequested, capabilities: caps });
    const applyPayloads = [];
    const revokeKeys = [];
    const closeEvents = [];

    const view = createWorldOptionsView({
      documentRef: doc,
      modalManager,
      read: () => ({
        ...current,
        ...(saved?.worldId ? { worldId: saved.worldId } : {}),
      }),
      apply: (requested) => {
        applyPayloads.push(requested);
        currentRequested = requested;
        current = resolveWorldLaunch({ mode, saved, requested, capabilities: caps });
        return current;
      },
      revoke: (key) => {
        revokeKeys.push(key);
        const nextReq = {
          ...(currentRequested.seed ? { seed: currentRequested.seed } : {}),
          revoke: [key],
        };
        currentRequested = nextReq;
        current = resolveWorldLaunch({ mode, saved, requested: nextReq, capabilities: caps });
        return current;
      },
      close: (detail) => {
        closeEvents.push(detail);
      },
    });

    assert.equal(doc.getListenerCount(), 0, 'Must register zero global document listeners');

    triggerBtn.focus();
    const openRes = view.open();
    assert.equal(openRes.ok, true);
    assert.equal(view.isOpen(), true);
    assert.equal(doc.mutationStats.innerHTMLAssignments, 0, 'Must never assign innerHTML');
    assert.equal(doc.getListenerCount(), 0, 'Must keep zero global document listeners when open');

    const root = view.getElement();
    assert.ok(root.querySelector('[data-world-options-section="seed"]'));
    assert.ok(root.querySelector('[data-world-options-section="local"]'));
    assert.ok(root.querySelector('[data-world-options-section="blocked"]'));
    assert.equal(root.querySelector('[data-world-options-scope="seed"]').textContent, '写入新世界存档');
    assert.equal(root.querySelector('[data-world-options-scope="local"]').textContent, '仅本次有效，不写入存档');
    assert.equal(
      root.querySelector('[data-local-dialogue-field="endpoint"]').getAttribute('placeholder'),
      'http://127.0.0.1:11434/api/generate'
    );

    // Untouched apply emits {} and keeps seed undefined
    clickEl(root.querySelector('[data-world-options-action="apply"]'));
    assert.equal(applyPayloads.length, 1);
    assert.deepEqual(Object.keys(applyPayloads[0]), []);
    assert.equal(Object.isFrozen(applyPayloads[0]), true);
    assert.equal(view.getSnapshot().seed, undefined);

    // Select residents + local dialogue with explicit consent
    setCheckbox(root.querySelector('[data-seed-option="residents"]'), true);
    setCheckbox(root.querySelector('[data-local-dialogue-field="enabled"]'), true);
    setCheckbox(root.querySelector('[data-local-dialogue-field="consent"]'), true);
    setTextInput(root.querySelector('[data-local-dialogue-field="model"]'), '  qwen2.5:7b  ');
    setTextInput(
      root.querySelector('[data-local-dialogue-field="endpoint"]'),
      'http://127.0.0.1:11434/api/generate'
    );

    clickEl(root.querySelector('[data-world-options-action="apply"]'));
    assert.equal(applyPayloads.length, 2);
    assert.deepEqual(applyPayloads[1], {
      seed: { residents: true, ecology: false, tactics: false, dormant: false },
      local: {
        dialogue: {
          enabled: true,
          consent: true,
          provider: 'ollama',
          model: 'qwen2.5:7b',
          endpoint: 'http://127.0.0.1:11434/api/generate',
        },
      },
    });
    assert.equal(view.getSnapshot().seed.residents, true);
    assert.equal(view.getSnapshot().local.dialogue.enabled, true);
    assert.equal(view.getSnapshot().local.dialogue.provider, 'ollama');
    assert.equal(view.getSnapshot().blocked.length, 0);
    assert.equal(root.querySelector('[data-dialogue-status]').getAttribute('data-dialogue-status'), 'enabled');

    // Revoke local dialogue permission
    clickEl(root.querySelector('[data-world-options-action="revoke-dialogue"]'));
    assert.deepEqual(revokeKeys, ['local.dialogue']);
    assert.equal(view.getSnapshot().local.dialogue.enabled, false);
    assert.equal(view.getSnapshot().local.dialogue.revoked, true);
    assert.equal(view.getSnapshot().local.dialogue.consented, false);
    assert.equal(root.querySelector('[data-dialogue-status]').getAttribute('data-dialogue-status'), 'revoked');
    assert.equal(root.querySelector('[data-local-dialogue-field="enabled"]').checked, false);
    assert.equal(root.querySelector('[data-local-dialogue-field="consent"]').checked, false);
    assert.equal(root.querySelector('[data-local-dialogue-field="model"]').value, '');
    assert.equal(root.querySelector('[data-local-dialogue-field="endpoint"]').value, '');

    // Close and switch to another saved world (restore mode)
    view.close('cancelled');
    assert.equal(closeEvents.length, 1);
    assert.equal(doc.activeElement, triggerBtn);

    mode = 'restore';
    saved = { worldId: 'world_00000000000000000002', generatorVersion: 2 };
    currentRequested = {};
    current = resolveWorldLaunch({ mode, saved, requested: currentRequested, capabilities: caps });

    const reopenRes = view.open();
    assert.equal(reopenRes.ok, true);
    const root2 = view.getElement();
    assert.equal(root2.querySelector('[data-seed-option="residents"]').checked, false);
    assert.equal(root2.querySelector('[data-seed-option="residents"]').disabled, true);
    assert.equal(root2.querySelector('[data-local-dialogue-field="enabled"]').checked, false);
    assert.equal(root2.querySelector('[data-local-dialogue-field="consent"]').checked, false);
    assert.equal(root2.querySelector('[data-local-dialogue-field="model"]').value, '');
    assert.equal(root2.querySelector('[data-local-dialogue-field="endpoint"]').value, '');
    assert.match(root2.querySelector('[data-world-options-migration-note="1"]').textContent, /无已验证旧档迁移映射/);

    // Applying on restored save sends {} (neither mutates saved seed nor requests dialogue)
    clickEl(root2.querySelector('[data-world-options-action="apply"]'));
    assert.equal(applyPayloads.length, 3);
    assert.deepEqual(Object.keys(applyPayloads[2]), []);
    assert.equal(view.getSnapshot().seed, undefined);
    assert.equal(view.getSnapshot().local.dialogue.enabled, false);
    assert.equal(validateTextHygiene(root2.textContent, 'WorldOptionsView.restore').ok, true);

    view.dispose();
    modalManager.dispose();
  });
});

test('Local dialogue consent gate, localhost verbatim passthrough, missing model, unsupported providers, and explicit disable', () => {
  withNetworkAndStorageTraps(() => {
    const { doc, modalManager } = makeHostHarness();
    let caps = makeFullCapabilities();
    let current = resolveWorldLaunch({ mode: 'new', capabilities: caps });
    const applyPayloads = [];

    const view = createWorldOptionsView({
      documentRef: doc,
      modalManager,
      read: () => current,
      apply: (requested) => {
        applyPayloads.push(requested);
        current = resolveWorldLaunch({ mode: 'new', requested, capabilities: caps });
        return current;
      },
      revoke: () => current,
      close: () => {},
    });

    view.open();
    const root = view.getElement();
    const enabledCb = root.querySelector('[data-local-dialogue-field="enabled"]');
    const consentCb = root.querySelector('[data-local-dialogue-field="consent"]');
    const providerSel = root.querySelector('[data-local-dialogue-field="provider"]');
    const modelInput = root.querySelector('[data-local-dialogue-field="model"]');
    const endpointInput = root.querySelector('[data-local-dialogue-field="endpoint"]');
    const applyBtn = root.querySelector('[data-world-options-action="apply"]');
    const consentHint = root.querySelector('[data-world-options-consent-hint="1"]');

    // 1. Unconsented enable is blocked locally before calling apply
    assert.equal(consentHint.hidden, true);
    setCheckbox(enabledCb, true);
    setTextInput(modelInput, 'qwen2.5:7b');
    assert.equal(consentHint.hidden, false);
    const blockedConsentRes = view.apply();
    assert.equal(blockedConsentRes.ok, false);
    assert.equal(blockedConsentRes.reason, 'consent_required');
    assert.equal(applyPayloads.length, 0, 'Must never forward unconsented enable request');
    assert.equal(view.isOpen(), true);
    assert.equal(doc.activeElement, consentCb);
    const consentRow = root.querySelector('[data-blocked-key="local.dialogue"]');
    assert.equal(consentRow.getAttribute('data-reason-code'), 'consent_required');

    // 2. Localhost endpoint is passed verbatim and shows policy rejection disallowed_endpoint
    setCheckbox(consentCb, true);
    setTextInput(endpointInput, 'http://localhost:11434/api/generate');
    clickEl(applyBtn);
    assert.equal(applyPayloads.length, 1);
    assert.equal(
      applyPayloads[0].local.dialogue.endpoint,
      'http://localhost:11434/api/generate',
      'Must pass localhost verbatim without rewriting'
    );
    assert.equal(current.local.dialogue.enabled, false);
    assert.equal(enabledCb.checked, false, 'Checkbox reflects authoritative disabled state');
    assert.equal(endpointInput.value, 'http://localhost:11434/api/generate', 'Keep user input editable');
    const epRow = root.querySelector('[data-blocked-key="local.dialogue"]');
    assert.equal(epRow.getAttribute('data-reason-code'), 'disallowed_endpoint');
    assert.match(epRow.textContent, /127\.0\.0\.1/);

    // 3. Blank model and blank endpoint are omitted -> missing_model (not invalid_local_dialogue)
    setCheckbox(enabledCb, true);
    setCheckbox(consentCb, true);
    setTextInput(modelInput, '   ');
    setTextInput(endpointInput, '   ');
    clickEl(applyBtn);
    assert.equal(applyPayloads.length, 2);
    assert.equal('model' in applyPayloads[1].local.dialogue, false);
    assert.equal('endpoint' in applyPayloads[1].local.dialogue, false);
    assert.equal(
      root.querySelector('[data-blocked-key="local.dialogue"]').getAttribute('data-reason-code'),
      'missing_model'
    );

    // 4. Provider options: only ollama enabled; llama.cpp and mlx disabled and blocked as provider_parser_unavailable
    assert.equal(root.querySelector('[data-provider-option="ollama"]').disabled, false);
    assert.equal(root.querySelector('[data-provider-option="llama.cpp"]').disabled, true);
    assert.equal(root.querySelector('[data-provider-option="mlx"]').disabled, true);
    providerSel.value = 'llama.cpp';
    providerSel.dispatchEvent({ type: 'change', bubbles: true });
    assert.equal(
      root.querySelector('[data-dialogue-provider-hint="1"]').getAttribute('data-reason-code'),
      'provider_parser_unavailable'
    );
    setCheckbox(enabledCb, true);
    setTextInput(modelInput, 'qwen2.5:7b');
    clickEl(applyBtn);
    assert.equal(applyPayloads[2].local.dialogue.provider, 'llama.cpp');
    assert.equal(
      root.querySelector('[data-blocked-key="local.dialogue"]').getAttribute('data-reason-code'),
      'provider_parser_unavailable'
    );

    // 5. Explicitly disabled dialogue locks all controls off
    caps = makeFullCapabilities();
    caps.local.dialogue.explicitlyDisabled = true;
    current = resolveWorldLaunch({ mode: 'new', capabilities: caps });
    view.refresh();
    assert.equal(enabledCb.disabled, true);
    assert.equal(consentCb.disabled, true);
    assert.equal(modelInput.disabled, true);
    assert.equal(endpointInput.disabled, true);
    assert.equal(
      root.querySelector('[data-dialogue-reason-note="1"]').getAttribute('data-reason-code'),
      'dialogue_explicitly_disabled'
    );

    view.dispose();
    modalManager.dispose();
  });
});

test('Displays growth/trace/multiplayer/surfaceFrame/plants/worker dependencies and room mode constraints', () => {
  withNetworkAndStorageTraps(() => {
    const { doc, modalManager } = makeHostHarness();
    const caps = makeFullCapabilities();
    caps.local.surfaceFrame.isSoftwareRenderer = true;
    caps.local.worker.isHeadless = true;
    caps.local.multiplayer = true;
    caps.room = {
      role: 'guest',
      action: 'join',
      worldId: 'world_00000000000000000009',
      roomId: 'room_00000000000000000001',
      generatorVersion: 2,
      epoch: 3,
      admitted: true,
      negotiatedFeatures: ['resident_actions_v1'],
      residentAgreement: {
        ok: true,
        worldId: 'world_00000000000000000009',
        roomId: 'room_00000000000000000001',
        epoch: 3,
      },
      hostServices: { residents: true, trade: true, party: false },
    };

    const snap = resolveWorldLaunch({
      mode: 'room',
      requested: { local: { roomResidents: true } },
      capabilities: caps,
    });
    assert.equal(snap.ok, true);

    const view = createWorldOptionsView({
      documentRef: doc,
      modalManager,
      read: () => snap,
      apply: () => snap,
      revoke: () => snap,
      close: () => {},
    });

    view.open();
    const root = view.getElement();
    assert.equal(root.querySelector('[data-world-options-mode]').getAttribute('data-world-options-mode'), 'room');
    for (const flag of ['residents', 'ecology', 'tactics', 'dormant']) {
      assert.equal(root.querySelector(`[data-seed-option="${flag}"]`).disabled, true);
    }
    assert.equal(root.querySelector('[data-local-dialogue-field="enabled"]').disabled, true);
    assert.equal(
      root.querySelector('[data-dialogue-reason-note="1"]').getAttribute('data-reason-code'),
      'disabled_while_online'
    );
    assert.equal(
      root.querySelector('[data-local-status="local.worker"]').getAttribute('data-reason-code'),
      'headless_renderer'
    );
    assert.equal(
      root.querySelector('[data-local-status="local.surfaceFrame"]').getAttribute('data-reason-code'),
      'guest_surface_frame_unsupported'
    );
    assert.match(root.querySelector('[data-local-status="local.surfaceFrame"]').textContent, /LOW/);
    assert.match(root.querySelector('[data-local-status="local.roomResidents"]').textContent, /交谈、交易/);
    assert.match(root.querySelector('[data-world-options-room-summary="1"]').textContent, /访客/);
    assert.match(root.querySelector('[data-world-options-room-summary="1"]').textContent, /resident_actions_v1/);
    assert.equal(
      root.querySelector('[data-growth-option="expansion"]').getAttribute('data-reason-code'),
      'growth_room_unsupported'
    );
    assert.ok(root.querySelector('[data-local-status="local.trace"]'));
    assert.ok(root.querySelector('[data-local-status="local.multiplayer"]'));
    assert.ok(root.querySelector('[data-local-status="local.plants.hybrid"]'));
    assert.ok(root.querySelector('[data-local-status="local.plants.development"]'));
    assert.ok(root.querySelector('[data-local-status="local.plants.forage"]'));
    assert.ok(root.querySelector('[data-local-status="local.avatarExpressions"]'));
    assert.equal(validateTextHygiene(root.textContent, 'WorldOptionsView.room').ok, true);

    view.dispose();
    modalManager.dispose();
  });
});

test('Keyboard Tab trap, IME composition guard, Enter submit, Escape, cancel, backdrop, and focus restore', () => {
  const { doc, worldRoot, triggerBtn, modalManager } = makeHostHarness();
  const caps = makeFullCapabilities();
  const current = resolveWorldLaunch({ mode: 'new', capabilities: caps });
  let applyCount = 0;
  let readCount = 0;
  const closeReasons = [];

  const view = createWorldOptionsView({
    documentRef: doc,
    modalManager,
    read: () => {
      readCount += 1;
      return current;
    },
    apply: () => {
      applyCount += 1;
      return { ok: true };
    },
    revoke: () => current,
    close: (detail) => closeReasons.push(detail.reason),
  });

  triggerBtn.focus();
  view.open();
  assert.equal(worldRoot.inert, true);
  assert.notEqual(doc.activeElement, triggerBtn);
  const root = view.getElement();
  const closeBtn = root.querySelector('[data-world-options-action="close"]');
  const applyBtn = root.querySelector('[data-world-options-action="apply"]');
  const cancelBtn = root.querySelector('[data-world-options-action="cancel"]');
  const modelInput = root.querySelector('[data-local-dialogue-field="model"]');
  assert.equal(doc.activeElement, closeBtn);

  // Idempotent open does not stack duplicates
  view.open();
  assert.equal(modalManager.getStack().length, 1);
  assert.equal(readCount, 2);

  // Tab trap wraps from last focusable back to first and Shift+Tab reverses
  applyBtn.focus();
  assert.equal(doc.activeElement, applyBtn);
  applyBtn.dispatchEvent({ type: 'keydown', key: 'Tab', bubbles: true, preventDefault() {} });
  assert.equal(doc.activeElement, closeBtn);
  closeBtn.dispatchEvent({ type: 'keydown', key: 'Tab', shiftKey: true, bubbles: true, preventDefault() {} });
  assert.equal(doc.activeElement, applyBtn);

  // IME composing Escape and Enter are ignored
  root.dispatchEvent({ type: 'keydown', key: 'Escape', isComposing: true, bubbles: true });
  assert.equal(view.isOpen(), true);
  modelInput.dispatchEvent({ type: 'keydown', key: 'Enter', isComposing: true, bubbles: true });
  assert.equal(applyCount, 0);

  // Non-composing Enter in model input triggers apply (ackOnly triggers reread)
  modelInput.dispatchEvent({ type: 'keydown', key: 'Enter', bubbles: true, preventDefault() {} });
  assert.equal(applyCount, 1);
  assert.equal(readCount, 3);

  // Escape closes, unlocks inert, restores focus, calls close once
  let prevented = false;
  root.dispatchEvent({
    type: 'keydown',
    key: 'Escape',
    bubbles: true,
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(prevented, true);
  assert.equal(view.isOpen(), false);
  assert.equal(worldRoot.inert, false);
  assert.equal(doc.activeElement, triggerBtn);
  assert.deepEqual(closeReasons, ['escape']);

  // Cancel discards uncommitted edits and restores focus without calling apply
  view.open();
  const ecologyCb = view.getElement().querySelector('[data-seed-option="ecology"]');
  setCheckbox(ecologyCb, true);
  assert.equal(view.getDraft().seed.ecology, true);
  clickEl(cancelBtn);
  assert.equal(applyCount, 1);
  assert.equal(view.isOpen(), false);
  assert.equal(doc.activeElement, triggerBtn);
  assert.deepEqual(closeReasons, ['escape', 'cancelled']);

  view.open();
  assert.equal(view.getElement().querySelector('[data-seed-option="ecology"]').checked, false);

  // Backdrop click cancels and closes once
  const backdrop = view.getElement();
  backdrop.dispatchEvent({ type: 'click', target: backdrop, bubbles: true });
  assert.equal(view.isOpen(), false);
  assert.equal(doc.activeElement, triggerBtn);
  assert.deepEqual(closeReasons, ['escape', 'cancelled', 'cancelled']);

  // ModalManager routed closeTopOnEscape closes once without double callback
  view.open();
  assert.equal(modalManager.closeTopOnEscape(), true);
  assert.equal(view.isOpen(), false);
  assert.equal(doc.activeElement, triggerBtn);
  assert.deepEqual(closeReasons, ['escape', 'cancelled', 'cancelled', 'escape']);

  view.dispose();
  modalManager.dispose();
});

test('mountEntry binds settings and title entries idempotently, survives re-render, and cleans up', () => {
  const { doc, modalManager } = makeHostHarness();
  const snap = resolveWorldLaunch({ mode: 'new', capabilities: makeFullCapabilities() });
  const view = createWorldOptionsView({
    documentRef: doc,
    modalManager,
    read: () => snap,
    apply: () => snap,
    revoke: () => snap,
    close: () => {},
  });

  // Settings popover entry
  const popover = doc.createElement('aside');
  const sections = doc.createElement('div');
  sections.className = 'v14-settings-sections';
  popover.appendChild(sections);
  doc.body.appendChild(popover);

  const off1 = view.mountEntry(popover, { variant: 'settings' });
  const off2 = view.mountEntry(popover, { variant: 'settings' });
  assert.equal(off1, off2);
  assert.equal(popover.querySelectorAll('[data-settings-cmd="open_world_options"]').length, 1);

  const settingsBtn = popover.querySelector('[data-settings-cmd="open_world_options"]');
  clickEl(settingsBtn);
  assert.equal(view.isOpen(), true);
  view.close('cancelled');
  assert.equal(doc.activeElement, settingsBtn);

  // Simulate settings popover re-render replacing DOM children
  const newSections = doc.createElement('div');
  newSections.className = 'v14-settings-sections';
  popover.replaceChildren(newSections);
  const off3 = view.mountEntry(popover, { variant: 'settings' });
  assert.notEqual(off3, off1);
  assert.equal(popover.querySelectorAll('[data-settings-cmd="open_world_options"]').length, 1);
  off3();
  off3();
  assert.equal(popover.querySelectorAll('[data-settings-cmd="open_world_options"]').length, 0);

  // Title screen entry reuses existing button without deleting it on off()
  const titleRoot = doc.createElement('div');
  const nav = doc.createElement('nav');
  nav.className = 'title-menu-blades';
  const existing = doc.createElement('button');
  existing.setAttribute('data-title-action', 'world_options');
  existing.textContent = '世界选项';
  nav.appendChild(existing);
  titleRoot.appendChild(nav);
  doc.body.appendChild(titleRoot);

  const offTitle = view.mountEntry(titleRoot, { variant: 'title' });
  assert.equal(titleRoot.querySelectorAll('[data-title-action="world_options"]').length, 1);
  clickEl(existing);
  assert.equal(view.isOpen(), true);
  view.close('cancelled');
  offTitle();
  assert.equal(titleRoot.querySelectorAll('[data-title-action="world_options"]').length, 1);
  clickEl(existing);
  assert.equal(view.isOpen(), false, 'Listener removed after off()');

  // Title screen without existing button inserts before open_settings and removes on dispose
  const titleRoot2 = doc.createElement('div');
  const nav2 = doc.createElement('nav');
  nav2.className = 'title-menu-blades';
  const settingsMenuBtn = doc.createElement('button');
  settingsMenuBtn.setAttribute('data-title-action', 'open_settings');
  nav2.appendChild(settingsMenuBtn);
  titleRoot2.appendChild(nav2);
  doc.body.appendChild(titleRoot2);

  view.mountEntry(titleRoot2, { variant: 'title' });
  const navButtons = nav2.querySelectorAll('[data-title-action]');
  assert.deepEqual(
    navButtons.map((b) => b.getAttribute('data-title-action')),
    ['world_options', 'open_settings']
  );

  view.dispose();
  assert.equal(titleRoot2.querySelectorAll('[data-title-action="world_options"]').length, 0);

  // Verified migration listing and missing_version rejection in restore mode
  const caps = makeFullCapabilities();
  const restoreBase = resolveWorldLaunch({
    mode: 'restore',
    saved: { worldId: 'world_00000000000000000003', generatorVersion: 2 },
    capabilities: caps,
  });
  let restorePayload = {
    ...restoreBase,
    worldId: 'world_00000000000000000003',
    migrations: [
      { mappingId: 'mig_v2_residents', verified: true, label: '启用居民映射' },
      { mappingId: 'mig_unverified', verified: false, label: '未验证映射' },
    ],
  };
  const restoreView = createWorldOptionsView({
    documentRef: doc,
    modalManager,
    modalId: 'world_options_restore',
    read: () => restorePayload,
    apply: () => restoreBase,
    revoke: () => restoreBase,
    close: () => {},
  });
  assert.equal(restoreView.open().ok, true);
  const rRoot = restoreView.getElement();
  const migText = rRoot.querySelector('[data-world-options-migration-note="1"]').textContent;
  assert.match(migText, /1 个已验证/);
  assert.match(migText, /启用居民映射/);
  assert.equal(migText.includes('未验证映射'), false);
  assert.equal(
    rRoot.querySelector('[data-growth-option="expansion"]').getAttribute('data-reason-code'),
    'expansion_pack_unapproved'
  );
  restorePayload = resolveWorldLaunch({
    mode: 'restore',
    saved: { worldId: 'world_00000000000000000004' },
    capabilities: caps,
  });
  const missingVerRes = restoreView.refresh();
  assert.equal(missingVerRes.ok, false);
  assert.equal(missingVerRes.reason, 'missing_version');
  assert.equal(
    rRoot.querySelector('[data-world-options-status="1"]').getAttribute('data-reason-code'),
    'missing_version'
  );
  assert.equal(rRoot.querySelector('[data-world-options-action="apply"]').disabled, true);
  restoreView.dispose();
  modalManager.dispose();
});

test('Rejects invalid callbacks, getters, dangerous keys, unknown keys, Promises, cycles, and re-entrancy', () => {
  const noop = () => ({ ok: true });
  const validBase = () => ({ read: noop, apply: noop, revoke: noop, close: noop });

  for (const badDeps of [null, undefined, [], 'str', 42, new Date()]) {
    assert.throws(() => createWorldOptionsView(badDeps), TypeError);
  }
  for (const missing of ['read', 'apply', 'revoke', 'close']) {
    const obj = validBase();
    delete obj[missing];
    assert.throws(() => createWorldOptionsView(obj), TypeError);
    obj[missing] = 'not_a_fn';
    assert.throws(() => createWorldOptionsView(obj), TypeError);
  }

  assert.throws(() => createWorldOptionsView({ ...validBase(), extra: 1 }), TypeError);
  assert.throws(() => createWorldOptionsView({ ...validBase(), constructor: 1 }), TypeError);
  const protoPayload = JSON.parse('{"__proto__":1}');
  Object.assign(protoPayload, validBase());
  assert.throws(() => createWorldOptionsView(protoPayload), TypeError);

  const symDeps = { ...validBase(), [Symbol('x')]: 1 };
  assert.throws(() => createWorldOptionsView(symDeps), TypeError);

  const nonEnumDeps = validBase();
  Object.defineProperty(nonEnumDeps, 'pauseWorld', { value: true, enumerable: false });
  assert.throws(() => createWorldOptionsView(nonEnumDeps), TypeError);

  let depsGetterHits = 0;
  const getterDeps = validBase();
  Object.defineProperty(getterDeps, 'pauseWorld', {
    enumerable: true,
    get() {
      depsGetterHits += 1;
      return true;
    },
  });
  assert.throws(() => createWorldOptionsView(getterDeps), TypeError);
  assert.equal(depsGetterHits, 0);

  assert.throws(() => createWorldOptionsView({ ...validBase(), focusManager: {} }), TypeError);
  assert.throws(() => createWorldOptionsView({ ...validBase(), modalManager: {} }), TypeError);
  assert.throws(() => createWorldOptionsView({ ...validBase(), modalId: '' }), TypeError);
  assert.throws(() => createWorldOptionsView({ ...validBase(), modalId: 'bad \u00b7 id' }), TypeError);
  assert.throws(() => createWorldOptionsView({ ...validBase(), pauseWorld: 'true' }), TypeError);

  // Bad snapshot returned from read()
  const { doc, modalManager } = makeHostHarness();
  let readImpl = () => null;
  let applyImpl = () => ({ ok: true });
  let revokeImpl = () => ({ ok: true });
  const view = createWorldOptionsView({
    documentRef: doc,
    modalManager,
    read: () => readImpl(),
    apply: (req) => applyImpl(req),
    revoke: (key) => revokeImpl(key),
    close: () => {},
  });

  // Invalid open options (getter not invoked)
  let openOptGetter = 0;
  const badOpenOpt = {};
  Object.defineProperty(badOpenOpt, 'pauseWorld', {
    enumerable: true,
    get() {
      openOptGetter += 1;
      return true;
    },
  });
  assert.equal(view.open(badOpenOpt).ok, false);
  assert.equal(openOptGetter, 0);
  assert.equal(view.isOpen(), false);

  // Getter inside read() snapshot
  let snapGetterHits = 0;
  const badSnap = { ok: true, mode: 'new', blocked: [] };
  Object.defineProperty(badSnap, 'seed', {
    enumerable: true,
    get() {
      snapGetterHits += 1;
      return { residents: true };
    },
  });
  readImpl = () => badSnap;
  const r1 = view.open();
  assert.equal(r1.ok, false);
  assert.equal(r1.reason, 'accessor_property');
  assert.equal(snapGetterHits, 0);
  assert.equal(view.getElement().querySelector('[data-world-options-action="apply"]').disabled, true);

  // Dangerous key inside read()
  const dangerSnap = JSON.parse('{"ok":true,"mode":"new","__proto__":{}}');
  readImpl = () => dangerSnap;
  assert.equal(view.refresh().reason, 'dangerous_property');

  // Unknown key inside read()
  readImpl = () => ({ ok: true, mode: 'new', blocked: [], injected: true });
  assert.equal(view.refresh().reason, 'unknown_field');

  // Promise returned by read()
  readImpl = () => Promise.resolve({ ok: true, mode: 'new', blocked: [] });
  assert.equal(view.refresh().reason, 'invalid_snapshot');

  // Cyclic gaps inside read()
  const cyc = [];
  cyc.push(cyc);
  readImpl = () => ({ ok: false, reason: 'saved_capability_unavailable', gaps: cyc });
  assert.equal(view.refresh().reason, 'cyclic_input');

  // Throwing read()
  readImpl = () => {
    throw new Error('boom');
  };
  assert.equal(view.refresh().reason, 'read_failed');

  // Valid snapshot then invalid apply/revoke results + re-entrancy
  const goodSnap = resolveWorldLaunch({ mode: 'new', capabilities: makeFullCapabilities() });
  readImpl = () => goodSnap;
  assert.equal(view.refresh().ok, true);

  applyImpl = () => Promise.resolve({ ok: true });
  assert.equal(view.apply().reason, 'invalid_apply_result');

  applyImpl = () => {
    throw new Error('apply boom');
  };
  assert.equal(view.apply().reason, 'apply_failed');

  applyImpl = () => ({
    ok: false,
    reason: 'saved_capability_unavailable',
    blocked: [{ key: 'seed.residents', reason: 'capability_unavailable' }],
  });
  const failApply = view.apply();
  assert.equal(failApply.ok, false);
  assert.equal(failApply.reason, 'saved_capability_unavailable');
  assert.equal(
    view.getElement().querySelector('[data-blocked-key="seed.residents"]').getAttribute('data-reason-code'),
    'capability_unavailable'
  );

  // Re-entrancy inside apply
  let reentrantApply;
  let reentrantRevoke;
  let reentrantOpen;
  applyImpl = () => {
    reentrantApply = view.apply();
    reentrantRevoke = view.revoke('local.dialogue');
    reentrantOpen = view.open();
    return goodSnap;
  };
  assert.equal(view.apply().ok, true);
  assert.equal(reentrantApply.reason, 'reentrant_call');
  assert.equal(reentrantRevoke.reason, 'reentrant_call');
  assert.equal(reentrantOpen.reason, 'reentrant_call');

  // Revoke rejections
  let revokeCalls = 0;
  revokeImpl = () => {
    revokeCalls += 1;
    return goodSnap;
  };
  assert.equal(view.revoke('seed.residents').reason, 'cannot_revoke_seed_option');
  assert.equal(view.revoke('local.nope').reason, 'invalid_revoke_key');
  assert.equal(view.revoke('').reason, 'invalid_revoke_key');
  assert.equal(view.revoke(123).reason, 'invalid_revoke_key');
  assert.equal(revokeCalls, 0);

  revokeImpl = () => {
    throw new Error('revoke boom');
  };
  assert.equal(view.revoke('local.dialogue').reason, 'revoke_failed');

  revokeImpl = () => Promise.resolve({ ok: true });
  assert.equal(view.revoke('local.dialogue').reason, 'invalid_revoke_result');

  // Disposed borrowed modalManager fails cleanly on open()
  view.close('cancelled');
  modalManager.dispose();
  assert.equal(view.open().reason, 'modal_open_failed');
  assert.equal(view.isOpen(), false);
  view.dispose();
});

test('dispose is idempotent, preserves borrowed ModalManager, disposes owned one, and turns everything into no-ops', () => {
  const { doc, modalManager } = makeHostHarness();
  const snap = resolveWorldLaunch({ mode: 'new', capabilities: makeFullCapabilities() });
  let reads = 0;
  let applies = 0;
  let revokes = 0;
  let closes = 0;

  const view = createWorldOptionsView({
    documentRef: doc,
    modalManager,
    read: () => {
      reads += 1;
      return snap;
    },
    apply: () => {
      applies += 1;
      return snap;
    },
    revoke: () => {
      revokes += 1;
      return snap;
    },
    close: () => {
      closes += 1;
    },
  });

  view.open();
  const root = view.getElement();
  const applyBtn = root.querySelector('[data-world-options-action="apply"]');
  const closeBtn = root.querySelector('[data-world-options-action="close"]');
  const revokeBtn = root.querySelector('[data-world-options-action="revoke-dialogue"]');

  view.dispose();
  view.dispose();

  assert.equal(view.isDisposed(), true);
  assert.equal(view.isOpen(), false);
  assert.equal(view.getElement(), null);
  assert.equal(view.getSnapshot(), null);
  assert.equal(view.getDraft(), null);
  assert.equal(modalManager.disposed, false, 'Must not dispose borrowed ModalManager');
  assert.equal(modalManager.isOpen('world_options'), false);
  assert.equal(closes, 0, 'Must not fire close callback on owner dispose');

  const readsAfter = reads;
  assert.equal(view.open().reason, 'disposed');
  assert.equal(view.refresh().reason, 'disposed');
  assert.equal(view.apply().reason, 'disposed');
  assert.equal(view.revoke('local.dialogue').reason, 'disposed');
  assert.equal(view.close().reason, 'disposed');
  assert.equal(view.cancel().reason, 'disposed');

  // Lingering DOM nodes have zero active listeners
  clickEl(applyBtn);
  clickEl(closeBtn);
  clickEl(revokeBtn);
  root.dispatchEvent({ type: 'keydown', key: 'Escape', bubbles: true });

  const container = doc.createElement('div');
  const noopOff = view.mountEntry(container, { variant: 'settings' });
  noopOff();
  assert.equal(container.children.length, 0);

  assert.equal(reads, readsAfter);
  assert.equal(applies, 0);
  assert.equal(revokes, 0);
  assert.equal(closes, 0);
  modalManager.dispose();

  // Owned ModalManager is disposed cleanly
  const ownedDoc = createHeadlessUiDom();
  const ownedView = createWorldOptionsView({
    documentRef: ownedDoc,
    read: () => snap,
    apply: () => snap,
    revoke: () => snap,
    close: () => {},
  });
  ownedView.open();
  assert.ok(ownedDoc.getElementById('v19-ui-modal-portal'));
  ownedView.dispose();
  assert.equal(ownedDoc.getElementById('v19-ui-modal-portal'), null);

  // Synchronous dispose inside read() and apply() does not throw
  let selfReadView;
  selfReadView = createWorldOptionsView({
    documentRef: createHeadlessUiDom(),
    read: () => {
      selfReadView.dispose();
      return snap;
    },
    apply: () => snap,
    revoke: () => snap,
    close: () => {},
  });
  assert.equal(selfReadView.open().reason, 'disposed');
  assert.equal(selfReadView.isOpen(), false);
  assert.equal(selfReadView.isDisposed(), true);

  let selfView;
  selfView = createWorldOptionsView({
    documentRef: createHeadlessUiDom(),
    read: () => snap,
    apply: () => {
      selfView.dispose();
      return snap;
    },
    revoke: () => snap,
    close: () => {},
  });
  selfView.open();
  assert.equal(selfView.apply().reason, 'disposed');
  assert.equal(selfView.isDisposed(), true);
});

test('Static export contract and hygiene of WorldOptionsView.js', () => {
  assert.deepEqual(Object.keys(WorldOptionsModule), ['createWorldOptionsView']);
  const src = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/hud/WorldOptionsView.js'), 'utf8');
  assert.equal(validateTextHygiene(src, 'src/ui/hud/WorldOptionsView.js').ok, true);
  assert.doesNotMatch(src, /\bObject\.hasOwn\b|\.findLast\s*\(|\.at\s*\(/);
  assert.doesNotMatch(src, /\b(setTimeout|setInterval|requestAnimationFrame)\b/);
  assert.doesNotMatch(src, /\bglobalThis\.(fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB)\b/);
  const styleTagRe = new RegExp(`createElement\\s*\\(\\s*['"]style['"]\\s*\\)|<${'style'}\\b`, 'i');
  const backdropRe = new RegExp(`${'backdrop'}-filter|\\bblur\\s*\\(`, 'i');
  assert.doesNotMatch(src, styleTagRe);
  assert.doesNotMatch(src, /\[Esc\]/);
  assert.doesNotMatch(src, backdropRe);
});
