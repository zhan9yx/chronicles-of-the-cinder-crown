//! Supply-demand market quotes with previous-cycle pricing, atomic quote acceptance,
//! last-item race protection, and zero wash-trade arbitrage guarantees (M3 Wave 303B).

use crate::economy::{BPS_DENOMINATOR, MinorCurrency, MinorSettlement, compute_bps_minor};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Default EMA smoothing weight in basis points when advancing a trading cycle (50%).
pub const DEFAULT_SMOOTHING_ALPHA_BPS: u64 = 5_000;

/// Minimum allowed raw demand/supply ratio in basis points (0.25x).
pub const MIN_RATIO_BPS: u64 = 2_500;

/// Maximum allowed raw demand/supply ratio in basis points (4.00x).
pub const MAX_RATIO_BPS: u64 = 40_000;

/// Errors returned by market quoting, acceptance, and wash-trade verification.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum MarketError {
    #[error("quote '{quote_id}' expired at tick {expiry_tick} (now {now_tick})")]
    QuoteExpired {
        quote_id: String,
        expiry_tick: u64,
        now_tick: u64,
    },
    #[error("stock revision mismatch for '{offer_id}': expected {expected}, got {actual}")]
    StockRevisionMismatch {
        offer_id: String,
        expected: u64,
        actual: u64,
    },
    #[error("insufficient stock for '{offer_id}': available {available}, requested {requested}")]
    InsufficientStock {
        offer_id: String,
        available: u64,
        requested: u64,
    },
    #[error("insufficient funds: required {required} minor, available {available} minor")]
    InsufficientFunds {
        required: MinorCurrency,
        available: MinorCurrency,
    },
    #[error("unknown market offer '{0}'")]
    UnknownOffer(String),
    #[error("wash-trade round-trip on '{offer_id}' must not yield positive profit (got {net_profit_minor})")]
    WashTradeNoProfit {
        offer_id: String,
        net_profit_minor: MinorCurrency,
    },
}

/// Market offer whose quoted price is determined strictly from the previous completed
/// trading cycle's smoothed supply/demand ratio, clamped to `[min_price_minor, max_price_minor]`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MarketOffer {
    pub offer_id: String,
    pub item_id: String,
    pub seller_id: String,
    pub base_price_minor: MinorCurrency,
    pub min_price_minor: MinorCurrency,
    pub max_price_minor: MinorCurrency,
    pub stock: u64,
    pub stock_rev: u64,
    pub quote_ttl_ticks: u64,
    pub tax_bps: u32,
    pub freight_minor_per_unit: MinorCurrency,
    /// Bid-ask spread discount in basis points applied when a trader immediately resells to market.
    pub buyback_spread_bps: u32,
    /// Previous completed trading cycle's smoothed demand/supply ratio in basis points (10_000 = 1.0x).
    /// This value is the SOLE demand/supply input to [`quote`]; current-cycle orders never mutate it.
    pub prev_cycle_demand_supply_bps: u64,
    /// Current trading cycle index.
    pub current_cycle_index: u64,
    /// Demand accumulated during the current in-progress cycle (applied only when closing the cycle).
    pub current_cycle_demand_units: u64,
    /// Supply observed during the current in-progress cycle (applied only when closing the cycle).
    pub current_cycle_supply_units: u64,
    /// EMA smoothing alpha in basis points `[0, 10_000]`.
    pub smoothing_alpha_bps: u64,
}

impl MarketOffer {
    /// Construct a new market offer initialized at neutral 1.0x previous-cycle demand/supply ratio.
    #[allow(clippy::too_many_arguments)]
    pub fn new(
        offer_id: impl Into<String>,
        item_id: impl Into<String>,
        seller_id: impl Into<String>,
        base_price_minor: MinorCurrency,
        min_price_minor: MinorCurrency,
        max_price_minor: MinorCurrency,
        stock: u64,
        quote_ttl_ticks: u64,
        tax_bps: u32,
        freight_minor_per_unit: MinorCurrency,
        buyback_spread_bps: u32,
    ) -> Self {
        let min_p = min_price_minor.max(1);
        let max_p = max_price_minor.max(min_p);
        Self {
            offer_id: offer_id.into(),
            item_id: item_id.into(),
            seller_id: seller_id.into(),
            base_price_minor: base_price_minor.max(1),
            min_price_minor: min_p,
            max_price_minor: max_p,
            stock,
            stock_rev: 1,
            quote_ttl_ticks: quote_ttl_ticks.max(1),
            tax_bps,
            freight_minor_per_unit: freight_minor_per_unit.max(0),
            buyback_spread_bps: buyback_spread_bps.min(9_500),
            prev_cycle_demand_supply_bps: BPS_DENOMINATOR as u64,
            current_cycle_index: 0,
            current_cycle_demand_units: 0,
            current_cycle_supply_units: stock,
            smoothing_alpha_bps: DEFAULT_SMOOTHING_ALPHA_BPS,
        }
    }

