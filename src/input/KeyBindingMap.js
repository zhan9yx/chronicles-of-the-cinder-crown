/**
 * @file src/input/KeyBindingMap.js
 * Rebindable semantic action binding map with conflict detection and CRPG/ARPG defaults.
 *
 * Production redline compliance:
 * - Zero default bindings for debug telemetry (F3), weather cycling (W / Shift+W),
 *   encounter debug trigger (E), or forced day/night cycling (N / Shift+T).
 * - W/A/S/D are strictly locomotion; Q/E and Right-Drag are strictly camera orbit;
 *   F and Left-Click are strictly contextual interaction / click-navigation.
 * - Toggle and discrete actions declare ignoreRepeat: true so keydown.repeat never
 *   rapid-toggles panels or pause states.
 */

export const KEY_BINDING_SCHEMA_VERSION = 1;

export const INPUT_ACTIONS = Object.freeze({
  // Movement & locomotion
  MOVE_FORWARD: 'move_forward',
  MOVE_BACKWARD: 'move_backward',
  MOVE_LEFT: 'move_left',
  MOVE_RIGHT: 'move_right',
  MOVE_SPRINT: 'move_sprint',
  MOVE_AXIS: 'move_axis',

  // Camera
  CAMERA_ORBIT_LEFT: 'camera_orbit_left',
  CAMERA_ORBIT_RIGHT: 'camera_orbit_right',
  CAMERA_ORBIT_DRAG: 'camera_orbit_drag',
  CAMERA_PAN_DRAG: 'camera_pan_drag',
  CAMERA_ZOOM: 'camera_zoom',
  CAMERA_RESET: 'camera_reset',
  CAMERA_TACTICAL_TOGGLE: 'camera_tactical_toggle',
  CAMERA_ORBIT_AXIS: 'camera_orbit_axis',

  // World interaction & pointer
  INTERACT: 'interact',
  PRIMARY_CLICK: 'primary_click',
  POINTER_HOVER: 'pointer_hover',
  HIGHLIGHT_INTERACTABLES: 'highlight_interactables',

  // Core flow / pause / modal
  PAUSE_TOGGLE: 'pause_toggle',
  CANCEL_OR_MENU: 'cancel_or_menu',
  CONFIRM: 'confirm',

  // Panels
  PANEL_INVENTORY: 'panel_inventory',
  PANEL_CHARACTER: 'panel_character',
  PANEL_MAP: 'panel_map',
  PANEL_JOURNAL: 'panel_journal',
  PANEL_PARTY_OVERVIEW: 'panel_party_overview',
  COMBAT_LOG_TOGGLE: 'combat_log_toggle',

  // Action bar 1..9
  ACTION_BAR_1: 'action_bar_1',
  ACTION_BAR_2: 'action_bar_2',
  ACTION_BAR_3: 'action_bar_3',
  ACTION_BAR_4: 'action_bar_4',
  ACTION_BAR_5: 'action_bar_5',
  ACTION_BAR_6: 'action_bar_6',
  ACTION_BAR_7: 'action_bar_7',
  ACTION_BAR_8: 'action_bar_8',
  ACTION_BAR_9: 'action_bar_9',

  // Quick Save / Quick Load
  QUICK_SAVE: 'quick_save',
  QUICK_LOAD: 'quick_load',

  // Contextual / Travel / Party
  MOUNT_TOGGLE: 'mount_toggle',
  QUICK_REST: 'quick_rest',
  PARTY_CYCLE_PREV: 'party_cycle_prev',
  PARTY_CYCLE_NEXT: 'party_cycle_next',
  ACTION_PRIMARY: 'action_primary',

  // D-Pad navigation
  DPAD_UP: 'dpad_up',
  DPAD_DOWN: 'dpad_down',
  DPAD_LEFT: 'dpad_left',
  DPAD_RIGHT: 'dpad_right',
});

/**
 * Canonical default CRPG / ARPG action specifications (100% conflict-free).
 */
