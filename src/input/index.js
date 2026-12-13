/**
 * @file src/input/index.js
 * Public barrel for WP-02-01 InputContextStack, InputRouter, KeyBindingMap, and GamepadAdapter.
 */

export {
  InputContextStack,
  createInputContextStack,
  InputContextPriority,
  INPUT_CONTEXT_PRIORITY,
  INPUT_CONTEXT_ORDER,
} from './InputContextStack.js';

export {
  KeyBindingMap,
  createKeyBindingMap,
  INPUT_ACTIONS,
  DEFAULT_ACTION_SPECS,
  KEY_BINDING_SCHEMA_VERSION,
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
  STANDARD_GAMEPAD_BUTTONS,
  DPAD_BUTTON_INDICES,
  DEFAULT_GAMEPAD_BUTTON_MAP,
  detectControllerProfile,
  applyRadialDeadzone,
  computeCameraForwardFromYaw,
  projectStickToCameraWorldVector,
} from './GamepadAdapter.js';

export {
  InputRouter,
  createInputRouter,
  isTextInputTarget,
} from './InputRouter.js';
