/**
 * @file src/controllers/PcFiveStateController.js
 * W6-A3 Unified 5-State PC Keyboard + Mouse + Gamepad Coordinator.
 *
 * Bridges InputRouter (V20 5-state keymap), InputContextStack, CombatEndTurnGuard,
 * CameraOrbitController, PlayerMovementController, ApproachInteractController, and
 * InteractionResolver into a single clean integration point for `I6` (`src/main.js`).
 */

import {
  PC_INPUT_STATES,
  EXTENDED_INPUT_CONTEXT_PRIORITY,
  CAMERA_MODES,
  SIMULATION_MODES,
  ENCOUNTER_MODES,
  INPUT_ACTIONS,
  KEY_BINDING_PRESETS,
  createFiveStateInputRouter,
  createCombatEndTurnGuard,
} from '../input/index.js';
import { CameraOrbitController, CAMERA_PROFILE_NAMES } from './CameraOrbitController.js';
import { PlayerMovementController } from './PlayerMovementController.js';
import { ApproachInteractController } from './ApproachInteractController.js';
import { InteractionResolver } from './InteractionResolver.js';

export class PcFiveStateController {
  /**
   * @param {object} [options]
   * @param {import('../input/InputRouter.js').InputRouter} [options.inputRouter]
   * @param {import('./CameraOrbitController.js').CameraOrbitController} [options.cameraController]
   * @param {import('./PlayerMovementController.js').PlayerMovementController} [options.movementController]
   * @param {import('./ApproachInteractController.js').ApproachInteractController} [options.approachController]
   * @param {import('./InteractionResolver.js').InteractionResolver} [options.interactionResolver]
   * @param {import('../input/CombatEndTurnGuard.js').CombatEndTurnGuard} [options.endTurnGuard]
   * @param {() => object} [options.getCombatTurnState]
   * @param {() => Array<object>} [options.getInteractCandidates]
   * @param {() => object | null} [options.getFocusedTarget]
   * @param {object} [options.callbacks]
   */
  constructor(options = {}) {
    this._ownsRouter = !options.inputRouter;
    this.inputRouter =
      options.inputRouter ||
      createFiveStateInputRouter({
        preset: options.preset || KEY_BINDING_PRESETS.V20_FIVE_STATE,
        windowTarget: options.windowTarget,
        documentTarget: options.documentTarget,
        viewportElement: options.viewportElement,
        dragThresholdPx: options.dragThresholdPx ?? 5,
        gamepadOptions: options.gamepadOptions,
        now: options.now,
      });

    this.stack = this.inputRouter.stack;
    this.keyBindings = this.inputRouter.keyBindings;
    this.cameraController = options.cameraController || new CameraOrbitController();
    this.movementController =
      options.movementController ||
      new PlayerMovementController({ camera: this.cameraController });
    this.interactionResolver = options.interactionResolver || new InteractionResolver({ now: options.now });
    this.approachController =
      options.approachController ||
      new ApproachInteractController({
        movementController: this.movementController,
        interactionResolver: this.interactionResolver,
      });
    this.endTurnGuard =
      options.endTurnGuard ||
      createCombatEndTurnGuard({
        confirmUnusedResources: options.confirmUnusedResources !== false,
        confirmWindowMs: options.confirmWindowMs,
        minUnusedMovementM: options.minUnusedMovementM,
        now: options.now,
      });

    this._getCombatTurnState =
      typeof options.getCombatTurnState === 'function' ? options.getCombatTurnState : () => ({});
    this._getInteractCandidates =
      typeof options.getInteractCandidates === 'function' ? options.getInteractCandidates : () => [];
    this._getFocusedTarget =
      typeof options.getFocusedTarget === 'function' ? options.getFocusedTarget : () => null;
    this._callbacks = { ...(options.callbacks || {}) };

    // Orthogonal runtime modes (Astra §6.6)
    this.cameraMode = CAMERA_MODES.STANDARD_EXPLORE;
    this.simulationMode = SIMULATION_MODES.REALTIME;
    this.encounterMode = ENCOUNTER_MODES.FREE_ROAM;

    this._tacticalAnalysisActive = false;
    this._highlightState = { active: false, layer: null, maxLabels: 12 };
    this._placementPreviewActive = false;
    this._hasActivePlacementSelection = false;
    this._disposed = false;

    // Owned context tokens per state layer
    this._baseToken = null;
    this._subModeToken = null;
    this._combatToken = null;
    this._combatTargetingToken = null;
    this._placementToken = null;
    this._dialogueToken = null;
    this._modalTokens = [];

    this._installBaseExplorationContext();
  }

  getActivePcState() {
    return this.stack.getActivePcState();
  }

  getActiveSubMode() {
    return this.stack.getActiveSubMode();
  }

  getHighlightState() {
    return { ...this._highlightState };
  }

  isTacticalAnalysisActive() {
    return this._tacticalAnalysisActive;
  }

  isPlacementPreviewActive() {
    return this._placementPreviewActive;
  }

  setHasActivePlacementSelection(active) {
    this._hasActivePlacementSelection = Boolean(active);
  }

