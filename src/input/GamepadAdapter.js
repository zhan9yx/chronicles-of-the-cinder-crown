/**
 * @file src/input/GamepadAdapter.js
 * Pure semantic Gamepad adapter: radial deadzone filtering, camera-relative stick
 * projection, edge-triggered buttons, and deterministic D-Pad repeat.
 *
 * Redline compliance:
 * - NEVER mutates Three.js Meshes, Object3Ds, or actor positions directly.
 * - NEVER registers global window listeners on its own (InputRouter owns DOM events
 *   and forwards connection events + poll(dt) cleanly).
 * - Routes every semantic GameAction strictly through InputContextStack.
 */

import { INPUT_ACTIONS, KEY_BINDING_PRESETS } from './KeyBindingMap.js';

export const DEFAULT_LEFT_STICK_DEADZONE = 0.16;
export const DEFAULT_RIGHT_STICK_DEADZONE = 0.18;
export const DEFAULT_BUTTON_THRESHOLD = 0.5;
export const DEFAULT_DPAD_INITIAL_DELAY_SEC = 0.34;
export const DEFAULT_DPAD_REPEAT_INTERVAL_SEC = 0.11;
export const DEFAULT_END_TURN_HOLD_SEC = 0.55;

export const STANDARD_GAMEPAD_BUTTONS = Object.freeze({
  SOUTH: 0, // A / Cross
  EAST: 1, // B / Circle
  WEST: 2, // X / Square
  NORTH: 3, // Y / Triangle
  L1: 4, // LB / L1
  R1: 5, // RB / R1
  L2: 6, // LT / L2
  R2: 7, // RT / R2
  SELECT: 8, // View / Create / Back
  START: 9, // Menu / Options / Start
  L3: 10, // Left Stick Press
  R3: 11, // Right Stick Press
  DPAD_UP: 12,
  DPAD_DOWN: 13,
  DPAD_LEFT: 14,
  DPAD_RIGHT: 15,
});

export const DPAD_BUTTON_INDICES = Object.freeze([12, 13, 14, 15]);

export const DEFAULT_GAMEPAD_BUTTON_MAP = Object.freeze({
  [STANDARD_GAMEPAD_BUTTONS.SOUTH]: INPUT_ACTIONS.INTERACT,
  [STANDARD_GAMEPAD_BUTTONS.EAST]: INPUT_ACTIONS.CANCEL_OR_MENU,
  [STANDARD_GAMEPAD_BUTTONS.WEST]: INPUT_ACTIONS.ACTION_PRIMARY,
  [STANDARD_GAMEPAD_BUTTONS.NORTH]: INPUT_ACTIONS.PAUSE_TOGGLE,
  [STANDARD_GAMEPAD_BUTTONS.L1]: INPUT_ACTIONS.PARTY_CYCLE_PREV,
  [STANDARD_GAMEPAD_BUTTONS.R1]: INPUT_ACTIONS.PARTY_CYCLE_NEXT,
  [STANDARD_GAMEPAD_BUTTONS.L2]: INPUT_ACTIONS.CAMERA_ORBIT_LEFT,
  [STANDARD_GAMEPAD_BUTTONS.R2]: INPUT_ACTIONS.CAMERA_ORBIT_RIGHT,
  [STANDARD_GAMEPAD_BUTTONS.SELECT]: INPUT_ACTIONS.PANEL_MAP,
  [STANDARD_GAMEPAD_BUTTONS.START]: INPUT_ACTIONS.CANCEL_OR_MENU,
  [STANDARD_GAMEPAD_BUTTONS.L3]: INPUT_ACTIONS.MOVE_SPRINT,
  [STANDARD_GAMEPAD_BUTTONS.R3]: INPUT_ACTIONS.CAMERA_RESET,
  [STANDARD_GAMEPAD_BUTTONS.DPAD_UP]: INPUT_ACTIONS.DPAD_UP,
  [STANDARD_GAMEPAD_BUTTONS.DPAD_DOWN]: INPUT_ACTIONS.DPAD_DOWN,
  [STANDARD_GAMEPAD_BUTTONS.DPAD_LEFT]: INPUT_ACTIONS.DPAD_LEFT,
  [STANDARD_GAMEPAD_BUTTONS.DPAD_RIGHT]: INPUT_ACTIONS.DPAD_RIGHT,
});