    /// Compute unit ask price strictly from the previous completed trading cycle's smoothed
    /// supply/demand ratio, clamped to `[min_price_minor, max_price_minor]`.
    pub fn prev_cycle_unit_price(&self) -> MinorCurrency {
        let scaled = (i128::from(self.base_price_minor)
            * i128::from(self.prev_cycle_demand_supply_bps))
            / i128::from(BPS_DENOMINATOR);
        let raw = i64::try_from(scaled).unwrap_or(self.max_price_minor);
        raw.clamp(self.min_price_minor, self.max_price_minor)
    }

    /// Compute unit buyback (resell) price, guaranteed `<= prev_cycle_unit_price()`.
    pub fn resell_unit_price(&self) -> MinorCurrency {
        let ask = self.prev_cycle_unit_price();
        let spread_discount = compute_bps_minor(ask, self.buyback_spread_bps.min(9_500));
        let bid = ask.saturating_sub(spread_discount).max(1);
        bid.min(ask)
    }

    /// Record additional demand units in the current cycle without affecting current-cycle quotes.
    pub fn record_current_cycle_demand(&mut self, units: u64) {
        self.current_cycle_demand_units = self.current_cycle_demand_units.saturating_add(units);
    }

    /// Restock the offer and record supply in the current cycle without affecting current-cycle quotes.
    pub fn restock(&mut self, added_units: u64) {
        if added_units == 0 {
            return;
        }
        self.stock = self.stock.saturating_add(added_units);
        self.stock_rev = self.stock_rev.saturating_add(1);
        self.current_cycle_supply_units = self.current_cycle_supply_units.saturating_add(added_units);
    }

    /// Close the current trading cycle, updating `prev_cycle_demand_supply_bps` via integer EMA
    /// smoothing, advancing `current_cycle_index`, and resetting current-cycle accumulators.
    /// Returns the new unit price effective for the next cycle.
    pub fn close_trading_cycle(&mut self, next_cycle_initial_supply: u64) -> MinorCurrency {
        let raw_ratio_bps = if self.current_cycle_supply_units == 0 {
            if self.current_cycle_demand_units > 0 {
                MAX_RATIO_BPS
            } else {
                self.prev_cycle_demand_supply_bps
            }
        } else if self.current_cycle_demand_units == 0 {
            MIN_RATIO_BPS
        } else {
            let ratio = (u128::from(self.current_cycle_demand_units) * 10_000u128)
                / u128::from(self.current_cycle_supply_units);
            let clamped = ratio.clamp(u128::from(MIN_RATIO_BPS), u128::from(MAX_RATIO_BPS));
            u64::try_from(clamped).unwrap_or(MAX_RATIO_BPS)
        };

        let alpha = self.smoothing_alpha_bps.min(10_000);
        let one_minus_alpha = 10_000u64.saturating_sub(alpha);
        let smoothed = ((u128::from(alpha) * u128::from(raw_ratio_bps))
            + (u128::from(one_minus_alpha) * u128::from(self.prev_cycle_demand_supply_bps)))
            / 10_000u128;

        self.prev_cycle_demand_supply_bps = u64::try_from(smoothed)
            .unwrap_or(MAX_RATIO_BPS)
            .clamp(MIN_RATIO_BPS, MAX_RATIO_BPS);
        self.current_cycle_index = self.current_cycle_index.saturating_add(1);
        self.current_cycle_demand_units = 0;
        self.current_cycle_supply_units = next_cycle_initial_supply;
        self.prev_cycle_unit_price()
    }
}

/// Immutable quote bound to an offer, viewer, stock revision, and expiry tick.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Quote {
    pub id: String,
    pub offer_id: String,
    pub viewer_id: String,
    pub price_minor: MinorCurrency,
    pub qty: u64,
    pub stock_rev: u64,
    pub expiry_tick: u64,
    pub tax_minor: MinorCurrency,
    pub freight_minor: MinorCurrency,
}

impl Quote {
    /// Subtotal paid to the seller (`price_minor * qty`).
    pub fn subtotal_minor(&self) -> MinorCurrency {
        let qty_i64 = i64::try_from(self.qty).unwrap_or(i64::MAX);
        self.price_minor.saturating_mul(qty_i64)
    }

