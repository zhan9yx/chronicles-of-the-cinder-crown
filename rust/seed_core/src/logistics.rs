//! End-to-end production-supply chain (`Ore -> Tool -> Crop -> Milling -> Baking -> Market`),
//! caravan dispatch and rerouting, sluice-halt grain shortage propagation, and 7-day
//! fine-step vs dormant-summary conservation consistency (M3 Wave 303B).

use crate::economy::{MinorCurrency, compute_spoilage_g};
use crate::market::{MarketOffer, accept_quote_on_offer, quote_qty};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// Default simulation ticks per in-game day.
pub const LOGISTICS_TICKS_PER_DAY: u64 = 24_000;

/// Default fine steps per in-game day (1 step = 1,000 ticks = 1 in-game hour).
pub const LOGISTICS_FINE_STEPS_PER_DAY: u64 = 24;

/// Stages in the end-to-end production-supply chain.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum SupplyStage {
    Ore,
    Tool,
    Crop,
    Milling,
    Baking,
    Market,
}

/// Canonical ordered production-supply chain from raw ore to retail market.
pub const PRODUCTION_CHAIN: [SupplyStage; 6] = [
    SupplyStage::Ore,
    SupplyStage::Tool,
    SupplyStage::Crop,
    SupplyStage::Milling,
    SupplyStage::Baking,
    SupplyStage::Market,
];

/// Route definition connecting a supplier node to a downstream node.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CaravanRoute {
    pub route_id: String,
    pub from_node: String,
    pub to_node: String,
    pub stage: SupplyStage,
    pub active: bool,
    /// Lower priority value is preferred when multiple routes are active.
    pub priority: u32,
    pub transit_ticks: u64,
    pub payload_cap_g: u64,
    pub spoilage_bps: u32,
    pub crew_wage_minor: MinorCurrency,
}

/// Concrete caravan dispatch record produced during logistics execution.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CaravanDispatch {
    pub route: CaravanRoute,
    pub transit_ticks: u64,
    pub payload_cap_g: u64,
    pub spoilage_bps: u32,
    pub crew_wage_minor: MinorCurrency,
    pub dispatched_g: u64,
    pub spoiled_g: u64,
    pub delivered_g: u64,
    pub dispatch_tick: u64,
    pub arrival_tick: u64,
}

/// Aggregated conservation and chain summary produced by `simulate_fine_days` or
/// `simulate_dormant_summary`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LogisticsSimulationSummary {
    pub days_simulated: u64,
    pub ore_produced_g: u64,
    pub tool_produced_g: u64,
    pub crop_produced_g: u64,
    pub flour_milled_g: u64,
    pub bread_baked_units: u64,
    pub market_sold_units: u64,
    pub remaining_stock_units: u64,
    pub total_spoilage_g: u64,
    pub buyer_wallet_minor: MinorCurrency,
    pub seller_wallet_minor: MinorCurrency,
    pub tax_vault_minor: MinorCurrency,
    pub freight_vault_minor: MinorCurrency,
    pub total_system_cash_minor: MinorCurrency,
    pub cash_conserved: bool,
    pub final_bread_price_minor: MinorCurrency,
    pub active_mill_route_id: String,
    pub dispatches_count: usize,
}

/// Deterministic production, caravan logistics, and market settlement network.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LogisticsNetwork {
    pub ticks_per_day: u64,
    pub fine_steps_per_day: u64,
    pub current_tick: u64,
    pub sluice_open: bool,
    pub routes: BTreeMap<String, CaravanRoute>,
    pub stage_inventory_g: BTreeMap<SupplyStage, u64>,
    pub buyer_wallet_minor: MinorCurrency,
    pub seller_wallet_minor: MinorCurrency,
    pub tax_vault_minor: MinorCurrency,
    pub freight_vault_minor: MinorCurrency,
    pub initial_system_cash_minor: MinorCurrency,
    pub total_spoilage_g: u64,
    pub daily_ore_g: u64,
    pub bread_unit_g: u64,
    pub daily_demand_units: u64,
    pub market_offer: MarketOffer,
    pub dispatch_log: Vec<CaravanDispatch>,
}

