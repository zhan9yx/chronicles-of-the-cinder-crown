//! Acceptance test suite for M3 Wave 303 Seat 303B:
//! Supply-Demand Market Quotes, Integer Minor-Unit Economy & Caravan Logistics.

use seed_core::INSTALLED_TICKETS;
use seed_core::economy::{
    DEFAULT_MARKET_REGION_ID, EconomyWorld, MinorEconomyLedger, MinorSettlement, compute_bps_minor,
    compute_spoilage_g,
};
use seed_core::logistics::{LogisticsNetwork, PRODUCTION_CHAIN, SupplyStage};
use seed_core::market::{
    MarketBook, MarketError, MarketOffer, accept_quote_on_offer, quote, quote_qty,
    round_trip_net_profit_minor,
};

#[test]
fn ticket_303b_is_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"303B"),
        "build.rs must auto-register 303B when market.rs and logistics.rs exist"
    );
}

#[test]
fn existing_economy_api_preserved_and_minor_ledger_conserves_cash() {
    // Verify existing M1/M2 EconomyWorld API remains 100% intact
    let mut world = EconomyWorld::default();
    let q = world
        .quote_for_buyer(DEFAULT_MARKET_REGION_ID, "npc_smith", "quench_salt", 2, 0.5)
        .expect("existing quote_for_buyer must still work");
    let mut buyer_copper = 500u64;
    let receipt = world
        .execute_trade(&q, &mut buyer_copper)
        .expect("existing execute_trade must still work");
    assert_eq!(receipt.quantity, 2);
    assert!(!receipt.already_applied);

    // Verify integer minor-unit bucketed ledger conservation
    let mut ledger = MinorEconomyLedger::new();
    ledger.set_wallet_balance("buyer_a", 10_000);
    ledger.set_wallet_balance("seller_a", 2_000);
    let initial_cash = ledger.total_system_cash();

    let tax = compute_bps_minor(1_000, 500); // 50
    let freight = 25;
    let spoilage = compute_spoilage_g(2_000, 250); // 50g
    let settlement =
        MinorSettlement::for_trade(1_000, tax, freight, spoilage).expect("valid trade settlement");
    assert!(settlement.is_cash_conserved());
    assert_eq!(settlement.cash_conservation_sum(), 0);
    assert_eq!(settlement.buyer_delta, -1_075);
    assert_eq!(settlement.seller_delta, 1_000);
    assert_eq!(settlement.tax_delta, 50);
    assert_eq!(settlement.freight_delta, 25);
    assert_eq!(settlement.spoilage_g, 50);

    ledger
        .apply_settlement("buyer_a", "seller_a", settlement)
        .expect("settlement applies cleanly");
    assert_eq!(ledger.wallet_balance("buyer_a"), 8_925);
    assert_eq!(ledger.wallet_balance("seller_a"), 3_000);
    assert_eq!(ledger.tax_bucket_minor, 50);
    assert_eq!(ledger.freight_bucket_minor, 25);
    assert_eq!(ledger.spoilage_bucket_g, 50);
    assert_eq!(ledger.total_system_cash(), initial_cash);
}

#[test]
fn last_item_two_buyer_race_rejects_second_buyer_atomically() {
    let mut book = MarketBook::new();
    book.register_offer(MarketOffer::new(
        "offer_relic_whetstone",
        "masterwork_whetstone",
        "merchant_vance",
        200,
        100,
        500,
        1, // last item!
        600,
        500, // 5% tax = 10
        15,  // freight = 15
        1_000,
    ));

    let q1 = book
        .quote_offer("offer_relic_whetstone", "buyer_1", 1, 100)
        .expect("quote for buyer 1");
    let q2 = book
        .quote_offer("offer_relic_whetstone", "buyer_2", 1, 100)
        .expect("quote for buyer 2");
    assert_eq!(q1.stock_rev, 1);
    assert_eq!(q2.stock_rev, 1);

    let mut buyer1_wallet = 1_000;
    let mut buyer2_wallet = 1_000;
    let mut seller_wallet = 500;
    let mut tax_vault = 0;

    let acc1 = book
        .accept_quote(&q1, 150, &mut buyer1_wallet, &mut seller_wallet, &mut tax_vault)
        .expect("first buyer wins last item");
    assert_eq!(acc1.new_stock_rev, 2);
    assert!(acc1.settlement.is_cash_conserved());
    assert_eq!(buyer1_wallet, 1_000 - 225);
    assert_eq!(seller_wallet, 700);
    assert_eq!(tax_vault, 10);
    assert_eq!(book.freight_vault_minor, 15);

    // Second buyer fails on stock_rev mismatch without mutating any wallet or vault
    let err2 = book
        .accept_quote(&q2, 150, &mut buyer2_wallet, &mut seller_wallet, &mut tax_vault)
        .expect_err("second buyer must be rejected");
    assert_eq!(
        err2,
        MarketError::StockRevisionMismatch {
            offer_id: "offer_relic_whetstone".to_string(),
            expected: 2,
            actual: 1,
        }
    );
    assert_eq!(buyer2_wallet, 1_000);
    assert_eq!(seller_wallet, 700);
    assert_eq!(tax_vault, 10);

    // Even if a fresh quote is forged with stock_rev=2, insufficient stock rejects cleanly
    let mut q3 = q2.clone();
    q3.stock_rev = 2;
    let err3 = book
        .accept_quote(&q3, 150, &mut buyer2_wallet, &mut seller_wallet, &mut tax_vault)
        .expect_err("zero stock must reject");
    assert_eq!(
        err3,
        MarketError::InsufficientStock {
            offer_id: "offer_relic_whetstone".to_string(),
            available: 0,
            requested: 1,
        }
    );
    assert_eq!(buyer2_wallet, 1_000);
}