    /// Total minor-unit amount charged to the buyer (`subtotal + tax + freight`).
    pub fn total_buyer_cost_minor(&self) -> MinorCurrency {
        self.subtotal_minor()
            .saturating_add(self.tax_minor)
            .saturating_add(self.freight_minor)
    }
}

/// Receipt returned when a quote is atomically accepted.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct QuoteAcceptance {
    pub quote_id: String,
    pub offer_id: String,
    pub viewer_id: String,
    pub qty: u64,
    pub new_stock_rev: u64,
    pub settlement: MinorSettlement,
}

/// Issue a deterministic single-unit quote from `offer` for `viewer_id` at `tick`.
/// Price is derived strictly from the previous completed trading cycle's smoothed ratio.
pub fn quote(offer: &MarketOffer, viewer_id: &str, tick: u64) -> Quote {
    quote_qty(offer, viewer_id, 1, tick)
}

/// Issue a deterministic multi-unit quote from `offer` for `viewer_id` at `tick`.
/// Price is derived strictly from the previous completed trading cycle's smoothed ratio.
pub fn quote_qty(offer: &MarketOffer, viewer_id: &str, qty: u64, tick: u64) -> Quote {
    let price_minor = offer.prev_cycle_unit_price();
    let qty_i64 = i64::try_from(qty).unwrap_or(i64::MAX);
    let subtotal = price_minor.saturating_mul(qty_i64);
    let tax_minor = compute_bps_minor(subtotal, offer.tax_bps);
    let freight_minor = offer.freight_minor_per_unit.saturating_mul(qty_i64);
    let expiry_tick = tick.saturating_add(offer.quote_ttl_ticks);
    let id = format!(
        "mq:{}:{}:{}:{}:{}",
        offer.offer_id, viewer_id, offer.stock_rev, tick, qty
    );
    Quote {
        id,
        offer_id: offer.offer_id.clone(),
        viewer_id: viewer_id.to_string(),
        price_minor,
        qty,
        stock_rev: offer.stock_rev,
        expiry_tick,
        tax_minor,
        freight_minor,
    }
}

/// Atomically accept `quote` against `offer` at `now_tick`, re-verifying expiry, `stock_rev`,
/// live stock, and buyer funds. Tax and freight are routed to separate buckets with exact
/// cash conservation (`buyer_delta + seller_delta + tax_delta + freight_delta == 0`).
pub fn accept_quote_on_offer(
    offer: &mut MarketOffer,
    quote: &Quote,
    now_tick: u64,
    buyer_wallet: &mut MinorCurrency,
    seller_wallet: &mut MinorCurrency,
    tax_vault: &mut MinorCurrency,
    freight_vault: &mut MinorCurrency,
) -> Result<QuoteAcceptance, MarketError> {
    if offer.offer_id != quote.offer_id {
        return Err(MarketError::UnknownOffer(quote.offer_id.clone()));
    }
    if now_tick > quote.expiry_tick {
        return Err(MarketError::QuoteExpired {
            quote_id: quote.id.clone(),
            expiry_tick: quote.expiry_tick,
            now_tick,
        });
    }
    if offer.stock_rev != quote.stock_rev {
        return Err(MarketError::StockRevisionMismatch {
            offer_id: offer.offer_id.clone(),
            expected: offer.stock_rev,
            actual: quote.stock_rev,
        });
    }
    if quote.qty == 0 || offer.stock < quote.qty {
        return Err(MarketError::InsufficientStock {
            offer_id: offer.offer_id.clone(),
            available: offer.stock,
            requested: quote.qty,
        });
    }

    let subtotal = quote.subtotal_minor();
    let total_cost = quote.total_buyer_cost_minor();
    if *buyer_wallet < total_cost {
        return Err(MarketError::InsufficientFunds {
            required: total_cost,
            available: *buyer_wallet,
        });
    }

    let settlement = MinorSettlement::for_trade(subtotal, quote.tax_minor, quote.freight_minor, 0)
        .ok_or(MarketError::InsufficientFunds {
            required: total_cost,
            available: *buyer_wallet,
        })?;

    offer.stock = offer.stock.saturating_sub(quote.qty);
    offer.stock_rev = offer.stock_rev.saturating_add(1);
    offer.current_cycle_demand_units = offer.current_cycle_demand_units.saturating_add(quote.qty);

    *buyer_wallet = buyer_wallet.saturating_add(settlement.buyer_delta);
    *seller_wallet = seller_wallet.saturating_add(settlement.seller_delta);
    *tax_vault = tax_vault.saturating_add(settlement.tax_delta);
    *freight_vault = freight_vault.saturating_add(settlement.freight_delta);

    Ok(QuoteAcceptance {
        quote_id: quote.id.clone(),
        offer_id: offer.offer_id.clone(),
        viewer_id: quote.viewer_id.clone(),
        qty: quote.qty,
        new_stock_rev: offer.stock_rev,
        settlement,
    })
}