  getRuntimeModes() {
    return {
      pcState: this.getActivePcState(),
      subMode: this.getActiveSubMode(),
      cameraMode: this.cameraMode,
      simulationMode: this.simulationMode,
      encounterMode: this.encounterMode,
    };
  }

  /**
   * Generate live, i18n-ready HUD binding hints for the currently active state & subMode.
   */
  getHudBindingHints(options = {}) {
    return this.inputRouter.getActiveKeyHints(options);
  }

  // ---- Explicit 5-State Transitions ----

  setExplorationSubMode(subMode = 'exploration', options = {}) {
    if (this._subModeToken) {
      this._subModeToken.release();
      this._subModeToken = null;
    }
    const normalized = String(subMode || 'exploration').trim().toLowerCase();
    if (normalized === 'exploration') {
      if (this.simulationMode === SIMULATION_MODES.PLANNING_PAUSE) {
        this.simulationMode = SIMULATION_MODES.REALTIME;
      }
      return null;
    }

    const priorityMap = {
      mounted: EXTENDED_INPUT_CONTEXT_PRIORITY.MOUNTED,
      aerial_flight: EXTENDED_INPUT_CONTEXT_PRIORITY.MOUNTED,
      vehicle_ship: EXTENDED_INPUT_CONTEXT_PRIORITY.VEHICLE_SHIP,
      planning: EXTENDED_INPUT_CONTEXT_PRIORITY.PLANNING,
    };

    const priority = priorityMap[normalized] ?? EXTENDED_INPUT_CONTEXT_PRIORITY.MOUNTED;
    this._subModeToken = this.stack.pushStateContext(PC_INPUT_STATES.EXPLORATION, {
      id: `submode_${normalized}`,
      subMode: normalized,
      priority,
      blocking: true,
      owner: 'PcFiveStateController',
      capabilities: options.capabilities,
      handle: (action) => this._handleExplorationAction(action, normalized),
      onExit: () => {
        this.cameraController.resetTransientInput();
      },
    });
    return this._subModeToken;
  }

  enterCombatTurn(options = {}) {
    if (this._combatToken && !this._combatToken.released) {
      return this._combatToken;
    }
    this.encounterMode = ENCOUNTER_MODES.COMBAT_TURN;
    this.movementController.setInputState(PC_INPUT_STATES.COMBAT_TURN);
    this.cameraController.setWasdPanEnabled(true);
    this.endTurnGuard.notifyTurnChanged();

    this._combatToken = this.stack.pushStateContext(PC_INPUT_STATES.COMBAT_TURN, {
      id: options.id || 'combat_turn',
      subMode: 'combat_turn',
      priority: EXTENDED_INPUT_CONTEXT_PRIORITY.COMBAT,
      blocking: true,
      owner: 'PcFiveStateController',
      handle: (action) => this._handleCombatAction(action),
      onExit: () => {
        this.cameraController.setWasdPanEnabled(false);
        this.cameraController.resetTransientInput();
        this.endTurnGuard.cancelPendingConfirm();
        this._tacticalAnalysisActive = false;
        this._setHighlight(false, null);
      },
    });
    return this._combatToken;
  }

  exitCombatTurn() {
    this.exitCombatTargeting();
    if (this._combatToken) {
      this._combatToken.release();
      this._combatToken = null;
    }
    this.encounterMode = ENCOUNTER_MODES.FREE_ROAM;
    this.movementController.setInputState(this.getActivePcState());
    this.cameraController.setWasdPanEnabled(this.getActivePcState() === PC_INPUT_STATES.PLACEMENT_OR_FARM);
    this.endTurnGuard.reset();
  }

  enterCombatTargeting(options = {}) {
    if (this._combatTargetingToken && !this._combatTargetingToken.released) {
      return this._combatTargetingToken;
    }
    this._combatTargetingToken = this.stack.pushStateContext(PC_INPUT_STATES.COMBAT_TURN, {
      id: options.id || 'combat_targeting',
      subMode: 'combat_targeting',
      priority: EXTENDED_INPUT_CONTEXT_PRIORITY.COMBAT_TARGETING,
      blocking: true,
      owner: 'PcFiveStateController',
      handle: (action) => this._handleCombatTargetingAction(action),
    });
    return this._combatTargetingToken;
  }

  exitCombatTargeting() {
    if (this._combatTargetingToken) {
      this._combatTargetingToken.release();
      this._combatTargetingToken = null;
    }
  }

  enterDialogue(options = {}) {
    if (this._dialogueToken && !this._dialogueToken.released) {
      return this._dialogueToken;
    }
    this.movementController.setInputState(PC_INPUT_STATES.DIALOGUE);
    this.cameraController.setWasdPanEnabled(false);
    this._setHighlight(false, null);

    this._dialogueToken = this.stack.pushStateContext(PC_INPUT_STATES.DIALOGUE, {
      id: options.id || 'dialogue',
      subMode: 'dialogue',
      priority: EXTENDED_INPUT_CONTEXT_PRIORITY.CUTSCENE_DIALOGUE,
      blocking: true,
      owner: 'PcFiveStateController',
      handle: (action) => this._handleDialogueAction(action),
      onExit: () => {
        this.movementController.setInputState(this.getActivePcState());
      },
    });
    return this._dialogueToken;
  }

