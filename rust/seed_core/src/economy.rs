//! Regional supply-demand economy, affinity-modulated quotes, idempotent trade execution,
//! last-item stock race protection, and strict LIFO savepoint rollback.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Default market region identifier seeded into [`EconomyWorld::default`].
pub const DEFAULT_MARKET_REGION_ID: &str = "cinder_gate_market";

/// Default caravan restock cadence in simulation ticks (1 in-game day at 24,000 ticks/day).
pub const DEFAULT_RESTOCK_INTERVAL_TICKS: u64 = 24_000;

/// Errors returned by quoting, trade execution, and savepoint rollback operations.
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum EconomyError {
    #[error("market region '{0}' not found")]
    RegionNotFound(String),
    #[error("item '{item_id}' not found in region '{region_id}'")]
    ItemNotFound { region_id: String, item_id: String },
    #[error("trade quantity must be greater than zero, got {0}")]
    InvalidQuantity(u32),
    #[error("trade command_id must not be empty")]
    EmptyCommandId,
    #[error("quote '{0}' is not bound to any registered market region")]
    QuoteNotFound(String),
    #[error("insufficient stock for '{item_id}': available {available}, requested {requested}")]
    InsufficientStock {
        item_id: String,
        available: u32,
        requested: u32,
    },
    #[error("insufficient funds: required {required} copper, available {available} copper")]
    InsufficientFunds { required: u64, available: u64 },
    #[error("conflicting trade payload for already-executed command_id '{command_id}'")]
    CommandConflict { command_id: String },
    #[error("no active economy savepoint to rollback or commit")]
    NoActiveSavepoint,
    #[error("strict LIFO savepoint violation: expected top savepoint {expected}, got {actual}")]
    InvalidSavepoint { expected: usize, actual: usize },
}

/// Commodity listing inside a regional market.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct MarketGoods {
    pub item_id: String,
    pub base_price_copper: u64,
    pub stock: u32,
    pub demand_factor: f32,
}

/// Regional market tracking supply, demand, and caravan restock cadence.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct RegionMarket {
    pub region_id: String,
    pub goods: BTreeMap<String, MarketGoods>,
    pub restock_interval_ticks: u64,
    pub last_restock_tick: u64,
    #[serde(default)]
    pub target_stocks: BTreeMap<String, u32>,
}

impl RegionMarket {
    /// Create an empty regional market with the given restock cadence.
    pub fn new(region_id: impl Into<String>, restock_interval_ticks: u64) -> Self {
        Self {
            region_id: region_id.into(),
            goods: BTreeMap::new(),
            restock_interval_ticks: restock_interval_ticks.max(1),
            last_restock_tick: 0,
            target_stocks: BTreeMap::new(),
        }
    }

    /// Insert or update a commodity listing and record its initial stock as the caravan restock target.
    pub fn upsert_goods(&mut self, item: MarketGoods) {
        let target = item.stock;
        let id = item.item_id.clone();
        self.target_stocks.entry(id.clone()).or_insert(target);
        self.goods.insert(id, item);
    }

    /// Look up a commodity listing by `item_id`.
    pub fn get_goods(&self, item_id: &str) -> Option<&MarketGoods> {
        self.goods.get(item_id)
    }

    /// Compute the dynamic unit price in copper given current supply, demand, and buyer affinity `[0.0, 1.0]`.
    /// Higher affinity lowers the price smoothly (up to 20% discount at affinity 1.0; up to 15% markup at 0.0).
    pub fn dynamic_unit_price(&self, item_id: &str, affinity01: f32) -> Option<u64> {
        let item = self.goods.get(item_id)?;
        let clamped_affinity = if affinity01.is_finite() {
            affinity01.clamp(0.0, 1.0)
        } else {
            0.5
        };
        let demand = if item.demand_factor.is_finite() {
            item.demand_factor.clamp(0.25, 4.0)
        } else {
            1.0
        };

        let target = self
            .target_stocks
            .get(item_id)
            .copied()
            .unwrap_or(item.stock)
            .max(1);
        let stock_ratio = (item.stock as f64 / target as f64).clamp(0.0, 2.0);
        // Scarcity lifts price when stock falls below target.
        let scarcity_mul = if stock_ratio < 1.0 {
            1.0 + (1.0 - stock_ratio) * 0.35
        } else {
            1.0
        };

        // Affinity 0.0 -> 1.15x, 0.5 -> 0.975x, 1.0 -> 0.80x.
        let affinity_mul = 1.15 - f64::from(clamped_affinity) * 0.35;
        let raw_price = (item.base_price_copper as f64) * f64::from(demand) * scarcity_mul * affinity_mul;
        Some((raw_price.round().max(1.0)) as u64)
    }

    /// Advance caravan restocking if at least one `restock_interval_ticks` cycle has elapsed.
    /// Returns the total units restocked across all commodities in this market.
    pub fn step_caravan_restock(&mut self, now_tick: u64) -> u32 {
        let interval = self.restock_interval_ticks.max(1);
        if now_tick < self.last_restock_tick.saturating_add(interval) {
            return 0;
        }

        let elapsed = now_tick.saturating_sub(self.last_restock_tick);
        let cycles = elapsed / interval;
        self.last_restock_tick = self
            .last_restock_tick
            .saturating_add(cycles.saturating_mul(interval));

        let mut total_restocked: u32 = 0;
        for (item_id, item) in &mut self.goods {
            let target = self.target_stocks.get(item_id).copied().unwrap_or(item.stock);
            if item.stock < target {
                let deficit = target.saturating_sub(item.stock);
                let per_cycle = (target / 2).max(1);
                let max_add = u64::from(per_cycle).saturating_mul(cycles).min(u64::from(deficit)) as u32;
                item.stock = item.stock.saturating_add(max_add);
                total_restocked = total_restocked.saturating_add(max_add);
            }
            // Demand gently relaxes toward equilibrium on each caravan arrival.
            let decay = (0.05 * cycles as f32).min(0.5);
            if item.demand_factor > 1.0 {
                item.demand_factor = (item.demand_factor - decay).max(1.0);
            }
        }

        total_restocked
    }
}

/// Deterministic trade quote issued to a buyer for a specific NPC and commodity.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TradeQuote {
    pub quote_id: String,
    pub command_id: String,
    pub npc_id: String,
    pub buyer_id: String,
    pub item_id: String,
    pub quantity: u32,
    pub unit_price_copper: u64,
}

impl TradeQuote {
    /// Total copper cost for `quantity` units at `unit_price_copper`.
    pub fn total_price_copper(&self) -> u64 {
        self.unit_price_copper.saturating_mul(u64::from(self.quantity))
    }
}

/// Executed trade receipt stored for idempotent replay verification.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TradeReceipt {
    pub command_id: String,
    pub quote_id: String,
    pub region_id: String,
    pub npc_id: String,
    pub buyer_id: String,
    pub item_id: String,
    pub quantity: u32,
    pub unit_price_copper: u64,
    pub total_copper: u64,
    pub already_applied: bool,
}

