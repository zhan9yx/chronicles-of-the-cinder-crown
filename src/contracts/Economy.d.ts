/**
 * @file src/contracts/Economy.d.ts
 * Single-writer EconomyLedger, atomic transaction, and crafting/gathering
 * production result contracts.
 *
 * State ownership & monetary precision:
 * - EconomyLedger is the SOLE writer of actor balances and ledger entries.
 * - Display/contract major currency unit: 'gp'.
 * - Fractional currency precision uses exact integer minor units 'cp' (1 gp = 100 cp).
 * - UI modules MUST NOT debit gold or fabricate inventory outputs directly.
 * - Duplicate commandId submissions MUST resolve idempotently without double-charging.
 * - When ProductionResult.produced is empty, callers MUST NOT invent fallback items.
 */

import type { DomainEvent } from './Events.js';

export type CurrencyUnit = 'gp';
export type CurrencyMinorUnit = 'cp';

export interface ItemAmount {
  itemId: string;
  quantity: number;
  quality?: string;
}

export type LedgerEntryKind =
  | 'trade_buy'
  | 'trade_sell'
  | 'dining_meal'
  | 'auction_settlement'
  | 'quest_reward'
  | 'lease_rent'
  | 'staff_wage'
  | 'craft_fee'
  | 'tax_tariff'
  | 'loot_pickup'
  | 'refund';

/**
 * Immutable accounting record written by EconomyLedger for every committed
 * monetary mutation.
 */
export interface LedgerEntry {
  readonly entryId: string;
  readonly transactionId: string;
  readonly commandId: string;
  readonly sessionId: string;
  readonly actorId: string;
  readonly counterpartyId: string | null;
  readonly kind: LedgerEntryKind;
  readonly currencyUnit: CurrencyUnit;
  readonly deltaGp: number;
  readonly deltaCp: number;
  readonly balanceAfterGp: number;
  readonly balanceAfterCp: number;
  readonly reason: string;
  readonly gameSeconds: number;
  readonly revision: number;
  readonly metadata?: Record<string, unknown>;
}

export interface TransactionResultSuccess {
  readonly ok: true;
  readonly transactionId: string;
  readonly commandId: string;
  readonly idempotentReplay?: boolean;
  readonly currencyUnit: CurrencyUnit;
  readonly deltaGp: number;
  readonly deltaCp: number;
  readonly balanceAfterGp: number;
  readonly balanceAfterCp: number;
  readonly itemsAdded: ItemAmount[];
  readonly itemsRemoved: ItemAmount[];
  readonly ledgerEntry: LedgerEntry;
  readonly committedRevision: number;
  readonly events: DomainEvent[];
}

export interface TransactionResultFailure {
  readonly ok: false;
  readonly code:
    | 'INSUFFICIENT_FUNDS'
    | 'INSUFFICIENT_ITEMS'
    | 'INVENTORY_FULL'
    | 'LOT_UNAVAILABLE'
    | 'REVISION_CONFLICT'
    | 'INVALID_AMOUNT'
    | 'OUT_OF_RANGE'
    | 'TRANSACTION_ROLLED_BACK';
  readonly reason: string;
  readonly commandId: string;
  readonly balanceAfterGp: number;
  readonly balanceAfterCp: number;
  readonly committedRevision: number;
  readonly events: [];
}

/**
 * Atomic outcome of any currency or currency-plus-item exchange (shops, dining,
 * auctions, leases, wages, and quest payouts).
 */
export type TransactionResult = TransactionResultSuccess | TransactionResultFailure;

/**
 * Unified result for mining, metallurgy, alchemy, cooking, farming, and crafting.
 * When produced.length === 0, consumers MUST NOT grant default/placeholder rewards.
 */
export interface ProductionResult {
  readonly ok: boolean;
  readonly code?:
    | 'DEPLETED_NODE'
    | 'MISSING_MATERIALS'
    | 'INVALID_STATION'
    | 'INVENTORY_FULL'
    | 'TOOL_BROKEN'
    | 'CRAFT_FAILED'
    | 'CANCELLED';
  readonly stationId: string;
  readonly recipeId?: string | null;
  readonly consumed: ItemAmount[];
  readonly produced: ItemAmount[];
  readonly toolDurabilityDelta: number;
  readonly stationRevision: number;
  readonly elapsedGameSeconds: number;
  readonly reason?: string;
  readonly events?: DomainEvent[];
}

export interface PurchaseMealCommand {
  commandId: string;
  actorId: string;
  sessionId: string;
  tableId: string;
  recipeId: string;
  quantity: number;
  expectedRevision: number;
}

export interface PurchaseMealResult {
  ok: boolean;
  transactionId: string;
  totalBillGp: number;
  balanceAfterGp: number;
  servingIds: string[];
  code?: string;
  reason?: string;
}

export interface EconomyLedgerContract {
  getBalanceGp(actorId: string): number;
  getBalanceCp(actorId: string): number;
  getRevision(): number;
  getEntries(actorId?: string): readonly LedgerEntry[];
  dispose(): void;
}
