/**
 * @file src/input/index.js
 * Public barrel for WP-02-01 & W6-A3 InputContextStack, InputRouter, KeyBindingMap,
 * GamepadAdapter, and CombatEndTurnGuard.
 */

export {
  InputContextStack,
  createInputContextStack,
  InputContextPriority,
  INPUT_CONTEXT_PRIORITY,
  INPUT_CONTEXT_ORDER,
  EXTENDED_INPUT_CONTEXT_PRIORITY,
  PC_INPUT_STATES,
  PC_INPUT_STATE_ORDER,
  PC_INPUT_STATE_META,
  CAMERA_MODES,
  SIMULATION_MODES,
  ENCOUNTER_MODES,
  resolveContextPcState,
  resolveContextSubMode,
} from './InputContextStack.js';

export {
  KeyBindingMap,
  createKeyBindingMap,
  createFiveStateKeyBindingMap,
  KEY_BINDING_PRESETS,
  INPUT_ACTIONS,
  ACTION_DISPLAY_METADATA,
  DEFAULT_ACTION_SPECS,
  V20_FIVE_STATE_ACTION_SPECS,
  V20_CLASSIC_SPACE_END_TURN_SPECS,
  KEY_BINDING_SCHEMA_VERSION,
  formatBindingForDisplay,
  normalizeCodeToken,
  normalizeBinding,
  normalizeKeyboardEventCode,
  pointerButtonToCode,
} from './KeyBindingMap.js';

export {
  GamepadAdapter,
  createGamepadAdapter,
  DEFAULT_LEFT_STICK_DEADZONE,
  DEFAULT_RIGHT_STICK_DEADZONE,
  DEFAULT_BUTTON_THRESHOLD,
  DEFAULT_DPAD_INITIAL_DELAY_SEC,
  DEFAULT_DPAD_REPEAT_INTERVAL_SEC,
  DEFAULT_END_TURN_HOLD_SEC,
  STANDARD_GAMEPAD_BUTTONS,
  DPAD_BUTTON_INDICES,
  DEFAULT_GAMEPAD_BUTTON_MAP,
  V20_GAMEPAD_BUTTON_MAP,
  detectControllerProfile,
  applyRadialDeadzone,
  computeCameraForwardFromYaw,
  projectStickToCameraWorldVector,
} from './GamepadAdapter.js';

export {
  InputRouter,
  createInputRouter,
  createFiveStateInputRouter,
  isTextInputTarget,
} from './InputRouter.js';

export {
  CombatEndTurnGuard,
  createCombatEndTurnGuard,
  END_TURN_GUARD_STATUS,
  END_TURN_BLOCK_REASONS,
  DEFAULT_END_TURN_GUARD_CONFIG,
  needsEndTurnConfirm,
} from './CombatEndTurnGuard.js';
