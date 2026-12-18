//! Acceptance test suite for M3 Wave 307 Seat 307B:
//! World Life (`schedule_work`), Estate (Shop Leasing, Camps, Merchant Guilds, Tax Invoices),
//! Harvest (Traceable Lots with Ownership/Shelf-Life/Temperature/Source/Custodian), and
//! Trade Routes (208B Buoyancy + 302A Real Helm Seat Lease).
//!
//! Covers all Blueprint §3.4 `307B` invariants and counterexamples:
//! - 216A actual power delivery events vs fake waterwheel animation angle.
//! - End-to-end farm-to-table order with tax invoice, failed material swap, and bad-weather delay.
//! - Once-only offline settlement across harvest, worksite, voyage, and estate/rent.
//! - Employed worker death requires explicit reassignment before work/harvest/voyage/shop resumes.

use seed_core::atomic::AtomicPortKind;
use seed_core::economy::MinorEconomyLedger;
use seed_core::estate::{
    CampSite, EstateError, EstateLedger, FarmToTableTrace, MerchantGuild, ShopLease,
};
use seed_core::harvest::{
    HarvestError, HarvestKind, HarvestLedger, HarvestNode, LotSpoilageReason, TrackedLot,
    WeatherCondition,
};
use seed_core::leases::{LeaseRejectReason, LeaseTable};
use seed_core::rigid_exchange::{
    FluidSampleField, RigidShape, RigidTransform, RigidVelocity, WaterwheelStepReport,
};
use seed_core::trade_routes::{
    HelmSeatBinding, TradeRoute, TradeRouteError, TradeRouteLedger, VesselSpec,
    evaluate_vessel_buoyancy,
};
use seed_core::world_life::{
    CrewMember, CrewMemberStatus, CrewRoster, OfflineWorkLedger, PowerDeliveryEvent, Worksite,
    WorksiteKind, WorldLifeError, schedule_work, schedule_work_with_substitution,
};
use seed_core::{INSTALLED_TICKETS, REGISTERED_CORE_MODULES};

#[test]
fn ticket_307b_is_auto_registered_by_build_rs() {
    assert!(
        INSTALLED_TICKETS.contains(&"307B"),
        "build.rs must auto-register 307B when world_life, estate, harvest, and trade_routes exist"
    );
    assert!(REGISTERED_CORE_MODULES.contains(&("world_life", "307B")));
    assert!(REGISTERED_CORE_MODULES.contains(&("estate", "307B")));
    assert!(REGISTERED_CORE_MODULES.contains(&("harvest", "307B")));
    assert!(REGISTERED_CORE_MODULES.contains(&("trade_routes", "307B")));
}

