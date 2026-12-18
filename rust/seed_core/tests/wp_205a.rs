//! C-level verification suite for ticket `205A`:
//! - Replay `fixtures/golden/fluid_container_ref.json` (both `FluidLedger` and integer-mg sync)
//! - Empty initial store behavior
//! - Freeze/thaw/vapor phase changes with exact 0 mg conservation error
//! - Oil-into-water (incompatible liquid) rejection across `WaterBudgetLedger` and `FluidLedger`
//! - Capacity shrink automatic overflow to neighbor store and explicit sink
//! - Reservation cancellation releasing in-transit mass immediately
//! - Duplicate settlement receipt idempotency (zero delta)
//! - Full-open sluice gate long-duration finiteness guardrail (no NaN/inf) and signed work

use seed_core::fluid_container::{FluidContainer, FluidError, FluidKind, FluidLedger};
use seed_core::golden_replay::verify_fluid_container_fixture;
use seed_core::hydro::{HydroGate, HydroRotor, Vec3};
use seed_core::water_budget::{
    liters_to_mg, mg_to_liters, LiquidKind, WaterBudgetError, WaterBudgetLedger, WaterStore,
    OIL_DENSITY_KG_M3, WATER_DENSITY_KG_M3,
};
use std::path::Path;

#[test]
fn wp_205a_replay_fluid_container_ref_and_sync_mg() {
    let fixture_path = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("fixtures")
        .join("golden")
        .join("fluid_container_ref.json");
    assert!(
        fixture_path.exists(),
        "fluid_container_ref.json must exist at {}",
        fixture_path.display()
    );

    let reports = verify_fluid_container_fixture(&fixture_path)
        .expect("fluid_container_ref.json replay must succeed");
    assert_eq!(reports.len(), 4, "expected 4 golden cases");
    for report in &reports {
        assert!(
            report.mass_conservation_error < 1e-9,
            "case {} had conservation error {}",
            report.case_id,
            report.mass_conservation_error
        );
    }

    // Mirror the scoop_pour_and_overflow scenario in exact integer milligrams
    // and confirm zero-mg drift.
    let mut budget = WaterBudgetLedger::new();
    budget
        .register_store(WaterStore::new("bucket", LiquidKind::Water, 12_000_000))
        .expect("register bucket");
    budget
        .register_store(WaterStore::new("trough", LiquidKind::Water, 60_000_000))
        .expect("register trough");

    for step in 0..6u64 {
        budget
            .inject_external("bucket", LiquidKind::Water, 10_000_000, None)
            .expect("fill 10L");
        let ticket = budget
            .reserve("pour_edge", "bucket", "trough", 10_000_000, step)
            .expect("reserve 10L");
        let receipt = budget
            .settle(ticket.ticket_id, 10_000_000, 0, None)
            .expect("settle 10L");
        assert_eq!(receipt.conservation_error_mg, 0);
    }
    // 7th pour: 5L into full 60L trough -> 5L spills to explicit sink.
    budget
        .inject_external("bucket", LiquidKind::Water, 5_000_000, None)
        .expect("fill 5L");
    let ticket = budget
        .reserve("pour_edge", "bucket", "trough", 5_000_000, 6)
        .expect("reserve 5L");
    let receipt = budget
        .settle(ticket.ticket_id, 5_000_000, 0, None)
        .expect("settle 5L overflow");
    assert_eq!(receipt.accepted_mg, 0);
    assert_eq!(receipt.spill_mg, 5_000_000);
    assert_eq!(receipt.spill_to_sink_mg, 5_000_000);
    assert_eq!(budget.get_store("bucket").expect("bucket").mass_mg, 0);
    assert_eq!(
        budget.get_store("trough").expect("trough").mass_mg,
        60_000_000
    );
    assert_eq!(budget.drained_sink_mg(), 5_000_000);
    assert_eq!(budget.conservation_error_mg(), 0);

    // Verify FluidLedger -> WaterBudgetLedger export and back-sync.
    let mut legacy = FluidLedger::new();
    legacy
        .register_container(FluidContainer::new("bucket", 12.0))
        .expect("register legacy bucket");
    legacy
        .register_container(FluidContainer::new("trough", 60.0))
        .expect("register legacy trough");
    legacy.sync_from_water_budget(&budget);
    assert!((legacy.get_container("trough").expect("trough").volume_liters - 60.0).abs() < 1e-6);
    let exported = legacy
        .to_water_budget_ledger()
        .expect("export legacy ledger");
    assert_eq!(exported.conservation_error_mg(), 0);
}