/**
 * Astra §6.7 V20 5-State aligned Gamepad & Steam Deck button map:
 * - A (SOUTH): Unified Focus Interact / Confirm (shared InteractionResolver with keyboard F)
 * - B (EAST): Cancel / Back
 * - X (WEST): Secondary / Context Menu
 * - Y (NORTH): Plan Observe (and long-press confirms End Turn in combat)
 * - LB / RB: Party / Target cycle
 * - LT: Hold Highlight / Tactical Inspect
 * - RT: Radial Skill Menu
 * - Select: World Map; Start: Pause Menu (cleanly separated from Planning Pause)
 * - L3: Sprint; R3: Camera Recenter
 */
export const V20_GAMEPAD_BUTTON_MAP = Object.freeze({
  [STANDARD_GAMEPAD_BUTTONS.SOUTH]: INPUT_ACTIONS.INTERACT,
  [STANDARD_GAMEPAD_BUTTONS.EAST]: INPUT_ACTIONS.CANCEL_OR_MENU,
  [STANDARD_GAMEPAD_BUTTONS.WEST]: INPUT_ACTIONS.CONTEXT_ACTION,
  [STANDARD_GAMEPAD_BUTTONS.NORTH]: INPUT_ACTIONS.PLANNING_PAUSE,
  [STANDARD_GAMEPAD_BUTTONS.L1]: INPUT_ACTIONS.PARTY_CYCLE_PREV,
  [STANDARD_GAMEPAD_BUTTONS.R1]: INPUT_ACTIONS.PARTY_CYCLE_NEXT,
  [STANDARD_GAMEPAD_BUTTONS.L2]: INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES,
  [STANDARD_GAMEPAD_BUTTONS.R2]: INPUT_ACTIONS.RADIAL_MENU,
  [STANDARD_GAMEPAD_BUTTONS.SELECT]: INPUT_ACTIONS.PANEL_MAP,
  [STANDARD_GAMEPAD_BUTTONS.START]: INPUT_ACTIONS.PAUSE_MENU,
  [STANDARD_GAMEPAD_BUTTONS.L3]: INPUT_ACTIONS.MOVE_SPRINT,
  [STANDARD_GAMEPAD_BUTTONS.R3]: INPUT_ACTIONS.CAMERA_RESET,
  [STANDARD_GAMEPAD_BUTTONS.DPAD_UP]: INPUT_ACTIONS.DPAD_UP,
  [STANDARD_GAMEPAD_BUTTONS.DPAD_DOWN]: INPUT_ACTIONS.DPAD_DOWN,
  [STANDARD_GAMEPAD_BUTTONS.DPAD_LEFT]: INPUT_ACTIONS.DPAD_LEFT,
  [STANDARD_GAMEPAD_BUTTONS.DPAD_RIGHT]: INPUT_ACTIONS.DPAD_RIGHT,
});

/**
 * Detect controller glyph family from HTML5 Gamepad ID string.
 */
export function detectControllerProfile(gamepadId = '') {
  const id = String(gamepadId || '').toLowerCase();
  if (id.includes('dualsense') || id.includes('dualshock') || id.includes('sony') || id.includes('054c')) {
    return 'dualsense';
  }
  if (id.includes('steam') || id.includes('valve') || id.includes('deck') || id.includes('28de')) {
    return 'steam_deck';
  }
  if (id.includes('xbox') || id.includes('xinput') || id.includes('microsoft') || id.includes('045e')) {
    return 'xbox';
  }
  return 'generic';
}