impl Default for LogisticsNetwork {
    fn default() -> Self {
        let mut routes = BTreeMap::new();
        routes.insert(
            "route_river_mill".to_string(),
            CaravanRoute {
                route_id: "route_river_mill".to_string(),
                from_node: "mill_river".to_string(),
                to_node: "bakery_hearth".to_string(),
                stage: SupplyStage::Milling,
                active: true,
                priority: 1,
                transit_ticks: 4_000,
                payload_cap_g: 2_400,
                spoilage_bps: 200,
                crew_wage_minor: 40,
            },
        );
        routes.insert(
            "route_wind_mill".to_string(),
            CaravanRoute {
                route_id: "route_wind_mill".to_string(),
                from_node: "mill_ridge_wind".to_string(),
                to_node: "bakery_hearth".to_string(),
                stage: SupplyStage::Milling,
                active: true,
                priority: 2,
                transit_ticks: 6_000,
                payload_cap_g: 1_500,
                spoilage_bps: 500,
                crew_wage_minor: 75,
            },
        );

        let mut stage_inventory_g = BTreeMap::new();
        for stage in PRODUCTION_CHAIN {
            stage_inventory_g.insert(stage, 0);
        }

        let buyer_wallet_minor = 100_000;
        let seller_wallet_minor = 10_000;
        let initial_system_cash_minor = buyer_wallet_minor + seller_wallet_minor;

        let market_offer = MarketOffer::new(
            "offer_bread_loaf",
            "bread_loaf",
            "bakery_hearth",
            100,
            50,
            300,
            0,
            600,
            500,
            5,
            1_000,
        );

        Self {
            ticks_per_day: LOGISTICS_TICKS_PER_DAY,
            fine_steps_per_day: LOGISTICS_FINE_STEPS_PER_DAY,
            current_tick: 0,
            sluice_open: true,
            routes,
            stage_inventory_g,
            buyer_wallet_minor,
            seller_wallet_minor,
            tax_vault_minor: 0,
            freight_vault_minor: 0,
            initial_system_cash_minor,
            total_spoilage_g: 0,
            daily_ore_g: 2_400,
            bread_unit_g: 100,
            daily_demand_units: 20,
            market_offer,
            dispatch_log: Vec::new(),
        }
    }
}

impl LogisticsNetwork {
    /// Create a default logistics network with primary river mill and alternate wind mill.
    pub fn new() -> Self {
        Self::default()
    }

    /// Halt or reopen the river sluice gate. Closing the sluice cuts the primary river mill
    /// route, forcing caravan dispatch to reroute to the alternate mill/supplier.
    pub fn set_sluice_open(&mut self, open: bool) {
        self.sluice_open = open;
        if let Some(primary) = self.routes.get_mut("route_river_mill") {
            primary.active = open;
        }
    }

    /// Select the highest-priority (lowest `priority` number) active route for `stage`.
    pub fn select_active_route(&self, stage: SupplyStage) -> Option<CaravanRoute> {
        self.routes
            .values()
            .filter(|r| r.stage == stage && r.active)
            .min_by(|a, b| a.priority.cmp(&b.priority).then_with(|| a.route_id.cmp(&b.route_id)))
            .cloned()
    }

    /// Total minor-unit cash across buyer, seller, tax vault, and freight vault.
    pub fn total_system_cash_minor(&self) -> MinorCurrency {
        self.buyer_wallet_minor
            .saturating_add(self.seller_wallet_minor)
            .saturating_add(self.tax_vault_minor)
            .saturating_add(self.freight_vault_minor)
    }

    /// Returns `true` iff total system cash equals `initial_system_cash_minor`.
    pub fn is_cash_conserved(&self) -> bool {
        self.total_system_cash_minor() == self.initial_system_cash_minor
    }

    /// Advance upstream production (`Ore -> Tool -> Crop`) by `ore_g` grams.
    fn step_upstream_production(&mut self, ore_g: u64) -> (u64, u64, u64) {
        let ore_slot = self.stage_inventory_g.entry(SupplyStage::Ore).or_insert(0);
        *ore_slot = ore_slot.saturating_add(ore_g);
        let ore_for_tool = *ore_slot;
        *ore_slot = 0;

        let tool_slot = self.stage_inventory_g.entry(SupplyStage::Tool).or_insert(0);
        *tool_slot = tool_slot.saturating_add(ore_for_tool);
        let tool_for_crop = *tool_slot;
        *tool_slot = 0;

        let crop_slot = self.stage_inventory_g.entry(SupplyStage::Crop).or_insert(0);
        *crop_slot = crop_slot.saturating_add(tool_for_crop);

        (ore_g, ore_for_tool, tool_for_crop)
    }

