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
