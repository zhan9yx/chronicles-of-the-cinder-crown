/**
 * @file src/ui/adapters/index.js
 * WP-04-06 Expansion UI Adapters Public Barrel (contractVersion = 1).
 */

export {
  UNRESOLVED_ITEM_PREFIX,
  FORBIDDEN_MASKING_ITEM_NAMES,
  getDefaultDisplayItemCatalog,
  toDisplayItem,
  toDisplayItemList,
  formatShortDisplayNameZh,
} from './DisplayItemAdapter.js';

export {
  UNRESOLVED_BALANCE_LABEL,
  resolveAuthoritativeBalanceGp,
  buildPurchaseMealCommand,
  submitPurchaseMealIntent,
  consumeProductionResult,
  submitAuctionSettlementIntent,
} from './CommerceCommandAdapter.js';

export {
  CANONICAL_CONNECTION_STATES,
  extractVerifiedPeers,
  toNetworkStateView,
} from './NetworkStateViewAdapter.js';