    /// Execute the day-boundary caravan dispatch (`Crop -> Milling -> Baking -> Market`),
    /// settle daily market sales at previous-cycle prices, and close the trading cycle.
    fn execute_day_boundary_settlement(&mut self) -> (u64, u64, u64, String) {
        let route_opt = self.select_active_route(SupplyStage::Milling);
        let mut flour_milled_g = 0u64;
        let mut active_route_id = String::from("none");

        if let Some(route) = route_opt {
            active_route_id = route.route_id.clone();
            let crop_avail = self
                .stage_inventory_g
                .get(&SupplyStage::Crop)
                .copied()
                .unwrap_or(0);
            let dispatched_g = crop_avail.min(route.payload_cap_g);
            if let Some(crop_slot) = self.stage_inventory_g.get_mut(&SupplyStage::Crop) {
                *crop_slot = crop_slot.saturating_sub(dispatched_g);
            }

            let spoiled_g = compute_spoilage_g(dispatched_g, route.spoilage_bps);
            let delivered_g = dispatched_g.saturating_sub(spoiled_g);
            self.total_spoilage_g = self.total_spoilage_g.saturating_add(spoiled_g);

            // Conserved caravan crew wage payment from seller to freight vault.
            let wage = route.crew_wage_minor.max(0);
            if self.seller_wallet_minor >= wage {
                self.seller_wallet_minor = self.seller_wallet_minor.saturating_sub(wage);
                self.freight_vault_minor = self.freight_vault_minor.saturating_add(wage);
            }

            let milling_slot = self.stage_inventory_g.entry(SupplyStage::Milling).or_insert(0);
            *milling_slot = milling_slot.saturating_add(delivered_g);
            let milled = *milling_slot;
            *milling_slot = 0;
            flour_milled_g = milled;

            let baking_slot = self.stage_inventory_g.entry(SupplyStage::Baking).or_insert(0);
            *baking_slot = baking_slot.saturating_add(milled);

            let dispatch = CaravanDispatch {
                transit_ticks: route.transit_ticks,
                payload_cap_g: route.payload_cap_g,
                spoilage_bps: route.spoilage_bps,
                crew_wage_minor: wage,
                route,
                dispatched_g,
                spoiled_g,
                delivered_g,
                dispatch_tick: self.current_tick,
                arrival_tick: self.current_tick.saturating_add(0),
            };
            let mut finalized = dispatch;
            finalized.arrival_tick = finalized
                .dispatch_tick
                .saturating_add(finalized.transit_ticks);
            self.dispatch_log.push(finalized);
        }

        // Baking converts flour into discrete bread loaves and delivers them to Market.
        let unit_g = self.bread_unit_g.max(1);
        let baking_avail = self
            .stage_inventory_g
            .get(&SupplyStage::Baking)
            .copied()
            .unwrap_or(0);
        let baked_units = baking_avail / unit_g;
        let used_flour_g = baked_units.saturating_mul(unit_g);
        if let Some(baking_slot) = self.stage_inventory_g.get_mut(&SupplyStage::Baking) {
            *baking_slot = baking_slot.saturating_sub(used_flour_g);
        }
        if baked_units > 0 {
            self.market_offer.restock(baked_units);
        }

        // Settle daily market demand using previous-cycle quote pricing.
        let sell_units = self.market_offer.stock.min(self.daily_demand_units);
        let mut sold_units = 0u64;
        if sell_units > 0 {
            let q = quote_qty(&self.market_offer, "town_buyers", sell_units, self.current_tick);
            if accept_quote_on_offer(
                &mut self.market_offer,
                &q,
                self.current_tick,
                &mut self.buyer_wallet_minor,
                &mut self.seller_wallet_minor,
                &mut self.tax_vault_minor,
                &mut self.freight_vault_minor,
            )
            .is_ok()
            {
                sold_units = sell_units;
            }
        }
        // Record any unmet demand so shortages lift the NEXT cycle's price.
        let unmet_demand = self.daily_demand_units.saturating_sub(sold_units);
        if unmet_demand > 0 {
            self.market_offer.record_current_cycle_demand(unmet_demand);
        }

        // Close the trading cycle; next cycle's price now reflects today's supply/demand.
        self.market_offer.close_trading_cycle(0);

        (flour_milled_g, baked_units, sold_units, active_route_id)
    }