  exitDialogue() {
    if (this._dialogueToken) {
      this._dialogueToken.release();
      this._dialogueToken = null;
    }
    this.movementController.setInputState(this.getActivePcState());
  }

  pushModal(modalId = 'modal_ui', options = {}) {
    this.movementController.setInputState(PC_INPUT_STATES.MODAL_UI);
    this.cameraController.setWasdPanEnabled(false);
    this._setHighlight(false, null);

    let token = null;
    token = this.stack.pushStateContext(PC_INPUT_STATES.MODAL_UI, {
      id: modalId,
      subMode: 'modal_ui',
      priority: Number.isFinite(options.priority)
        ? options.priority
        : EXTENDED_INPUT_CONTEXT_PRIORITY.MODAL_UI,
      blocking: true,
      owner: options.owner || 'PcFiveStateController',
      handle: (action) => this._handleModalAction(action, modalId, token, options),
      onExit: () => {
        const idx = this._modalTokens.indexOf(token);
        if (idx !== -1) this._modalTokens.splice(idx, 1);
        const nextState = this.getActivePcState();
        this.movementController.setInputState(nextState);
        this.cameraController.setWasdPanEnabled(
          nextState === PC_INPUT_STATES.COMBAT_TURN || nextState === PC_INPUT_STATES.PLACEMENT_OR_FARM
        );
      },
    });
    this._modalTokens.push(token);
    return token;
  }

  popModal(token = null) {
    const target = token || this._modalTokens[this._modalTokens.length - 1] || null;
    if (!target) return false;
    target.release();
    return true;
  }

  enterPlacementOrFarm(options = {}) {
    if (this._placementToken && !this._placementToken.released) {
      return this._placementToken;
    }
    this.movementController.setInputState(PC_INPUT_STATES.PLACEMENT_OR_FARM);
    this.cameraController.setWasdPanEnabled(true);
    this.cameraController.pushProfile(CAMERA_PROFILE_NAMES.PLACEMENT, options.cameraOverrides || null, {
      applyDefaults: options.applyCameraDefaults !== false,
    });
    this.cameraMode = CAMERA_MODES.PLACEMENT;

    this._placementToken = this.stack.pushStateContext(PC_INPUT_STATES.PLACEMENT_OR_FARM, {
      id: options.id || 'placement_or_farm',
      subMode: 'placement_or_farm',
      priority: EXTENDED_INPUT_CONTEXT_PRIORITY.PLACEMENT_OR_FARM,
      blocking: true,
      owner: 'PcFiveStateController',
      handle: (action) => this._handlePlacementAction(action),
      onExit: () => {
        this._placementPreviewActive = false;
        this._hasActivePlacementSelection = false;
        this._setHighlight(false, null);
        this.cameraController.popProfile({ restorePose: true });
        this.cameraMode = this.cameraController.isTacticalOverheadActive()
          ? CAMERA_MODES.OVERHEAD_TACTICAL
          : CAMERA_MODES.STANDARD_EXPLORE;
        const nextState = this.getActivePcState();
        this.movementController.setInputState(nextState);
        this.cameraController.setWasdPanEnabled(nextState === PC_INPUT_STATES.COMBAT_TURN);
      },
    });
    return this._placementToken;
  }

  exitPlacementOrFarm() {
    if (this._placementToken) {
      this._placementToken.release();
      this._placementToken = null;
    }
  }

