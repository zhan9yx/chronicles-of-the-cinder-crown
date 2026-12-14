/**
 * @file tests/wp/W6-A3/pc-five-state-controls.test.js
 * W6-A3 Automated Verification Suite:
 *   Astra Frozen 5-State PC Keyboard + Mouse + Gamepad Interaction System.
 *
 * Covers:
 * - Static import isolation, syntax check, and text hygiene across src/input & src/controllers
 * - All 5 PC states (EXPLORATION, COMBAT_TURN, DIALOGUE, MODAL_UI, PLACEMENT_OR_FARM) + sub-modes
 * - Conflict resolution: Space vs P vs Escape vs Enter, C vs K, Z/X, V, R, O, Home
 * - Accidental End-Turn Confirmation Guard (AP/MP remain, double-tap, repeat guard, pending target/reaction)
 * - Mouse deadzone (>5px RMB drag orbit vs <=5px RMB short click CONTEXT_ACTION, out-and-back drag latch)
 * - MMB drag camera pan consumption & browser autoscroll suppression
 * - Continuous frame-rate-independent WASD tactical/placement camera pan (0 hero movement leak)
 * - Alt highlight & Tab cycling cleanly isolated per state
 * - Unified F / Gamepad A priority resolution (focused > valid interactable > facing water/resource ONLY)
 * - i18n-ready display metadata & dynamic HUD key hints (0 raw internal IDs or raw DOM tokens)
 * - GamepadAdapter V20 5-state mapping & Y long-press end-turn
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

import {
  InputContextPriority,
  EXTENDED_INPUT_CONTEXT_PRIORITY,
  PC_INPUT_STATES,
  SIMULATION_MODES,
  ENCOUNTER_MODES,
  CAMERA_MODES,
  KEY_BINDING_PRESETS,
  INPUT_ACTIONS,
  formatBindingForDisplay,
  createFiveStateKeyBindingMap,
  createKeyBindingMap,
  createFiveStateInputRouter,
  createCombatEndTurnGuard,
  END_TURN_GUARD_STATUS,
  END_TURN_BLOCK_REASONS,
  needsEndTurnConfirm,
  STANDARD_GAMEPAD_BUTTONS,
  V20_GAMEPAD_BUTTON_MAP,
  DEFAULT_END_TURN_HOLD_SEC,
} from '../../../src/input/index.js';
import {
  CameraOrbitController,
  CAMERA_PROFILE_NAMES,
  PlayerMovementController,
  MOVEMENT_MODES,
  MOVEMENT_INTENT_SOURCES,
  ApproachInteractController,
  InteractionResolver,
  INTERACTION_TARGET_TIERS,
  createPcFiveStateController,
} from '../../../src/controllers/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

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

function createHarness(options = {}) {
  const win = createMockEventTarget();
  const doc = createMockEventTarget({ hidden: false, visibilityState: 'visible', activeElement: null });
  const viewport = createMockEventTarget();
  const events = [];
  let fakeNow = options.startNow ?? 1000;
  let combatTurnState = {
    turnId: 'round1_hero1',
    actorId: 'hero_1',
    isPlayerControlled: true,
    remainingActions: 1,
    remainingBonusActions: 1,
    remainingMovementM: 9.0,
    hasPendingTarget: false,
    hasReactionWindow: false,
    hasPendingResolution: false,
  };
  let interactCandidates = [];
  let focusedTarget = null;
  let currentPad = createMockGamepad();

  const record = (type) => (payload) => {
    events.push({ type, payload });
  };

  const cameraController = new CameraOrbitController({
    initialYaw: 0,
    initialPitchDeg: 42,
    initialDistance: 9.5,
    followTargetProvider: () => ({ x: 5, y: 0, z: -4 }),
  });
  const movementController = new PlayerMovementController({
    camera: cameraController,
    initialPosition: { x: 0, y: 0, z: 0 },
    initialYaw: 0,
    navProvider: { findPath: (from, to) => ({ waypoints: [from, to], reachable: true }) },
  });
  const approachController = new ApproachInteractController({
    movementController,
    hasLineOfSight: () => true,
    isReachable: () => true,
    onInteract: record('approach_triggered'),
  });

  const controller = createPcFiveStateController({
    windowTarget: win,
    documentTarget: doc,
    viewportElement: viewport,
    cameraController,
    movementController,
    approachController,
    now: () => fakeNow,
    gamepadOptions: {
      getGamepads: () => [currentPad],
    },
    getCombatTurnState: () => combatTurnState,
    getInteractCandidates: () => interactCandidates,
    getFocusedTarget: () => focusedTarget,
    callbacks: {
      onPlanningPauseToggle: record('planning_pause'),
      onPauseMenuToggle: record('pause_menu'),
      onTacticalAnalysisToggle: record('tactical_analysis'),
      onEndTurn: record('end_turn'),
      onEndTurnConfirmRequired: record('end_turn_confirm'),
      onEndTurnBlocked: record('end_turn_blocked'),
      onStealthToggle: record('stealth'),
      onJumpTarget: record('jump_target'),
      onFlightAscend: record('flight_ascend'),
      onPartyFollowToggle: record('party_follow'),
      onFlightDescend: record('flight_descend'),
      onMountToggle: record('mount_toggle'),
      onQuickRest: record('quick_rest'),
      onShipAnchor: record('ship_anchor'),
      onPlacementRotate: record('placement_rotate'),
      onPlacementDelete: record('placement_delete'),
      onPlacementUndo: record('placement_undo'),
      onPlacementPreviewToggle: record('placement_preview'),
      onContextAction: record('context_action'),
      onInteract: record('interact'),
      onPanelToggle: record('panel_toggle'),
      onTargetCycle: record('target_cycle'),
      onHighlightChange: record('highlight'),
      onDialogueAdvance: record('dialogue_advance'),
      onDialogueBack: record('dialogue_back'),
      onDialogueOptionSelect: record('dialogue_option'),
      onUiFocusCycle: record('ui_focus'),
      onCameraTacticalToggle: record('camera_tactical'),
      onCameraReset: record('camera_reset'),
      onConfirm: record('confirm'),
      onCancel: record('cancel'),
      onModalClose: record('modal_close'),
      onPartySelect: record('party_select'),
      onActionBarSlot: record('action_bar'),
      onCombatTargetConfirm: record('combat_target_confirm'),
    },
    ...options,
  });

  return {
    win,
    doc,
    viewport,
    events,
    controller,
    cameraController,
    movementController,
    approachController,
    setNow: (ms) => {
      fakeNow = ms;
    },
    advanceNow: (ms) => {
      fakeNow += ms;
    },
    setCombatTurnState: (next) => {
      combatTurnState = { ...combatTurnState, ...next };
    },
    setInteractCandidates: (list) => {
      interactCandidates = list;
    },
    setFocusedTarget: (target) => {
      focusedTarget = target;
    },
    setPad: (pad) => {
      currentPad = pad;
    },
    pressKey: (code, extra = {}) => {
      const evt = win.dispatchEvent('keydown', { code, key: code, repeat: false, ...extra });
      win.dispatchEvent('keyup', { code, key: code, ...extra });
      return evt;
    },
  };
}

// ---------------------------------------------------------------------------
// 1. Static Import Isolation, Syntax & Text Hygiene
// ---------------------------------------------------------------------------

test('W6-A3-1: All src/input and src/controllers files pass node --check, import isolation, and text hygiene', () => {
  const inputFiles = [
    'src/input/InputContextStack.js',
    'src/input/KeyBindingMap.js',
    'src/input/GamepadAdapter.js',
    'src/input/InputRouter.js',
    'src/input/CombatEndTurnGuard.js',
    'src/input/index.js',
  ];
  const controllerFiles = [
    'src/controllers/CameraOrbitController.js',
    'src/controllers/PlayerMovementController.js',
    'src/controllers/ApproachInteractController.js',
    'src/controllers/InteractionResolver.js',
    'src/controllers/PcFiveStateController.js',
    'src/controllers/index.js',
  ];

  const forbiddenInputImports = [
    /main\.js/i,
    /\/world\//i,
    /\/systems\//i,
    /\/ui\//i,
    /\/engine\//i,
    /\/platform\//i,
    /\/dungeons\//i,
    /['"]three['"]/,
  ];

  for (const rel of [...inputFiles, ...controllerFiles]) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');

    const check = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
    assert.equal(check.status, 0, `node --check failed for ${rel}: ${check.stderr}`);

    const hygiene = validateTextHygiene(src, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed for ${rel}: ${JSON.stringify(hygiene.errors)}`);
  }

  for (const rel of inputFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');
    const imports = [...src.matchAll(/import\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
    for (const spec of imports) {
      for (const forbidden of forbiddenInputImports) {
        assert.equal(forbidden.test(spec), false, `${rel} must not import "${spec}"`);
      }
    }
    if (rel !== 'src/input/InputRouter.js') {
      assert.equal(/\baddEventListener\b/.test(src), false, `${rel} must not call addEventListener`);
    }
  }
});

// ---------------------------------------------------------------------------
// 2. Frozen V20 5-State Keymap Zero-Conflict & All 5 States Isolation
// ---------------------------------------------------------------------------

test('W6-A3-2: Frozen V20 5-state keymap (and classic Space end-turn preset) has 0 conflicts and enforces exact 5-state isolation', () => {
  const v20Map = createFiveStateKeyBindingMap();
  const v20Audit = v20Map.validateAllConflicts();
  assert.equal(v20Audit.ok, true, `V20 keymap conflicts: ${JSON.stringify(v20Audit.conflicts)}`);

  // Space vs P vs Escape vs Enter
  assert.equal(v20Map.getActionForBinding('Space', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.PLANNING_PAUSE);
  assert.equal(v20Map.getActionForBinding('Space', { state: PC_INPUT_STATES.COMBAT_TURN }), INPUT_ACTIONS.PLANNING_PAUSE);
  assert.equal(v20Map.getActionForBinding('KeyP', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.PAUSE_MENU);
  assert.equal(v20Map.getActionForBinding('Escape', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.CANCEL_OR_MENU);
  assert.equal(v20Map.getActionForBinding('Enter', { state: PC_INPUT_STATES.COMBAT_TURN }), INPUT_ACTIONS.END_TURN);
  assert.equal(v20Map.getActionForBinding('Enter', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.CONFIRM);
  assert.equal(v20Map.getActionForBinding('Enter', { state: PC_INPUT_STATES.DIALOGUE }), INPUT_ACTIONS.CONFIRM);

  // C (Stealth) vs K (Character Sheet)
  assert.equal(v20Map.getActionForBinding('KeyC', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.STEALTH_TOGGLE);
  assert.equal(v20Map.getActionForBinding('KeyK', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.PANEL_CHARACTER);
  assert.equal(v20Map.getActionForBinding('KeyC', { state: PC_INPUT_STATES.DIALOGUE }), null);
  assert.equal(v20Map.getActionForBinding('KeyK', { state: PC_INPUT_STATES.DIALOGUE }), null);

  // Z, X, V, R, O, F
  assert.equal(v20Map.getActionForBinding('KeyZ', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.JUMP_OR_ASCEND);
  assert.equal(v20Map.getActionForBinding('KeyX', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.PARTY_FOLLOW_OR_DESCEND);
  assert.equal(v20Map.getActionForBinding('KeyV', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.MOUNT_TOGGLE);
  assert.equal(v20Map.getActionForBinding('KeyR', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.QUICK_REST);
  assert.equal(v20Map.getActionForBinding('KeyR', { state: PC_INPUT_STATES.PLACEMENT_OR_FARM }), INPUT_ACTIONS.PLACEMENT_ROTATE);
  assert.equal(v20Map.getActionForBinding('KeyO', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.CAMERA_TACTICAL_TOGGLE);
  assert.equal(v20Map.getActionForBinding('KeyO', { state: PC_INPUT_STATES.DIALOGUE }), null);
  assert.equal(v20Map.getActionForBinding('KeyF', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.INTERACT);
  assert.equal(v20Map.getActionForBinding('KeyF', { state: PC_INPUT_STATES.MODAL_UI }), null);

  // Tab isolated cleanly across EXPLORATION / COMBAT_TURN / DIALOGUE / MODAL_UI
  assert.equal(v20Map.getActionForBinding('Tab', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.PANEL_PARTY_OVERVIEW);
  assert.equal(v20Map.getActionForBinding('Tab', { state: PC_INPUT_STATES.COMBAT_TURN }), INPUT_ACTIONS.TARGET_CYCLE_NEXT);
  assert.equal(v20Map.getActionForBinding('Tab', { state: PC_INPUT_STATES.DIALOGUE }), INPUT_ACTIONS.UI_FOCUS_NEXT);
  assert.equal(v20Map.getActionForBinding('Tab', { state: PC_INPUT_STATES.MODAL_UI }), INPUT_ACTIONS.UI_FOCUS_NEXT);

  // Optional classic Space end-turn preset has 0 conflicts and still separates PAUSE_MENU (KeyP)
  const classicMap = createKeyBindingMap({ preset: KEY_BINDING_PRESETS.V20_CLASSIC_SPACE_END_TURN });
  assert.equal(classicMap.validateAllConflicts().ok, true);
  assert.equal(classicMap.getActionForBinding('Space', { state: PC_INPUT_STATES.COMBAT_TURN }), INPUT_ACTIONS.END_TURN);
  assert.equal(classicMap.getActionForBinding('Space', { state: PC_INPUT_STATES.EXPLORATION }), INPUT_ACTIONS.PLANNING_PAUSE);
  assert.equal(classicMap.getActionForBinding('KeyP', { state: PC_INPUT_STATES.COMBAT_TURN }), INPUT_ACTIONS.PAUSE_MENU);
});

// ---------------------------------------------------------------------------
// 3. Space vs P vs Escape vs Enter + C/K/Z/X/V/R/O across all 5 states & sub-modes
// ---------------------------------------------------------------------------

test('W6-A3-3: Space, P, Escape, Enter, C, K, Z, X, V, R, O behave deterministically across all 5 states and mount/flight/ship sub-modes', () => {
  const h = createHarness();
  const { controller, events, pressKey } = h;

  // --- STATE 1: EXPLORATION ---
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.EXPLORATION);

  // Space -> Tactical Plan Pause ONLY (never Pause Menu, never Combat!)
  pressKey('Space');
  assert.equal(controller.simulationMode, SIMULATION_MODES.PLANNING_PAUSE);
  assert.equal(controller.encounterMode, ENCOUNTER_MODES.FREE_ROAM);
  assert.equal(events.at(-1).type, 'planning_pause');
  assert.equal(events.at(-1).payload.active, true);

  // Escape exits planning pause first (layered cancel!)
  pressKey('Escape');
  assert.equal(controller.simulationMode, SIMULATION_MODES.REALTIME);
  assert.equal(events.at(-1).type, 'planning_pause');
  assert.equal(events.at(-1).payload.active, false);

  // P opens Pause Menu (cleanly separate from Space)
  pressKey('KeyP');
  assert.equal(controller.simulationMode, SIMULATION_MODES.MENU_PAUSE);
  assert.equal(events.at(-1).type, 'pause_menu');
  pressKey('KeyP');
  assert.equal(controller.simulationMode, SIMULATION_MODES.REALTIME);

  // C toggles Stealth; K opens Character Sheet
  pressKey('KeyC');
  assert.equal(h.movementController.isStealth(), true);
  assert.equal(events.at(-1).type, 'stealth');
  pressKey('KeyK');
  assert.equal(events.at(-1).type, 'panel_toggle');
  assert.equal(events.at(-1).payload.panelId, 'character');

  // Z = Jump on foot; X = Party Follow on foot; V = Mount toggle; R = Quick Rest
  pressKey('KeyZ');
  assert.equal(events.at(-1).type, 'jump_target');
  pressKey('KeyX');
  assert.equal(events.at(-1).type, 'party_follow');
  assert.equal(h.movementController.isPartyFollowEnabled(), false);
  pressKey('KeyV');
  assert.equal(events.at(-1).type, 'mount_toggle');
  pressKey('KeyR');
  assert.equal(events.at(-1).type, 'quick_rest');

  // O toggles Tactical Overhead camera in Exploration; Home restores remembered follow distance (9.5m, NOT 24m!)
  assert.equal(h.cameraController.targetDistance, 9.5);
  pressKey('KeyO');
  assert.equal(h.cameraController.getProfileName(), CAMERA_PROFILE_NAMES.OVERHEAD);
  assert.equal(controller.cameraMode, CAMERA_MODES.OVERHEAD_TACTICAL);
  pressKey('KeyO');
  assert.equal(h.cameraController.getProfileName(), CAMERA_PROFILE_NAMES.EXPLORATION);
  assert.equal(h.cameraController.targetDistance, 9.5);
  pressKey('Home');
  assert.equal(events.at(-1).type, 'camera_reset');
  assert.equal(events.at(-1).payload.distance, 9.5);

  // --- SUB-MODE: AERIAL FLIGHT (Z ascend, X descend; Space still Planning Pause; C disabled!) ---
  controller.setExplorationSubMode('aerial_flight');
  assert.equal(controller.getActiveSubMode(), 'aerial_flight');
  const stealthBeforeFlightC = events.filter((e) => e.type === 'stealth').length;
  pressKey('KeyC');
  assert.equal(
    events.filter((e) => e.type === 'stealth').length,
    stealthBeforeFlightC,
    'C must never toggle stealth or collide with flight descend in aerial_flight'
  );
  pressKey('KeyZ');
  assert.equal(events.at(-1).type, 'flight_ascend');
  pressKey('KeyX');
  assert.equal(events.at(-1).type, 'flight_descend');
  pressKey('Space');
  assert.equal(events.at(-1).type, 'planning_pause', 'Space remains Planning Pause even during flight');
  pressKey('Space');

  // --- SUB-MODE: VEHICLE SHIP (R = Ship Anchor) ---
  controller.setExplorationSubMode('vehicle_ship');
  pressKey('KeyR');
  assert.equal(events.at(-1).type, 'ship_anchor');
  controller.setExplorationSubMode('exploration');

  // --- STATE 2: PLACEMENT_OR_FARM (R = Rotate, Space = Preview, Delete, Ctrl+Z Undo, Escape exits) ---
  controller.enterPlacementOrFarm();
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.PLACEMENT_OR_FARM);
  assert.equal(h.cameraController.getProfileName(), CAMERA_PROFILE_NAMES.PLACEMENT);
  pressKey('KeyR');
  assert.equal(events.at(-1).type, 'placement_rotate');
  assert.equal(events.at(-1).payload.angleStepDeg, 90);
  pressKey('Space');
  assert.equal(events.at(-1).type, 'placement_preview');
  assert.equal(controller.isPlacementPreviewActive(), true);
  pressKey('Delete');
  assert.equal(events.at(-1).type, 'placement_delete');
  pressKey('KeyZ', { ctrlKey: true });
  assert.equal(events.at(-1).type, 'placement_undo');
  // Bare Z must NOT trigger jump inside placement mode
  const jumpBeforePlacementZ = events.filter((e) => e.type === 'jump_target').length;
  pressKey('KeyZ');
  assert.equal(events.filter((e) => e.type === 'jump_target').length, jumpBeforePlacementZ);
  // First Escape cancels active placement selection; second Escape exits placement mode cleanly
  controller.setHasActivePlacementSelection(true);
  pressKey('Escape');
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.PLACEMENT_OR_FARM);
  assert.equal(events.at(-1).payload.layer, 'placement_selection');
  pressKey('Escape');
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.EXPLORATION);

  // --- STATE 3: DIALOGUE (Space advances, 1..9 chooses, O/C/K/J/F/Alt blocked!) ---
  controller.enterDialogue();
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.DIALOGUE);
  const countBeforeBlocked = events.length;
  pressKey('KeyO');
  pressKey('KeyC');
  pressKey('KeyK');
  pressKey('KeyJ');
  pressKey('KeyF');
  pressKey('KeyV');
  assert.equal(events.length, countBeforeBlocked, 'Dialogue must block O/C/K/J/F/V from world');
  pressKey('Space');
  assert.equal(events.at(-1).type, 'dialogue_advance');
  pressKey('Digit2');
  assert.equal(events.at(-1).type, 'dialogue_option');
  assert.equal(events.at(-1).payload.optionIndex, 1);
  controller.exitDialogue();
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.EXPLORATION);

  // --- STATE 4: MODAL_UI (topmost Escape closes only top modal; world completely isolated) ---
  controller.pushModal('inventory_modal', { toggleActionId: INPUT_ACTIONS.PANEL_INVENTORY });
  controller.pushModal('confirm_modal');
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.MODAL_UI);
  const beforeModalWorld = events.length;
  pressKey('Space');
  pressKey('KeyF');
  pressKey('KeyO');
  assert.equal(events.length, beforeModalWorld, 'ModalUI must block Space/F/O from world');
  pressKey('Escape');
  assert.equal(events.at(-1).type, 'modal_close');
  assert.equal(events.at(-1).payload.modalId, 'confirm_modal');
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.MODAL_UI);
  // Pressing I closes inventory_modal cleanly via toggleActionId
  pressKey('KeyI');
  assert.equal(events.at(-1).type, 'modal_close');
  assert.equal(events.at(-1).payload.modalId, 'inventory_modal');
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.EXPLORATION);

  controller.dispose();
  assert.equal(h.win.getListenerCount(), 0);
  assert.equal(h.viewport.getListenerCount(), 0);
});

// ---------------------------------------------------------------------------
// 4. COMBAT_TURN Enter End-Turn Confirmation Guard (AP/MP remain, double-tap, repeat guard)
// ---------------------------------------------------------------------------

test('W6-A3-4: CombatEndTurnGuard protects Enter in COMBAT_TURN against accidental AP/MP loss, repeat chaining, and illegal turn states', () => {
  const h = createHarness({ startNow: 5000 });
  const { controller, events, win, pressKey } = h;

  controller.enterCombatTurn();
  assert.equal(controller.getActivePcState(), PC_INPUT_STATES.COMBAT_TURN);

  // Space in COMBAT_TURN toggles Tactical Analysis View — NEVER ends turn!
  pressKey('Space');
  assert.equal(controller.isTacticalAnalysisActive(), true);
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 0);

  // Pure helper check when AP/MP remain
  const checkUnused = needsEndTurnConfirm({ remainingActions: 1, remainingMovementM: 6.0 });
  assert.equal(checkUnused.needed, true);
  assert.equal(checkUnused.unusedAction, true);
  assert.ok(checkUnused.label && checkUnused.i18nKey);

  // 1st Enter press with unused AP & MP -> asks for confirmation (does NOT end turn!)
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn_confirm');
  assert.equal(events.at(-1).payload.needsEndTurnConfirm, true);
  assert.equal(events.at(-1).payload.status, END_TURN_GUARD_STATUS.CONFIRM_REQUIRED);
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 0);

  // Key repeat while holding Enter MUST NOT confirm or chain consecutive turns!
  win.dispatchEvent('keydown', { code: 'Enter', key: 'Enter', repeat: true });
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 0);

  // Escape cancels pending end-turn confirmation cleanly
  pressKey('Escape');
  assert.equal(events.at(-1).type, 'cancel');
  assert.equal(events.at(-1).payload.layer, 'end_turn_confirm');
  assert.equal(controller.endTurnGuard.getPendingConfirm(), null);

  // Arm again, let confirm window expire (> 3000ms), pressing Enter re-arms instead of ending!
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn_confirm');
  h.advanceNow(3500);
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn_confirm');
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 0);

  // 2nd Enter within confirm window -> CONFIRMED!
  h.advanceNow(400);
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn');
  assert.equal(events.at(-1).payload.status, END_TURN_GUARD_STATUS.CONFIRMED);
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 1);

  // Idempotent lock: pressing Enter again for the same turnId is blocked!
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn_blocked');
  assert.equal(events.at(-1).payload.reason, END_TURN_BLOCK_REASONS.TURN_ALREADY_ENDED);

  // Non-player turn is strictly blocked
  h.setCombatTurnState({ turnId: 'round1_goblin', actorId: 'goblin_1', isPlayerControlled: false });
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn_blocked');
  assert.equal(events.at(-1).payload.reason, END_TURN_BLOCK_REASONS.NOT_PLAYER_TURN);

  // Pending reaction window or active combat targeting blocks end turn
  h.setCombatTurnState({
    turnId: 'round1_hero2',
    actorId: 'hero_2',
    isPlayerControlled: true,
    remainingActions: 0,
    remainingMovementM: 0,
    hasReactionWindow: true,
  });
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn_blocked');
  assert.equal(events.at(-1).payload.reason, END_TURN_BLOCK_REASONS.PENDING_ACTION_OR_REACTION);

  // When 0 AP and 0 MP remain (and no pending reaction), 1st Enter ends turn immediately!
  h.setCombatTurnState({ hasReactionWindow: false });
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn');
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 2);

  // Veteran option: disabling confirmUnusedResources ends turn immediately even with AP remaining
  controller.endTurnGuard.setConfirmUnusedResources(false);
  h.setCombatTurnState({
    turnId: 'round2_hero1',
    actorId: 'hero_1',
    remainingActions: 1,
    remainingMovementM: 9.0,
  });
  pressKey('Enter');
  assert.equal(events.at(-1).type, 'end_turn');
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 3);

  // Direct standalone CombatEndTurnGuard repeat check
  const standalone = createCombatEndTurnGuard({ confirmUnusedResources: false });
  const repRes = standalone.requestEndTurn({ turnId: 't9', isPlayerControlled: true, repeat: true });
  assert.equal(repRes.allowed, false);
  assert.equal(repRes.reason, END_TURN_BLOCK_REASONS.KEY_REPEAT_BLOCKED);

  controller.dispose();
});

// ---------------------------------------------------------------------------
// 5. Q/E + RMB Drag (>5px) vs RMB Short Click (<5px) vs MMB Pan vs Continuous Tactical WASD
// ---------------------------------------------------------------------------

test('W6-A3-5: Q/E + RMB drag (>5px) orbits smoothly, RMB short click (<5px) fires CONTEXT_ACTION with 0 snap, MMB pans without scroll leak, and Combat WASD pans continuously', () => {
  const h = createHarness();
  const { controller, cameraController, movementController, viewport, win, events } = h;

  // 1. Q/E smooth orbit
  const yawStart = cameraController.targetYaw;
  win.dispatchEvent('keydown', { code: 'KeyE', key: 'e' });
  controller.update(0.1);
  win.dispatchEvent('keyup', { code: 'KeyE', key: 'e' });
  assert.ok(cameraController.targetYaw > yawStart, 'KeyE must orbit camera yaw smoothly');

  // 2. RMB short click (3px <= 5px deadzone): ZERO camera yaw/pitch snap + emits CONTEXT_ACTION!
  const yawBeforeShortRmb = cameraController.targetYaw;
  const pitchBeforeShortRmb = cameraController.targetPitch;
  viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 1, clientX: 300, clientY: 200 });
  viewport.dispatchEvent('pointermove', { clientX: 303, clientY: 201 }); // 3.16px <= 5px
  viewport.dispatchEvent('pointerup', { button: 2, pointerId: 1, clientX: 303, clientY: 201 });

  assert.equal(cameraController.targetYaw, yawBeforeShortRmb, 'RMB short click must NOT snap yaw');
  assert.equal(cameraController.targetPitch, pitchBeforeShortRmb, 'RMB short click must NOT snap pitch');
  assert.equal(events.at(-1).type, 'context_action', 'RMB short click (<5px) must emit CONTEXT_ACTION');

  // 3. RMB drag (>5px): smooth yaw/pitch orbit + ZERO CONTEXT_ACTION on release!
  const ctxCountBeforeDrag = events.filter((e) => e.type === 'context_action').length;
  viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 2, clientX: 300, clientY: 200 });
  viewport.dispatchEvent('pointermove', { clientX: 330, clientY: 220 }); // 36px > 5px
  viewport.dispatchEvent('pointerup', { button: 2, pointerId: 2, clientX: 330, clientY: 220 });

  assert.notEqual(cameraController.targetYaw, yawBeforeShortRmb, 'RMB drag >5px must orbit yaw');
  assert.notEqual(cameraController.targetPitch, pitchBeforeShortRmb, 'RMB drag >5px must orbit pitch');
  assert.equal(
    events.filter((e) => e.type === 'context_action').length,
    ctxCountBeforeDrag,
    'RMB drag >5px must NEVER trigger CONTEXT_ACTION on release'
  );

  // 4. RMB drag out-and-back (moves 20px out and returns to exact start pixel): STILL a drag, 0 CONTEXT_ACTION!
  viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 3, clientX: 300, clientY: 200 });
  viewport.dispatchEvent('pointermove', { clientX: 320, clientY: 200 });
  viewport.dispatchEvent('pointermove', { clientX: 300, clientY: 200 });
  viewport.dispatchEvent('pointerup', { button: 2, pointerId: 3, clientX: 300, clientY: 200 });
  assert.equal(
    events.filter((e) => e.type === 'context_action').length,
    ctxCountBeforeDrag,
    'RMB out-and-back drag must NEVER trigger CONTEXT_ACTION'
  );

  // 5. RMB short click in COMBAT_TARGETING cancels aiming cleanly (never attacks or snaps camera!)
  controller.enterCombatTurn();
  controller.enterCombatTargeting();
  const yawInAim = cameraController.targetYaw;
  viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 4, clientX: 400, clientY: 300 });
  viewport.dispatchEvent('pointerup', { button: 2, pointerId: 4, clientX: 401, clientY: 300 });
  assert.equal(cameraController.targetYaw, yawInAim);
  assert.equal(events.at(-1).type, 'cancel');
  assert.equal(events.at(-1).payload.layer, 'combat_targeting');
  assert.equal(events.filter((e) => e.type === 'combat_target_confirm').length, 0);

  // 6. MMB drag pans camera target & calls preventDefault so browser autoscroll NEVER leaks!
  const targetBeforePan = { ...cameraController.target };
  const mdEvt = viewport.dispatchEvent('mousedown', { button: 1, clientX: 500, clientY: 400 });
  const pdEvt = viewport.dispatchEvent('pointerdown', { button: 1, pointerId: 5, clientX: 500, clientY: 400 });
  const pmEvt = viewport.dispatchEvent('pointermove', { clientX: 560, clientY: 440 });
  viewport.dispatchEvent('pointerup', { button: 1, pointerId: 5, clientX: 560, clientY: 440 });
  const auxEvt = viewport.dispatchEvent('auxclick', { button: 1, clientX: 560, clientY: 440 });

  assert.equal(mdEvt.defaultPrevented, true, 'MMB mousedown must prevent browser autoscroll');
  assert.equal(pdEvt.defaultPrevented, true, 'MMB pointerdown must prevent default');
  assert.equal(pmEvt.defaultPrevented, true, 'MMB pointermove drag must prevent default');
  assert.equal(auxEvt.defaultPrevented, true, 'MMB auxclick must prevent default');
  assert.ok(
    Math.hypot(
      cameraController.target.x - targetBeforePan.x,
      cameraController.target.z - targetBeforePan.z
    ) > 0.2,
    'MMB drag must pan camera focus target along XZ plane'
  );

  // 7. Continuous WASD camera pan in COMBAT_TURN: smooth frame-rate-independent pan, 0 hero walk!
  const heroPosBeforeCombatW = movementController.getPosition();
  const camTargetBeforeCombatW = { ...cameraController.target };
  win.dispatchEvent('keydown', { code: 'KeyW', key: 'w' });
  for (let i = 0; i < 15; i += 1) controller.update(1 / 60);
  win.dispatchEvent('keyup', { code: 'KeyW', key: 'w' });
  const heroPosAfterCombatW = movementController.getPosition();
  assert.deepEqual(heroPosAfterCombatW, heroPosBeforeCombatW, 'Combat WASD must NOT free-walk hero');
  assert.ok(
    Math.hypot(
      cameraController.target.x - camTargetBeforeCombatW.x,
      cameraController.target.z - camTargetBeforeCombatW.z
    ) > 1.0,
    'Combat WASD must smoothly pan tactical camera'
  );

  // 8. Dialogue blocks RMB orbit drag, while RMB short click returns one level
  controller.enterDialogue();
  const yawInDialogue = cameraController.targetYaw;
  viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 6, clientX: 100, clientY: 100 });
  viewport.dispatchEvent('pointermove', { clientX: 160, clientY: 130 });
  viewport.dispatchEvent('pointerup', { button: 2, pointerId: 6, clientX: 160, clientY: 130 });
  assert.equal(cameraController.targetYaw, yawInDialogue, 'Dialogue must block RMB camera orbit');
  assert.equal(events.filter((e) => e.type === 'dialogue_back').length, 0);

  viewport.dispatchEvent('pointerdown', { button: 2, pointerId: 7, clientX: 100, clientY: 100 });
  viewport.dispatchEvent('pointerup', { button: 2, pointerId: 7, clientX: 101, clientY: 100 });
  assert.equal(events.at(-1).type, 'dialogue_back', 'RMB short click in Dialogue triggers back');

  controller.dispose();
});

// ---------------------------------------------------------------------------
// 6. Alt Highlight & Tab Isolation Across All 5 States
// ---------------------------------------------------------------------------

test('W6-A3-6: Alt tactile highlight and Tab cycling stay cleanly isolated per state', () => {
  const h = createHarness();
  const { controller, win, events, pressKey } = h;

  // EXPLORATION: Alt -> world highlight; Tab -> Party Overview
  win.dispatchEvent('keydown', { code: 'AltLeft', key: 'Alt', altKey: true });
  assert.deepEqual(controller.getHighlightState(), { active: true, layer: 'world', maxLabels: 12 });
  win.dispatchEvent('keyup', { code: 'AltLeft', key: 'Alt' });
  assert.equal(controller.getHighlightState().active, false);

  pressKey('Tab');
  assert.equal(events.at(-1).type, 'panel_toggle');
  assert.equal(events.at(-1).payload.panelId, 'party_overview');

  // COMBAT_TURN: Alt -> tactical highlight; Tab / Shift+Tab -> Target Cycle (never Party Overview!)
  controller.enterCombatTurn();
  win.dispatchEvent('keydown', { code: 'AltLeft', key: 'Alt', altKey: true });
  assert.equal(controller.getHighlightState().layer, 'tactical');
  win.dispatchEvent('keyup', { code: 'AltLeft', key: 'Alt' });

  pressKey('Tab');
  assert.equal(events.at(-1).type, 'target_cycle');
  assert.equal(events.at(-1).payload.delta, 1);
  pressKey('Tab', { shiftKey: true });
  assert.equal(events.at(-1).type, 'target_cycle');
  assert.equal(events.at(-1).payload.delta, -1);

  // PLACEMENT_OR_FARM: Alt -> placement highlight
  controller.enterPlacementOrFarm();
  win.dispatchEvent('keydown', { code: 'AltLeft', key: 'Alt', altKey: true });
  assert.equal(controller.getHighlightState().layer, 'placement');
  win.dispatchEvent('keyup', { code: 'AltLeft', key: 'Alt' });
  controller.exitPlacementOrFarm();

  // DIALOGUE & MODAL_UI: Alt blocked (never activates); Tab cycles UI focus!
  controller.enterDialogue();
  win.dispatchEvent('keydown', { code: 'AltLeft', key: 'Alt', altKey: true });
  assert.equal(controller.getHighlightState().active, false, 'Alt must not leak highlight in Dialogue');
  pressKey('Tab');
  assert.equal(events.at(-1).type, 'ui_focus');
  assert.equal(events.at(-1).payload.pcState, PC_INPUT_STATES.DIALOGUE);

  controller.pushModal('codex_modal');
  win.dispatchEvent('keydown', { code: 'AltLeft', key: 'Alt', altKey: true });
  assert.equal(controller.getHighlightState().active, false, 'Alt must not leak highlight in ModalUI');
  pressKey('Tab', { shiftKey: true });
  assert.equal(events.at(-1).type, 'ui_focus');
  assert.equal(events.at(-1).payload.delta, -1);
  assert.equal(events.at(-1).payload.pcState, PC_INPUT_STATES.MODAL_UI);

  controller.dispose();
});

// ---------------------------------------------------------------------------
// 7. Unified F / Gamepad A Priority Resolution & Zero Rogue Fishing
// ---------------------------------------------------------------------------

test('W6-A3-7: Unified F and Gamepad A strictly enforce focused > nearest interactable > facing water/resource ONLY (zero rogue fishing)', () => {
  let fakeNow = 1000;
  const resolver = new InteractionResolver({
    now: () => fakeNow,
    focusHysteresisMs: 150,
  });

  const actorPos = { x: 0, y: 0, z: 0 };
  const facingNorth = { x: 0, z: 1 }; // yaw = 0 (+Z)

  const npcBlacksmith = {
    entityId: 'npc_bren',
    kind: 'npc',
    displayName: '铁匠布伦',
    position: { x: 0, y: 0, z: 2.0 },
    interactionRadius: 2.2,
    floorId: 0,
    priority: 70,
  };
  const doorTavern = {
    entityId: 'door_tavern',
    kind: 'door',
    displayName: '酒馆木门',
    position: { x: 1.0, y: 0, z: 2.5 },
    interactionRadius: 1.8,
    floorId: 0,
    priority: 60,
  };
  const waterSpotAhead = {
    entityId: 'water_river',
    kind: 'water_edge',
    displayName: '灰烬河岸',
    position: { x: 0, y: 0, z: 1.6 },
    interactionRadius: 2.8,
    floorId: 0,
  };
  const waterSpotBehind = {
    entityId: 'water_behind',
    kind: 'fishing_spot',
    displayName: '身后池塘',
    position: { x: 0, y: 0, z: -1.4 },
    interactionRadius: 2.8,
    floorId: 0,
  };
  const stolenChest = {
    entityId: 'chest_steal',
    kind: 'chest',
    displayName: '卫兵私箱',
    position: { x: 0, y: 0, z: 1.0 },
    interactionRadius: 1.5,
    floorId: 0,
    dangerous: true,
  };

  // Case 1: Explicitly focused target (doorTavern) beats closer NPC & closer water!
  const resFocused = resolver.resolvePrimaryInteract([npcBlacksmith, doorTavern, waterSpotAhead], {
    actorPos,
    actorForward: facingNorth,
    actorFloorId: 0,
    focusedTarget: doorTavern,
  });
  assert.equal(resFocused.ok, true);
  assert.equal(resFocused.tier, INTERACTION_TARGET_TIERS.FOCUSED);
  assert.equal(resFocused.targetId, 'door_tavern');
  assert.equal(resFocused.prompt.fullLabel, '[F] 开关酒馆木门');

  // Case 2: Without explicit focus, valid NPC beats closer water spot AND ignores dangerous auto-steal!
  resolver.clearLockedFocus();
  const resNpc = resolver.resolvePrimaryInteract([waterSpotAhead, stolenChest, npcBlacksmith], {
    actorPos,
    actorForward: facingNorth,
    actorFloorId: 0,
  });
  assert.equal(resNpc.ok, true);
  assert.equal(resNpc.tier, INTERACTION_TARGET_TIERS.INTERACTABLE);
  assert.equal(resNpc.targetId, 'npc_bren');
  assert.equal(resNpc.prompt.fullLabel, '[F] 交谈铁匠布伦');

  // Case 3: NO rogue fishing fallback when water is behind actor (not facing water) and no interactables exist!
  resolver.clearLockedFocus();
  const resNoRogueFish = resolver.resolvePrimaryInteract([waterSpotBehind], {
    actorPos,
    actorForward: facingNorth,
    actorFloorId: 0,
  });
  assert.equal(resNoRogueFish.ok, false, 'Must NOT trigger fishing when actor is facing away from water');
  assert.equal(resNoRogueFish.reason, 'NO_VALID_INTERACTABLE');

  // Case 4: Water fishing ONLY triggers when NO interactable exists AND actor IS facing water!
  const resFacingWater = resolver.resolvePrimaryInteract([waterSpotAhead], {
    actorPos,
    actorForward: facingNorth,
    actorFloorId: 0,
  });
  assert.equal(resFacingWater.ok, true);
  assert.equal(resFacingWater.tier, INTERACTION_TARGET_TIERS.WATER_OR_RESOURCE);
  assert.equal(resFacingWater.targetId, 'water_river');
  assert.equal(resFacingWater.prompt.verbLabel, '垂钓');

  // Case 5: 150ms focus hysteresis holds previous focus against micro-jitter
  resolver.clearLockedFocus();
  const chestA = { entityId: 'chest_a', kind: 'chest', displayName: '左宝箱', position: { x: -0.3, y: 0, z: 1.5 }, floorId: 0 };
  const chestB = { entityId: 'chest_b', kind: 'chest', displayName: '右宝箱', position: { x: 0.3, y: 0, z: 1.55 }, floorId: 0 };
  const firstPick = resolver.resolvePrimaryInteract([chestA, chestB], {
    actorPos,
    actorForward: facingNorth,
    actorFloorId: 0,
    nowMs: 2000,
  });
  assert.equal(firstPick.targetId, 'chest_a');
  // 40ms later chestB inches slightly closer -> hysteresis holds chest_a!
  chestB.position.z = 1.48;
  const heldPick = resolver.resolvePrimaryInteract([chestA, chestB], {
    actorPos,
    actorForward: facingNorth,
    actorFloorId: 0,
    nowMs: 2040,
  });
  assert.equal(heldPick.targetId, 'chest_a', '150ms focus hysteresis must prevent prompt flicker');

  // Case 6: COMBAT_TURN filters out casual NPC talk / fishing and allows combat-legal lever
  resolver.clearLockedFocus();
  const combatLever = {
    entityId: 'lever_gate',
    kind: 'lever',
    displayName: '吊桥拉杆',
    position: { x: 0, y: 0, z: 1.8 },
    floorId: 0,
  };
  const resCombat = resolver.resolvePrimaryInteract([npcBlacksmith, waterSpotAhead, combatLever], {
    pcState: PC_INPUT_STATES.COMBAT_TURN,
    actorPos,
    actorForward: facingNorth,
    actorFloorId: 0,
  });
  assert.equal(resCombat.ok, true);
  assert.equal(resCombat.targetId, 'lever_gate');

  // Case 7: Keyboard F and Gamepad A produce identical target resolution through PcFiveStateController
  const h = createHarness();
  h.setInteractCandidates([waterSpotAhead, npcBlacksmith]);
  h.pressKey('KeyF');
  const kbInteract = h.events.find((e) => e.type === 'interact');
  assert.equal(kbInteract.payload.result.resolved.targetId, 'npc_bren');

  h.events.length = 0;
  h.setPad(createMockGamepad({ pressedButtons: [STANDARD_GAMEPAD_BUTTONS.SOUTH] }));
  h.controller.inputRouter.pollGamepad(1 / 60, 2000);
  const gpInteract = h.events.find((e) => e.type === 'interact');
  assert.equal(gpInteract.payload.result.resolved.targetId, 'npc_bren');

  h.controller.dispose();
});

// ---------------------------------------------------------------------------
// 8. i18n-Ready Display Metadata & Dynamic HUD Hints (0 Raw Internal IDs)
// ---------------------------------------------------------------------------

test('W6-A3-8: KeyBindingMap and PcFiveStateController emit clean i18n-ready Chinese HUD hints with zero raw internal IDs or raw DOM codes', () => {
  const h = createHarness();
  const { controller } = h;
  const rawInternalIdPattern = /^[a-z]+_[a-z0-9_]+$/;
  const rawDomCodePattern = /\b(Key[A-Z]|Digit[0-9]|Mouse(Left|Right|Middle)|Alt(Left|Right)|Shift(Left|Right)|WheelY)\b/;

  const statesToAudit = [
    { state: PC_INPUT_STATES.EXPLORATION, subMode: 'exploration' },
    { state: PC_INPUT_STATES.EXPLORATION, subMode: 'aerial_flight' },
    { state: PC_INPUT_STATES.EXPLORATION, subMode: 'vehicle_ship' },
    { state: PC_INPUT_STATES.COMBAT_TURN, subMode: 'combat_turn' },
    { state: PC_INPUT_STATES.DIALOGUE, subMode: 'dialogue' },
    { state: PC_INPUT_STATES.MODAL_UI, subMode: 'modal_ui' },
    { state: PC_INPUT_STATES.PLACEMENT_OR_FARM, subMode: 'placement_or_farm' },
  ];

  for (const { state, subMode } of statesToAudit) {
    const hints = controller.keyBindings.getHintsForState(state, { subMode });
    assert.ok(hints.length > 0, `Expected non-empty hints for ${state}/${subMode}`);

    for (const hint of hints) {
      assert.equal(typeof hint.i18nKey, 'string');
      assert.ok(hint.i18nKey.startsWith('input.'), `Expected structured i18nKey, got "${hint.i18nKey}"`);
      assert.equal(rawInternalIdPattern.test(hint.label), false, `Raw internal ID leaked into label: ${hint.label}`);
      assert.equal(rawDomCodePattern.test(hint.keyLabel), false, `Raw DOM code leaked into keyLabel: ${hint.keyLabel}`);
      assert.equal(validateTextHygiene(hint).ok, true, `Text hygiene failed for hint ${hint.actionId}`);
    }
  }

  // Verify contextual submode labels (flight Z/X, ship R, placement R)
  const flightHints = controller.keyBindings.getHintsForState(PC_INPUT_STATES.EXPLORATION, { subMode: 'aerial_flight' });
  assert.equal(flightHints.find((x) => x.actionId === INPUT_ACTIONS.JUMP_OR_ASCEND)?.label, '飞行上升/起飞');
  assert.equal(flightHints.find((x) => x.actionId === INPUT_ACTIONS.PARTY_FOLLOW_OR_DESCEND)?.label, '飞行下降');

  const shipHints = controller.keyBindings.getHintsForState(PC_INPUT_STATES.EXPLORATION, { subMode: 'vehicle_ship' });
  assert.equal(shipHints.find((x) => x.actionId === INPUT_ACTIONS.QUICK_REST)?.label, '下锚/起锚');

  // Dynamic hint updates when player rebinds INTERACT from F to G
  const rebindRes = controller.keyBindings.rebind(INPUT_ACTIONS.INTERACT, ['KeyG']);
  assert.equal(rebindRes.ok, true);
  const liveHints = controller.getHudBindingHints();
  assert.equal(liveHints.find((x) => x.actionId === INPUT_ACTIONS.INTERACT)?.keyLabel, 'G');
  assert.equal(formatBindingForDisplay('Ctrl+KeyZ'), 'Ctrl+Z');
  assert.equal(formatBindingForDisplay('MouseMiddle'), '中键');

  controller.dispose();
});

// ---------------------------------------------------------------------------
// 9. GamepadAdapter V20 5-State Mapping, Long-Press Y End-Turn & MovementIntent
// ---------------------------------------------------------------------------

test('W6-A3-9: GamepadAdapter V20 mapping, Y long-press End Turn, and MovementIntent ownership work cleanly', () => {
  const h = createHarness({ startNow: 1000 });
  const { controller, movementController, events } = h;

  // Verify V20 gamepad mapping applied automatically by createFiveStateInputRouter
  const btnMap = controller.inputRouter.gamepad.getButtonMap();
  assert.equal(btnMap[STANDARD_GAMEPAD_BUTTONS.SOUTH], V20_GAMEPAD_BUTTON_MAP[STANDARD_GAMEPAD_BUTTONS.SOUTH]);
  assert.equal(btnMap[STANDARD_GAMEPAD_BUTTONS.WEST], INPUT_ACTIONS.CONTEXT_ACTION);
  assert.equal(btnMap[STANDARD_GAMEPAD_BUTTONS.NORTH], INPUT_ACTIONS.PLANNING_PAUSE);
  assert.equal(btnMap[STANDARD_GAMEPAD_BUTTONS.L2], INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES);
  assert.equal(btnMap[STANDARD_GAMEPAD_BUTTONS.R2], INPUT_ACTIONS.RADIAL_MENU);
  assert.equal(btnMap[STANDARD_GAMEPAD_BUTTONS.START], INPUT_ACTIONS.PAUSE_MENU);

  // MovementIntent generation tracks click -> keyboard override cleanly
  movementController.requestMoveTo({ x: 20, y: 0, z: 0 });
  const clickIntent = movementController.getMovementIntent();
  assert.equal(clickIntent.source, MOVEMENT_INTENT_SOURCES.CLICK);
  assert.equal(clickIntent.mode, MOVEMENT_MODES.CLICK_PATH);

  h.win.dispatchEvent('keydown', { code: 'KeyW', key: 'w' });
  const kbIntent = movementController.getMovementIntent();
  assert.equal(kbIntent.source, MOVEMENT_INTENT_SOURCES.KEYBOARD);
  assert.ok(kbIntent.generation > clickIntent.generation);
  h.win.dispatchEvent('keyup', { code: 'KeyW', key: 'w' });

  // Gamepad Y long-press (>= 0.55s) in COMBAT_TURN fires END_TURN (respecting CombatEndTurnGuard!)
  controller.enterCombatTurn();
  controller.endTurnGuard.setConfirmUnusedResources(false);
  h.setCombatTurnState({ turnId: 'gp_turn_1', isPlayerControlled: true });

  h.setPad(createMockGamepad({ pressedButtons: [STANDARD_GAMEPAD_BUTTONS.NORTH] }));
  // Initial press triggers tactical analysis (PLANNING_PAUSE), NOT end_turn yet
  controller.inputRouter.pollGamepad(0.05, 1050);
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 0);
  // Hold past DEFAULT_END_TURN_HOLD_SEC (0.55s) -> emits END_TURN once!
  controller.inputRouter.pollGamepad(0.25, 1300);
  controller.inputRouter.pollGamepad(0.25, 1550);
  controller.inputRouter.pollGamepad(0.10, 1650);
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 1);
  // Continuing to hold or releasing does NOT double-fire END_TURN
  controller.inputRouter.pollGamepad(0.25, 1900);
  h.setPad(createMockGamepad({ pressedButtons: [] }));
  controller.inputRouter.pollGamepad(0.05, 1950);
  assert.equal(events.filter((e) => e.type === 'end_turn').length, 1);
  assert.equal(DEFAULT_END_TURN_HOLD_SEC, 0.55);

  controller.dispose();
});
