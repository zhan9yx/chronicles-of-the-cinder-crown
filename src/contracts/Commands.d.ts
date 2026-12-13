/**
 * @file src/contracts/Commands.d.ts
 * Authoritative domain command, idempotent execution result, and CommandBus contracts.
 *
 * Contract rules:
 * - Every mutating intent flows through GameCommand with unique commandId and expectedRevision.
 * - Submitting an identical commandId multiple times MUST be idempotent and return
 *   the original committed CommandResult without re-executing side effects.
 * - Failed commands (ok = false) MUST include an explicit error code, commit no
 *   state mutation, and emit an empty events array.
 */

import type { DomainEvent } from './Events.js';

export type CommandErrorCode =
  | 'INVALID_COMMAND'
  | 'INVALID_CONTRACT_VERSION'
  | 'SESSION_MISMATCH'
  | 'SESSION_DISPOSED'
  | 'REVISION_CONFLICT'
  | 'UNAUTHORIZED_ACTOR'
  | 'INSUFFICIENT_FUNDS'
  | 'INSUFFICIENT_RESOURCES'
  | 'INSUFFICIENT_MOVEMENT'
  | 'OUT_OF_RANGE'
  | 'BLOCKED'
  | 'NOT_FOUND'
  | 'ALREADY_OCCUPIED'
  | 'UNSUPPORTED_COMMAND'
  | 'INTERNAL_ERROR';

export interface GameCommand<TPayload = unknown> {
  readonly contractVersion: 1;
  readonly commandId: string;
  readonly actorId: string;
  readonly sessionId: string;
  readonly expectedRevision: number;
  readonly type: string;
  readonly payload: TPayload;
  readonly issuedAtMs?: number;
}

export interface CommandResultSuccess<TData = unknown> {
  readonly ok: true;
  readonly contractVersion?: 1;
  readonly commandId: string;
  readonly committedRevision: number;
  readonly events: DomainEvent[];
  readonly idempotentReplay?: boolean;
  readonly data?: TData;
}

export interface CommandResultFailure {
  readonly ok: false;
  readonly contractVersion?: 1;
  readonly commandId: string;
  readonly code: CommandErrorCode | string;
  readonly message?: string;
  readonly recoverable?: boolean;
  readonly committedRevision: number;
  readonly events: [];
}

export type CommandResult<TData = unknown> =
  | CommandResultSuccess<TData>
  | CommandResultFailure;

export type CommandHandler<TPayload = unknown, TData = unknown> = (
  command: Readonly<GameCommand<TPayload>>
) => CommandResult<TData> | Promise<CommandResult<TData>>;

export interface CommandBus {
  registerHandler<TPayload = unknown, TData = unknown>(
    commandType: string,
    handler: CommandHandler<TPayload, TData>,
    owner?: string
  ): () => void;
  submit<TPayload = unknown, TData = unknown>(
    command: GameCommand<TPayload>
  ): Promise<CommandResult<TData>>;
  hasProcessed(commandId: string): boolean;
  getReceipt(commandId: string): CommandResult | null;
  unregisterByOwner(owner: string): number;
  dispose(): void;
}