/**
 * Pure radial deadzone filter with smooth outer-zone rescaling.
 * Eliminates stick drift inside `deadzone` while preserving exact angular direction.
 *
 * @param {number} rawX
 * @param {number} rawY
 * @param {number} [deadzone=0.16]
 * @param {number} [outerMax=0.98]
 * @param {number} [curveExponent=1.0]
 * @returns {{ x: number, y: number, magnitude: number, active: boolean }}
 */
export function applyRadialDeadzone(
  rawX,
  rawY,
  deadzone = DEFAULT_LEFT_STICK_DEADZONE,
  outerMax = 0.98,
  curveExponent = 1.0
) {
  const x = Number.isFinite(rawX) ? rawX : 0;
  const y = Number.isFinite(rawY) ? rawY : 0;
  const dz = Math.max(0, Math.min(0.95, Number.isFinite(deadzone) ? deadzone : DEFAULT_LEFT_STICK_DEADZONE));
  const maxZone = Math.max(dz + 1e-4, Math.min(1.0, Number.isFinite(outerMax) ? outerMax : 0.98));
  const exp = Number.isFinite(curveExponent) && curveExponent > 0 ? curveExponent : 1.0;

  const rawMag = Math.hypot(x, y);
  if (rawMag <= dz || rawMag <= 1e-9) {
    return { x: 0, y: 0, magnitude: 0, active: false };
  }

  const normalized = Math.min(1, (rawMag - dz) / (maxZone - dz));
  const curved = exp === 1 ? normalized : Math.pow(normalized, exp);
  const invRaw = 1 / rawMag;

  return {
    x: x * invRaw * curved,
    y: y * invRaw * curved,
    magnitude: curved,
    active: curved > 0,
  };
}

/**
 * Compute camera horizontal forward unit vector on XZ plane from yaw (radians).
 * Canonical convention: yaw = 0 faces -Z, matching Three.js camera forward projection.
 */
export function computeCameraForwardFromYaw(yawRadians = 0) {
  const yaw = Number.isFinite(yawRadians) ? yawRadians : 0;
  return {
    x: -Math.sin(yaw),
    z: -Math.cos(yaw),
  };
}

/**
 * Project a filtered 2D stick vector (stickX: right+, stickY: down+ per HTML5 Gamepad API,
 * or semantic forwardAxis when `invertY: false`) onto the camera's horizontal XZ plane.
 *
 * Right-handed coordinates (+Y up):
 *   camRightXZ = cross(camForwardXZ, WORLD_UP(0, 1, 0)) = (-camForwardXZ.z, 0, camForwardXZ.x)
 *
 * Falls back to `fallbackForwardXZ` when camera look vector is near-vertical (top-down).
 *
 * @param {number} stickX
 * @param {number} stickY
 * @param {{ x: number, y?: number, z: number } | null | undefined} cameraForwardXZ
 * @param {object} [options]
 * @param {{ x: number, z: number }} [options.fallbackForwardXZ]
 * @param {boolean} [options.invertY=true] HTML5 Gamepad Y-axis is negative-up; set false for already-inverted semantic Y
 * @returns {{ x: number, z: number, forwardInput: number, rightInput: number, magnitude: number, usedFallback: boolean }}
 */
export function projectStickToCameraWorldVector(
  stickX,
  stickY,
  cameraForwardXZ,
  options = {}
) {
  const invertY = options.invertY !== false;
  const fallback = options.fallbackForwardXZ || { x: 0, z: -1 };

  const rightInput = Number.isFinite(stickX) ? stickX : 0;
  const rawY = Number.isFinite(stickY) ? stickY : 0;
  const forwardInput = invertY ? -rawY : rawY;

  let fx = Number.isFinite(cameraForwardXZ?.x) ? cameraForwardXZ.x : 0;
  let fz = Number.isFinite(cameraForwardXZ?.z) ? cameraForwardXZ.z : 0;
  let fLenSq = fx * fx + fz * fz;
  let usedFallback = false;

  if (fLenSq <= 1e-6) {
    fx = Number.isFinite(fallback.x) ? fallback.x : 0;
    fz = Number.isFinite(fallback.z) ? fallback.z : -1;
    fLenSq = fx * fx + fz * fz;
    usedFallback = true;
    if (fLenSq <= 1e-6) {
      fx = 0;
      fz = -1;
      fLenSq = 1;
    }
  }

  const invFLen = 1 / Math.sqrt(fLenSq);
  const fwdX = fx * invFLen;
  const fwdZ = fz * invFLen;

  // camRightXZ = normalize(cross(camForwardXZ, (0, 1, 0))) = (-fwdZ, 0, fwdX)
  const rightX = -fwdZ;
  const rightZ = fwdX;

  let worldX = fwdX * forwardInput + rightX * rightInput;
  let worldZ = fwdZ * forwardInput + rightZ * rightInput;
  let mag = Math.hypot(worldX, worldZ);

  if (mag > 1) {
    worldX /= mag;
    worldZ /= mag;
    mag = 1;
  }

  return {
    x: worldX,
    z: worldZ,
    forwardInput,
    rightInput,
    magnitude: mag,
    usedFallback,
  };
}