export const DEFAULT_ACTION_SPECS = Object.freeze([
  // Movement (WASD + Arrows + Shift sprint)
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_FORWARD,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['KeyW', 'ArrowUp']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_BACKWARD,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['KeyS', 'ArrowDown']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_LEFT,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['KeyA', 'ArrowLeft']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_RIGHT,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['KeyD', 'ArrowRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_SPRINT,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['ShiftLeft', 'ShiftRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),

  // Camera (Q/E orbit, Right-Drag orbit, Middle-Drag pan, Wheel zoom, O tactical, Home reset)
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_LEFT,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['KeyQ']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_RIGHT,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['KeyE']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_DRAG,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['MouseRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_PAN_DRAG,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['MouseMiddle']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ZOOM,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['WheelY']),
    continuous: false,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_TACTICAL_TOGGLE,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['KeyO']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_RESET,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['Home']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Interaction (F / Left-Click / Alt highlight)
  Object.freeze({
    id: INPUT_ACTIONS.INTERACT,
    category: 'interaction',
    scope: 'world',
    bindings: Object.freeze(['KeyF']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PRIMARY_CLICK,
    category: 'interaction',
    scope: 'world',
    bindings: Object.freeze(['MouseLeft']),
    continuous: false,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES,
    category: 'interaction',
    scope: 'world',
    bindings: Object.freeze(['AltLeft', 'AltRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),

  // Pause / Cancel / Confirm
  Object.freeze({
    id: INPUT_ACTIONS.PAUSE_TOGGLE,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['Space', 'KeyP']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CANCEL_OR_MENU,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['Escape']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CONFIRM,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['Enter', 'NumpadEnter']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: false,
  }),

  // Panels (I / C / M / J / Tab / L)
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_INVENTORY,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyI']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_CHARACTER,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyC']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_MAP,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyM']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_JOURNAL,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyJ']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_PARTY_OVERVIEW,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['Tab']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.COMBAT_LOG_TOGGLE,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyL']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Action bar 1-9
  ...Array.from({ length: 9 }, (_, i) => {
    const slot = i + 1;
    return Object.freeze({
      id: `action_bar_${slot}`,
      category: 'combat',
      scope: 'world',
      bindings: Object.freeze([`Digit${slot}`]),
      continuous: false,
      toggle: false,
      ignoreRepeat: true,
      allowModifierFallback: false,
      preventDefault: true,
    });
  }),

  // Quick Save / Quick Load
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_SAVE,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['F5']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_LOAD,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['F9']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Travel & Rest
  Object.freeze({
    id: INPUT_ACTIONS.MOUNT_TOGGLE,
    category: 'world',
    scope: 'world',
    bindings: Object.freeze(['KeyV']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_REST,
    category: 'world',
    scope: 'world',
    bindings: Object.freeze(['KeyR']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
]);

const MODIFIER_CANONICAL_ORDER = Object.freeze(['Ctrl', 'Alt', 'Shift', 'Meta']);

const MODIFIER_ALIASES = Object.freeze({
  ctrl: 'Ctrl',
  control: 'Ctrl',
  alt: 'Alt',
  option: 'Alt',
  shift: 'Shift',
  meta: 'Meta',
  cmd: 'Meta',
  command: 'Meta',
  super: 'Meta',
});

const KEY_CODE_ALIASES = Object.freeze({
  ' ': 'Space',
  space: 'Space',
  spacebar: 'Space',
  esc: 'Escape',
  escape: 'Escape',
  enter: 'Enter',
  return: 'Enter',
  tab: 'Tab',
  backspace: 'Backspace',
  delete: 'Delete',
  del: 'Delete',
  home: 'Home',
  end: 'End',
  pageup: 'PageUp',
  pagedown: 'PageDown',
  arrowup: 'ArrowUp',
  up: 'ArrowUp',
  arrowdown: 'ArrowDown',
  down: 'ArrowDown',
  arrowleft: 'ArrowLeft',
  left: 'ArrowLeft',
  arrowright: 'ArrowRight',
  right: 'ArrowRight',
  mouse0: 'MouseLeft',
  mouseleft: 'MouseLeft',
  lmb: 'MouseLeft',
  mouse1: 'MouseMiddle',
  mousemiddle: 'MouseMiddle',
  mmb: 'MouseMiddle',
  mouse2: 'MouseRight',
  mouseright: 'MouseRight',
  rmb: 'MouseRight',
  wheel: 'WheelY',
  wheely: 'WheelY',
  shiftleft: 'ShiftLeft',
  shiftright: 'ShiftRight',
  altleft: 'AltLeft',
  altright: 'AltRight',
  controlleft: 'ControlLeft',
  controlright: 'ControlRight',
  metaleft: 'MetaLeft',
  metaright: 'MetaRight',
});

/**
 * Normalize a raw key/code token into a canonical W3C KeyboardEvent.code / pointer code.
 *
 * @param {string} rawCode
 * @returns {string | null}
 */
export function normalizeCodeToken(rawCode) {
  if (typeof rawCode !== 'string') return null;
  const trimmed = rawCode === ' ' ? ' ' : rawCode.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (KEY_CODE_ALIASES[lower]) {
    return KEY_CODE_ALIASES[lower];
  }

  // Single ASCII letter -> KeyX
  if (/^[a-zA-Z]$/.test(trimmed)) {
    return `Key${trimmed.toUpperCase()}`;
  }

  // Single ASCII digit -> DigitN
  if (/^[0-9]$/.test(trimmed)) {
    return `Digit${trimmed}`;
  }

  // Function keys f1..f24
  if (/^f([1-9]|1[0-9]|2[0-4])$/i.test(trimmed)) {
    return `F${trimmed.slice(1)}`;
  }

  // Already canonical forms like KeyW, Digit1, NumpadEnter, Mouse3, BracketLeft
  if (/^key[a-z]$/i.test(trimmed)) {
    return `Key${trimmed.slice(3).toUpperCase()}`;
  }
  if (/^digit[0-9]$/i.test(trimmed)) {
    return `Digit${trimmed.slice(5)}`;
  }

  return trimmed;
}

/**
 * Normalize a binding descriptor (string like "Shift+KeyF" or "w", or object
 * { code, ctrlKey, altKey, shiftKey, metaKey }) into canonical form.
 *
 * @param {string | { code?: string, key?: string, ctrlKey?: boolean, altKey?: boolean, shiftKey?: boolean, metaKey?: boolean }} binding
 * @returns {string | null}
 */
export function normalizeBinding(binding) {
  if (binding === null || binding === undefined) return null;

  const mods = new Set();
  let codeToken = null;

  if (typeof binding === 'string') {
    const str = binding === ' ' ? 'Space' : binding.trim();
    if (!str) return null;

    if (str.includes('+')) {
      const parts = str.split('+').map((p) => p.trim()).filter(Boolean);
      if (parts.length === 0) return null;
      for (let i = 0; i < parts.length - 1; i += 1) {
        const mod = MODIFIER_ALIASES[parts[i].toLowerCase()];
        if (!mod) return null;
        mods.add(mod);
      }
      codeToken = normalizeCodeToken(parts[parts.length - 1]);
    } else {
      codeToken = normalizeCodeToken(str);
    }
  } else if (typeof binding === 'object') {
    if (binding.ctrlKey) mods.add('Ctrl');
    if (binding.altKey) mods.add('Alt');
    if (binding.shiftKey) mods.add('Shift');
    if (binding.metaKey) mods.add('Meta');
    codeToken = normalizeCodeToken(binding.code || binding.key || '');
  } else {
    return null;
  }

  if (!codeToken) return null;

  // Do not prefix a standalone modifier key with itself (e.g. Shift+ShiftLeft -> ShiftLeft)
  if (codeToken === 'ShiftLeft' || codeToken === 'ShiftRight') mods.delete('Shift');
  if (codeToken === 'AltLeft' || codeToken === 'AltRight') mods.delete('Alt');
  if (codeToken === 'ControlLeft' || codeToken === 'ControlRight') mods.delete('Ctrl');
  if (codeToken === 'MetaLeft' || codeToken === 'MetaRight') mods.delete('Meta');

  const orderedMods = MODIFIER_CANONICAL_ORDER.filter((m) => mods.has(m));
  return orderedMods.length > 0 ? `${orderedMods.join('+')}+${codeToken}` : codeToken;
}

/**
 * Normalize a DOM KeyboardEvent's physical code (preferring event.code over event.key).
 */
export function normalizeKeyboardEventCode(event) {
  if (!event || typeof event !== 'object') return null;
  if (typeof event.code === 'string' && event.code.trim().length > 0) {
    return normalizeCodeToken(event.code);
  }
  if (typeof event.key === 'string' && event.key.length > 0) {
    return normalizeCodeToken(event.key);
  }
  return null;
}

/**
 * Convert a DOM MouseEvent/PointerEvent button index into a canonical binding code.
 */
export function pointerButtonToCode(button) {
  if (button === 0) return 'MouseLeft';
  if (button === 1) return 'MouseMiddle';
  if (button === 2) return 'MouseRight';
  if (Number.isInteger(button) && button >= 3) return `Mouse${button}`;
  return null;
}

function scopesConflict(scopeA = 'global', scopeB = 'global') {
  if (scopeA === 'global' || scopeB === 'global') return true;
  return scopeA === scopeB;
}

export class KeyBindingMap {
  /**
   * @param {object} [options]
   * @param {Array<object>} [options.actionSpecs]
   * @param {Record<string, string[]>} [options.overrides]
   */
  constructor(options = {}) {
    const initialSpecs = Array.isArray(options.actionSpecs)
      ? options.actionSpecs
      : DEFAULT_ACTION_SPECS;

    /** @type {Map<string, object>} actionId -> immutable metadata spec */
    this._specs = new Map();
    /** @type {Map<string, string[]>} actionId -> default normalized bindings */
    this._defaultBindings = new Map();
    /** @type {Map<string, string[]>} actionId -> active normalized bindings */
    this._bindings = new Map();
    /** @type {Map<string, string[]>} normalizedBinding -> actionIds[] */
    this._reverseIndex = new Map();

    for (const rawSpec of initialSpecs) {
      this.registerAction(rawSpec, { allowConflict: false, skipRebuild: true });
    }
    this._rebuildReverseIndex();

    if (options.overrides && typeof options.overrides === 'object') {
      this.deserialize({ schemaVersion: KEY_BINDING_SCHEMA_VERSION, bindings: options.overrides });
    }
  }

  /**
   * Register a semantic action definition and its default bindings.
   */
  registerAction(spec, options = {}) {
    if (!spec || typeof spec !== 'object' || typeof spec.id !== 'string' || !spec.id.trim()) {
      throw new TypeError('KeyBindingMap.registerAction requires a spec with non-empty string id');
    }

    const id = spec.id.trim();
    const rawBindings = Array.isArray(spec.bindings) ? spec.bindings : [];
    const normalized = [];
    for (const b of rawBindings) {
      const nb = normalizeBinding(b);
      if (nb && !normalized.includes(nb)) {
        normalized.push(nb);
      }
    }

    const frozenSpec = Object.freeze({
      id,
      category: typeof spec.category === 'string' ? spec.category : 'general',
      scope: typeof spec.scope === 'string' ? spec.scope : 'global',
      continuous: Boolean(spec.continuous),
      toggle: Boolean(spec.toggle),
      ignoreRepeat: spec.ignoreRepeat !== undefined ? Boolean(spec.ignoreRepeat) : !spec.continuous,
      allowModifierFallback: Boolean(spec.allowModifierFallback),
      preventDefault: Boolean(spec.preventDefault),
    });

    if (!options.allowConflict && !options.skipRebuild) {
      const conflicts = this.detectConflicts(id, normalized, { scope: frozenSpec.scope });
      if (conflicts.length > 0) {
        return { ok: false, actionId: id, conflicts };
      }
    }

    this._specs.set(id, frozenSpec);
    this._defaultBindings.set(id, normalized.slice());
    this._bindings.set(id, normalized.slice());

    if (!options.skipRebuild) {
      this._rebuildReverseIndex();
    }

    return { ok: true, actionId: id, bindings: normalized.slice(), conflicts: [] };
  }

  _rebuildReverseIndex() {
    this._reverseIndex.clear();
    for (const [actionId, bindings] of this._bindings.entries()) {
      for (const b of bindings) {
        let list = this._reverseIndex.get(b);
        if (!list) {
          list = [];
          this._reverseIndex.set(b, list);
        }
        if (!list.includes(actionId)) {
          list.push(actionId);
        }
      }
    }
  }

  /**
   * Detect conflicts if `actionId` were assigned `candidateBindings`.
   *
   * @param {string} actionId
   * @param {string[] | string} candidateBindings
   * @param {{ scope?: string }} [options]
   * @returns {Array<{ binding: string, conflictingActionId: string, scope: string }>}
   */
  detectConflicts(actionId, candidateBindings, options = {}) {
    const list = Array.isArray(candidateBindings) ? candidateBindings : [candidateBindings];
    const targetScope = options.scope || this._specs.get(actionId)?.scope || 'global';
    const conflicts = [];

    for (const raw of list) {
      const nb = normalizeBinding(raw);
      if (!nb) continue;
      for (const [otherActionId, otherBindings] of this._bindings.entries()) {
        if (otherActionId === actionId) continue;
        if (!otherBindings.includes(nb)) continue;
        const otherScope = this._specs.get(otherActionId)?.scope || 'global';
        if (scopesConflict(targetScope, otherScope)) {
          conflicts.push({
            binding: nb,
            conflictingActionId: otherActionId,
            scope: otherScope,
          });
        }
      }
    }

    return conflicts;
  }

  /**
   * Rebind an existing action to new bindings with strict conflict detection.
   *
   * @param {string} actionId
   * @param {string | string[]} newBindings
   * @param {object} [options]
   * @param {boolean} [options.allowConflict=false]
   * @param {boolean} [options.unbindConflicts=false]
   * @param {boolean} [options.swap=false]
   * @returns {{ ok: boolean, actionId: string, bindings: string[], conflicts: Array<object>, unboundFrom?: Array<object>, swappedWith?: Array<object>, error?: string }}
   */
  rebind(actionId, newBindings, options = {}) {
    if (!this._specs.has(actionId)) {
      return {
        ok: false,
        actionId,
        bindings: [],
        conflicts: [],
        error: `Unknown action "${actionId}"`,
      };
    }

    const rawList = Array.isArray(newBindings) ? newBindings : [newBindings];
    const normalized = [];
    for (const raw of rawList) {
      if (raw === null || raw === undefined || raw === '') continue;
      const nb = normalizeBinding(raw);
      if (!nb) {
        return {
          ok: false,
          actionId,
          bindings: this.getBindingsForAction(actionId),
          conflicts: [],
          error: `Invalid binding descriptor: ${JSON.stringify(raw)}`,
        };
      }
      if (!normalized.includes(nb)) {
        normalized.push(nb);
      }
    }

    const conflicts = this.detectConflicts(actionId, normalized);
    if (conflicts.length > 0 && !options.allowConflict && !options.unbindConflicts && !options.swap) {
      return {
        ok: false,
        actionId,
        bindings: this.getBindingsForAction(actionId),
        conflicts,
        error: `Binding conflict detected for "${actionId}": ${conflicts
          .map((c) => `${c.binding} already bound to ${c.conflictingActionId}`)
          .join(', ')}`,
      };
    }

    const prevBindings = this.getBindingsForAction(actionId);
    const unboundFrom = [];
    const swappedWith = [];

    if (conflicts.length > 0 && (options.unbindConflicts || options.swap)) {
      for (const c of conflicts) {
        const otherCurrent = this._bindings.get(c.conflictingActionId) || [];
        const filtered = otherCurrent.filter((b) => b !== c.binding);
        if (options.swap) {
          const replacement = prevBindings.find(
            (pb) => !normalized.includes(pb) && !filtered.includes(pb)
          );
          if (replacement) {
            filtered.push(replacement);
            swappedWith.push({
              actionId: c.conflictingActionId,
              removed: c.binding,
              assigned: replacement,
            });
          } else {
            unboundFrom.push({ actionId: c.conflictingActionId, removed: c.binding });
          }
        } else {
          unboundFrom.push({ actionId: c.conflictingActionId, removed: c.binding });
        }
        this._bindings.set(c.conflictingActionId, filtered);
      }
    }

    this._bindings.set(actionId, normalized);
    this._rebuildReverseIndex();

    return {
      ok: true,
      actionId,
      bindings: normalized.slice(),
      conflicts,
      unboundFrom,
      swappedWith,
    };
  }

  /**
   * Add a single binding to an action without removing its existing bindings.
   */
  addBinding(actionId, binding, options = {}) {
    if (!this._specs.has(actionId)) {
      return { ok: false, actionId, bindings: [], conflicts: [], error: `Unknown action "${actionId}"` };
    }
    const nb = normalizeBinding(binding);
    if (!nb) {
      return {
        ok: false,
        actionId,
        bindings: this.getBindingsForAction(actionId),
        conflicts: [],
        error: `Invalid binding descriptor: ${JSON.stringify(binding)}`,
      };
    }
    const current = this.getBindingsForAction(actionId);
    if (current.includes(nb)) {
      return { ok: true, actionId, bindings: current, conflicts: [] };
    }
    return this.rebind(actionId, [...current, nb], options);
  }

  /**
   * Remove a single binding from an action.
   */
  removeBinding(actionId, binding) {
    if (!this._specs.has(actionId)) return false;
    const nb = normalizeBinding(binding);
    if (!nb) return false;
    const current = this._bindings.get(actionId) || [];
    const next = current.filter((b) => b !== nb);
    if (next.length === current.length) return false;
    this._bindings.set(actionId, next);
    this._rebuildReverseIndex();
    return true;
  }

  /**
   * Reset one action back to its default bindings (clearing conflicts if requested).
   */
  resetAction(actionId, options = { unbindConflicts: true }) {
    const defaults = this._defaultBindings.get(actionId);
    if (!defaults) return { ok: false, actionId, bindings: [], conflicts: [] };
    return this.rebind(actionId, defaults.slice(), options);
  }

  /**
   * Reset all actions to their canonical default bindings.
   */
  resetAll() {
    for (const [actionId, defaults] of this._defaultBindings.entries()) {
      this._bindings.set(actionId, defaults.slice());
    }
    this._rebuildReverseIndex();
  }

  /**
   * Validate the entire binding map for zero conflicts across overlapping scopes.
   */
  validateAllConflicts() {
    const seen = new Set();
    const conflicts = [];
    for (const [actionId, bindings] of this._bindings.entries()) {
      const actionConflicts = this.detectConflicts(actionId, bindings);
      for (const c of actionConflicts) {
        const pairKey = [actionId, c.conflictingActionId].sort().join('|') + ':' + c.binding;
        if (!seen.has(pairKey)) {
          seen.add(pairKey);
          conflicts.push({
            binding: c.binding,
            actionA: actionId,
            actionB: c.conflictingActionId,
          });
        }
      }
    }
    return {
      ok: conflicts.length === 0,
      conflicts,
    };
  }

  getActionSpec(actionId) {
    return this._specs.get(actionId) || null;
  }

  getBindingsForAction(actionId) {
    const list = this._bindings.get(actionId);
    return list ? list.slice() : [];
  }

  getActionForBinding(binding) {
    const nb = normalizeBinding(binding);
    if (!nb) return null;
    const list = this._reverseIndex.get(nb);
    return list && list.length > 0 ? list[0] : null;
  }

  getAllActions() {
    return Array.from(this._specs.keys());
  }

  /**
   * Resolve a DOM KeyboardEvent to its bound semantic action.
   * Exact modifier chords take precedence; bare code fallback applies cleanly for
   * continuous actions with Shift/Alt (e.g. Shift+W sprints while moving forward)
   * while blocking accidental Ctrl/Meta browser shortcuts from leaking.
   */
  resolveKeyboardEvent(event) {
    const code = normalizeKeyboardEventCode(event);
    if (!code) return null;

    const hasCtrl = Boolean(event.ctrlKey);
    const hasMeta = Boolean(event.metaKey);
    const hasAlt = Boolean(event.altKey);
    const hasShift = Boolean(event.shiftKey);

    // 1. Exact chord lookup (e.g. Shift+KeyW, Ctrl+KeyS)
    const exactBinding = normalizeBinding({
      code,
      ctrlKey: hasCtrl,
      altKey: hasAlt,
      shiftKey: hasShift,
      metaKey: hasMeta,
    });

    if (exactBinding) {
      const exactMatches = this._reverseIndex.get(exactBinding);
      if (exactMatches && exactMatches.length > 0) {
        const actionId = exactMatches[0];
        return {
          actionId,
          code,
          binding: exactBinding,
          spec: this._specs.get(actionId),
        };
      }
    }

    // 2. If Ctrl or Meta is pressed with no explicit chord match, do not fall back to bare key
    if (hasCtrl || hasMeta) {
      return null;
    }

    // 3. Bare code fallback (allows Shift+WASD sprinting, Alt+WASD highlighting, etc.)
    const bareMatches = this._reverseIndex.get(code);
    if (!bareMatches || bareMatches.length === 0) {
      return null;
    }

    for (const actionId of bareMatches) {
      const spec = this._specs.get(actionId);
      if (!spec) continue;
      if (!hasAlt && !hasShift) {
        return { actionId, code, binding: code, spec };
      }
      if (spec.allowModifierFallback) {
        return { actionId, code, binding: code, spec };
      }
    }

    return null;
  }

  /**
   * Resolve a DOM pointer button event to its bound semantic action.
   */
  resolvePointerButton(button, event = {}) {
    const code = pointerButtonToCode(button);
    if (!code) return null;

    const exactBinding = normalizeBinding({
      code,
      ctrlKey: Boolean(event.ctrlKey),
      altKey: Boolean(event.altKey),
      shiftKey: Boolean(event.shiftKey),
      metaKey: Boolean(event.metaKey),
    });

    if (exactBinding) {
      const exactMatches = this._reverseIndex.get(exactBinding);
      if (exactMatches && exactMatches.length > 0) {
        const actionId = exactMatches[0];
        return { actionId, code, binding: exactBinding, spec: this._specs.get(actionId) };
      }
    }

    const bareMatches = this._reverseIndex.get(code);
    if (bareMatches && bareMatches.length > 0) {
      const actionId = bareMatches[0];
      return { actionId, code, binding: code, spec: this._specs.get(actionId) };
    }

    return null;
  }

  /**
   * Resolve wheel event to camera zoom action.
   */
  resolveWheel() {
    const matches = this._reverseIndex.get('WheelY');
    if (!matches || matches.length === 0) return null;
    const actionId = matches[0];
    return { actionId, code: 'WheelY', binding: 'WheelY', spec: this._specs.get(actionId) };
  }

  /**
   * Serialize current bindings into a JSON-safe snapshot.
   */
  serialize() {
    const bindings = {};
    for (const [actionId, list] of this._bindings.entries()) {
      bindings[actionId] = list.slice();
    }
    return {
      schemaVersion: KEY_BINDING_SCHEMA_VERSION,
      bindings,
    };
  }

  /**
   * Hydrate bindings from a serialized snapshot with conflict checking.
   */
  deserialize(payload, options = {}) {
    if (!payload || typeof payload !== 'object' || typeof payload.bindings !== 'object') {
      return { ok: false, appliedCount: 0, conflicts: [], errors: ['Invalid binding payload'] };
    }

    const errors = [];
    const conflicts = [];
    let appliedCount = 0;

    // Validate candidate map atomically before applying if strict
    const entries = Object.entries(payload.bindings);
    if (options.resetBeforeApply) {
      this.resetAll();
    }

    for (const [actionId, bindingList] of entries) {
      if (!this._specs.has(actionId)) {
        if (options.strict) {
          errors.push(`Unknown action "${actionId}"`);
        }
        continue;
      }
      const res = this.rebind(actionId, bindingList, {
        unbindConflicts: options.unbindConflicts === true,
        allowConflict: options.allowConflict === true,
      });
      if (res.ok) {
        appliedCount += 1;
      } else {
        if (res.conflicts?.length) conflicts.push(...res.conflicts);
        if (res.error) errors.push(res.error);
      }
    }

    return {
      ok: errors.length === 0 && conflicts.length === 0,
      appliedCount,
      conflicts,
      errors,
    };
  }
}

export function createKeyBindingMap(options = {}) {
  return new KeyBindingMap(options);
}