#[test]
fn expired_quote_is_rejected_without_mutation() {
    let mut offer = MarketOffer::new(
        "offer_salt",
        "quench_salt",
        "merchant_mara",
        100,
        50,
        250,
        10,
        300, // TTL = 300 ticks
        500,
        10,
        800,
    );
    let q = quote(&offer, "buyer_late", 1_000);
    assert_eq!(q.expiry_tick, 1_300);

    let mut buyer_wallet = 5_000;
    let mut seller_wallet = 1_000;
    let mut tax_vault = 0;
    let mut freight_vault = 0;

    let err = accept_quote_on_offer(
        &mut offer,
        &q,
        1_301, // past expiry
        &mut buyer_wallet,
        &mut seller_wallet,
        &mut tax_vault,
        &mut freight_vault,
    )
    .expect_err("expired quote must fail");

    assert_eq!(
        err,
        MarketError::QuoteExpired {
            quote_id: q.id.clone(),
            expiry_tick: 1_300,
            now_tick: 1_301,
        }
    );
    assert_eq!(offer.stock, 10);
    assert_eq!(offer.stock_rev, 1);
    assert_eq!(buyer_wallet, 5_000);
    assert_eq!(seller_wallet, 1_000);
    assert_eq!(tax_vault, 0);
    assert_eq!(freight_vault, 0);
}

#[test]
fn previous_cycle_pricing_never_moves_from_current_cycle_orders() {
    let mut offer = MarketOffer::new(
        "offer_ingot",
        "iron_ingot",
        "forge_guild",
        100,
        60,
        220,
        20,
        500,
        500,
        10,
        1_000,
    );
    let q_before = quote(&offer, "buyer_a", 10);
    assert_eq!(q_before.price_minor, 100);

    let mut buyer_wallet = 50_000;
    let mut seller_wallet = 10_000;
    let mut tax_vault = 0;
    let mut freight_vault = 0;

    // Place heavy current-cycle orders (18 of 20 units)
    let big_q = quote_qty(&offer, "buyer_whale", 18, 20);
    assert_eq!(big_q.price_minor, 100);
    accept_quote_on_offer(
        &mut offer,
        &big_q,
        20,
        &mut buyer_wallet,
        &mut seller_wallet,
        &mut tax_vault,
        &mut freight_vault,
    )
    .expect("whale order succeeds");

    // Additional demand recorded in same cycle must STILL NOT move current-cycle quote!
    offer.record_current_cycle_demand(30);
    let q_same_cycle = quote(&offer, "buyer_b", 25);
    assert_eq!(
        q_same_cycle.price_minor, q_before.price_minor,
        "orders placed during current cycle must NEVER determine their own quote"
    );

    // Only after closing the trading cycle does the next cycle's price reflect the shortage
    let next_price = offer.close_trading_cycle(10);
    assert!(
        next_price > q_before.price_minor,
        "next cycle price ({next_price}) must rise after excess demand"
    );
    assert!(next_price >= offer.min_price_minor && next_price <= offer.max_price_minor);
    let q_next_cycle = quote(&offer, "buyer_c", 1_000);
    assert_eq!(q_next_cycle.price_minor, next_price);
}