function defaultGetGamepads() {
  if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
    try {
      return navigator.getGamepads() || [];
    } catch (_err) {
      return [];
    }
  }
  return [];
}

export class GamepadAdapter {
  /**
   * @param {object} [options]
   * @param {(action: import('../contracts/Input.d.ts').GameAction) => boolean} [options.dispatch]
   * @param {() => ArrayLike<object | null>} [options.getGamepads]
   * @param {number} [options.leftDeadzone=0.16]
   * @param {number} [options.rightDeadzone=0.18]
   * @param {number} [options.outerDeadzone=0.98]
   * @param {number} [options.curveExponent=1.0]
   * @param {number} [options.buttonThreshold=0.5]
   * @param {number} [options.dpadInitialDelay=0.34]
   * @param {number} [options.dpadRepeatInterval=0.11]
   * @param {Record<number, string>} [options.buttonMap]
   * @param {() => { x: number, y?: number, z: number } | null} [options.getCameraForwardXZ]
   * @param {() => number} [options.now]
   * @param {(info: { connected: boolean, index: number, id: string, profile: string }) => void} [options.onConnectionChange]
   */
  constructor(options = {}) {
    this._dispatch = typeof options.dispatch === 'function' ? options.dispatch : null;
    this._getGamepads = typeof options.getGamepads === 'function' ? options.getGamepads : defaultGetGamepads;
    this._getCameraForwardXZ =
      typeof options.getCameraForwardXZ === 'function' ? options.getCameraForwardXZ : null;
    this._now = typeof options.now === 'function' ? options.now : () => Date.now();
    this._onConnectionChange =
      typeof options.onConnectionChange === 'function' ? options.onConnectionChange : null;

    this.leftDeadzone = Number.isFinite(options.leftDeadzone)
      ? options.leftDeadzone
      : DEFAULT_LEFT_STICK_DEADZONE;
    this.rightDeadzone = Number.isFinite(options.rightDeadzone)
      ? options.rightDeadzone
      : DEFAULT_RIGHT_STICK_DEADZONE;
    this.outerDeadzone = Number.isFinite(options.outerDeadzone) ? options.outerDeadzone : 0.98;
    this.curveExponent = Number.isFinite(options.curveExponent) ? options.curveExponent : 1.0;
    this.buttonThreshold = Number.isFinite(options.buttonThreshold)
      ? options.buttonThreshold
      : DEFAULT_BUTTON_THRESHOLD;
    this.dpadInitialDelay = Number.isFinite(options.dpadInitialDelay)
      ? options.dpadInitialDelay
      : DEFAULT_DPAD_INITIAL_DELAY_SEC;
    this.dpadRepeatInterval = Number.isFinite(options.dpadRepeatInterval)
      ? options.dpadRepeatInterval
      : DEFAULT_DPAD_REPEAT_INTERVAL_SEC;
    this._preset =
      options.preset === KEY_BINDING_PRESETS.V20_FIVE_STATE ||
      options.preset === KEY_BINDING_PRESETS.V20_CLASSIC_SPACE_END_TURN
        ? options.preset
        : KEY_BINDING_PRESETS.LEGACY_WP02;
    this.longPressEndTurnSec =
      Number.isFinite(options.longPressEndTurnSec) && options.longPressEndTurnSec > 0
        ? options.longPressEndTurnSec
        : DEFAULT_END_TURN_HOLD_SEC;
    this.enableLongPressEndTurn =
      options.enableLongPressEndTurn !== undefined
        ? Boolean(options.enableLongPressEndTurn)
        : this._preset !== KEY_BINDING_PRESETS.LEGACY_WP02;

    /** @type {Map<number, string>} */
    this._buttonMap = new Map();
    const defaultMap =
      this._preset === KEY_BINDING_PRESETS.LEGACY_WP02
        ? DEFAULT_GAMEPAD_BUTTON_MAP
        : V20_GAMEPAD_BUTTON_MAP;
    this.setButtonMap(options.buttonMap || defaultMap);

    this.connected = false;
    this.activeGamepadIndex = -1;
    this.activeGamepadId = '';
    this.controllerProfile = 'generic';

    /** @type {Map<number, boolean>} */
    this._prevButtons = new Map();
    /** @type {Set<number>} buttons physically down during transient reset that must release first */
    this._staleButtons = new Set();
    /** @type {Map<number, { elapsed: number, repeating: boolean }>} */
    this._dpadTimers = new Map();
    /** @type {{ elapsed: number, fired: boolean }} */
    this._northHoldState = { elapsed: 0, fired: false };

    this._leftStick = { x: 0, y: 0, magnitude: 0, active: false };
    this._rightStick = { x: 0, y: 0, magnitude: 0, active: false };
    this._lastValidCameraForwardXZ = { x: 0, z: -1 };
    this._disposed = false;
  }