/// Port trait for resident trading against the regional economy.
pub trait ResidentTradePort {
    fn quote_for_buyer(
        &mut self,
        region_id: &str,
        npc_id: &str,
        item_id: &str,
        quantity: u32,
        affinity01: f32,
    ) -> Result<TradeQuote, EconomyError>;

    fn execute_trade(
        &mut self,
        quote: &TradeQuote,
        buyer_copper: &mut u64,
    ) -> Result<TradeReceipt, EconomyError>;
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
struct EconomySavepoint {
    id: usize,
    markets: BTreeMap<String, RegionMarket>,
    executed_commands: BTreeMap<String, TradeReceipt>,
    quote_regions: BTreeMap<String, String>,
    next_quote_seq: u64,
}

/// Global deterministic economy coordinator across regions with strict LIFO savepoints.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct EconomyWorld {
    markets: BTreeMap<String, RegionMarket>,
    executed_commands: BTreeMap<String, TradeReceipt>,
    quote_regions: BTreeMap<String, String>,
    next_quote_seq: u64,
    #[serde(default)]
    savepoints: Vec<EconomySavepoint>,
    #[serde(default)]
    next_savepoint_id: usize,
}

impl Default for EconomyWorld {
    fn default() -> Self {
        let mut world = Self::new();
        let mut market = RegionMarket::new(DEFAULT_MARKET_REGION_ID, DEFAULT_RESTOCK_INTERVAL_TICKS);
        market.upsert_goods(MarketGoods {
            item_id: "quench_salt".to_string(),
            base_price_copper: 25,
            stock: 12,
            demand_factor: 1.0,
        });
        market.upsert_goods(MarketGoods {
            item_id: "iron_ingot".to_string(),
            base_price_copper: 80,
            stock: 6,
            demand_factor: 1.05,
        });
        market.upsert_goods(MarketGoods {
            item_id: "dried_rations".to_string(),
            base_price_copper: 15,
            stock: 20,
            demand_factor: 1.0,
        });
        market.upsert_goods(MarketGoods {
            item_id: "masterwork_whetstone".to_string(),
            base_price_copper: 150,
            stock: 1,
            demand_factor: 1.2,
        });
        world.register_market(market);
        world
    }
}

impl EconomyWorld {
    /// Create an empty economy world with no registered markets.
    pub fn new() -> Self {
        Self {
            markets: BTreeMap::new(),
            executed_commands: BTreeMap::new(),
            quote_regions: BTreeMap::new(),
            next_quote_seq: 0,
            savepoints: Vec::new(),
            next_savepoint_id: 0,
        }
    }

    /// Register or replace a regional market.
    pub fn register_market(&mut self, market: RegionMarket) {
        self.markets.insert(market.region_id.clone(), market);
    }

    /// Look up a regional market by ID.
    pub fn get_market(&self, region_id: &str) -> Option<&RegionMarket> {
        self.markets.get(region_id)
    }

    /// Mutably look up a regional market by ID.
    pub fn get_market_mut(&mut self, region_id: &str) -> Option<&mut RegionMarket> {
        self.markets.get_mut(region_id)
    }

    /// Inspect all registered regional markets.
    pub fn markets(&self) -> &BTreeMap<String, RegionMarket> {
        &self.markets
    }

    /// Inspect a previously executed trade receipt by `command_id`.
    pub fn get_receipt(&self, command_id: &str) -> Option<&TradeReceipt> {
        self.executed_commands.get(command_id)
    }

    /// Generate a deterministic affinity-modulated quote for a buyer.
    pub fn quote_for_buyer(
        &mut self,
        region_id: &str,
        npc_id: &str,
        item_id: &str,
        quantity: u32,
        affinity01: f32,
    ) -> Result<TradeQuote, EconomyError> {
        self.next_quote_seq = self.next_quote_seq.saturating_add(1);
        let seq = self.next_quote_seq;
        let quote_id = format!("quote_{}_{}", region_id, seq);
        let command_id = format!("trade_cmd_{}_{}", region_id, seq);
        self.build_quote(
            region_id,
            npc_id,
            "player",
            item_id,
            quantity,
            affinity01,
            quote_id,
            command_id,
        )
    }