#[test]
fn production_uses_actual_216a_power_delivery_not_waterwheel_animation_angle() {
    let mut mill = Worksite {
        worksite_id: "mill_cinder_river".to_string(),
        kind: WorksiteKind::Cooking,
        region_id: "region_river_vale".to_string(),
        owner_id: "guild_miller_01".to_string(),
        expected_input_item_id: "wheat_grain".to_string(),
        required_input_qty: 10,
        output_item_id: "milled_flour".to_string(),
        output_qty: 8,
        output_unit_weight_g: 500,
        output_shelf_life_ticks: 24_000,
        output_temp_c_tenths: 180,
        output_min_safe_temp_c_tenths: 50,
        output_max_safe_temp_c_tenths: 300,
        required_power_j: 400,
        base_duration_ticks: 120,
        bad_weather_delay_ticks: 60,
        completed_orders: 0,
        rev: 1,
    };
    let mut crew = CrewRoster::new(vec![CrewMember::active("npc_miller_ada", "miller")]);
    let mut grain_lot = TrackedLot::new(
        "lot_wheat_01",
        "wheat_grain",
        20,
        500,
        "farm_river_01",
        48_000,
        1_000,
        160,
        20,
        320,
        "plot_river_wheat_01",
        "npc_miller_ada",
    );
    let calm = WeatherCondition::calm(180);

    // Counterexample: visual wheel spins 720 degrees, but real delivered_work_j == 0.
    let fake_spin = vec![PowerDeliveryEvent {
        event_id: "pwr_fake_01".to_string(),
        source_id: "waterwheel_01".to_string(),
        tick: 1_100,
        delivered_work_j: 0,
        visual_wheel_angle_deg: 720,
    }];
    let err = schedule_work(
        &mut mill,
        &mut crew,
        &mut grain_lot,
        "ord_mill_fake",
        &fake_spin,
        &calm,
        1_100,
    );
    assert!(matches!(
        err,
        Err(WorldLifeError::InsufficientPower {
            required_j: 400,
            delivered_j: 0,
            ..
        })
    ));
    // Failed call must not consume input grain or bump completed_orders.
    assert_eq!(grain_lot.qty, 20);
    assert_eq!(mill.completed_orders, 0);

    // Real 216A/208B WaterwheelStepReport delivering 450 J of actual load work succeeds.
    let real_report = WaterwheelStepReport {
        omega_rad_s: 2.5,
        angle_delta_rad: 0.25,
        fluid_torque_nm: 180.0,
        reaction_torque_nm: -180.0,
        body_impulse_ns: [0.0, 0.0, 0.0],
        fluid_reaction_impulse_ns: [0.0, 0.0, 0.0],
        mechanical_power_watts: 450.0,
        load_work_delta_j: 450.0,
        hydraulic_energy_delta_j: 500.0,
        net_extracted_work_j: 450.0,
        available_hydraulic_energy_j: 500.0,
    };
    let real_power = vec![PowerDeliveryEvent::from_waterwheel_report(
        "pwr_real_01",
        "waterwheel_01",
        1_120,
        &real_report,
    )];
    let receipt = match schedule_work(
        &mut mill,
        &mut crew,
        &mut grain_lot,
        "ord_mill_real",
        &real_power,
        &calm,
        1_120,
    ) {
        Ok(r) => r,
        Err(e) => panic!("real 216A power delivery should succeed: {e}"),
    };
    assert_eq!(receipt.power_consumed_j, 400);
    assert_eq!(receipt.output_lot.qty, 8);
    assert_eq!(grain_lot.qty, 10);
    assert_eq!(mill.completed_orders, 1);
}