  get disposed() {
    return this._disposed;
  }

  setDispatcher(dispatchFn) {
    this._dispatch = typeof dispatchFn === 'function' ? dispatchFn : null;
  }

  setCameraForwardProvider(providerFn) {
    this._getCameraForwardXZ = typeof providerFn === 'function' ? providerFn : null;
  }

  setButtonMap(mapObj) {
    this._buttonMap.clear();
    if (!mapObj || typeof mapObj !== 'object') return;
    for (const [k, actionId] of Object.entries(mapObj)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && typeof actionId === 'string' && actionId.trim()) {
        this._buttonMap.set(idx, actionId.trim());
      }
    }
  }

  rebindButton(buttonIndex, actionId) {
    if (!Number.isInteger(buttonIndex) || buttonIndex < 0) {
      return false;
    }
    if (actionId === null || actionId === undefined || actionId === '') {
      this._buttonMap.delete(buttonIndex);
      return true;
    }
    if (typeof actionId !== 'string' || !actionId.trim()) {
      return false;
    }
    this._buttonMap.set(buttonIndex, actionId.trim());
    return true;
  }

  resetButtonMap() {
    const defaultMap =
      this._preset === KEY_BINDING_PRESETS.LEGACY_WP02
        ? DEFAULT_GAMEPAD_BUTTON_MAP
        : V20_GAMEPAD_BUTTON_MAP;
    this.setButtonMap(defaultMap);
  }

  applyPreset(presetName) {
    if (
      presetName === KEY_BINDING_PRESETS.V20_FIVE_STATE ||
      presetName === KEY_BINDING_PRESETS.V20_CLASSIC_SPACE_END_TURN
    ) {
      this._preset = presetName;
      this.enableLongPressEndTurn = true;
      this.setButtonMap(V20_GAMEPAD_BUTTON_MAP);
    } else {
      this._preset = KEY_BINDING_PRESETS.LEGACY_WP02;
      this.enableLongPressEndTurn = false;
      this.setButtonMap(DEFAULT_GAMEPAD_BUTTON_MAP);
    }
    return this._preset;
  }

  getPreset() {
    return this._preset;
  }

  getButtonMap() {
    const out = {};
    for (const [idx, actionId] of this._buttonMap.entries()) {
      out[idx] = actionId;
    }
    return out;
  }

  handleConnected(gamepad) {
    if (this._disposed || !gamepad) return;
    this.connected = true;
    this.activeGamepadIndex = Number.isInteger(gamepad.index) ? gamepad.index : 0;
    this.activeGamepadId = String(gamepad.id || '');
    this.controllerProfile = detectControllerProfile(this.activeGamepadId);
    if (this._onConnectionChange) {
      this._onConnectionChange({
        connected: true,
        index: this.activeGamepadIndex,
        id: this.activeGamepadId,
        profile: this.controllerProfile,
      });
    }
  }

  handleDisconnected(gamepad) {
    if (this._disposed) return;
    const idx = gamepad && Number.isInteger(gamepad.index) ? gamepad.index : this.activeGamepadIndex;
    if (idx === this.activeGamepadIndex || !gamepad) {
      const prevId = gamepad?.id || this.activeGamepadId;
      this.connected = false;
      this.activeGamepadIndex = -1;
      this.activeGamepadId = '';
      this.resetTransientInput('gamepad_disconnected');
      if (this._onConnectionChange) {
        this._onConnectionChange({
          connected: false,
          index: idx,
          id: String(prevId || ''),
          profile: this.controllerProfile,
        });
      }
    }
  }

  /**
   * Read the current filtered left stick vector (semantic +X right, +Y forward).
   */
  getLeftStick() {
    return {
      x: this._leftStick.x,
      y: -this._leftStick.y,
      magnitude: this._leftStick.magnitude,
      active: this._leftStick.active,
    };
  }

  /**
   * Read the current filtered right stick vector.
   */
  getRightStick() {
    return {
      x: this._rightStick.x,
      y: this._rightStick.y,
      magnitude: this._rightStick.magnitude,
      active: this._rightStick.active,
    };
  }

  /**
   * Compute the camera-relative world XZ movement vector from the current left stick.
   * Pure computation: never mutates any Mesh or actor.
   */
  getCameraRelativeMoveVector(cameraForwardXZ = null) {
    const camFwd = cameraForwardXZ || this._getCameraForwardXZ?.() || this._lastValidCameraForwardXZ;
    const projected = projectStickToCameraWorldVector(
      this._leftStick.x,
      this._leftStick.y,
      camFwd,
      { fallbackForwardXZ: this._lastValidCameraForwardXZ, invertY: true }
    );
    if (!projected.usedFallback && camFwd && Number.isFinite(camFwd.x) && Number.isFinite(camFwd.z)) {
      const len = Math.hypot(camFwd.x, camFwd.z);
      if (len > 1e-3) {
        this._lastValidCameraForwardXZ = { x: camFwd.x / len, z: camFwd.z / len };
      }
    }
    return projected;
  }

  _selectActiveGamepad() {
    const pads = this._getGamepads();
    if (!pads || typeof pads.length !== 'number') return null;

    if (
      this.activeGamepadIndex >= 0 &&
      pads[this.activeGamepadIndex] &&
      pads[this.activeGamepadIndex].connected !== false
    ) {
      return pads[this.activeGamepadIndex];
    }

    for (let i = 0; i < pads.length; i += 1) {
      const candidate = pads[i];
      if (candidate && candidate.connected !== false) {
        this.connected = true;
        this.activeGamepadIndex = Number.isInteger(candidate.index) ? candidate.index : i;
        this.activeGamepadId = String(candidate.id || '');
        this.controllerProfile = detectControllerProfile(this.activeGamepadId);
        return candidate;
      }
    }

    if (this.connected) {
      this.connected = false;
      this.activeGamepadIndex = -1;
      this.resetTransientInput('gamepad_lost');
    }
    return null;
  }

  _readButtonState(pad, index) {
    const raw = pad.buttons?.[index];
    if (raw === null || raw === undefined) return { down: false, value: 0 };
    if (typeof raw === 'object') {
      const val = Number.isFinite(raw.value) ? raw.value : raw.pressed ? 1 : 0;
      return {
        down: Boolean(raw.pressed || val >= this.buttonThreshold),
        value: Math.max(0, Math.min(1, val)),
      };
    }
    const num = Number(raw) || 0;
    return {
      down: num >= this.buttonThreshold,
      value: Math.max(0, Math.min(1, num)),
    };
  }

  _emitAction(action, emittedList) {
    emittedList.push(action);
    if (this._dispatch) {
      this._dispatch(action);
    }
  }

  /**
   * Poll active gamepad once for frame delta `dtSeconds` and route resulting semantic
   * GameActions through the configured dispatcher (InputRouter -> InputContextStack).
   *
   * @param {number} [dtSeconds=1/60]
   * @param {number} [timestamp]
   * @returns {Array<import('../contracts/Input.d.ts').GameAction>} Actions emitted on this poll
   */
  poll(dtSeconds = 1 / 60, timestamp = null) {
    if (this._disposed) return [];
    const dt = Number.isFinite(dtSeconds) && dtSeconds > 0 ? Math.min(0.25, dtSeconds) : 1 / 60;
    const ts = Number.isFinite(timestamp) ? timestamp : this._now();
    const emitted = [];

    const pad = this._selectActiveGamepad();
    if (!pad) {
      return emitted;
    }

    // 1. Left stick -> radial deadzone -> semantic move_axis (semantic +Y = forward)
    const rawLX = pad.axes?.[0] ?? 0;
    const rawLY = pad.axes?.[1] ?? 0;
    const left = applyRadialDeadzone(
      rawLX,
      rawLY,
      this.leftDeadzone,
      this.outerDeadzone,
      this.curveExponent
    );
    const prevLeftActive = this._leftStick.active;
    this._leftStick = left;

    if (left.active) {
      this._emitAction(
        {
          id: INPUT_ACTIONS.MOVE_AXIS,
          phase: prevLeftActive ? 'held' : 'pressed',
          device: 'gamepad',
          value: left.magnitude,
          axisX: left.x,
          axisY: -left.y,
          timestamp: ts,
          repeat: prevLeftActive,
        },
        emitted
      );
    } else if (prevLeftActive) {
      this._emitAction(
        {
          id: INPUT_ACTIONS.MOVE_AXIS,
          phase: 'released',
          device: 'gamepad',
          value: 0,
          axisX: 0,
          axisY: 0,
          timestamp: ts,
          repeat: false,
        },
        emitted
      );
    }

    // 2. Right stick -> radial deadzone -> semantic camera_orbit_axis
    const rawRX = pad.axes?.[2] ?? 0;
    const rawRY = pad.axes?.[3] ?? 0;
    const right = applyRadialDeadzone(
      rawRX,
      rawRY,
      this.rightDeadzone,
      this.outerDeadzone,
      this.curveExponent
    );
    const prevRightActive = this._rightStick.active;
    this._rightStick = right;

    if (right.active) {
      this._emitAction(
        {
          id: INPUT_ACTIONS.CAMERA_ORBIT_AXIS,
          phase: prevRightActive ? 'held' : 'pressed',
          device: 'gamepad',
          value: right.magnitude,
          axisX: right.x,
          axisY: right.y,
          timestamp: ts,
          repeat: prevRightActive,
        },
        emitted
      );
    } else if (prevRightActive) {
      this._emitAction(
        {
          id: INPUT_ACTIONS.CAMERA_ORBIT_AXIS,
          phase: 'released',
          device: 'gamepad',
          value: 0,
          axisX: 0,
          axisY: 0,
          timestamp: ts,
          repeat: false,
        },
        emitted
      );
    }

    // 3. Edge-triggered buttons & deterministic D-Pad repeat
    for (const [btnIdx, actionId] of this._buttonMap.entries()) {
      const { down, value } = this._readButtonState(pad, btnIdx);
      const isDpad = DPAD_BUTTON_INDICES.includes(btnIdx);

      if (this._staleButtons.has(btnIdx)) {
        if (!down) {
          this._staleButtons.delete(btnIdx);
          this._prevButtons.set(btnIdx, false);
          this._dpadTimers.delete(btnIdx);
        }
        continue;
      }

      const wasDown = Boolean(this._prevButtons.get(btnIdx));

      if (down && !wasDown) {
        this._prevButtons.set(btnIdx, true);
        if (isDpad) {
          this._dpadTimers.set(btnIdx, { elapsed: 0, repeating: false });
        }
        if (btnIdx === STANDARD_GAMEPAD_BUTTONS.NORTH) {
          this._northHoldState.elapsed = 0;
          this._northHoldState.fired = false;
        }
        this._emitAction(
          {
            id: actionId,
            phase: 'pressed',
            device: 'gamepad',
            value: value || 1,
            timestamp: ts,
            repeat: false,
          },
          emitted
        );
      } else if (!down && wasDown) {
        this._prevButtons.set(btnIdx, false);
        this._dpadTimers.delete(btnIdx);
        if (btnIdx === STANDARD_GAMEPAD_BUTTONS.NORTH) {
          this._northHoldState.elapsed = 0;
          this._northHoldState.fired = false;
        }
        this._emitAction(
          {
            id: actionId,
            phase: 'released',
            device: 'gamepad',
            value: 0,
            timestamp: ts,
            repeat: false,
          },
          emitted
        );
      } else if (down && wasDown && btnIdx === STANDARD_GAMEPAD_BUTTONS.NORTH && this.enableLongPressEndTurn) {
        if (!this._northHoldState.fired) {
          this._northHoldState.elapsed += dt;
          if (this._northHoldState.elapsed + 1e-9 >= this.longPressEndTurnSec) {
            this._northHoldState.fired = true;
            this._emitAction(
              {
                id: INPUT_ACTIONS.END_TURN,
                phase: 'pressed',
                device: 'gamepad',
                value: 1,
                longPress: true,
                timestamp: ts,
                repeat: false,
              },
              emitted
            );
          }
        }
      } else if (down && wasDown && isDpad) {
        const timer = this._dpadTimers.get(btnIdx) || { elapsed: 0, repeating: false };
        timer.elapsed += dt;
        const threshold = timer.repeating ? this.dpadRepeatInterval : this.dpadInitialDelay;
        if (timer.elapsed + 1e-9 >= threshold) {
          timer.elapsed -= threshold;
          timer.repeating = true;
          this._emitAction(
            {
              id: actionId,
              phase: 'pressed',
              device: 'gamepad',
              value: value || 1,
              timestamp: ts,
              repeat: true,
            },
            emitted
          );
        }
        this._dpadTimers.set(btnIdx, timer);
      }
    }

    return emitted;
  }

  /**
   * Reset all transient stick values, held buttons, and D-Pad repeat timers.
   * Currently-held buttons are latched into _staleButtons so they must be released
   * before re-firing after focus return or modal close.
   */
  resetTransientInput(_reason = 'manual') {
    for (const [btnIdx, wasDown] of this._prevButtons.entries()) {
      if (wasDown) {
        this._staleButtons.add(btnIdx);
      }
    }
    this._prevButtons.clear();
    this._dpadTimers.clear();
    this._northHoldState.elapsed = 0;
    this._northHoldState.fired = false;
    this._leftStick = { x: 0, y: 0, magnitude: 0, active: false };
    this._rightStick = { x: 0, y: 0, magnitude: 0, active: false };
  }

  getHeldButtons() {
    const held = new Set();
    for (const [btnIdx, down] of this._prevButtons.entries()) {
      if (down) held.add(btnIdx);
    }
    return held;
  }

  dispose() {
    if (this._disposed) return;
    this.resetTransientInput('dispose');
    this._staleButtons.clear();
    this._dispatch = null;
    this._getCameraForwardXZ = null;
    this._onConnectionChange = null;
    this.connected = false;
    this.activeGamepadIndex = -1;
    this._disposed = true;
  }
}

export function createGamepadAdapter(options = {}) {
  return new GamepadAdapter(options);
}