    /// Simulate `days` using fine-grained sub-day ticks (`fine_steps_per_day` steps per day).
    pub fn simulate_fine_days(&mut self, days: u64) -> LogisticsSimulationSummary {
        let steps = self.fine_steps_per_day.max(1);
        let step_ticks = (self.ticks_per_day / steps).max(1);
        let per_step_ore = self.daily_ore_g / steps;
        let rem_ore = self.daily_ore_g % steps;

        let mut ore_total = 0u64;
        let mut tool_total = 0u64;
        let mut crop_total = 0u64;
        let mut flour_total = 0u64;
        let mut baked_total = 0u64;
        let mut sold_total = 0u64;
        let mut last_route_id = String::from("none");

        for _day in 0..days {
            for s in 0..steps {
                let extra = if s + 1 == steps { rem_ore } else { 0 };
                let (o, t, c) = self.step_upstream_production(per_step_ore.saturating_add(extra));
                ore_total = ore_total.saturating_add(o);
                tool_total = tool_total.saturating_add(t);
                crop_total = crop_total.saturating_add(c);
                self.current_tick = self.current_tick.saturating_add(step_ticks);
            }
            let (fl, bk, sl, rid) = self.execute_day_boundary_settlement();
            flour_total = flour_total.saturating_add(fl);
            baked_total = baked_total.saturating_add(bk);
            sold_total = sold_total.saturating_add(sl);
            last_route_id = rid;
        }

        self.build_summary(
            days,
            ore_total,
            tool_total,
            crop_total,
            flour_total,
            baked_total,
            sold_total,
            last_route_id,
        )
    }

    /// Simulate `days` using dormant daily summary aggregation (skipping fine sub-day ticks
    /// while preserving exact day-boundary inventory, cash, tax, freight, and spoilage totals).
    pub fn simulate_dormant_summary(&mut self, days: u64) -> LogisticsSimulationSummary {
        let mut ore_total = 0u64;
        let mut tool_total = 0u64;
        let mut crop_total = 0u64;
        let mut flour_total = 0u64;
        let mut baked_total = 0u64;
        let mut sold_total = 0u64;
        let mut last_route_id = String::from("none");

        for _day in 0..days {
            let (o, t, c) = self.step_upstream_production(self.daily_ore_g);
            ore_total = ore_total.saturating_add(o);
            tool_total = tool_total.saturating_add(t);
            crop_total = crop_total.saturating_add(c);
            self.current_tick = self.current_tick.saturating_add(self.ticks_per_day);

            let (fl, bk, sl, rid) = self.execute_day_boundary_settlement();
            flour_total = flour_total.saturating_add(fl);
            baked_total = baked_total.saturating_add(bk);
            sold_total = sold_total.saturating_add(sl);
            last_route_id = rid;
        }

        self.build_summary(
            days,
            ore_total,
            tool_total,
            crop_total,
            flour_total,
            baked_total,
            sold_total,
            last_route_id,
        )
    }

    #[allow(clippy::too_many_arguments)]
    fn build_summary(
        &self,
        days: u64,
        ore_produced_g: u64,
        tool_produced_g: u64,
        crop_produced_g: u64,
        flour_milled_g: u64,
        bread_baked_units: u64,
        market_sold_units: u64,
        active_mill_route_id: String,
    ) -> LogisticsSimulationSummary {
        LogisticsSimulationSummary {
            days_simulated: days,
            ore_produced_g,
            tool_produced_g,
            crop_produced_g,
            flour_milled_g,
            bread_baked_units,
            market_sold_units,
            remaining_stock_units: self.market_offer.stock,
            total_spoilage_g: self.total_spoilage_g,
            buyer_wallet_minor: self.buyer_wallet_minor,
            seller_wallet_minor: self.seller_wallet_minor,
            tax_vault_minor: self.tax_vault_minor,
            freight_vault_minor: self.freight_vault_minor,
            total_system_cash_minor: self.total_system_cash_minor(),
            cash_conserved: self.is_cash_conserved(),
            final_bread_price_minor: self.market_offer.prev_cycle_unit_price(),
            active_mill_route_id,
            dispatches_count: self.dispatch_log.len(),
        }
    }
}