  /**
   * Advance camera & movement controllers by `dt` seconds.
   */
  update(dt) {
    if (this._disposed) return null;
    this.cameraController.update(dt);
    const moveSnap = this.movementController.update(dt);
    this.approachController.update(dt);
    return moveSnap;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const tok of this._modalTokens.slice()) tok.release();
    this._modalTokens.length = 0;
    this.exitDialogue();
    this.exitPlacementOrFarm();
    this.exitCombatTurn();
    if (this._subModeToken) {
      this._subModeToken.release();
      this._subModeToken = null;
    }
    if (this._baseToken) {
      this._baseToken.release();
      this._baseToken = null;
    }
    if (this._ownsRouter) {
      this.inputRouter.dispose();
    }
  }

  // ---- Internal Handlers ----

  _installBaseExplorationContext() {
    this._baseToken = this.stack.pushStateContext(PC_INPUT_STATES.EXPLORATION, {
      id: 'exploration',
      subMode: 'exploration',
      priority: EXTENDED_INPUT_CONTEXT_PRIORITY.EXPLORATION,
      blocking: false,
      owner: 'PcFiveStateController',
      handle: (action) => this._handleExplorationAction(action, 'exploration'),
      onResetTransientInput: (reason) => {
        this.movementController.resetTransientInput(reason);
        this.cameraController.resetTransientInput();
        this._setHighlight(false, null);
      },
    });
  }

  _emit(name, payload) {
    const fn = this._callbacks[name];
    if (typeof fn === 'function') {
      return fn(payload);
    }
    return undefined;
  }

  _setHighlight(active, layer) {
    const nextActive = Boolean(active);
    const nextLayer = nextActive ? layer : null;
    if (this._highlightState.active !== nextActive || this._highlightState.layer !== nextLayer) {
      this._highlightState = { active: nextActive, layer: nextLayer, maxLabels: 12 };
      this._emit('onHighlightChange', { ...this._highlightState });
    }
  }

  _handleSharedCameraAction(action) {
    const { id, phase } = action;
    if (
      id === INPUT_ACTIONS.CAMERA_ORBIT_LEFT ||
      id === INPUT_ACTIONS.CAMERA_ORBIT_RIGHT ||
      id === INPUT_ACTIONS.CAMERA_ORBIT_DRAG ||
      id === INPUT_ACTIONS.CAMERA_PAN_DRAG ||
      id === INPUT_ACTIONS.CAMERA_ZOOM ||
      id === INPUT_ACTIONS.CAMERA_ORBIT_AXIS
    ) {
      return this.cameraController.handleAction(action);
    }
    if (id === INPUT_ACTIONS.CAMERA_TACTICAL_TOGGLE && phase === 'pressed') {
      const res = this.cameraController.toggleTacticalOverhead();
      this.cameraMode = res.active ? CAMERA_MODES.OVERHEAD_TACTICAL : CAMERA_MODES.STANDARD_EXPLORE;
      this._emit('onCameraTacticalToggle', res);
      return true;
    }
    if (id === INPUT_ACTIONS.CAMERA_RESET && phase === 'pressed') {
      const res = this.cameraController.recenterOnFollowTarget();
      this._emit('onCameraReset', res);
      return true;
    }
    return false;
  }

  _handleSharedPanelAction(action, pcState) {
    if (action.phase !== 'pressed') return false;
    const panelMap = {
      [INPUT_ACTIONS.PANEL_INVENTORY]: 'inventory',
      [INPUT_ACTIONS.PANEL_CHARACTER]: 'character',
      [INPUT_ACTIONS.PANEL_MAP]: 'map',
      [INPUT_ACTIONS.PANEL_JOURNAL]: 'journal',
      [INPUT_ACTIONS.COMBAT_LOG_TOGGLE]: 'combat_log',
      [INPUT_ACTIONS.PANEL_PARTY_OVERVIEW]: 'party_overview',
    };
    const panelId = panelMap[action.id];
    if (panelId) {
      this._emit('onPanelToggle', { panelId, pcState, action });
      return true;
    }
    return false;
  }

  _handleUnifiedInteract(pcState, subMode, action) {
    const candidates = this._getInteractCandidates() || [];
    const focused = this._getFocusedTarget();
    const res = this.approachController.requestUnifiedInteract(candidates, {
      pcState,
      subMode,
      focusedTarget: focused,
      keyHint: action.device === 'gamepad' ? 'A' : 'F',
    });
    this._emit('onInteract', { result: res, pcState, subMode, action });
    return true;
  }

  _handleExplorationAction(action, subMode = 'exploration') {
    const { id, phase } = action;
    const active = phase === 'pressed' || phase === 'held';

    // 1. Highlight (Alt)
    if (id === INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES) {
      this._setHighlight(active, 'world');
      return true;
    }

    // 2. Shared camera orbit / MMB pan / zoom / O overhead / Home recenter
    if (this._handleSharedCameraAction(action)) {
      return true;
    }

    // 3. Space: Tactical Plan Pause ONLY (never Pause Menu, never Flight Ascend!)
    if (id === INPUT_ACTIONS.PLANNING_PAUSE && phase === 'pressed') {
      const nextPlanning = this.simulationMode !== SIMULATION_MODES.PLANNING_PAUSE;
      this.simulationMode = nextPlanning
        ? SIMULATION_MODES.PLANNING_PAUSE
        : SIMULATION_MODES.REALTIME;
      this._emit('onPlanningPauseToggle', {
        active: nextPlanning,
        simulationMode: this.simulationMode,
        subMode,
      });
      return true;
    }

    // 4. P: Pause Menu ONLY (cleanly separated from Space)
    if (id === INPUT_ACTIONS.PAUSE_MENU && phase === 'pressed') {
      const nextPaused = this.simulationMode !== SIMULATION_MODES.MENU_PAUSE;
      this.simulationMode = nextPaused ? SIMULATION_MODES.MENU_PAUSE : SIMULATION_MODES.REALTIME;
      this._emit('onPauseMenuToggle', {
        open: nextPaused,
        simulationMode: this.simulationMode,
        pcState: PC_INPUT_STATES.EXPLORATION,
      });
      return true;
    }

    // 5. Escape: Layered cancel -> exit planning -> pause menu
    if (id === INPUT_ACTIONS.CANCEL_OR_MENU && phase === 'pressed') {
      if (this.approachController.isActive()) {
        this.approachController.cancel('USER_CANCELLED');
        this._emit('onCancel', { layer: 'approach', pcState: PC_INPUT_STATES.EXPLORATION });
        return true;
      }
      if (this.movementController.isPathActive() || this.movementController.isPathPending()) {
        this.movementController.cancelPath('USER_CANCELLED');
        this._emit('onCancel', { layer: 'path', pcState: PC_INPUT_STATES.EXPLORATION });
        return true;
      }
      if (this.simulationMode === SIMULATION_MODES.PLANNING_PAUSE) {
        this.simulationMode = SIMULATION_MODES.REALTIME;
        this._emit('onPlanningPauseToggle', {
          active: false,
          simulationMode: this.simulationMode,
          subMode,
        });
        return true;
      }
      this.simulationMode = SIMULATION_MODES.MENU_PAUSE;
      this._emit('onPauseMenuToggle', {
        open: true,
        simulationMode: this.simulationMode,
        pcState: PC_INPUT_STATES.EXPLORATION,
      });
      return true;
    }

    // 6. C: Stealth toggle (disabled in mounted/aerial_flight/vehicle_ship so it never collides with flight descend!)
    if (id === INPUT_ACTIONS.STEALTH_TOGGLE && phase === 'pressed') {
      if (subMode === 'mounted' || subMode === 'aerial_flight' || subMode === 'vehicle_ship') {
        return false;
      }
      const stealth = this.movementController.toggleStealth();
      this._emit('onStealthToggle', { stealth, inCombat: false });
      return true;
    }

    // 7. Z: Jump or Flight Ascend
    if (id === INPUT_ACTIONS.JUMP_OR_ASCEND && phase === 'pressed') {
      if (subMode === 'aerial_flight' || subMode === 'mounted') {
        this._emit('onFlightAscend', { subMode, action });
      } else {
        this._emit('onJumpTarget', { subMode, action });
      }
      return true;
    }

    // 8. X: Party Follow or Flight Descend
    if (id === INPUT_ACTIONS.PARTY_FOLLOW_OR_DESCEND && phase === 'pressed') {
      if (subMode === 'aerial_flight' || subMode === 'mounted') {
        this._emit('onFlightDescend', { subMode, action });
      } else {
        const following = this.movementController.togglePartyFollow();
        this._emit('onPartyFollowToggle', { following, action });
      }
      return true;
    }

    // 9. V: Canonical Mount summon / dismount
    if (id === INPUT_ACTIONS.MOUNT_TOGGLE && phase === 'pressed') {
      if (subMode === 'vehicle_ship') return false;
      this._emit('onMountToggle', { subMode, action });
      return true;
    }

    // 10. R: Rest / Camp OR Ship Anchor in vehicle_ship subMode
    if (id === INPUT_ACTIONS.QUICK_REST && phase === 'pressed') {
      if (subMode === 'vehicle_ship') {
        this._emit('onShipAnchor', { subMode, action });
      } else {
        this._emit('onQuickRest', { subMode, action });
      }
      return true;
    }

    // 11. F / Gamepad A: Unified contextual focus/interact
    if (id === INPUT_ACTIONS.INTERACT && phase === 'pressed') {
      return this._handleUnifiedInteract(PC_INPUT_STATES.EXPLORATION, subMode, action);
    }

    // 12. RMB short click (<5px): Context menu / cancel
    if (id === INPUT_ACTIONS.CONTEXT_ACTION && phase === 'pressed') {
      const focused = this._getFocusedTarget();
      const secondaryActions = focused
        ? this.interactionResolver.resolveSecondaryActions(focused, {
            pcState: PC_INPUT_STATES.EXPLORATION,
          })
        : [];
      this._emit('onContextAction', {
        pcState: PC_INPUT_STATES.EXPLORATION,
        subMode,
        target: focused,
        secondaryActions,
        pointerX: action.pointerX,
        pointerY: action.pointerY,
        action,
      });
      return true;
    }

    // 13. Enter: Confirm focus
    if (id === INPUT_ACTIONS.CONFIRM && phase === 'pressed') {
      this._emit('onConfirm', { pcState: PC_INPUT_STATES.EXPLORATION, subMode, action });
      return true;
    }

    // 14. Panels (I, K, M, J, Tab, L)
    if (this._handleSharedPanelAction(action, PC_INPUT_STATES.EXPLORATION)) {
      return true;
    }

    // 15. Party selection F1..F4 & cycle
    if (phase === 'pressed' && id.startsWith('party_select_')) {
      const index = Number(id.slice('party_select_'.length)) - 1;
      this._emit('onPartySelect', { index, pcState: PC_INPUT_STATES.EXPLORATION });
      return true;
    }
    if (phase === 'pressed' && (id === INPUT_ACTIONS.PARTY_CYCLE_PREV || id === INPUT_ACTIONS.PARTY_CYCLE_NEXT)) {
      this._emit('onPartyCycle', {
        delta: id === INPUT_ACTIONS.PARTY_CYCLE_NEXT ? 1 : -1,
        pcState: PC_INPUT_STATES.EXPLORATION,
      });
      return true;
    }

    // 16. Quick Save / Load & Action Bar
    if (phase === 'pressed' && (id === INPUT_ACTIONS.QUICK_SAVE || id === INPUT_ACTIONS.QUICK_LOAD)) {
      this._emit(id === INPUT_ACTIONS.QUICK_SAVE ? 'onQuickSave' : 'onQuickLoad', {
        pcState: PC_INPUT_STATES.EXPLORATION,
      });
      return true;
    }
    if (phase === 'pressed' && id.startsWith('action_bar_')) {
      const slot = Number(id.slice('action_bar_'.length));
      this._emit('onActionBarSlot', { slot, pcState: PC_INPUT_STATES.EXPLORATION });
      return true;
    }

    // 17. WASD / Sprint / Gamepad stick locomotion
    if (this.movementController.handleAction(action)) {
      return true;
    }

    return false;
  }

  _handleCombatTargetingAction(action) {
    const { id, phase } = action;
    // Allow camera orbit/pan/zoom/O/Home and Alt highlight while aiming!
    if (id === INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES) {
      this._setHighlight(phase === 'pressed' || phase === 'held', 'tactical');
      return true;
    }
    if (this._handleSharedCameraAction(action)) {
      return true;
    }
    if (
      id === INPUT_ACTIONS.MOVE_FORWARD ||
      id === INPUT_ACTIONS.MOVE_BACKWARD ||
      id === INPUT_ACTIONS.MOVE_LEFT ||
      id === INPUT_ACTIONS.MOVE_RIGHT
    ) {
      return this.cameraController.handleAction(action);
    }

    // RMB short click (<5px) or Escape cancels targeting cleanly (NEVER attacks or snaps camera!)
    if (
      (id === INPUT_ACTIONS.CONTEXT_ACTION || id === INPUT_ACTIONS.CANCEL_OR_MENU) &&
      phase === 'pressed'
    ) {
      this.exitCombatTargeting();
      this._emit('onCancel', {
        layer: 'combat_targeting',
        pcState: PC_INPUT_STATES.COMBAT_TURN,
        action,
      });
      return true;
    }

    // Block accidental END_TURN while targeting is active
    if (id === INPUT_ACTIONS.END_TURN && phase === 'pressed') {
      const blockedRes = this.endTurnGuard.requestEndTurn({
        ...this._getCombatTurnState(),
        hasPendingTarget: true,
        repeat: Boolean(action.repeat),
      });
      this._emit('onEndTurnBlocked', blockedRes);
      return true;
    }

    // Tab target cycle during aiming
    if (
      phase === 'pressed' &&
      (id === INPUT_ACTIONS.TARGET_CYCLE_NEXT || id === INPUT_ACTIONS.TARGET_CYCLE_PREV)
    ) {
      this._emit('onTargetCycle', {
        delta: id === INPUT_ACTIONS.TARGET_CYCLE_NEXT ? 1 : -1,
        targeting: true,
      });
      return true;
    }

    if (id === INPUT_ACTIONS.PRIMARY_CLICK && phase === 'released' && !action.isDrag) {
      this._emit('onCombatTargetConfirm', {
        pointerX: action.pointerX,
        pointerY: action.pointerY,
        action,
      });
      return true;
    }

    return false;
  }

  _handleCombatAction(action) {
    const { id, phase } = action;
    const active = phase === 'pressed' || phase === 'held';

    // 1. Tactical Highlight (Alt)
    if (id === INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES) {
      this._setHighlight(active, 'tactical');
      return true;
    }

    // 2. Camera controls + continuous WASD tactical camera pan
    if (this._handleSharedCameraAction(action)) {
      return true;
    }
    if (
      id === INPUT_ACTIONS.MOVE_FORWARD ||
      id === INPUT_ACTIONS.MOVE_BACKWARD ||
      id === INPUT_ACTIONS.MOVE_LEFT ||
      id === INPUT_ACTIONS.MOVE_RIGHT
    ) {
      return this.cameraController.handleAction(action);
    }

    // 3. Space: Tactical Analysis View ONLY (NEVER ends turn, NEVER opens Pause Menu!)
    if (id === INPUT_ACTIONS.PLANNING_PAUSE && phase === 'pressed') {
      this._tacticalAnalysisActive = !this._tacticalAnalysisActive;
      this._emit('onTacticalAnalysisToggle', { active: this._tacticalAnalysisActive });
      return true;
    }

    // 4. P: Pause Menu
    if (id === INPUT_ACTIONS.PAUSE_MENU && phase === 'pressed') {
      const nextPaused = this.simulationMode !== SIMULATION_MODES.MENU_PAUSE;
      this.simulationMode = nextPaused ? SIMULATION_MODES.MENU_PAUSE : SIMULATION_MODES.REALTIME;
      this._emit('onPauseMenuToggle', {
        open: nextPaused,
        simulationMode: this.simulationMode,
        pcState: PC_INPUT_STATES.COMBAT_TURN,
      });
      return true;
    }

    // 5. Enter: End Turn with accidental-press confirmation guard
    if (id === INPUT_ACTIONS.END_TURN && phase === 'pressed') {
      const turnState = {
        ...this._getCombatTurnState(),
        repeat: Boolean(action.repeat),
      };
      const res = this.endTurnGuard.requestEndTurn(turnState);
      if (res.allowed) {
        this._emit('onEndTurn', { ...res, turnState, action });
      } else if (res.needsEndTurnConfirm) {
        this._emit('onEndTurnConfirmRequired', { ...res, turnState, action });
      } else {
        this._emit('onEndTurnBlocked', { ...res, turnState, action });
      }
      return true;
    }

    // 6. Escape: Cancel pending end-turn confirm -> pause menu
    if (id === INPUT_ACTIONS.CANCEL_OR_MENU && phase === 'pressed') {
      if (this.endTurnGuard.cancelPendingConfirm()) {
        this._emit('onCancel', { layer: 'end_turn_confirm', pcState: PC_INPUT_STATES.COMBAT_TURN });
        return true;
      }
      this.simulationMode = SIMULATION_MODES.MENU_PAUSE;
      this._emit('onPauseMenuToggle', {
        open: true,
        simulationMode: this.simulationMode,
        pcState: PC_INPUT_STATES.COMBAT_TURN,
      });
      return true;
    }

    // 7. RMB short click (<5px): Cancel pending confirm / inspect target (never attacks!)
    if (id === INPUT_ACTIONS.CONTEXT_ACTION && phase === 'pressed') {
      if (this.endTurnGuard.cancelPendingConfirm()) {
        this._emit('onCancel', { layer: 'end_turn_confirm', pcState: PC_INPUT_STATES.COMBAT_TURN });
        return true;
      }
      const focused = this._getFocusedTarget();
      const secondaryActions = focused
        ? this.interactionResolver.resolveSecondaryActions(focused, {
            pcState: PC_INPUT_STATES.COMBAT_TURN,
          })
        : [];
      this._emit('onContextAction', {
        pcState: PC_INPUT_STATES.COMBAT_TURN,
        subMode: 'combat_turn',
        target: focused,
        secondaryActions,
        pointerX: action.pointerX,
        pointerY: action.pointerY,
        action,
      });
      return true;
    }

    // 8. Tab / Shift+Tab: Cycle valid combat targets (never opens Party Overview!)
    if (
      phase === 'pressed' &&
      (id === INPUT_ACTIONS.TARGET_CYCLE_NEXT || id === INPUT_ACTIONS.TARGET_CYCLE_PREV)
    ) {
      this._emit('onTargetCycle', {
        delta: id === INPUT_ACTIONS.TARGET_CYCLE_NEXT ? 1 : -1,
        targeting: false,
      });
      return true;
    }

    // 9. Combat stealth/hide (C), Jump (Z), Unified Env Interact (F)
    if (id === INPUT_ACTIONS.STEALTH_TOGGLE && phase === 'pressed') {
      this._emit('onStealthToggle', { stealth: true, inCombat: true });
      return true;
    }
    if (id === INPUT_ACTIONS.JUMP_OR_ASCEND && phase === 'pressed') {
      this._emit('onJumpTarget', { subMode: 'combat_turn', inCombat: true, action });
      return true;
    }
    if (id === INPUT_ACTIONS.INTERACT && phase === 'pressed') {
      return this._handleUnifiedInteract(PC_INPUT_STATES.COMBAT_TURN, 'combat_turn', action);
    }

    // 10. Panels (I, K, M, J, L), Action Bar 1..9, Party F1..F4
    if (this._handleSharedPanelAction(action, PC_INPUT_STATES.COMBAT_TURN)) {
      return true;
    }
    if (phase === 'pressed' && id.startsWith('action_bar_')) {
      const slot = Number(id.slice('action_bar_'.length));
      this._emit('onActionBarSlot', { slot, pcState: PC_INPUT_STATES.COMBAT_TURN });
      return true;
    }
    if (phase === 'pressed' && id.startsWith('party_select_')) {
      const index = Number(id.slice('party_select_'.length)) - 1;
      this._emit('onPartySelect', { index, pcState: PC_INPUT_STATES.COMBAT_TURN, inspectOnly: true });
      return true;
    }

    return false;
  }

  _handleDialogueAction(action) {
    const { id, phase } = action;
    // Allow RMB press/release arming without orbiting so short click (<5px) emits CONTEXT_ACTION
    if (id === INPUT_ACTIONS.CAMERA_ORBIT_DRAG && (phase === 'pressed' || phase === 'released')) {
      return true;
    }
    if (phase !== 'pressed') return false;

    if (id === INPUT_ACTIONS.PLANNING_PAUSE) {
      this._emit('onDialogueAdvance', { action });
      return true;
    }
    if (id === INPUT_ACTIONS.CONFIRM) {
      this._emit('onConfirm', { pcState: PC_INPUT_STATES.DIALOGUE, action });
      return true;
    }
    if (id === INPUT_ACTIONS.CANCEL_OR_MENU || id === INPUT_ACTIONS.CONTEXT_ACTION) {
      this._emit('onDialogueBack', { action });
      return true;
    }
    if (id === INPUT_ACTIONS.PAUSE_MENU) {
      this._emit('onPauseMenuToggle', { open: true, pcState: PC_INPUT_STATES.DIALOGUE });
      return true;
    }
    if (id === INPUT_ACTIONS.UI_FOCUS_NEXT || id === INPUT_ACTIONS.UI_FOCUS_PREV) {
      this._emit('onUiFocusCycle', {
        delta: id === INPUT_ACTIONS.UI_FOCUS_NEXT ? 1 : -1,
        pcState: PC_INPUT_STATES.DIALOGUE,
      });
      return true;
    }
    if (id.startsWith('action_bar_')) {
      const optionIndex = Number(id.slice('action_bar_'.length)) - 1;
      this._emit('onDialogueOptionSelect', { optionIndex, action });
      return true;
    }
    return false;
  }

  _handleModalAction(action, modalId, token, options) {
    const { id, phase } = action;
    // Allow RMB press/release arming without orbiting so short click (<5px) emits CONTEXT_ACTION
    if (id === INPUT_ACTIONS.CAMERA_ORBIT_DRAG && (phase === 'pressed' || phase === 'released')) {
      return true;
    }
    if (phase !== 'pressed') return false;

    if (id === INPUT_ACTIONS.CANCEL_OR_MENU) {
      if (options.closable !== false) {
        token.release();
        this._emit('onModalClose', { modalId, reason: 'escape' });
      }
      return true;
    }
    if (id === INPUT_ACTIONS.CONTEXT_ACTION) {
      this._emit('onContextAction', {
        pcState: PC_INPUT_STATES.MODAL_UI,
        modalId,
        action,
      });
      return true;
    }
    if (id === INPUT_ACTIONS.CONFIRM) {
      this._emit('onConfirm', { pcState: PC_INPUT_STATES.MODAL_UI, modalId, action });
      return true;
    }
    if (id === INPUT_ACTIONS.UI_FOCUS_NEXT || id === INPUT_ACTIONS.UI_FOCUS_PREV) {
      this._emit('onUiFocusCycle', {
        delta: id === INPUT_ACTIONS.UI_FOCUS_NEXT ? 1 : -1,
        pcState: PC_INPUT_STATES.MODAL_UI,
        modalId,
      });
      return true;
    }
    if (id === INPUT_ACTIONS.PAUSE_MENU && options.closeOnPauseMenu) {
      token.release();
      this._emit('onModalClose', { modalId, reason: 'pause_menu' });
      return true;
    }
    if (options.toggleActionId && id === options.toggleActionId) {
      token.release();
      this._emit('onModalClose', { modalId, reason: 'toggle_key' });
      return true;
    }
    return false;
  }

  _handlePlacementAction(action) {
    const { id, phase } = action;
    const active = phase === 'pressed' || phase === 'held';

    // 1. Alt: Snap point & footprint highlight
    if (id === INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES) {
      this._setHighlight(active, 'placement');
      return true;
    }

    // 2. Camera controls + continuous WASD placement pan
    if (this._handleSharedCameraAction(action)) {
      return true;
    }
    if (
      id === INPUT_ACTIONS.MOVE_FORWARD ||
      id === INPUT_ACTIONS.MOVE_BACKWARD ||
      id === INPUT_ACTIONS.MOVE_LEFT ||
      id === INPUT_ACTIONS.MOVE_RIGHT
    ) {
      return this.cameraController.handleAction(action);
    }

    if (phase !== 'pressed') return false;

    // 3. R: Rotate furniture / crop placement (never triggers Quick Rest!)
    if (id === INPUT_ACTIONS.PLACEMENT_ROTATE) {
      this._emit('onPlacementRotate', { angleStepDeg: action.shiftKey ? 15 : 90, action });
      return true;
    }
    if (id === INPUT_ACTIONS.PLACEMENT_DELETE) {
      this._emit('onPlacementDelete', { action });
      return true;
    }
    if (id === INPUT_ACTIONS.PLACEMENT_UNDO) {
      this._emit('onPlacementUndo', { action });
      return true;
    }
    if (id === INPUT_ACTIONS.PLANNING_PAUSE) {
      this._placementPreviewActive = !this._placementPreviewActive;
      this._emit('onPlacementPreviewToggle', { active: this._placementPreviewActive });
      return true;
    }
    if (id === INPUT_ACTIONS.CONFIRM) {
      this._emit('onConfirm', { pcState: PC_INPUT_STATES.PLACEMENT_OR_FARM, action });
      return true;
    }
    if (id === INPUT_ACTIONS.INTERACT) {
      return this._handleUnifiedInteract(PC_INPUT_STATES.PLACEMENT_OR_FARM, 'placement_or_farm', action);
    }
    if (id === INPUT_ACTIONS.CONTEXT_ACTION) {
      this._hasActivePlacementSelection = false;
      this._emit('onContextAction', {
        pcState: PC_INPUT_STATES.PLACEMENT_OR_FARM,
        subMode: 'placement_or_farm',
        action,
      });
      return true;
    }
    if (id === INPUT_ACTIONS.CANCEL_OR_MENU) {
      if (this._hasActivePlacementSelection) {
        this._hasActivePlacementSelection = false;
        this._emit('onCancel', { layer: 'placement_selection', pcState: PC_INPUT_STATES.PLACEMENT_OR_FARM });
        return true;
      }
      this.exitPlacementOrFarm();
      this._emit('onCancel', { layer: 'placement_exit', pcState: PC_INPUT_STATES.PLACEMENT_OR_FARM });
      return true;
    }
    if (id === INPUT_ACTIONS.PAUSE_MENU) {
      this._emit('onPauseMenuToggle', { open: true, pcState: PC_INPUT_STATES.PLACEMENT_OR_FARM });
      return true;
    }
    if (this._handleSharedPanelAction(action, PC_INPUT_STATES.PLACEMENT_OR_FARM)) {
      return true;
    }

    return false;
  }
}

export function createPcFiveStateController(options = {}) {
  return new PcFiveStateController(options);
}