#[test]
fn wp_205a_empty_store_and_incompatible_oil_rejection() {
    let mut budget = WaterBudgetLedger::new();
    // Initial empty store defaults to Water, but while empty it can adopt Oil on first fill.
    budget
        .register_store(WaterStore::new("empty_vat", LiquidKind::Water, 20_000_000))
        .expect("register empty vat");
    budget
        .register_store(
            WaterStore::new("oil_drum", LiquidKind::Oil, 20_000_000)
                .with_initial_mass_mg(10_000_000),
        )
        .expect("register oil drum");
    budget
        .register_store(
            WaterStore::new("water_basin", LiquidKind::Water, 20_000_000)
                .with_initial_mass_mg(8_000_000),
        )
        .expect("register water basin");

    assert!(budget.get_store("empty_vat").expect("vat").is_empty());
    assert_eq!(budget.conservation_error_mg(), 0);

    // Oil into non-empty water basin must be rejected at reserve time.
    let err = budget
        .reserve("mix_edge", "oil_drum", "water_basin", 2_000_000, 1)
        .expect_err("oil into water must be rejected");
    assert!(matches!(
        err,
        WaterBudgetError::IncompatibleLiquid {
            existing: LiquidKind::Water,
            incoming: LiquidKind::Oil,
            ..
        }
    ));
    assert_eq!(budget.in_transit_mg(), 0);
    assert_eq!(
        budget.get_store("oil_drum").expect("oil_drum").mass_mg,
        10_000_000
    );
    assert_eq!(budget.conservation_error_mg(), 0);

    // External oil injection into water basin must also be rejected.
    let inject_err = budget
        .inject_external("water_basin", LiquidKind::Oil, 1_000_000, None)
        .expect_err("external oil into water must be rejected");
    assert!(matches!(
        inject_err,
        WaterBudgetError::IncompatibleLiquid { .. }
    ));
    assert_eq!(budget.conservation_error_mg(), 0);

    // Empty vat can receive Oil cleanly and adopts LiquidKind::Oil.
    let t_oil = budget
        .reserve("oil_to_empty", "oil_drum", "empty_vat", 3_000_000, 2)
        .expect("oil into empty vat allowed");
    budget
        .settle(t_oil.ticket_id, 3_000_000, 0, None)
        .expect("settle oil into empty vat");
    assert_eq!(
        budget.get_store("empty_vat").expect("vat").kind,
        LiquidKind::Oil
    );
    assert_eq!(budget.conservation_error_mg(), 0);

    // Now that empty_vat holds Oil, water into it must be rejected.
    let water_err = budget
        .reserve("water_to_oil", "water_basin", "empty_vat", 1_000_000, 3)
        .expect_err("water into oil vat must be rejected");
    assert!(matches!(
        water_err,
        WaterBudgetError::IncompatibleLiquid {
            existing: LiquidKind::Oil,
            incoming: LiquidKind::Water,
            ..
        }
    ));
    assert_eq!(budget.conservation_error_mg(), 0);

    // Verify FluidLedger also rejects oil-into-water mixing.
    let mut legacy = FluidLedger::new();
    legacy
        .register_container(FluidContainer::new("w", 10.0))
        .expect("reg w");
    legacy
        .register_container(FluidContainer::new("o", 10.0))
        .expect("reg o");
    legacy.fill("w", 4.0, FluidKind::Water).expect("fill water");
    legacy.fill("o", 4.0, FluidKind::Oil).expect("fill oil");
    let fill_err = legacy
        .fill("w", 1.0, FluidKind::Oil)
        .expect_err("legacy fill oil into water must fail");
    assert!(matches!(fill_err, FluidError::IncompatibleFluid { .. }));
    let pour_err = legacy
        .pour("o", "w", 1.0)
        .expect_err("legacy pour oil into water must fail");
    assert!(matches!(pour_err, FluidError::IncompatibleFluid { .. }));
}