    /// Generate a deterministic affinity-modulated quote with explicit `buyer_id` and `command_id`.
    #[allow(clippy::too_many_arguments)]
    pub fn quote_for_buyer_with_command(
        &mut self,
        region_id: &str,
        npc_id: &str,
        buyer_id: &str,
        item_id: &str,
        quantity: u32,
        affinity01: f32,
        command_id: impl Into<String>,
    ) -> Result<TradeQuote, EconomyError> {
        let cmd = command_id.into();
        if cmd.trim().is_empty() {
            return Err(EconomyError::EmptyCommandId);
        }
        self.next_quote_seq = self.next_quote_seq.saturating_add(1);
        let seq = self.next_quote_seq;
        let quote_id = format!("quote_{}_{}", region_id, seq);
        self.build_quote(
            region_id,
            npc_id,
            buyer_id,
            item_id,
            quantity,
            affinity01,
            quote_id,
            cmd,
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn build_quote(
        &mut self,
        region_id: &str,
        npc_id: &str,
        buyer_id: &str,
        item_id: &str,
        quantity: u32,
        affinity01: f32,
        quote_id: String,
        command_id: String,
    ) -> Result<TradeQuote, EconomyError> {
        if quantity == 0 {
            return Err(EconomyError::InvalidQuantity(quantity));
        }
        let market = self
            .markets
            .get(region_id)
            .ok_or_else(|| EconomyError::RegionNotFound(region_id.to_string()))?;

        let unit_price_copper = market
            .dynamic_unit_price(item_id, affinity01)
            .ok_or_else(|| EconomyError::ItemNotFound {
                region_id: region_id.to_string(),
                item_id: item_id.to_string(),
            })?;

        self.quote_regions
            .insert(quote_id.clone(), region_id.to_string());

        Ok(TradeQuote {
            quote_id,
            command_id,
            npc_id: npc_id.to_string(),
            buyer_id: buyer_id.to_string(),
            item_id: item_id.to_string(),
            quantity,
            unit_price_copper,
        })
    }

    /// Execute a trade atomically with:
    /// - `command_id` idempotency (replaying an identical command succeeds without double-charging)
    /// - last-item stock race protection (insufficient stock fails closed without mutating funds)
    pub fn execute_trade(
        &mut self,
        quote: &TradeQuote,
        buyer_copper: &mut u64,
    ) -> Result<TradeReceipt, EconomyError> {
        if quote.command_id.trim().is_empty() {
            return Err(EconomyError::EmptyCommandId);
        }
        if quote.quantity == 0 {
            return Err(EconomyError::InvalidQuantity(quote.quantity));
        }

        if let Some(existing) = self.executed_commands.get(&quote.command_id) {
            if existing.item_id != quote.item_id
                || existing.quantity != quote.quantity
                || existing.unit_price_copper != quote.unit_price_copper
                || existing.buyer_id != quote.buyer_id
                || existing.npc_id != quote.npc_id
            {
                return Err(EconomyError::CommandConflict {
                    command_id: quote.command_id.clone(),
                });
            }
            let mut replay = existing.clone();
            replay.already_applied = true;
            return Ok(replay);
        }

        let region_id = self.resolve_quote_region(quote)?;
        let total_copper = quote.total_price_copper();

        let market = self
            .markets
            .get_mut(&region_id)
            .ok_or_else(|| EconomyError::RegionNotFound(region_id.clone()))?;

        let item = market
            .goods
            .get_mut(&quote.item_id)
            .ok_or_else(|| EconomyError::ItemNotFound {
                region_id: region_id.clone(),
                item_id: quote.item_id.clone(),
            })?;

        if item.stock < quote.quantity {
            return Err(EconomyError::InsufficientStock {
                item_id: quote.item_id.clone(),
                available: item.stock,
                requested: quote.quantity,
            });
        }

        if *buyer_copper < total_copper {
            return Err(EconomyError::InsufficientFunds {
                required: total_copper,
                available: *buyer_copper,
            });
        }

        item.stock = item.stock.saturating_sub(quote.quantity);
        item.demand_factor = (item.demand_factor + 0.05 * quote.quantity as f32).min(2.5);
        *buyer_copper = buyer_copper.saturating_sub(total_copper);

        let receipt = TradeReceipt {
            command_id: quote.command_id.clone(),
            quote_id: quote.quote_id.clone(),
            region_id,
            npc_id: quote.npc_id.clone(),
            buyer_id: quote.buyer_id.clone(),
            item_id: quote.item_id.clone(),
            quantity: quote.quantity,
            unit_price_copper: quote.unit_price_copper,
            total_copper,
            already_applied: false,
        };

        self.executed_commands
            .insert(quote.command_id.clone(), receipt.clone());
        Ok(receipt)
    }

    /// Advance caravan restock cycles across all registered markets.
    pub fn step_all_restocks(&mut self, now_tick: u64) -> u32 {
        let mut total: u32 = 0;
        for market in self.markets.values_mut() {
            total = total.saturating_add(market.step_caravan_restock(now_tick));
        }
        total
    }

    /// Push a new savepoint onto the strict LIFO rollback stack and return its handle.
    pub fn create_savepoint(&mut self) -> usize {
        self.next_savepoint_id = self.next_savepoint_id.saturating_add(1);
        let id = self.next_savepoint_id;
        self.savepoints.push(EconomySavepoint {
            id,
            markets: self.markets.clone(),
            executed_commands: self.executed_commands.clone(),
            quote_regions: self.quote_regions.clone(),
            next_quote_seq: self.next_quote_seq,
        });
        id
    }

    /// Roll back to the top-most savepoint in strict LIFO order.
    /// Fails closed if no savepoint is active or if `sp` does not match the top of the stack.
    pub fn rollback_to_savepoint(&mut self, sp: usize) -> Result<(), EconomyError> {
        let top_id = self
            .savepoints
            .last()
            .map(|entry| entry.id)
            .ok_or(EconomyError::NoActiveSavepoint)?;
        if top_id != sp {
            return Err(EconomyError::InvalidSavepoint {
                expected: top_id,
                actual: sp,
            });
        }
        if let Some(saved) = self.savepoints.pop() {
            self.markets = saved.markets;
            self.executed_commands = saved.executed_commands;
            self.quote_regions = saved.quote_regions;
            self.next_quote_seq = saved.next_quote_seq;
        }
        Ok(())
    }

    /// Commit and discard the top-most savepoint in strict LIFO order.
    pub fn commit_savepoint(&mut self, sp: usize) -> Result<(), EconomyError> {
        let top_id = self
            .savepoints
            .last()
            .map(|entry| entry.id)
            .ok_or(EconomyError::NoActiveSavepoint)?;
        if top_id != sp {
            return Err(EconomyError::InvalidSavepoint {
                expected: top_id,
                actual: sp,
            });
        }
        self.savepoints.pop();
        Ok(())
    }

    /// Return the number of currently active savepoints on the LIFO stack.
    pub fn active_savepoint_count(&self) -> usize {
        self.savepoints.len()
    }

    fn resolve_quote_region(&self, quote: &TradeQuote) -> Result<String, EconomyError> {
        if let Some(region_id) = self.quote_regions.get(&quote.quote_id) {
            return Ok(region_id.clone());
        }
        let matching: Vec<&String> = self
            .markets
            .iter()
            .filter(|(_, market)| market.goods.contains_key(&quote.item_id))
            .map(|(region_id, _)| region_id)
            .collect();
        if matching.len() == 1 {
            return Ok(matching[0].clone());
        }
        Err(EconomyError::QuoteNotFound(quote.quote_id.clone()))
    }
}

impl ResidentTradePort for EconomyWorld {
    fn quote_for_buyer(
        &mut self,
        region_id: &str,
        npc_id: &str,
        item_id: &str,
        quantity: u32,
        affinity01: f32,
    ) -> Result<TradeQuote, EconomyError> {
        EconomyWorld::quote_for_buyer(self, region_id, npc_id, item_id, quantity, affinity01)
    }

    fn execute_trade(
        &mut self,
        quote: &TradeQuote,
        buyer_copper: &mut u64,
    ) -> Result<TradeReceipt, EconomyError> {
        EconomyWorld::execute_trade(self, quote, buyer_copper)
    }
}

/// Integer minor-unit currency (1 minor unit = 1 copper coin; never floating-point).
pub type MinorCurrency = i64;

/// Basis-points denominator (10_000 bps = 100%).
pub const BPS_DENOMINATOR: i64 = 10_000;

/// Compute an integer basis-points share of a non-negative minor-unit amount.
/// Uses `i128` intermediate math to prevent overflow and never returns a negative fee.
pub fn compute_bps_minor(amount_minor: MinorCurrency, bps: u32) -> MinorCurrency {
    if amount_minor <= 0 || bps == 0 {
        return 0;
    }
    let scaled = (i128::from(amount_minor) * i128::from(bps)) / i128::from(BPS_DENOMINATOR);
    i64::try_from(scaled).unwrap_or(i64::MAX)
}

/// Compute integer spoilage in grams from a payload in grams and basis-points rate `[0, 10_000]`.
pub fn compute_spoilage_g(payload_g: u64, spoilage_bps: u32) -> u64 {
    if payload_g == 0 || spoilage_bps == 0 {
        return 0;
    }
    let clamped_bps = u128::from(spoilage_bps.min(10_000));
    let spoiled = (u128::from(payload_g) * clamped_bps) / 10_000u128;
    u64::try_from(spoiled).unwrap_or(payload_g)
}

/// Atomic minor-unit settlement record separating buyer cash, seller cash, tax, freight,
/// and physical spoilage into distinct accounting buckets.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct MinorSettlement {
    pub buyer_delta: MinorCurrency,
    pub seller_delta: MinorCurrency,
    pub tax_delta: MinorCurrency,
    pub freight_delta: MinorCurrency,
    pub spoilage_g: u64,
}

impl MinorSettlement {
    /// Construct a conserved trade settlement where the buyer pays `subtotal + tax + freight`,
    /// the seller receives `subtotal`, and tax and freight go to their respective buckets.
    pub fn for_trade(
        subtotal_minor: MinorCurrency,
        tax_minor: MinorCurrency,
        freight_minor: MinorCurrency,
        spoilage_g: u64,
    ) -> Option<Self> {
        if subtotal_minor < 0 || tax_minor < 0 || freight_minor < 0 {
            return None;
        }
        let buyer_total = subtotal_minor
            .checked_add(tax_minor)?
            .checked_add(freight_minor)?;
        let buyer_delta = buyer_total.checked_neg()?;
        Some(Self {
            buyer_delta,
            seller_delta: subtotal_minor,
            tax_delta: tax_minor,
            freight_delta: freight_minor,
            spoilage_g,
        })
    }

