/**
 * @file src/contracts/Events.d.ts
 * Immutable domain fact events and pub/sub bus contract.
 *
 * Separation rule:
 * - GameCommand represents an intent that may fail or be rejected.
 * - DomainEvent represents an immutable fact that has ALREADY been committed by
 *   the authoritative state owner.
 * - Listeners must treat DomainEvent payloads as read-only and dispose their
 *   subscriptions when their owning Session, Feature, or Modal tears down.
 */

export type DomainEventCategory =
  | 'lifecycle'
  | 'time'
  | 'spatial'
  | 'combat'
  | 'economy'
  | 'inventory'
  | 'quest'
  | 'dialogue'
  | 'interaction'
  | 'wardrobe'
  | 'save'
  | 'network'
  | 'ui'
  | 'feature';

export interface DomainEvent<TPayload = unknown> {
  readonly eventId: string;
  readonly type: string;
  readonly category?: DomainEventCategory;
  readonly sessionId: string;
  readonly sequence: number;
  readonly revision: number;
  readonly timestampMs: number;
  readonly gameSeconds?: number;
  readonly causedByCommandId?: string | null;
  readonly actorId?: string | null;
  readonly payload: TPayload;
}

export type UnsubscribeFn = () => void;

export type EventListener<TPayload = unknown> = (event: Readonly<DomainEvent<TPayload>>) => void;

export interface EventSubscription {
  readonly subscriptionId: string;
  readonly eventType: string;
  readonly owner: string;
  readonly active: boolean;
  unsubscribe(): void;
}

export interface EventBus {
  publish<TPayload = unknown>(event: DomainEvent<TPayload>): void;
  publishBatch(events: readonly DomainEvent[]): void;
  subscribe<TPayload = unknown>(
    eventType: string,
    listener: EventListener<TPayload>,
    owner?: string
  ): UnsubscribeFn;
  subscribeAll(listener: EventListener<unknown>, owner?: string): UnsubscribeFn;
  unsubscribeByOwner(owner: string): number;
  getLastSequence(): number;
  getSubscriberCount(eventType?: string): number;
  dispose(): void;
}