/// Compute the net minor-unit profit of buying `qty` units at the current quote and immediately
/// reselling them to the market in the same cycle. Guaranteed `<= 0` for valid offers.
pub fn round_trip_net_profit_minor(offer: &MarketOffer, qty: u64, tick: u64) -> MinorCurrency {
    let buy_q = quote_qty(offer, "round_trip_probe", qty, tick);
    let buy_cost = buy_q.total_buyer_cost_minor();
    let resell_unit = offer.resell_unit_price();
    let qty_i64 = i64::try_from(qty).unwrap_or(i64::MAX);
    let resell_gross = resell_unit.saturating_mul(qty_i64);
    let resell_tax = compute_bps_minor(resell_gross, offer.tax_bps);
    let resell_net = resell_gross.saturating_sub(resell_tax);
    resell_net.saturating_sub(buy_cost)
}

/// Multi-offer market book managing quotes, atomic acceptance, freight accounting, and
/// zero wash-trade arbitrage checks.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct MarketBook {
    pub offers: BTreeMap<String, MarketOffer>,
    pub freight_vault_minor: MinorCurrency,
}

impl MarketBook {
    /// Create an empty market book.
    pub fn new() -> Self {
        Self::default()
    }

    /// Register or replace an offer in the market book.
    pub fn register_offer(&mut self, offer: MarketOffer) {
        self.offers.insert(offer.offer_id.clone(), offer);
    }

    /// Look up an offer by ID.
    pub fn get_offer(&self, offer_id: &str) -> Option<&MarketOffer> {
        self.offers.get(offer_id)
    }

    /// Mutably look up an offer by ID.
    pub fn get_offer_mut(&mut self, offer_id: &str) -> Option<&mut MarketOffer> {
        self.offers.get_mut(offer_id)
    }

    /// Issue a quote for `offer_id` and `qty` at `tick`.
    pub fn quote_offer(
        &self,
        offer_id: &str,
        viewer_id: &str,
        qty: u64,
        tick: u64,
    ) -> Result<Quote, MarketError> {
        let offer = self
            .offers
            .get(offer_id)
            .ok_or_else(|| MarketError::UnknownOffer(offer_id.to_string()))?;
        Ok(quote_qty(offer, viewer_id, qty, tick))
    }

    /// Atomically accept `quote` at `now_tick`, updating buyer wallet, seller wallet, `tax_vault`,
    /// and internal `freight_vault_minor` with exact cash conservation.
    pub fn accept_quote(
        &mut self,
        quote: &Quote,
        now_tick: u64,
        buyer_wallet: &mut MinorCurrency,
        seller_wallet: &mut MinorCurrency,
        tax_vault: &mut MinorCurrency,
    ) -> Result<QuoteAcceptance, MarketError> {
        let offer = self
            .offers
            .get_mut(&quote.offer_id)
            .ok_or_else(|| MarketError::UnknownOffer(quote.offer_id.clone()))?;
        accept_quote_on_offer(
            offer,
            quote,
            now_tick,
            buyer_wallet,
            seller_wallet,
            tax_vault,
            &mut self.freight_vault_minor,
        )
    }