    /// Construct a conserved freight-only settlement (for example, caravan crew wages).
    pub fn for_freight(freight_minor: MinorCurrency, spoilage_g: u64) -> Option<Self> {
        if freight_minor < 0 {
            return None;
        }
        let buyer_delta = freight_minor.checked_neg()?;
        Some(Self {
            buyer_delta,
            seller_delta: 0,
            tax_delta: 0,
            freight_delta: freight_minor,
            spoilage_g,
        })
    }

    /// Signed sum of all cash deltas; must equal `0` for exact cash conservation.
    pub fn cash_conservation_sum(&self) -> MinorCurrency {
        self.buyer_delta
            .saturating_add(self.seller_delta)
            .saturating_add(self.tax_delta)
            .saturating_add(self.freight_delta)
    }

    /// Returns `true` iff `buyer_delta + seller_delta + tax_delta + freight_delta == 0`.
    pub fn is_cash_conserved(&self) -> bool {
        self.cash_conservation_sum() == 0
    }
}

/// Integer minor-unit ledger tracking wallets, tax vault, freight vault, and spoilage bucket.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct MinorEconomyLedger {
    pub wallets: BTreeMap<String, MinorCurrency>,
    pub tax_bucket_minor: MinorCurrency,
    pub freight_bucket_minor: MinorCurrency,
    pub spoilage_bucket_g: u64,
    pub entries: Vec<MinorSettlement>,
}

impl MinorEconomyLedger {
    /// Create an empty minor-unit ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Set the exact integer balance of a named wallet account.
    pub fn set_wallet_balance(&mut self, account_id: impl Into<String>, balance: MinorCurrency) {
        self.wallets.insert(account_id.into(), balance);
    }

    /// Read the integer balance of a named wallet account (defaults to `0`).
    pub fn wallet_balance(&self, account_id: &str) -> MinorCurrency {
        self.wallets.get(account_id).copied().unwrap_or(0)
    }

    /// Total minor-unit cash across all wallets plus tax and freight buckets.
    pub fn total_system_cash(&self) -> MinorCurrency {
        let mut total = self
            .tax_bucket_minor
            .saturating_add(self.freight_bucket_minor);
        for &bal in self.wallets.values() {
            total = total.saturating_add(bal);
        }
        total
    }

    /// Apply a conserved settlement between `buyer_id` and `seller_id`, routing tax, freight,
    /// and spoilage into their separate buckets. Fails closed if cash is not conserved or if
    /// the buyer lacks sufficient funds.
    pub fn apply_settlement(
        &mut self,
        buyer_id: &str,
        seller_id: &str,
        settlement: MinorSettlement,
    ) -> Result<(), EconomyError> {
        if !settlement.is_cash_conserved() {
            return Err(EconomyError::InvalidQuantity(0));
        }
        let buyer_bal = self.wallet_balance(buyer_id);
        let next_buyer = buyer_bal.saturating_add(settlement.buyer_delta);
        if next_buyer < 0 {
            let required = settlement.buyer_delta.unsigned_abs();
            let available = if buyer_bal > 0 { buyer_bal as u64 } else { 0 };
            return Err(EconomyError::InsufficientFunds {
                required,
                available,
            });
        }
        let seller_bal = self.wallet_balance(seller_id);
        let next_seller = seller_bal.saturating_add(settlement.seller_delta);

        self.wallets.insert(buyer_id.to_string(), next_buyer);
        self.wallets.insert(seller_id.to_string(), next_seller);
        self.tax_bucket_minor = self.tax_bucket_minor.saturating_add(settlement.tax_delta);
        self.freight_bucket_minor = self
            .freight_bucket_minor
            .saturating_add(settlement.freight_delta);
        self.spoilage_bucket_g = self
            .spoilage_bucket_g
            .saturating_add(settlement.spoilage_g);
        self.entries.push(settlement);
        Ok(())
    }
}

// The full-world simulation uses physical commodity movements. The legacy
// one-market restock API above still serves existing resident and replay callers.
use crate::harvest::HarvestLedger;
use crate::loot::{regional_trophy_catalog, resolve_regional_death, BEAST_SINEW};
use crate::market::{CommodityFlow, CommodityLedger, SettlementMarket, SupplyContract};
use crate::production::{
    regional_recipes, ConsumableEffect, RegionalRecipe, WorkshopShortage, Workstation,
};
use crate::profession::ProfessionRoster;
use crate::rule_pack::sha256_hex;
use crate::settlements::{ResourceKind, Settlement, SettlementWorld};
use crate::trade_routes::{FreightEvent, FreightMode, RegionalCargo, RegionalTransport};
use crate::trophy::{TrophyDeath, TrophyError, TrophyStack};
use std::collections::BTreeSet;

const REGIONAL_SAVE_VERSION: u32 = 1;

