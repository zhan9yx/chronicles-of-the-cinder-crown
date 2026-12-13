/**
 * @file src/contracts/Features.d.ts
 * Tiered lazy-loadable feature module, lifecycle state, and least-privilege
 * FeatureContext contracts.
 *
 * Architecture rules:
 * - Tier 0: core playable loop (must NEVER depend on Tier 1 or Tier 2 features).
 * - Tier 1: mature life/craft extensions loaded on demand via dynamic import().
 * - Tier 2: high-coupling/gated extensions (maritime, auction, multiplayer, etc.).
 * - Disabling a feature MUST preserve its persisted save slice in SaveEnvelope.
 * - Extensions MUST interact through FeatureContext; direct global mutation,
 *   global keydown registration, untracked scene additions, and private RAF loops
 *   are forbidden.
 */

import type { ReadonlyWorldClock } from './Time.js';
import type { EventBus } from './Events.js';
import type { ResourceScope } from './Assets.js';
import type { SpatialWorldQuery } from './Spatial.js';
import type { CommandResult, GameCommand } from './Commands.js';
import type { ModalCloseResult, ModalSpec } from './UI.js';

/**
 * 0 = Core playable loop, 1 = On-demand life/mature extensions, 2 = Gated/experimental extensions.
 */
export type FeatureTier = 0 | 1 | 2;

export type FeatureState =
  | 'DISABLED'
  | 'UNLOADED'
  | 'LOADING'
  | 'READY'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'FAILED'
  | 'DISPOSED';

export interface InventoryCommandsProxy {
  submit<TPayload = unknown, TData = unknown>(command: GameCommand<TPayload>): Promise<CommandResult<TData>>;
  hasItem(actorId: string, itemId: string, minQuantity?: number): boolean;
  getItemCount(actorId: string, itemId: string): number;
}

export interface EconomyCommandsProxy {
  submit<TPayload = unknown, TData = unknown>(command: GameCommand<TPayload>): Promise<CommandResult<TData>>;
  getBalanceGp(actorId: string): number;
  getBalanceCp(actorId: string): number;
}

export interface UIRegistrationProxy {
  openModal<TValue = unknown>(spec: ModalSpec): Promise<ModalCloseResult<TValue>>;
  registerAction(actionSpec: { id: string; label: string; iconId?: string; handler: () => void }): () => void;
  notify(message: string, severity?: 'info' | 'success' | 'warning' | 'error'): void;
}

/**
 * Least-privilege session-bound context injected into GameFeature.initialize().
 */
export interface FeatureContext {
  readonly sessionId: string;
  readonly clock: ReadonlyWorldClock;
  readonly inventory: InventoryCommandsProxy;
  readonly economy: EconomyCommandsProxy;
  readonly spatial: SpatialWorldQuery;
  readonly events: EventBus;
  readonly ui: UIRegistrationProxy;
  readonly resources: ResourceScope;
}

export interface FeatureManifest {
  readonly id: string;
  readonly tier: FeatureTier;
  readonly dependencies: readonly string[];
  readonly enabledByDefault: boolean;
  readonly saveSliceKey?: string;
}

/**
 * Standard lifecycle contract implemented by every modular game feature.
 * Concurrent loads of the same feature MUST coalesce onto a single Promise.
 * Failure in one feature MUST be isolated and never terminate the world loop.
 */
export interface GameFeature {
  readonly id: string;
  readonly tier: FeatureTier;
  readonly dependencies: readonly string[];
  readonly state: FeatureState;
  initialize(ctx: FeatureContext): Promise<void>;
  activate(): Promise<void>;
  suspend(): void;
  serialize(): unknown;
  restore(snapshot: unknown): Promise<void>;
  dispose(): Promise<void>;
}