#[test]
fn wash_trade_round_trip_yields_non_positive_profit_and_conserves_cash() {
    let mut book = MarketBook::new();
    book.register_offer(MarketOffer::new(
        "offer_flour",
        "milled_flour",
        "mill_guild",
        120,
        60,
        260,
        50,
        500,
        500, // 5% tax
        5,   // 5 minor freight/unit
        800, // 8% buyback spread
    ));

    let offer_ref = book.get_offer("offer_flour").expect("offer exists");
    let probe_profit = round_trip_net_profit_minor(offer_ref, 5, 100);
    assert!(
        probe_profit <= 0,
        "buy-then-resell round-trip profit must be <= 0, got {probe_profit}"
    );

    let mut trader_wallet = 10_000;
    let mut merchant_wallet = 10_000;
    let mut tax_vault = 0;
    let initial_cash = trader_wallet + merchant_wallet + tax_vault + book.freight_vault_minor;

    let buy_q = book
        .quote_offer("offer_flour", "trader_wash", 5, 100)
        .expect("buy quote");
    let buy_acc = book
        .accept_quote(
            &buy_q,
            100,
            &mut trader_wallet,
            &mut merchant_wallet,
            &mut tax_vault,
        )
        .expect("buy succeeds");
    assert!(buy_acc.settlement.is_cash_conserved());

    let resell_settlement = book
        .resell_to_market(
            "offer_flour",
            5,
            100,
            &mut trader_wallet,
            &mut merchant_wallet,
            &mut tax_vault,
        )
        .expect("resell succeeds");
    assert!(resell_settlement.is_cash_conserved());

    let net_trader_delta = trader_wallet - 10_000;
    assert_eq!(net_trader_delta, probe_profit);
    assert!(
        net_trader_delta <= 0,
        "wash trade must never generate positive profit"
    );
    assert_eq!(
        trader_wallet + merchant_wallet + tax_vault + book.freight_vault_minor,
        initial_cash,
        "total system cash must remain strictly conserved across buy + resell"
    );
}

#[test]
fn sluice_halt_causes_grain_shortage_next_cycle_price_rise_and_caravan_reroute() {
    assert_eq!(
        PRODUCTION_CHAIN,
        [
            SupplyStage::Ore,
            SupplyStage::Tool,
            SupplyStage::Crop,
            SupplyStage::Milling,
            SupplyStage::Baking,
            SupplyStage::Market,
        ]
    );

    let mut net = LogisticsNetwork::new();
    // Day 1: sluice open, primary river mill active
    let day1 = net.simulate_fine_days(1);
    assert_eq!(day1.active_mill_route_id, "route_river_mill");
    assert!(day1.cash_conserved);
    let price_after_normal_day = day1.final_bread_price_minor;

    // Halt sluice gate -> primary river mill shuts down, caravan reroutes to wind mill
    net.set_sluice_open(false);
    let day2 = net.simulate_fine_days(1);
    assert_eq!(
        day2.active_mill_route_id, "route_wind_mill",
        "caravan must reroute to alternate mill when sluice halts primary mill"
    );
    assert!(
        day2.bread_baked_units < net.daily_demand_units,
        "alternate mill capacity must create downstream grain/bread shortage"
    );
    assert!(
        day2.final_bread_price_minor > price_after_normal_day,
        "next-cycle market price ({}) must rise above pre-halt price ({})",
        day2.final_bread_price_minor,
        price_after_normal_day
    );
    assert!(day2.cash_conserved);
}

#[test]
fn seven_day_fine_step_matches_dormant_summary_with_exact_conservation() {
    let mut fine_net = LogisticsNetwork::new();
    let mut dormant_net = LogisticsNetwork::new();

    let fine_report = fine_net.simulate_fine_days(7);
    let dormant_report = dormant_net.simulate_dormant_summary(7);

    assert_eq!(fine_report, dormant_report);
    assert_eq!(fine_net.stage_inventory_g, dormant_net.stage_inventory_g);
    assert_eq!(fine_net.current_tick, dormant_net.current_tick);
    assert!(fine_report.cash_conserved);
    assert_eq!(fine_report.days_simulated, 7);
    assert!(fine_report.tax_vault_minor > 0);
    assert!(fine_report.freight_vault_minor > 0);
    assert!(fine_report.total_spoilage_g > 0);
    assert_eq!(fine_report.dispatches_count, 7);

    // Also verify 7-day consistency under sluice halt (rerouted wind mill)
    let mut fine_halt = LogisticsNetwork::new();
    let mut dormant_halt = LogisticsNetwork::new();
    fine_halt.set_sluice_open(false);
    dormant_halt.set_sluice_open(false);

    let fine_halt_report = fine_halt.simulate_fine_days(7);
    let dormant_halt_report = dormant_halt.simulate_dormant_summary(7);

    assert_eq!(fine_halt_report, dormant_halt_report);
    assert!(fine_halt_report.cash_conserved);
    assert_eq!(fine_halt_report.active_mill_route_id, "route_wind_mill");
    assert!(
        fine_halt_report.final_bread_price_minor > fine_report.final_bread_price_minor,
        "sustained sluice halt must yield higher bread price than normal river mill"
    );
}