#[derive(Debug, Error)]
pub enum RegionalEconomyError {
    #[error("unknown settlement: {0}")]
    Settlement(String),
    #[error("invalid or unknown actor: {0}")]
    Actor(String),
    #[error("unknown commodity: {0}")]
    Commodity(String),
    #[error("unknown recipe: {0}")]
    Recipe(String),
    #[error("settlement has no {0:?} station")]
    NoStation(Workstation),
    #[error("active {profession} at rank {rank} required")]
    Profession { profession: &'static str, rank: u32 },
    #[error("insufficient stock: {0}")]
    Stock(String),
    #[error("insufficient room for stock: {0}")]
    Capacity(String),
    #[error("insufficient copper or value exceeds the copper limit")]
    Funds,
    #[error("unusable or already claimed source: {0}")]
    Claim(String),
    #[error("invalid freight amount, endpoints, or unavailable route")]
    Freight,
    #[error("world event rejected for corridor: {0}")]
    Corridor(String),
    #[error("quantity must be positive")]
    Quantity,
    #[error("invalid regional economy snapshot version or digest")]
    Save,
    #[error("simulation day limit reached")]
    DayLimit,
    #[error(transparent)]
    Trophy(#[from] TrophyError),
    #[error(transparent)]
    Json(#[from] serde_json::Error),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct EconomyActor {
    pub roster: ProfessionRoster,
    pub copper: u64,
    inventory: BTreeMap<String, u32>,
    recipe_batches: BTreeMap<String, u32>,
}

impl EconomyActor {
    pub fn inventory(&self) -> &BTreeMap<String, u32> {
        &self.inventory
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
struct SupplyLine {
    origin: String,
    destination: String,
    item_id: String,
    mode: FreightMode,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct CargoDelivery {
    pub shipment_id: u64,
    pub destination: String,
    pub item_id: String,
    pub units: u32,
    pub traversed: Vec<String>,
}

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct EconomyDay {
    pub day: u64,
    pub delivered: Vec<CargoDelivery>,
    pub dispatched: Vec<u64>,
    pub shortages: Vec<WorkshopShortage>,
    pub completed_batches: BTreeMap<String, BTreeMap<String, u32>>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct RegionalEconomy {
    seed: u64,
    day: u64,
    markets: BTreeMap<String, SettlementMarket>,
    stations: BTreeMap<String, BTreeMap<Workstation, u32>>,
    transport: RegionalTransport,
    supply_lines: Vec<SupplyLine>,
    cargo: BTreeMap<u64, RegionalCargo>,
    next_cargo: u64,
    actors: BTreeMap<String, EconomyActor>,
    claimed_deaths: BTreeSet<String>,
    claimed_harvests: BTreeSet<String>,
}

#[derive(Serialize, Deserialize)]
struct RegionalSnapshot<T> {
    version: u32,
    digest: String,
    ledger: T,
}

// These recipes represent recurring local workshop orders. Their stock and
// costs are the same as the corresponding player craft, with throughput set
// by facility counts from the resolved settlement.
const WORKSHOPS: [(Workstation, &str); 5] = [
    (Workstation::Forge, "recipe_iron_ingot"),
    (Workstation::Alchemy, "recipe_healing_draught"),
    (Workstation::Cooking, "recipe_trail_ration"),
    (Workstation::Tailoring, "recipe_leather_armor"),
    (Workstation::Carpentry, "recipe_wooden_crate"),
];

const STATIONS: [Workstation; 8] = [
    Workstation::Forge,
    Workstation::Alchemy,
    Workstation::Cooking,
    Workstation::Tailoring,
    Workstation::Carpentry,
    Workstation::HuntingLodge,
    Workstation::HarvestBench,
    Workstation::Market,
];

const RAW_COMMODITIES: [(ResourceKind, &str, u32); 14] = [
    (ResourceKind::Grain, "grain", 12),
    (ResourceKind::Livestock, "drop_meat_raw_cut", 20),
    (ResourceKind::Timber, "timber", 24),
    (ResourceKind::Fish, "river_fish", 17),
    (ResourceKind::Ore, "iron_ore", 35),
    (ResourceKind::Ore, "copper_ore", 30),
    (ResourceKind::Stone, "stone", 11),
    (ResourceKind::Peat, "coal", 20),
    (ResourceKind::Game, "drop_meat_raw_cut", 20),
    (ResourceKind::Game, "drop_hide_rough_bundle", 25),
    (ResourceKind::Game, BEAST_SINEW, 15),
    (ResourceKind::Salt, "sea_salt", 12),
    (ResourceKind::Herbs, "herb", 15),
    (ResourceKind::Livestock, "drop_hide_rough_bundle", 25),
];

fn material_price(item: &str) -> Option<u32> {
    if let Some((_, _, price)) = RAW_COMMODITIES.iter().find(|entry| entry.1 == item) {
        return Some(*price);
    }
    match item {
        "silver_ore" => Some(65),
        "mithril_ore" => Some(160),
        _ if regional_trophy_catalog().is_material(item) => Some(30),
        _ => None,
    }
}

fn registered_price(item: &str) -> Option<u32> {
    if regional_trophy_catalog().recipe_for_item(item).is_some() {
        return Some(140);
    }
    material_price(item).or_else(|| {
        regional_recipes()
            .values()
            .any(|recipe| recipe.output.item_id == item)
            .then_some(60)
    })
}

fn new_listing(item: &str) -> Option<CommodityLedger> {
    Some(CommodityLedger::new(
        CommodityFlow {
            target_stock: 8,
            capacity: 256,
            production_per_day: 0,
            consumption_per_day: 0,
            workshop_inputs_per_day: 0,
        },
        0,
        registered_price(item)?,
    ))
}

fn initial_market(
    settlement: &Settlement,
    stations: &BTreeMap<Workstation, u32>,
) -> SettlementMarket {
    // Convert the supply hook's individual meals to commodity lots. A lot
    // represents 500 meals for resident demand, with small markets rounding up.
    let food_rate = settlement.supply.food_demand_per_day.div_ceil(500).max(1);
    let labor = settlement.population.div_ceil(1_000).max(1);
    let mut workshop_needs = BTreeMap::<&str, u32>::new();
    for (station, recipe_id) in WORKSHOPS {
        let batches = stations.get(&station).copied().unwrap_or_default();
        if batches == 0 {
            continue;
        }
        for input in &regional_recipes()[recipe_id].inputs {
            let need = workshop_needs.entry(input.item_id.as_str()).or_default();
            *need = need.saturating_add(batches.saturating_mul(input.quantity));
        }
    }

    let mut commodities = BTreeMap::new();
    for (resource, item, price) in RAW_COMMODITIES {
        let residents = if item == "grain" { food_rate } else { 0 };
        let workshop = workshop_needs.get(item).copied().unwrap_or(0);
        let daily_need = residents.saturating_add(workshop);
        let local_output = if settlement.supply.produces.contains(&resource) {
            daily_need.max(labor).saturating_mul(2).saturating_add(4)
        } else {
            0
        };
        let target = daily_need.max(1).saturating_mul(5).max(local_output);
        let commodity = commodities.entry(item.into()).or_insert_with(|| {
            CommodityLedger::new(
                CommodityFlow {
                    target_stock: target,
                    capacity: target.saturating_mul(4).max(32),
                    production_per_day: local_output,
                    consumption_per_day: residents,
                    workshop_inputs_per_day: workshop,
                },
                target,
                price,
            )
        });
        // Two supply hooks can describe the same food/skin commodity.
        if local_output > commodity.flow.production_per_day {
            commodity.flow.production_per_day = local_output;
            commodity.flow.target_stock = commodity.flow.target_stock.max(target);
            commodity.flow.capacity = commodity.flow.capacity.max(target.saturating_mul(4));
            commodity.stock = commodity.flow.target_stock;
        }
    }
    for (station, recipe_id) in WORKSHOPS {
        let batches = stations.get(&station).copied().unwrap_or_default();
        if batches > 0 {
            let item = &regional_recipes()[recipe_id].output.item_id;
            let mut ledger = new_listing(item).expect("registered workshop output");
            ledger.flow.consumption_per_day = batches;
            commodities.entry(item.clone()).or_insert(ledger);
        }
    }
    SettlementMarket {
        settlement_id: settlement.id.clone(),
        market_region_id: settlement.supply.market_region_id.clone(),
        cash_copper: 4_000 + u64::from(settlement.population) * 20,
        commodities,
    }
}

impl RegionalEconomy {
    pub fn from_settlements(world: &SettlementWorld) -> Self {
        let mut markets = BTreeMap::new();
        let mut stations = BTreeMap::new();
        for settlement in &world.settlements {
            let counts = STATIONS
                .into_iter()
                .filter_map(|station| {
                    let count = station.count_at(settlement);
                    (count > 0).then_some((station, count))
                })
                .collect();
            markets.insert(settlement.id.clone(), initial_market(settlement, &counts));
            stations.insert(settlement.id.clone(), counts);
        }
        let transport = RegionalTransport::from_settlements(world);
        let mut economy = Self {
            seed: world.seed,
            day: 0,
            markets,
            stations,
            transport,
            supply_lines: Vec::new(),
            cargo: BTreeMap::new(),
            next_cargo: 0,
            actors: BTreeMap::new(),
            claimed_deaths: BTreeSet::new(),
            claimed_harvests: BTreeSet::new(),
        };
        economy.plan_supply_lines(world);
        economy
    }

    fn plan_supply_lines(&mut self, world: &SettlementWorld) {
        let mut suppliers: BTreeMap<&str, Vec<&Settlement>> = BTreeMap::new();
        for site in &world.settlements {
            for (item, stock) in &self.markets[&site.id].commodities {
                if stock.flow.production_per_day > 0 {
                    suppliers.entry(item).or_default().push(site);
                }
            }
        }
        for site in &world.settlements {
            let market = &self.markets[&site.id];
            for (item, stock) in &market.commodities {
                if (stock.flow.workshop_inputs_per_day == 0 && stock.flow.consumption_per_day == 0)
                    || stock.flow.production_per_day > 0
                {
                    continue;
                }
                let Some(origins) = suppliers.get(item.as_str()) else {
                    continue;
                };
                let Some(origin) = origins.iter().copied().min_by(|a, b| {
                    let distance =
                        |origin: &Settlement| (origin.x - site.x).hypot(origin.z - site.z);
                    distance(a)
                        .total_cmp(&distance(b))
                        .then_with(|| a.id.cmp(&b.id))
                }) else {
                    continue;
                };
                let shipping = self
                    .transport
                    .shortest_corridors(&origin.id, &site.id, FreightMode::Shipping, 0)
                    .is_some();
                self.supply_lines.push(SupplyLine {
                    origin: origin.id.clone(),
                    destination: site.id.clone(),
                    item_id: item.clone(),
                    mode: if shipping {
                        FreightMode::Shipping
                    } else {
                        FreightMode::Caravan
                    },
                });
            }
        }
        self.supply_lines
            .sort_by(|a, b| (&a.destination, &a.item_id).cmp(&(&b.destination, &b.item_id)));
    }

    pub fn day(&self) -> u64 {
        self.day
    }

    pub fn markets(&self) -> &BTreeMap<String, SettlementMarket> {
        &self.markets
    }

    pub fn transport(&self) -> &RegionalTransport {
        &self.transport
    }

    pub fn add_shipping_lane(&mut self, id: &str, from: &str, to: &str, length_m: u32) -> bool {
        self.transport.add_shipping_lane(id, from, to, length_m)
    }

    pub fn cargo(&self) -> &BTreeMap<u64, RegionalCargo> {
        &self.cargo
    }

    pub fn actor(&self, actor_id: &str) -> Option<&EconomyActor> {
        self.actors.get(actor_id)
    }

    pub fn register_actor(
        &mut self,
        roster: ProfessionRoster,
        starting_copper: u64,
    ) -> Result<(), RegionalEconomyError> {
        if roster.owner_id.trim().is_empty() || self.actors.contains_key(&roster.owner_id) {
            return Err(RegionalEconomyError::Actor(roster.owner_id));
        }
        self.actors.insert(
            roster.owner_id.clone(),
            EconomyActor {
                roster,
                copper: starting_copper,
                inventory: BTreeMap::new(),
                recipe_batches: BTreeMap::new(),
            },
        );
        Ok(())
    }

    pub fn roster_mut(&mut self, actor_id: &str) -> Option<&mut ProfessionRoster> {
        self.actors.get_mut(actor_id).map(|actor| &mut actor.roster)
    }

    /// Claim a confirmed combat death once. The combat host supplies the stable
    /// death and species identifiers after resolving participation.
    pub fn claim_combat_loot(
        &mut self,
        actor_id: &str,
        death_id: &str,
        species_id: &str,
    ) -> Result<TrophyDeath, RegionalEconomyError> {
        if self.claimed_deaths.contains(death_id) {
            return Err(RegionalEconomyError::Claim(death_id.into()));
        }
        let death = resolve_regional_death(self.seed, death_id, species_id)?;
        let actor = self.actor_mut(actor_id)?;
        deposit(
            &mut actor.inventory,
            death
                .items
                .iter()
                .map(|item| (item.item_id.as_str(), item.quantity)),
        )?;
        actor.roster.record_economy_work("hunter", 25, None);
        self.claimed_deaths.insert(death_id.into());
        Ok(death)
    }

    /// Import a completed physical harvest from the authoritative harvest ledger.
    pub fn claim_harvest(
        &mut self,
        actor_id: &str,
        harvest: &HarvestLedger,
        order_id: &str,
        now_tick: u64,
    ) -> Result<TrophyStack, RegionalEconomyError> {
        let receipt = harvest
            .receipt(order_id)
            .filter(|receipt| {
                receipt.worker_id == actor_id
                    && receipt.completed_tick <= now_tick
                    && receipt.lot.validate_usable(now_tick).is_ok()
                    && !self.claimed_harvests.contains(order_id)
            })
            .ok_or_else(|| RegionalEconomyError::Claim(order_id.into()))?;
        let item = match receipt.lot.item_id.as_str() {
            "ore" => "iron_ore",
            item => item,
        };
        material_price(item).ok_or_else(|| RegionalEconomyError::Commodity(item.into()))?;
        let quantity = u32::try_from(receipt.lot.qty)
            .map_err(|_| RegionalEconomyError::Capacity(item.into()))?;
        let actor = self.actor_mut(actor_id)?;
        deposit(&mut actor.inventory, [(item, quantity)])?;
        actor.roster.record_economy_work("harvester", 25, None);
        self.claimed_harvests.insert(order_id.into());
        Ok(TrophyStack {
            item_id: item.into(),
            quantity,
        })
    }

    /// Craft one batch in a real local station using materials held by the actor.
    pub fn craft(
        &mut self,
        actor_id: &str,
        settlement: &str,
        recipe_id: &str,
    ) -> Result<&'static RegionalRecipe, RegionalEconomyError> {
        let recipe = regional_recipes()
            .get(recipe_id)
            .ok_or_else(|| RegionalEconomyError::Recipe(recipe_id.into()))?;
        let stations = self
            .stations
            .get(settlement)
            .ok_or_else(|| RegionalEconomyError::Settlement(settlement.into()))?;
        if !stations.contains_key(&recipe.station) {
            return Err(RegionalEconomyError::NoStation(recipe.station));
        }
        let actor = self.actor_mut(actor_id)?;
        let profession = recipe.profession();
        let rank = actor
            .roster
            .get_progress(profession)
            .map_or(0, |progress| progress.rank);
        if !actor.roster.is_active(profession) || rank < recipe.min_rank {
            return Err(RegionalEconomyError::Profession {
                profession,
                rank: recipe.min_rank,
            });
        }
        for input in &recipe.inputs {
            require_stock(
                actor.inventory.get(&input.item_id).copied().unwrap_or(0),
                &input.item_id,
                input.quantity,
            )?;
        }
        deposit(
            &mut actor.inventory,
            [(recipe.output.item_id.as_str(), recipe.output.quantity)],
        )?;
        for input in &recipe.inputs {
            subtract(&mut actor.inventory, &input.item_id, input.quantity);
        }
        let completed = actor.recipe_batches.entry(recipe_id.into()).or_default();
        *completed = completed.saturating_add(1);
        actor.roster.record_economy_work(
            profession,
            recipe.xp,
            (*completed >= 3).then_some(recipe_id),
        );
        Ok(recipe)
    }

    /// Debit a real meal or draught and return its healing and status hook.
    pub fn consume(
        &mut self,
        actor_id: &str,
        item_id: &str,
    ) -> Result<ConsumableEffect, RegionalEconomyError> {
        let effect = regional_recipes()
            .values()
            .find(|recipe| recipe.output.item_id == item_id)
            .and_then(|recipe| recipe.consumable)
            .ok_or_else(|| RegionalEconomyError::Commodity(item_id.into()))?;
        let actor = self.actor_mut(actor_id)?;
        require_stock(
            actor.inventory.get(item_id).copied().unwrap_or(0),
            item_id,
            1,
        )?;
        subtract(&mut actor.inventory, item_id, 1);
        Ok(effect)
    }

    pub fn buy(
        &mut self,
        actor_id: &str,
        settlement: &str,
        item_id: &str,
        units: u32,
    ) -> Result<u64, RegionalEconomyError> {
        if units == 0 {
            return Err(RegionalEconomyError::Quantity);
        }
        let market = self
            .markets
            .get_mut(settlement)
            .ok_or_else(|| RegionalEconomyError::Settlement(settlement.into()))?;
        let stock = market
            .commodities
            .get_mut(item_id)
            .ok_or_else(|| RegionalEconomyError::Commodity(item_id.into()))?;
        require_stock(stock.stock, item_id, units)?;
        let payment = stock.ask() * u64::from(units);
        let market_cash = market
            .cash_copper
            .checked_add(payment)
            .ok_or(RegionalEconomyError::Funds)?;
        let actor = self
            .actors
            .get_mut(actor_id)
            .ok_or_else(|| RegionalEconomyError::Actor(actor_id.into()))?;
        let remaining = actor
            .copper
            .checked_sub(payment)
            .ok_or(RegionalEconomyError::Funds)?;
        deposit(&mut actor.inventory, [(item_id, units)])?;
        actor.copper = remaining;
        market.cash_copper = market_cash;
        stock.stock -= units;
        Ok(payment)
    }

    pub fn sell(
        &mut self,
        actor_id: &str,
        settlement: &str,
        item_id: &str,
        units: u32,
    ) -> Result<u64, RegionalEconomyError> {
        if units == 0 {
            return Err(RegionalEconomyError::Quantity);
        }
        let market = self
            .markets
            .get_mut(settlement)
            .ok_or_else(|| RegionalEconomyError::Settlement(settlement.into()))?;
        let initial;
        let listing = match market.commodities.get(item_id) {
            Some(listing) => listing,
            None => {
                initial = new_listing(item_id)
                    .ok_or_else(|| RegionalEconomyError::Commodity(item_id.into()))?;
                &initial
            }
        };
        if units > listing.space() {
            return Err(RegionalEconomyError::Capacity(item_id.into()));
        }
        let payment = listing.bid() * u64::from(units);
        let remaining = market
            .cash_copper
            .checked_sub(payment)
            .ok_or(RegionalEconomyError::Funds)?;
        let actor = self
            .actors
            .get_mut(actor_id)
            .ok_or_else(|| RegionalEconomyError::Actor(actor_id.into()))?;
        require_stock(
            actor.inventory.get(item_id).copied().unwrap_or(0),
            item_id,
            units,
        )?;
        let actor_cash = actor
            .copper
            .checked_add(payment)
            .ok_or(RegionalEconomyError::Funds)?;
        subtract(&mut actor.inventory, item_id, units);
        actor.copper = actor_cash;
        actor.roster.record_economy_work("merchant", 20, None);
        market.cash_copper = remaining;
        market
            .commodities
            .entry(item_id.into())
            .or_insert_with(|| new_listing(item_id).expect("validated listing"))
            .stock += units;
        Ok(payment)
    }

    pub fn supply_contract(&self, settlement: &str, item_id: &str) -> Option<SupplyContract> {
        let market = self.markets.get(settlement)?;
        let item = market.commodity(item_id)?;
        let price = item.bid();
        let shortage = item.flow.target_stock.saturating_sub(item.stock);
        let quantity = shortage
            .min(item.space())
            .min(u32::try_from(market.cash_copper.checked_div(price)?).unwrap_or(u32::MAX));
        (quantity > 0 && item.unmet_last_day > 0).then(|| SupplyContract {
            settlement_id: settlement.into(),
            item_id: item_id.into(),
            quantity,
            unit_bid_copper: price,
        })
    }

    /// Load stock once at departure. Cargo remains in transit until it is
    /// physically moved and accepted into destination inventory.
    pub fn dispatch(
        &mut self,
        origin: &str,
        destination: &str,
        item_id: &str,
        units: u32,
        mode: FreightMode,
    ) -> Result<u64, RegionalEconomyError> {
        if origin == destination
            || units == 0
            || units > mode.capacity()
            || !self.markets.contains_key(destination)
            || self
                .transport
                .shortest_corridors(origin, destination, mode, self.day)
                .is_none()
        {
            return Err(RegionalEconomyError::Freight);
        }
        let id = self
            .next_cargo
            .checked_add(1)
            .ok_or(RegionalEconomyError::Freight)?;
        let stock = self
            .markets
            .get_mut(origin)
            .and_then(|market| market.commodities.get_mut(item_id))
            .ok_or_else(|| RegionalEconomyError::Commodity(item_id.into()))?;
        require_stock(stock.stock, item_id, units)?;
        stock.stock -= units;
        self.next_cargo = id;
        self.cargo.insert(
            id,
            RegionalCargo {
                id,
                origin: origin.into(),
                destination: destination.into(),
                item_id: item_id.into(),
                units,
                mode,
                at_node: origin.into(),
                crossing: None,
                traversed: Vec::new(),
                waiting: false,
            },
        );
        Ok(id)
    }

    pub fn step_day(
        &mut self,
        events: &[FreightEvent],
    ) -> Result<EconomyDay, RegionalEconomyError> {
        let day = self
            .day
            .checked_add(1)
            .ok_or(RegionalEconomyError::DayLimit)?;
        self.transport
            .apply_events(day, events)
            .map_err(RegionalEconomyError::Corridor)?;
        self.day = day;

        let mut report = EconomyDay {
            day,
            ..EconomyDay::default()
        };
        self.move_shipments(&mut report);
        for (site, market) in &mut self.markets {
            for stock in market.commodities.values_mut() {
                stock.begin_day();
            }
            for (station, recipe_id) in WORKSHOPS {
                if let Some(&batches) = self.stations[site].get(&station) {
                    run_workshop(market, &regional_recipes()[recipe_id], batches, &mut report);
                }
            }
            for stock in market.commodities.values_mut() {
                let demand = stock.flow.consumption_per_day;
                let units = stock.stock.min(demand);
                stock.use_stock(units);
                stock.unmet_last_day = stock.unmet_last_day.saturating_add(demand - units);
            }
        }
        self.dispatch_supplies(&mut report);
        for market in self.markets.values_mut() {
            for stock in market.commodities.values_mut() {
                stock.close_day();
            }
        }
        Ok(report)
    }

    fn move_shipments(&mut self, report: &mut EconomyDay) {
        self.cargo.retain(|_, cargo| {
            self.transport.move_cargo(cargo, self.day);
            if cargo.at_node == cargo.destination {
                let market = self
                    .markets
                    .get_mut(&cargo.destination)
                    .expect("known destination");
                let stock = market
                    .commodities
                    .entry(cargo.item_id.clone())
                    .or_insert_with(|| new_listing(&cargo.item_id).expect("known cargo"));
                let delivered = stock.space().min(cargo.units);
                if delivered > 0 {
                    stock.stock += delivered;
                    cargo.units -= delivered;
                    report.delivered.push(CargoDelivery {
                        shipment_id: cargo.id,
                        destination: cargo.destination.clone(),
                        item_id: cargo.item_id.clone(),
                        units: delivered,
                        traversed: cargo.traversed.clone(),
                    });
                }
                cargo.waiting = cargo.units > 0;
            }
            cargo.units > 0
        });
    }

    fn dispatch_supplies(&mut self, report: &mut EconomyDay) {
        let mut incoming: BTreeMap<(String, String), u32> = BTreeMap::new();
        for cargo in self.cargo.values() {
            let units = incoming
                .entry((cargo.destination.clone(), cargo.item_id.clone()))
                .or_default();
            *units = units.saturating_add(cargo.units);
        }
        for index in 0..self.supply_lines.len() {
            let line = &self.supply_lines[index];
            let destination = &self.markets[&line.destination].commodities[&line.item_id];
            let transit = incoming
                .get(&(line.destination.clone(), line.item_id.clone()))
                .copied()
                .unwrap_or(0);
            let target = destination.flow.target_stock;
            let current = destination.stock.saturating_add(transit);
            // Group dispatches into substantial loads and reserve the source's
            // own target stocks. A blocked line never pulls cargo off a shelf.
            if current > target / 2 {
                continue;
            }
            let origin = &self.markets[&line.origin].commodities[&line.item_id];
            let available = origin.stock.saturating_sub(origin.flow.target_stock);
            let amount = (target - current).min(available).min(line.mode.capacity());
            if amount == 0 {
                continue;
            }
            let line = line.clone();
            if let Ok(id) = self.dispatch(
                &line.origin,
                &line.destination,
                &line.item_id,
                amount,
                line.mode,
            ) {
                report.dispatched.push(id);
            }
        }
    }

    pub fn ledger_digest(&self) -> Result<String, RegionalEconomyError> {
        Ok(sha256_hex(&serde_json::to_vec(self)?))
    }

    pub fn snapshot_json(&self) -> Result<String, RegionalEconomyError> {
        Ok(serde_json::to_string(&RegionalSnapshot {
            version: REGIONAL_SAVE_VERSION,
            digest: self.ledger_digest()?,
            ledger: self,
        })?)
    }

    pub fn restore_json(snapshot: &str) -> Result<Self, RegionalEconomyError> {
        let saved: RegionalSnapshot<Self> = serde_json::from_str(snapshot)?;
        if saved.version != REGIONAL_SAVE_VERSION || saved.digest != saved.ledger.ledger_digest()? {
            return Err(RegionalEconomyError::Save);
        }
        Ok(saved.ledger)
    }

    fn actor_mut(&mut self, actor_id: &str) -> Result<&mut EconomyActor, RegionalEconomyError> {
        self.actors
            .get_mut(actor_id)
            .ok_or_else(|| RegionalEconomyError::Actor(actor_id.into()))
    }
}

fn require_stock(available: u32, item: &str, units: u32) -> Result<(), RegionalEconomyError> {
    if available < units {
        return Err(RegionalEconomyError::Stock(item.into()));
    }
    Ok(())
}

fn deposit<'a>(
    inventory: &mut BTreeMap<String, u32>,
    items: impl IntoIterator<Item = (&'a str, u32)>,
) -> Result<(), RegionalEconomyError> {
    let mut balances = BTreeMap::new();
    for (item, units) in items {
        let entry = balances
            .entry(item)
            .or_insert_with(|| inventory.get(item).copied().unwrap_or(0));
        *entry = entry
            .checked_add(units)
            .ok_or_else(|| RegionalEconomyError::Capacity(item.into()))?;
    }
    inventory.extend(
        balances
            .into_iter()
            .map(|(item, units)| (item.into(), units)),
    );
    Ok(())
}

fn subtract(inventory: &mut BTreeMap<String, u32>, item: &str, units: u32) {
    let balance = inventory
        .get_mut(item)
        .expect("stock checked before subtraction");
    *balance -= units;
    if *balance == 0 {
        inventory.remove(item);
    }
}

fn run_workshop(
    market: &mut SettlementMarket,
    recipe: &RegionalRecipe,
    orders: u32,
    report: &mut EconomyDay,
) {
    let output = &recipe.output;
    let space = market.commodities[&output.item_id].space();
    let orders = orders.min(space / output.quantity);
    let mut batches = orders;
    for input in &recipe.inputs {
        let stock = market
            .commodities
            .get_mut(&input.item_id)
            .expect("registered workshop input");
        let missing = orders
            .saturating_mul(input.quantity)
            .saturating_sub(stock.stock);
        if missing > 0 {
            stock.unmet_last_day = stock.unmet_last_day.saturating_add(missing);
            report.shortages.push(WorkshopShortage {
                settlement_id: market.settlement_id.clone(),
                recipe_id: recipe.id.clone(),
                item_id: input.item_id.clone(),
                missing,
            });
        }
        batches = batches.min(stock.stock / input.quantity);
    }
    if batches > 0 {
        for input in &recipe.inputs {
            market
                .commodities
                .get_mut(&input.item_id)
                .expect("registered workshop input")
                .use_stock(batches * input.quantity);
        }
        let stock = market
            .commodities
            .get_mut(&output.item_id)
            .expect("registered workshop output");
        let produced = batches * output.quantity;
        stock.stock += produced;
        stock.produced_last_day += produced;
        report
            .completed_batches
            .entry(market.settlement_id.clone())
            .or_default()
            .insert(recipe.id.clone(), batches);
    }
}