#[test]
fn farm_to_table_single_order_with_tax_failed_swap_weather_delay_buoyancy_and_helm() {
    let storm = WeatherCondition {
        wind_speed_mps_tenths: 180,
        rain_flux_mm_h_tenths: 140,
        snow_flux_mm_h_tenths: 0,
        temperature_c_tenths: 140,
    };
    assert!(storm.is_stormy());

    // 1. Field harvest with bad-weather delay.
    let mut harvest_ledger = HarvestLedger::new();
    let mut wheat_field = HarvestNode {
        node_id: "field_sunridge_01".to_string(),
        kind: HarvestKind::Farming,
        region_id: "region_sunridge".to_string(),
        item_id: "sun_wheat".to_string(),
        unit_weight_g: 1_000,
        base_yield: 20,
        stock_remaining: 100,
        shelf_life_ticks: 20_000,
        base_temp_c_tenths: 160,
        min_safe_temp_c_tenths: 20,
        max_safe_temp_c_tenths: 320,
        bad_weather_delay_ticks: 200,
        owner_id: "estate_sunridge".to_string(),
    };
    let harvest_receipt = match harvest_ledger.execute_harvest(
        "order_f2t_01",
        &mut wheat_field,
        "npc_farmer_bren",
        true,
        20,
        &storm,
        1_000,
        false,
    ) {
        Ok(r) => r,
        Err(e) => panic!("harvest failed: {e}"),
    };
    assert!(harvest_receipt.weather_delay_ticks > 0);
    assert_eq!(harvest_receipt.lot.owner_id, "estate_sunridge");
    assert_eq!(harvest_receipt.lot.custodian_id, "npc_farmer_bren");
    assert_eq!(harvest_receipt.lot.source_id, "field_sunridge_01");

    // 2. Kitchen cooking with failed material swap (spoiled/overheated primary lot -> fresh swap).
    let mut spoiled_wheat = TrackedLot::new(
        "lot_wheat_spoiled",
        "sun_wheat",
        20,
        1_000,
        "estate_sunridge",
        10_000,
        1_000,
        450, // 45.0 C > max_safe 32.0 C -> spoiled!
        20,
        320,
        "field_sunridge_01",
        "npc_farmer_bren",
    );
    let mut fresh_wheat = harvest_receipt.lot.clone();
    let mut kitchen = Worksite {
        worksite_id: "kitchen_harbor_hearth".to_string(),
        kind: WorksiteKind::Cooking,
        region_id: "region_sunridge".to_string(),
        owner_id: "estate_sunridge".to_string(),
        expected_input_item_id: "sun_wheat".to_string(),
        required_input_qty: 10,
        output_item_id: "hearth_bread".to_string(),
        output_qty: 10,
        output_unit_weight_g: 800,
        output_shelf_life_ticks: 18_000,
        output_temp_c_tenths: 220,
        output_min_safe_temp_c_tenths: 50,
        output_max_safe_temp_c_tenths: 400,
        required_power_j: 200,
        base_duration_ticks: 150,
        bad_weather_delay_ticks: 50,
        completed_orders: 0,
        rev: 1,
    };
    let mut kitchen_crew = CrewRoster::new(vec![CrewMember::active("npc_cook_mara", "cook")]);
    let oven_power = vec![PowerDeliveryEvent {
        event_id: "pwr_hearth_01".to_string(),
        source_id: "hearth_bellows_01".to_string(),
        tick: harvest_receipt.completed_tick,
        delivered_work_j: 250,
        visual_wheel_angle_deg: 0,
    }];
    let (cook_receipt, swap_record) = match schedule_work_with_substitution(
        &mut kitchen,
        &mut kitchen_crew,
        &mut spoiled_wheat,
        &mut fresh_wheat,
        "order_f2t_01_cook",
        &oven_power,
        &storm,
        harvest_receipt.completed_tick,
    ) {
        Ok(res) => res,
        Err(e) => panic!("cook with substitution failed: {e}"),
    };
    // Spoiled primary lot untouched; swap recorded; fresh lot consumed.
    assert_eq!(spoiled_wheat.qty, 20);
    assert_eq!(fresh_wheat.qty, 10);
    let swap = match swap_record {
        Some(s) => s,
        None => panic!("expected MaterialSwapRecord for overheated primary lot"),
    };
    assert_eq!(swap.failed_lot_id, "lot_wheat_spoiled");
    assert_eq!(swap.failure_reason, LotSpoilageReason::TemperatureTooHigh);
    assert_eq!(
        cook_receipt.substituted_from_lot_id.as_deref(),
        Some("lot_wheat_spoiled")
    );

    // 3. Shipping route with 208B buoyancy and 302A real Helm seat lease + storm delay.
    let mut lease_table = LeaseTable::new();
    let helm_lease = match lease_table.reserve(
        "port_sloop_helm",
        "npc_capt_orin",
        1,
        cook_receipt.completed_tick + 5_000,
        cook_receipt.completed_tick,
    ) {
        Ok(l) => l,
        Err(e) => panic!("helm reserve failed: {e}"),
    };
    let vessel = VesselSpec {
        vessel_id: "vessel_cinder_sloop".to_string(),
        name: "Cinder Sloop".to_string(),
        // 4m x 2m x 2m hull = 16 m^3; half submerged = 8 m^3 => ~78,480 N buoyancy.
        hull_shape: RigidShape::Box {
            half_extents: [2.0, 1.0, 1.0],
        },
        hull_mass_kg: 3_000.0,
        max_cargo_g: 2_000_000,
        helm_port_id: "port_sloop_helm".to_string(),
        helm_port_kind: AtomicPortKind::Helm,
        helm_port_rev: 1,
    };
    let helm_binding = HelmSeatBinding {
        vessel_id: vessel.vessel_id.clone(),
        captain_id: "npc_capt_orin".to_string(),
        captain_status: CrewMemberStatus::Active,
        lease: helm_lease,
    };
    let route = TradeRoute {
        route_id: "route_sunridge_harbor".to_string(),
        origin_port: "port_sunridge".to_string(),
        destination_port: "port_cinder_gate".to_string(),
        guild_id: "guild_cinder_merchants".to_string(),
        base_transit_ticks: 600,
        bad_weather_delay_ticks: 300,
        freight_minor_per_unit: 15,
        base_spoilage_bps: 0,
        storm_extra_spoilage_bps: 1_000, // 10% storm spoilage on 10 loaves = 1 spoiled, 9 delivered
    };
    let transform = RigidTransform::from_position([0.0, 0.0, 0.0]);
    let velocity = RigidVelocity::ZERO;
    let fluid = FluidSampleField::still_water(0.0);

    // Verify 208B buoyancy counterexample: a tiny overloaded raft fails buoyancy check.
    let tiny_raft = VesselSpec {
        hull_shape: RigidShape::Box {
            half_extents: [0.2, 0.1, 0.2],
        },
        hull_mass_kg: 500.0,
        ..vessel.clone()
    };
    let bad_buoy = evaluate_vessel_buoyancy(&tiny_raft, 8_000, &transform, &velocity, &fluid, 0.05);
    assert!(!bad_buoy.seaworthy);

    // Verify non-Helm port counterexample is rejected.
    let bad_helm_vessel = VesselSpec {
        helm_port_kind: AtomicPortKind::Seat,
        ..vessel.clone()
    };
    let mut route_ledger = TradeRouteLedger::new();
    let mut bread_lot = cook_receipt.output_lot.clone();
    let bad_port_err = route_ledger.dispatch_voyage(
        "voy_bad_helm",
        &route,
        &bad_helm_vessel,
        &helm_binding,
        &mut lease_table,
        &mut bread_lot,
        &transform,
        &velocity,
        &fluid,
        &storm,
        cook_receipt.completed_tick,
        "npc_shopkeeper_talia",
        false,
    );
    assert!(matches!(
        bad_port_err,
        Err(TradeRouteError::InvalidHelmPort { .. })
    ));

    // Valid voyage succeeds with storm delay & deterministic spoilage.
    let voyage_receipt = match route_ledger.dispatch_voyage(
        "voy_f2t_01",
        &route,
        &vessel,
        &helm_binding,
        &mut lease_table,
        &mut bread_lot,
        &transform,
        &velocity,
        &fluid,
        &storm,
        cook_receipt.completed_tick,
        "npc_shopkeeper_talia",
        false,
    ) {
        Ok(r) => r,
        Err(e) => panic!("valid voyage failed: {e}"),
    };
    assert!(voyage_receipt.weather_delay_ticks > 0);
    assert_eq!(voyage_receipt.dispatched_qty, 10);
    assert_eq!(voyage_receipt.spoiled_qty, 1);
    assert_eq!(voyage_receipt.delivered_qty, 9);
    assert!(voyage_receipt.buoyancy_n_int > 50_000);

    // 4. Shop/dining table sale with tax invoice, guild fee, and exact minor-unit cash conservation.
    let shop_port_lease = match lease_table.reserve(
        "port_bakery_counter",
        "npc_shopkeeper_talia",
        1,
        voyage_receipt.arrival_tick + 5_000,
        voyage_receipt.arrival_tick,
    ) {
        Ok(l) => l,
        Err(e) => panic!("shop lease reserve failed: {e}"),
    };
    let shop = ShopLease {
        lease_id: "lease_bakery_01".to_string(),
        shop_id: "shop_cinder_bakery".to_string(),
        landlord_id: "polity_cinder_crown".to_string(),
        tenant_id: "npc_shopkeeper_talia".to_string(),
        tenant_status: CrewMemberStatus::Active,
        guild_id: Some("guild_cinder_merchants".to_string()),
        jurisdiction_id: "polity_cinder_crown".to_string(),
        port_id: "port_bakery_counter".to_string(),
        port_lease: shop_port_lease,
        port_rev: 1,
        rent_minor_per_cycle: 250,
        tax_bps: 800, // 8%
        active: true,
    };
    let mut guild = MerchantGuild::new("guild_cinder_merchants", "polity_cinder_crown", 200);
    guild.enroll_shop("shop_cinder_bakery");

    let mut economy = MinorEconomyLedger::new();
    economy.set_wallet_balance("player_diner", 5_000);
    economy.set_wallet_balance("npc_shopkeeper_talia", 1_000);
    let initial_cash = economy.total_system_cash();

    let mut estate_ledger = EstateLedger::new();
    let sale_receipt = match estate_ledger.settle_shop_sale(
        "order_f2t_01_sale",
        &shop,
        Some(&mut guild),
        &mut lease_table,
        &mut economy,
        &mut bread_lot,
        "player_diner",
        9,
        100,
        voyage_receipt.freight_minor,
        voyage_receipt.arrival_tick,
        false,
    ) {
        Ok(r) => r,
        Err(e) => panic!("shop sale failed: {e}"),
    };
    assert_eq!(sale_receipt.subtotal_minor, 900);
    assert_eq!(sale_receipt.tax_minor, 72);
    assert_eq!(sale_receipt.guild_fee_minor, 18);
    assert_eq!(sale_receipt.freight_minor, 150);
    assert_eq!(sale_receipt.total_buyer_paid_minor, 1_140);
    assert_eq!(economy.total_system_cash(), initial_cash);
    assert_eq!(guild.treasury_minor, 18);

    let trace = FarmToTableTrace {
        order_id: "order_f2t_01".to_string(),
        harvest_receipt_id: harvest_receipt.receipt_id,
        production_order_id: cook_receipt.order_id,
        substituted_from_lot_id: cook_receipt.substituted_from_lot_id,
        voyage_id: voyage_receipt.voyage_id,
        shop_receipt_id: sale_receipt.receipt_id,
        tax_invoice_id: sale_receipt.tax_invoice.invoice_id,
        total_weather_delay_ticks: harvest_receipt.weather_delay_ticks
            + cook_receipt.weather_delay_ticks
            + voyage_receipt.weather_delay_ticks,
        final_delivered_qty: sale_receipt.qty,
        total_tax_minor: sale_receipt.tax_minor,
        total_freight_minor: sale_receipt.freight_minor,
        cash_conserved: economy.total_system_cash() == initial_cash,
    };
    assert!(trace.cash_conserved);
    assert!(trace.total_weather_delay_ticks > 0);
    assert_eq!(trace.final_delivered_qty, 9);
}

