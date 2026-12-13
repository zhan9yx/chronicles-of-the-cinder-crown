/**
 * @file src/contracts/Input.d.ts
 * Unified semantic input action and prioritized input context stack contracts.
 *
 * Ownership semantics:
 * - Browser keyboard, mouse, and gamepad events are normalized by InputRouter
 *   into GameAction values.
 * - Game and feature modules MUST consume semantic GameAction events through an
 *   InputContext and MUST NOT register ad-hoc global keydown/pointerup listeners.
 * - Each pushed context yields an owned token released upon exit/disposal.
 */

export type InputDevice = 'keyboard' | 'mouse' | 'gamepad';

export type InputPhase = 'pressed' | 'held' | 'released';

export type MovementMode = 'idle' | 'wasd' | 'click_path' | 'approach' | 'combat_move' | 'mounted' | 'ship';

/**
 * Canonical input context priority tiers (higher number receives actions first).
 */
export const enum InputContextPriority {
  EXPLORATION = 100,
  MOUNTED = 600,
  VEHICLE_SHIP = 700,
  COMBAT = 750,
  COMBAT_TARGETING = 800,
  CUTSCENE_DIALOGUE = 900,
  MODAL_UI = 1000,
}

/**
 * Semantic input action normalized across keyboard, mouse, and gamepad devices.
 */
export interface GameAction {
  id: string;
  phase: InputPhase;
  device: InputDevice;
  value: number;
  axisX?: number;
  axisY?: number;
  timestamp: number;
  repeat?: boolean;
  isComposing?: boolean;
  pointerX?: number;
  pointerY?: number;
  shiftKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
}

/**
 * Prioritized input consumer registered onto InputContextStack.
 */
export interface InputContext {
  id: string;
  priority: InputContextPriority | number;
  blocking: boolean;
  owner?: string;
  handle(action: GameAction): boolean;
  onEnter?(): void;
  onExit?(): void;
}

/**
 * Owned handle returned when pushing an InputContext.
 */
export interface InputContextToken {
  readonly tokenId: string;
  readonly contextId: string;
  readonly priority: number;
  readonly released: boolean;
  release(): void;
}

export interface InputContextStack {
  push(context: InputContext): InputContextToken;
  pop(tokenOrId: InputContextToken | string): boolean;
  dispatch(action: GameAction): boolean;
  resetTransientInput(reason?: string): void;
  getActiveContexts(): readonly InputContext[];
  dispose(): void;
}
