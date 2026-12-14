/**
 * @file src/migration/legacy/index.js
 * Public ESM barrel for WP-05-01 legacy trade deduplication registry, settlement bridge,
 * and call-zero audit report utilities.
 */

export {
  TRADE_SOURCE_MODULES,
  CANONICAL_LANDFORM_TRADE_ZONES,
  NEUTRAL_ENCLAVE_LANDFORM_ZONES,
  NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG,
  NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST,
  ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG,
  ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST,
  CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX,
  TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18,
  normalizeTwelveWeatherTradeKey,
  LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18,
  TradeModuleDeduplicationRegistry,
  AUTHORITATIVE_TRADE_REGISTRY,
  TradeLedgerSettlementBridge,
} from './TradeModuleDeduplicationRegistry.js';

export {
  AUDITED_AUDIO_CONTEXT_SITES,
  AUDITED_TRADE_LEDGER_SITES,
  generateLegacyCallZeroReport,
  formatLegacyCallZeroReportMarkdown,
} from './LegacyCallZeroReport.js';