#[test]
fn offline_settlement_settles_strictly_once_across_harvest_work_voyage_and_estate() {
    let calm = WeatherCondition::calm(170);

    // 1. Offline harvest strictly once.
    let mut h_ledger = HarvestLedger::new();
    let mut fishery = HarvestNode {
        node_id: "fishery_bay_01".to_string(),
        kind: HarvestKind::Fishing,
        region_id: "region_harbor".to_string(),
        item_id: "silver_cod".to_string(),
        unit_weight_g: 600,
        base_yield: 12,
        stock_remaining: 50,
        shelf_life_ticks: 12_000,
        base_temp_c_tenths: 60,
        min_safe_temp_c_tenths: 0,
        max_safe_temp_c_tenths: 140,
        bad_weather_delay_ticks: 150,
        owner_id: "guild_fishers".to_string(),
    };
    let h1 = match h_ledger.settle_offline_harvest_once(
        7,
        "off_catch_01",
        &mut fishery,
        "npc_fisher_kai",
        true,
        12,
        &calm,
        2_000,
    ) {
        Ok(o) => o,
        Err(e) => panic!("offline harvest 1 failed: {e}"),
    };
    let h2 = match h_ledger.settle_offline_harvest_once(
        7,
        "off_catch_01",
        &mut fishery,
        "npc_fisher_kai",
        true,
        12,
        &calm,
        2_000,
    ) {
        Ok(o) => o,
        Err(e) => panic!("offline harvest 2 failed: {e}"),
    };
    assert!(h1.settled && !h1.was_duplicate);
    assert!(!h2.settled && h2.was_duplicate);
    assert_eq!(fishery.stock_remaining, 38);

    // 2. Offline worksite strictly once.
    let mut work_ledger = OfflineWorkLedger::new();
    let mut smithy = Worksite {
        worksite_id: "smithy_anvil_01".to_string(),
        kind: WorksiteKind::Smithing,
        region_id: "region_harbor".to_string(),
        owner_id: "guild_smiths".to_string(),
        expected_input_item_id: "iron_ore".to_string(),
        required_input_qty: 5,
        output_item_id: "iron_ingot".to_string(),
        output_qty: 4,
        output_unit_weight_g: 1_200,
        output_shelf_life_ticks: 1_000_000,
        output_temp_c_tenths: 250,
        output_min_safe_temp_c_tenths: -200,
        output_max_safe_temp_c_tenths: 1_000,
        required_power_j: 300,
        base_duration_ticks: 200,
        bad_weather_delay_ticks: 0,
        completed_orders: 0,
        rev: 1,
    };
    let mut smith_crew = CrewRoster::new(vec![CrewMember::active("npc_smith_dorn", "smith")]);
    let mut ore_lot = TrackedLot::new(
        "lot_ore_01",
        "iron_ore",
        20,
        1_000,
        "guild_smiths",
        1_000_000,
        1_000,
        180,
        -200,
        1_000,
        "mine_ash_01",
        "npc_smith_dorn",
    );
    let forge_pwr = vec![PowerDeliveryEvent {
        event_id: "pwr_forge_01".to_string(),
        source_id: "bellows_01".to_string(),
        tick: 2_000,
        delivered_work_j: 350,
        visual_wheel_angle_deg: 0,
    }];
    let w1 = match work_ledger.settle_offline_work_once(
        7,
        &mut smithy,
        &mut smith_crew,
        &mut ore_lot,
        "off_forge_01",
        &forge_pwr,
        &calm,
        2_000,
    ) {
        Ok(o) => o,
        Err(e) => panic!("offline work 1 failed: {e}"),
    };
    let w2 = match work_ledger.settle_offline_work_once(
        7,
        &mut smithy,
        &mut smith_crew,
        &mut ore_lot,
        "off_forge_01",
        &forge_pwr,
        &calm,
        2_000,
    ) {
        Ok(o) => o,
        Err(e) => panic!("offline work 2 failed: {e}"),
    };
    assert!(w1.settled && !w1.was_duplicate);
    assert!(!w2.settled && w2.was_duplicate);
    assert_eq!(ore_lot.qty, 15);
    assert_eq!(smithy.completed_orders, 1);

    // 3. Offline estate rent & sale strictly once.
    let mut lease_table = LeaseTable::new();
    let port_lease = match lease_table.reserve("port_stall_01", "npc_talia", 1, 10_000, 2_000) {
        Ok(l) => l,
        Err(e) => panic!("reserve failed: {e}"),
    };
    let shop = ShopLease {
        lease_id: "lease_stall_01".to_string(),
        shop_id: "shop_stall_01".to_string(),
        landlord_id: "polity_crown".to_string(),
        tenant_id: "npc_talia".to_string(),
        tenant_status: CrewMemberStatus::Active,
        guild_id: None,
        jurisdiction_id: "polity_crown".to_string(),
        port_id: "port_stall_01".to_string(),
        port_lease,
        port_rev: 1,
        rent_minor_per_cycle: 100,
        tax_bps: 500,
        active: true,
    };
    let mut economy = MinorEconomyLedger::new();
    economy.set_wallet_balance("npc_talia", 1_000);
    economy.set_wallet_balance("polity_crown", 500);
    economy.set_wallet_balance("buyer_01", 2_000);
    let mut estate = EstateLedger::new();

    let rent1 = match estate.collect_rent_once(7, &shop, &mut economy) {
        Ok(v) => v,
        Err(e) => panic!("rent 1 failed: {e}"),
    };
    let rent2 = match estate.collect_rent_once(7, &shop, &mut economy) {
        Ok(v) => v,
        Err(e) => panic!("rent 2 failed: {e}"),
    };
    assert!(rent1);
    assert!(!rent2);
    assert_eq!(economy.wallet_balance("polity_crown"), 600);

    let mut ingot_lot = match w1.receipt {
        Some(r) => r.output_lot,
        None => panic!("expected ingot output lot"),
    };
    let s1 = match estate.settle_offline_sale_once(
        7,
        "off_sale_01",
        &shop,
        None,
        &mut lease_table,
        &mut economy,
        &mut ingot_lot,
        "buyer_01",
        2,
        200,
        0,
        2_500,
    ) {
        Ok(o) => o,
        Err(e) => panic!("offline sale 1 failed: {e}"),
    };
    let s2 = match estate.settle_offline_sale_once(
        7,
        "off_sale_01",
        &shop,
        None,
        &mut lease_table,
        &mut economy,
        &mut ingot_lot,
        "buyer_01",
        2,
        200,
        0,
        2_500,
    ) {
        Ok(o) => o,
        Err(e) => panic!("offline sale 2 failed: {e}"),
    };
    assert!(s1.settled && !s1.was_duplicate);
    assert!(!s2.settled && s2.was_duplicate);
    assert_eq!(ingot_lot.qty, 2);
}

