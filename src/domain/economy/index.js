/**
 * @file src/domain/economy/index.js
 * Public ESM barrel for the authoritative economy, production, and cross-domain
 * transaction coordinator modules.
 */

export {
  EconomyLedger,
  createEconomyLedger,
  CURRENCY_UNIT,
  CURRENCY_MINOR_UNIT,
  CP_PER_GP,
  LEDGER_ENTRY_KINDS,
  gpToCp,
  cpToGp,
  extractLegacyGoldGp,
} from './EconomyLedger.js';

export {
  ProductionService,
  createProductionService,
  PRODUCTION_DOMAINS,
  PRODUCTION_ERROR_CODES,
} from './ProductionService.js';

export {
  TransactionCoordinator,
  createTransactionCoordinator,
  ECONOMY_COMMAND_TYPES,
} from './TransactionCoordinator.js';
