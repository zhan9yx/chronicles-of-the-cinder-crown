/**
 * @file src/contracts/Lifecycle.d.ts
 * Authoritative game lifecycle state machine and WorldSession ownership/teardown contracts.
 *
 * Ownership invariants:
 * - GameLifecycle is the SOLE initiator of top-level state transitions.
 * - TITLE_SCREEN owns NO formal WorldSession and runs 0 world simulation ticks.
 * - Every async transition carries a unique transitionId and AbortController so
 *   superseded navigations abort cleanly.
 * - WorldSession.dispose() executes deterministic teardown in strict dependency
 *   order and verifies zero leaked timers, listeners, workers, or GPU handles.
 */

import type { SpatialWorldQuery } from './Spatial.js';
import type { WorldClock } from './Time.js';
import type { ResourceScope } from './Assets.js';
import type { NetworkRuntime } from './Multiplayer.js';
import type { CharacterDraft, CharacterRecord } from './Character.js';
import type { SaveEnvelope, SaveResult } from './Save.js';
import type { InputContextStack } from './Input.js';
import type { EventBus } from './Events.js';
import type { CommandBus } from './Commands.js';

export type LifecycleStateId =
  | 'BOOT_PRELOAD'
  | 'TITLE_SCREEN'
  | 'LOAD_VALIDATION'
  | 'NEW_CAMPAIGN_SETUP'
  | 'CHARACTER_CREATION'
  | 'CAMPAIGN_CONFIRMATION'
  | 'CREATE_SAVE_TRANSACTION'
  | 'WORLD_LOADING'
  | 'INTRO_TUTORIAL'
  | 'IN_GAME'
  | 'PAUSE_MENU'
  | 'SAVE_BROWSER'
  | 'SETTINGS'
  | 'SESSION_TEARDOWN'
  | 'EXIT';

export type WorldSessionState =
  | 'INITIALIZING'
  | 'ACTIVE'
  | 'FROZEN'
  | 'DISPOSING'
  | 'DISPOSED';

export interface CampaignDraft {
  draftId: string;
  difficultyId: string;
  worldPresetId: string;
  seed: string;
  generatorVersion: number;
  character: CharacterDraft;
  rulesetId: string;
}

export interface TransitionContext {
  readonly transitionId: string;
  readonly fromState: LifecycleStateId | null;
  readonly toState: LifecycleStateId;
  readonly signal: AbortSignal;
  readonly payload?: Record<string, unknown>;
}

/**
 * Individual state handler managed by GameLifecycle.
 */
export interface LifecycleState {
  readonly id: LifecycleStateId;
  enter(context: TransitionContext): Promise<void>;
  exit(): Promise<void>;
  canTransitionTo(next: LifecycleStateId | string): boolean;
}

export interface LifecycleTransitionResult {
  readonly ok: boolean;
  readonly transitionId: string;
  readonly fromState: LifecycleStateId | null;
  readonly toState: LifecycleStateId;
  readonly aborted?: boolean;
  readonly code?: string;
  readonly message?: string;
}

export interface ActorRegistryContract {
  getPlayerRecord(): CharacterRecord | null;
  getActor(actorId: string): unknown | null;
  getActiveCount(): number;
  dispose(): void;
}

export interface SessionTeardownReport {
  readonly sessionId: string;
  readonly releasedResources: number;
  readonly cancelledInteractions: number;
  readonly pendingSavesFlushed: number;
  readonly leakedHandles: number;
  readonly durationMs: number;
}

/**
 * Exclusive owner of an active playable campaign session.
 * Teardown sequence:
 *   freeze -> abortController.abort -> pendingSaveBarrier -> input -> interactions
 *   -> scheduler -> network.disconnect -> workers -> audio -> actors -> world
 *   -> resources.dispose -> ui -> clock -> assertReleased.
 */
export interface WorldSession {
  readonly contractVersion: 1;
  readonly id: string;
  readonly campaignId: string;
  readonly state: WorldSessionState;
  readonly units?: {
    length: 'meter';
    time: 'second';
    angle: 'radian';
    currency: 'gp';
  };
  readonly coordinates?: {
    up: '+Y';
    characterForward: '+Z';
    actorOrigin: 'feet';
  };
  readonly abortController: AbortController;
  readonly resources: ResourceScope;
  readonly world: SpatialWorldQuery;
  readonly clock: WorldClock;
  readonly actors: ActorRegistryContract;
  readonly input?: InputContextStack;
  readonly events?: EventBus;
  readonly commands?: CommandBus;
  readonly network: NetworkRuntime | null;
  freeze?(): void;
  pendingSaveBarrier?(): Promise<void>;
  assertReleased(): void;
  dispose(): Promise<SessionTeardownReport | void>;
}

/**
 * Singleton application lifecycle coordinator.
 */
export interface GameLifecycle {
  readonly currentState: LifecycleStateId;
  readonly activeSession: WorldSession | null;
  readonly activeTransitionId: string | null;
  registerState(state: LifecycleState): void;
  transitionTo(
    next: LifecycleStateId,
    payload?: Record<string, unknown>
  ): Promise<LifecycleTransitionResult>;
  startNewCampaign(draft: CampaignDraft): Promise<{ session: WorldSession; saveResult: SaveResult }>;
  loadCampaignFromEnvelope(envelope: SaveEnvelope): Promise<WorldSession>;
  returnToTitle(options?: { saveBeforeExit?: boolean }): Promise<LifecycleTransitionResult>;
  onStateChange(
    listener: (next: LifecycleStateId, prev: LifecycleStateId | null) => void
  ): () => void;
  dispose(): Promise<void>;
}