#[test]
fn deceased_worker_blocks_work_harvest_and_camp_until_explicit_reassignment() {
    let calm = WeatherCondition::calm(180);
    let mut forge = Worksite {
        worksite_id: "forge_ember_01".to_string(),
        kind: WorksiteKind::Smithing,
        region_id: "region_ember".to_string(),
        owner_id: "guild_smiths".to_string(),
        expected_input_item_id: "iron_ore".to_string(),
        required_input_qty: 4,
        output_item_id: "iron_blade".to_string(),
        output_qty: 1,
        output_unit_weight_g: 1_500,
        output_shelf_life_ticks: 500_000,
        output_temp_c_tenths: 220,
        output_min_safe_temp_c_tenths: -200,
        output_max_safe_temp_c_tenths: 1_000,
        required_power_j: 100,
        base_duration_ticks: 100,
        bad_weather_delay_ticks: 0,
        completed_orders: 0,
        rev: 1,
    };
    let mut crew = CrewRoster::new(vec![CrewMember::active("npc_smith_old", "smith")]);
    crew.register_member(CrewMember::active("npc_smith_new", "smith"));
    let mut ore = TrackedLot::new(
        "lot_ore_99",
        "iron_ore",
        10,
        1_000,
        "guild_smiths",
        500_000,
        1_000,
        180,
        -200,
        1_000,
        "mine_01",
        "npc_smith_old",
    );
    let pwr = vec![PowerDeliveryEvent {
        event_id: "pwr_01".to_string(),
        source_id: "bellows_01".to_string(),
        tick: 1_200,
        delivered_work_j: 150,
        visual_wheel_angle_deg: 0,
    }];

    // Worker dies -> schedule_work must fail closed and demand reassignment.
    assert!(crew.mark_worker_deceased("npc_smith_old", 1_150).is_ok());
    assert!(crew.reassignment_required);
    let err = schedule_work(&mut forge, &mut crew, &mut ore, "ord_dead", &pwr, &calm, 1_200);
    assert!(matches!(
        err,
        Err(WorldLifeError::WorkerDeceased { ref worker_id, .. }) if worker_id == "npc_smith_old"
    ));
    assert_eq!(ore.qty, 10);

    // Reassign to living replacement -> work resumes cleanly.
    let reassign = match crew.reassign_worker("forge_ember_01", "npc_smith_old", "npc_smith_new", 1_210) {
        Ok(r) => r,
        Err(e) => panic!("reassignment failed: {e}"),
    };
    assert_eq!(reassign.replacement_worker_id, "npc_smith_new");
    assert!(!crew.reassignment_required);
    let receipt = match schedule_work(&mut forge, &mut crew, &mut ore, "ord_resumed", &pwr, &calm, 1_220) {
        Ok(r) => r,
        Err(e) => panic!("work after reassignment failed: {e}"),
    };
    assert_eq!(receipt.lead_worker_id, "npc_smith_new");
    assert_eq!(ore.qty, 6);

    // Harvest with deceased worker fails closed.
    let mut h_ledger = HarvestLedger::new();
    let mut mine = HarvestNode {
        node_id: "mine_01".to_string(),
        kind: HarvestKind::Mining,
        region_id: "region_ember".to_string(),
        item_id: "iron_ore".to_string(),
        unit_weight_g: 1_000,
        base_yield: 5,
        stock_remaining: 50,
        shelf_life_ticks: 500_000,
        base_temp_c_tenths: 150,
        min_safe_temp_c_tenths: -200,
        max_safe_temp_c_tenths: 1_000,
        bad_weather_delay_ticks: 0,
        owner_id: "guild_smiths".to_string(),
    };
    assert!(matches!(
        h_ledger.execute_harvest("ord_h_dead", &mut mine, "npc_miner_dead", false, 5, &calm, 1_200, false),
        Err(HarvestError::WorkerDeceased { .. })
    ));

    // Camp with deceased steward blocks lot storage until steward is reassigned.
    let mut camp = CampSite::new("camp_ridge_01", "region_ember", "npc_steward_old", vec![]);
    camp.steward_status = CrewMemberStatus::Deceased;
    assert!(matches!(
        camp.store_lot(ore.clone(), 1_230),
        Err(EstateError::CustodianDeceased { .. })
    ));
    camp.reassign_steward("npc_steward_new");
    assert!(camp.store_lot(ore, 1_230).is_ok());

    // Expired helm lease check on trade route.
    let mut leases = LeaseTable::new();
    let expired_lease = match leases.reserve("port_helm_02", "npc_capt", 1, 1_100, 1_000) {
        Ok(l) => l,
        Err(e) => panic!("reserve failed: {e}"),
    };
    let helm = HelmSeatBinding {
        vessel_id: "vessel_02".to_string(),
        captain_id: "npc_capt".to_string(),
        captain_status: CrewMemberStatus::Active,
        lease: expired_lease,
    };
    let vessel = VesselSpec {
        vessel_id: "vessel_02".to_string(),
        name: "Barge".to_string(),
        hull_shape: RigidShape::Box {
            half_extents: [2.0, 1.0, 1.0],
        },
        hull_mass_kg: 2_000.0,
        max_cargo_g: 1_000_000,
        helm_port_id: "port_helm_02".to_string(),
        helm_port_kind: AtomicPortKind::Helm,
        helm_port_rev: 1,
    };
    let route = TradeRoute {
        route_id: "route_02".to_string(),
        origin_port: "p1".to_string(),
        destination_port: "p2".to_string(),
        guild_id: "g1".to_string(),
        base_transit_ticks: 300,
        bad_weather_delay_ticks: 100,
        freight_minor_per_unit: 10,
        base_spoilage_bps: 0,
        storm_extra_spoilage_bps: 0,
    };
    let mut cargo = TrackedLot::new(
        "lot_cargo_02",
        "iron_ingot",
        5,
        1_000,
        "g1",
        50_000,
        1_000,
        180,
        -200,
        1_000,
        "smithy_01",
        "npc_capt",
    );
    let mut tr_ledger = TradeRouteLedger::new();
    let lease_err = tr_ledger.dispatch_voyage(
        "voy_expired",
        &route,
        &vessel,
        &helm,
        &mut leases,
        &mut cargo,
        &RigidTransform::identity(),
        &RigidVelocity::ZERO,
        &FluidSampleField::still_water(0.0),
        &calm,
        1_200, // past expiry 1_100
        "npc_dest",
        false,
    );
    assert!(matches!(
        lease_err,
        Err(TradeRouteError::HelmLeaseRejected {
            reason: LeaseRejectReason::LeaseExpired,
            ..
        })
    ));
}