#[test]
fn wp_205a_freeze_thaw_vapor_and_cancel_release() {
    let mut budget = WaterBudgetLedger::new();
    budget
        .register_store(
            WaterStore::new("pond", LiquidKind::Water, 50_000_000)
                .with_initial_mass_mg(25_000_000),
        )
        .expect("register pond");
    budget
        .register_store(WaterStore::new("canal", LiquidKind::Water, 50_000_000))
        .expect("register canal");

    // Freeze 10 kg into ice, evaporate 2 kg into vapor, thaw 4 kg back to liquid.
    let frozen = budget.freeze("pond", 10_000_000).expect("freeze");
    assert_eq!(frozen, 10_000_000);
    assert_eq!(budget.conservation_error_mg(), 0);

    let vapor = budget
        .evaporate_to_vapor("pond", 2_000_000)
        .expect("evaporate");
    assert_eq!(vapor, 2_000_000);
    assert_eq!(budget.conservation_error_mg(), 0);

    let thawed = budget.thaw("pond", 4_000_000).expect("thaw");
    assert_eq!(thawed, 4_000_000);
    assert_eq!(budget.conservation_error_mg(), 0);

    let pond = budget.get_store("pond").expect("pond");
    assert_eq!(pond.mass_mg, 17_000_000);
    assert_eq!(pond.ice_mg, 6_000_000);
    assert_eq!(pond.vapor_mg, 2_000_000);
    assert_eq!(pond.total_mg(), 25_000_000);

    // Reserve 5 kg and cancel -> immediate full release back to pond.
    let ticket = budget
        .reserve("sluice_edge", "pond", "canal", 5_000_000, 10)
        .expect("reserve");
    assert_eq!(budget.in_transit_mg(), 5_000_000);
    assert_eq!(budget.get_store("pond").expect("pond").mass_mg, 12_000_000);
    assert_eq!(budget.conservation_error_mg(), 0);

    let released = budget.cancel_ticket(ticket.ticket_id).expect("cancel");
    assert_eq!(released, 5_000_000);
    assert_eq!(budget.in_transit_mg(), 0);
    assert_eq!(budget.get_store("pond").expect("pond").mass_mg, 17_000_000);
    assert_eq!(budget.conservation_error_mg(), 0);

    // Duplicate cancel is zero-delta idempotent.
    assert_eq!(budget.cancel_ticket(ticket.ticket_id).expect("re-cancel"), 0);
    assert_eq!(budget.conservation_error_mg(), 0);
}

#[test]
fn wp_205a_capacity_shrink_overflow_to_neighbor_and_duplicate_settle() {
    let mut budget = WaterBudgetLedger::new();
    budget
        .register_store(
            WaterStore::new("upper_pool", LiquidKind::Water, 30_000_000)
                .with_initial_mass_mg(25_000_000),
        )
        .expect("register upper");
    budget
        .register_store(
            WaterStore::new("neighbor_pool", LiquidKind::Water, 10_000_000)
                .with_initial_mass_mg(2_000_000),
        )
        .expect("register neighbor");
    budget
        .register_store(WaterStore::new("lower_pool", LiquidKind::Water, 20_000_000))
        .expect("register lower");

    // Shrink upper_pool capacity from 30 kg to 12 kg -> 13 kg excess.
    // Neighbor has 8 kg free -> 8 kg overflows into neighbor, remaining 5 kg into explicit sink.
    let resize = budget
        .resize_store_capacity("upper_pool", 12_000_000, Some("neighbor_pool"))
        .expect("resize upper");
    assert_eq!(resize.spilled_total_mg, 13_000_000);
    assert_eq!(resize.spill_to_neighbor_mg, 8_000_000);
    assert_eq!(resize.spill_to_sink_mg, 5_000_000);
    assert_eq!(resize.conservation_error_mg, 0);
    assert_eq!(
        budget.get_store("upper_pool").expect("upper").mass_mg,
        12_000_000
    );
    assert_eq!(
        budget.get_store("neighbor_pool").expect("neighbor").mass_mg,
        10_000_000
    );
    assert_eq!(budget.drained_sink_mg(), 5_000_000);
    assert_eq!(budget.conservation_error_mg(), 0);

    // Reserve 4 kg from upper_pool -> lower_pool and settle twice (duplicate receipt = zero delta).
    let ticket = budget
        .reserve("flume", "upper_pool", "lower_pool", 4_000_000, 42)
        .expect("reserve flume");
    let first = budget
        .settle(ticket.ticket_id, 3_500_000, 500_000, None)
        .expect("first settle");
    assert!(!first.duplicate);
    assert_eq!(first.accepted_mg, 3_500_000);
    assert_eq!(first.spill_mg, 500_000);
    assert_eq!(first.conservation_error_mg, 0);

    let lower_after_first = budget.get_store("lower_pool").expect("lower").mass_mg;
    let sink_after_first = budget.drained_sink_mg();

    let second = budget
        .settle(ticket.ticket_id, 3_500_000, 500_000, None)
        .expect("duplicate settle");
    assert!(second.duplicate);
    assert_eq!(second.accepted_mg, 0);
    assert_eq!(second.spill_mg, 0);
    assert_eq!(second.returned_mg, 0);
    assert_eq!(second.conservation_error_mg, 0);
    assert_eq!(
        budget.get_store("lower_pool").expect("lower").mass_mg,
        lower_after_first
    );
    assert_eq!(budget.drained_sink_mg(), sink_after_first);
    assert_eq!(budget.conservation_error_mg(), 0);
}