    /// Immediately resell `qty` units of `offer_id` back to the merchant, enforcing that a
    /// buy-then-immediately-resell round-trip never produces positive arbitrage profit.
    pub fn resell_to_market(
        &mut self,
        offer_id: &str,
        qty: u64,
        tick: u64,
        trader_wallet: &mut MinorCurrency,
        merchant_wallet: &mut MinorCurrency,
        tax_vault: &mut MinorCurrency,
    ) -> Result<MinorSettlement, MarketError> {
        let offer = self
            .offers
            .get_mut(offer_id)
            .ok_or_else(|| MarketError::UnknownOffer(offer_id.to_string()))?;

        let net_round_trip = round_trip_net_profit_minor(offer, qty, tick);
        if net_round_trip > 0 {
            return Err(MarketError::WashTradeNoProfit {
                offer_id: offer.offer_id.clone(),
                net_profit_minor: net_round_trip,
            });
        }

        let resell_unit = offer.resell_unit_price();
        let qty_i64 = i64::try_from(qty).unwrap_or(i64::MAX);
        let resell_gross = resell_unit.saturating_mul(qty_i64);
        let resell_tax = compute_bps_minor(resell_gross, offer.tax_bps);
        let trader_proceeds = resell_gross.saturating_sub(resell_tax);

        if *merchant_wallet < resell_gross {
            return Err(MarketError::InsufficientFunds {
                required: resell_gross,
                available: *merchant_wallet,
            });
        }

        // Conserved settlement: merchant pays `resell_gross`, trader gets `trader_proceeds`, tax gets `resell_tax`.
        let settlement = MinorSettlement {
            buyer_delta: resell_gross.saturating_neg(),
            seller_delta: trader_proceeds,
            tax_delta: resell_tax,
            freight_delta: 0,
            spoilage_g: 0,
        };

        offer.stock = offer.stock.saturating_add(qty);
        offer.stock_rev = offer.stock_rev.saturating_add(1);
        offer.current_cycle_supply_units = offer.current_cycle_supply_units.saturating_add(qty);

        *merchant_wallet = merchant_wallet.saturating_add(settlement.buyer_delta);
        *trader_wallet = trader_wallet.saturating_add(settlement.seller_delta);
        *tax_vault = tax_vault.saturating_add(settlement.tax_delta);

        Ok(settlement)
    }
}

/// Per-settlement rates for an individual commodity. Capacity is for this
/// listing. Workshop demand is recorded separately from household consumption.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct CommodityFlow {
    pub target_stock: u32,
    pub capacity: u32,
    pub production_per_day: u32,
    pub consumption_per_day: u32,
    pub workshop_inputs_per_day: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CommodityLedger {
    pub flow: CommodityFlow,
    pub stock: u32,
    pub base_price_copper: u32,
    pub produced_last_day: u32,
    pub consumed_last_day: u32,
    pub unmet_last_day: u32,
    price_ratio_bps: u64,
}

impl CommodityLedger {
    pub(crate) fn new(flow: CommodityFlow, stock: u32, base_price_copper: u32) -> Self {
        Self {
            stock: stock.min(flow.capacity),
            flow,
            base_price_copper,
            produced_last_day: 0,
            consumed_last_day: 0,
            unmet_last_day: 0,
            price_ratio_bps: 10_000,
        }
    }

    pub fn ask(&self) -> u64 {
        (u64::from(self.base_price_copper) * self.price_ratio_bps / 10_000).max(1)
    }

    pub fn bid(&self) -> u64 {
        self.ask() * 9 / 10
    }

    pub(crate) fn space(&self) -> u32 {
        self.flow.capacity.saturating_sub(self.stock)
    }

    pub(crate) fn begin_day(&mut self) {
        self.produced_last_day = self.flow.production_per_day.min(self.space());
        self.stock += self.produced_last_day;
        self.consumed_last_day = 0;
        self.unmet_last_day = 0;
    }

    pub(crate) fn use_stock(&mut self, units: u32) {
        self.stock -= units;
        self.consumed_last_day = self.consumed_last_day.saturating_add(units);
    }

    pub(crate) fn close_day(&mut self) {
        let target = u64::from(self.flow.target_stock.max(1));
        let stock = u64::from(self.stock);
        let unmet = u64::from(self.unmet_last_day).min(target);
        // Include a stock-independent reserve in the denominator, ensuring
        // smoothly diminishing pressure and a finite quote even at zero stock.
        let raw =
            ((target + unmet) * 20_000 / (target + stock)).clamp(MIN_RATIO_BPS, MAX_RATIO_BPS);
        self.price_ratio_bps = (self.price_ratio_bps + raw + 1) / 2;
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SettlementMarket {
    pub settlement_id: String,
    pub market_region_id: String,
    pub cash_copper: u64,
    pub(crate) commodities: BTreeMap<String, CommodityLedger>,
}

impl SettlementMarket {
    pub fn commodities(&self) -> &BTreeMap<String, CommodityLedger> {
        &self.commodities
    }

    pub fn commodity(&self, item_id: &str) -> Option<&CommodityLedger> {
        self.commodities.get(item_id)
    }
}

/// A funded buy order for a shortage, available to a merchant delivering stock.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SupplyContract {
    pub settlement_id: String,
    pub item_id: String,
    pub quantity: u32,
    pub unit_bid_copper: u64,
}