#[test]
fn wp_205a_display_unit_conversions_and_hydro_long_run_finiteness() {
    // Boundary unit conversion checks.
    assert_eq!(liters_to_mg(1.0, WATER_DENSITY_KG_M3), 1_000_000);
    assert!((mg_to_liters(1_000_000, WATER_DENSITY_KG_M3) - 1.0).abs() < 1e-6);
    assert_eq!(liters_to_mg(2.0, OIL_DENSITY_KG_M3), 1_700_000);
    assert!((mg_to_liters(1_700_000, OIL_DENSITY_KG_M3) - 2.0).abs() < 1e-6);
    assert_eq!(mg_to_liters(1_000_000, 0.0), 0.0);
    assert_eq!(liters_to_mg(f32::NAN, WATER_DENSITY_KG_M3), 0);

    // Full-open gate long-duration run (36,000 steps = 10 minutes at 60 Hz) must stay finite.
    let gate = HydroGate::new("main_sluice", 500.0, 1.0);
    let mut rotor = HydroRotor::new_undershot("mill_wheel", 1.2, 0.4, 8.0, 18.0);
    let max_flow = Vec3::new(8.0, 0.0, 0.0);
    let flow = gate.effective_flow_velocity(max_flow);

    for _ in 0..36_000 {
        let out = rotor.step_from_flow(flow, 1.0 / 60.0);
        assert!(out.angular_velocity_rad_s.is_finite());
        assert!(out.accumulated_angle_rad.is_finite());
        assert!(out.torque_nm.is_finite());
        assert!(out.mechanical_power_watts.is_finite());
        assert!(out.signed_work_delta_j.is_finite());
        assert!(out.signed_work_j.is_finite());
    }
    assert!(rotor.angular_velocity_rad_s > 0.0);
    assert!(rotor.signed_work_j() > 0.0);

    // Reversing flow opposes current spin -> negative signed work increment while braking.
    let reverse_flow = Vec3::new(-8.0, 0.0, 0.0);
    let brake_out = rotor.step_from_flow(reverse_flow, 1.0 / 60.0);
    assert!(
        brake_out.signed_work_delta_j < 0.0,
        "braking flow must produce negative signed work delta, got {}",
        brake_out.signed_work_delta_j
    );

    // Extreme / NaN input guardrail must never poison rotor state.
    let nan_out = rotor.step_from_flow(Vec3::new(f32::NAN, f32::INFINITY, -f32::INFINITY), 1.0 / 60.0);
    assert!(nan_out.angular_velocity_rad_s.is_finite());
    assert!(nan_out.signed_work_j.is_finite());

    // Zero flow on stationary rotor produces zero signed work.
    let mut still_rotor = HydroRotor::new_undershot("still_wheel", 1.0, 0.3, 5.0, 10.0);
    for _ in 0..120 {
        still_rotor.step_from_flow(Vec3::ZERO, 1.0 / 60.0);
    }
    assert_eq!(still_rotor.signed_work_j(), 0.0);
}
