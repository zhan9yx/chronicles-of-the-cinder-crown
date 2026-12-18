//! Acceptance tests for M2 Wave 209A (`seed_core::container_ports`).
//!
//! Covers:
//! - Rim offset away from water stream -> 0 fill (`NoContact`)
//! - Inverted bucket -> 0 fill under stream/rain & drains carried liquid
//! - Closed lid -> 0 fill & 0 pour (`BlockedLid`)
//! - Half-full turning/sloshing conservation (no spill on gentle turn, spills past lowest lip)
//! - Splitting pour deterministically across two adjacent troughs
//! - Rain catch (upward open rim fills; closed lid and inverted rim catch 0)
//! - Broken bottom (`BreachHole`) leaks physically downward even when upright
//! - Missed pour -> `PourDestination::GroundSpill` (never vanishes or teleports)
//! - Dynamic total mass (`dry_mass_kg + liquid_mass_kg`), arm load torque, and liquid UID
//! - Exact 0-mg conservation error across full lifecycle via `WaterBudgetLedger`

use seed_core::container_ports::{
    sample_openings, step_container_with_ledger, ContainerPose, ContainerPortRig, ContainerState,
    CrossingDirection, FluidEnvironmentSample, PourDestination, TroughReceiver,
};
use seed_core::water_budget::{liters_to_mg, LiquidKind, WaterBudgetLedger, WaterStore};
use std::f64::consts::PI;

fn make_bucket_and_ledger(initial_liters: f32) -> (ContainerPortRig, WaterBudgetLedger) {
    let cap_l = 28.0_f64;
    let cap_mg = liters_to_mg(cap_l as f32, LiquidKind::Water.default_density_kg_m3());
    let init_mg = liters_to_mg(initial_liters, LiquidKind::Water.default_density_kg_m3());
    let bucket = ContainerPortRig::new_bucket("bucket_main", cap_l, 2.4, 0.36, 0.62)
        .with_arm_lever_m(0.65)
        .with_initial_liquid_mg(init_mg, LiquidKind::Water);
    let mut ledger = WaterBudgetLedger::new();
    let store = WaterStore::new("bucket_main", LiquidKind::Water, cap_mg)
        .with_initial_mass_mg(init_mg);
    ledger
        .register_store(store)
        .expect("register bucket store");
    (bucket, ledger)
}

fn waterfall_env() -> FluidEnvironmentSample {
    FluidEnvironmentSample::stream(
        [-1.0, 0.0, -0.6],
        [0.2, 4.0, 0.6],
        3.5,
        [0.0, -3.2, 0.0],
        LiquidKind::Water,
    )
}

#[test]
fn rim_offset_from_stream_adds_zero_fill() {
    let (mut bucket, mut ledger) = make_bucket_and_ledger(0.0);
    let env = waterfall_env();
    // Place bucket far outside stream AABB [-1.0..0.2, 0.0..4.0, -0.6..0.6].
    let pose = ContainerPose::from_position([5.5, 0.9, 4.0]);

    let crossings = sample_openings(&bucket, &pose, &env, &[], 0.25);
    assert_eq!(crossings.len(), 1);
    assert_eq!(crossings[0].direction, CrossingDirection::NoContact);
    assert_eq!(crossings[0].mass_delta_mg, 0);
    assert_eq!(crossings[0].submerged_fraction, 0.0);

    let receipt =
        step_container_with_ledger(&mut bucket, &pose, &env, &[], &mut ledger, 1, 0.25)
            .expect("step offset bucket");
    assert_eq!(receipt.inflow_mg, 0);
    assert_eq!(receipt.liquid_mass_mg, 0);
    assert_eq!(receipt.state, ContainerState::Empty);
    assert_eq!(receipt.conservation_error_mg, 0);
}

#[test]
fn inverted_bucket_zero_fill_and_drains_carried_liquid() {
    let env = waterfall_env();
    let inverted_pose = ContainerPose::from_axis_angle([-0.4, 0.9, 0.0], [1.0, 0.0, 0.0], PI);

    // 1. Empty inverted bucket directly under waterfall + rain must receive 0 mg.
    let mut env_with_rain = env;
    env_with_rain.rain_rate_m_s = 0.02;
    let (mut empty_bucket, mut empty_ledger) = make_bucket_and_ledger(0.0);
    let receipt_empty = step_container_with_ledger(
        &mut empty_bucket,
        &inverted_pose,
        &env_with_rain,
        &[],
        &mut empty_ledger,
        1,
        0.5,
    )
    .expect("step inverted empty bucket");
    assert_eq!(receipt_empty.inflow_mg, 0);
    assert_eq!(receipt_empty.liquid_mass_mg, 0);
    assert_eq!(receipt_empty.conservation_error_mg, 0);

    // 2. Carried liquid drains out when bucket is inverted.
    let (mut full_bucket, mut full_ledger) = make_bucket_and_ledger(10.0);
    let initial_mg = full_bucket.liquid_mass_mg;
    let mut total_spilled = 0_i64;
    for tick in 1..=20 {
        let r = step_container_with_ledger(
            &mut full_bucket,
            &inverted_pose,
            &FluidEnvironmentSample::dry(),
            &[],
            &mut full_ledger,
            tick,
            0.1,
        )
        .expect("step inverted full bucket");
        total_spilled += r.ground_spill_mg;
        assert_eq!(r.inflow_mg, 0);
        assert_eq!(r.conservation_error_mg, 0);
    }
    assert_eq!(full_bucket.liquid_mass_mg, 0);
    assert_eq!(total_spilled, initial_mg);
    assert_eq!(full_bucket.state, ContainerState::Drained);
    assert_eq!(full_ledger.conservation_error_mg(), 0);
}

#[test]
fn closed_lid_blocks_fill_and_pour() {
    let env = waterfall_env();
    let under_stream_pose = ContainerPose::from_position([-0.4, 0.9, 0.0]);
    let tilted_pose = ContainerPose::from_axis_angle([2.0, 1.8, 0.0], [1.0, 0.0, 0.0], 2.1);

    // 1. Closed lid under waterfall + rain -> BlockedLid, 0 mg inflow.
    let mut env_rain = env;
    env_rain.rain_rate_m_s = 0.05;
    let (mut bucket, mut ledger) = make_bucket_and_ledger(0.0);
    bucket.set_lid_closed(true);
    let r_fill = step_container_with_ledger(
        &mut bucket,
        &under_stream_pose,
        &env_rain,
        &[],
        &mut ledger,
        1,
        0.5,
    )
    .expect("step closed lid fill");
    assert_eq!(r_fill.inflow_mg, 0);
    assert_eq!(r_fill.liquid_mass_mg, 0);
    assert_eq!(r_fill.crossings[0].direction, CrossingDirection::BlockedLid);
    assert_eq!(r_fill.conservation_error_mg, 0);

    // 2. Closed lid while carrying liquid and tilted -> BlockedLid, 0 mg outflow.
    let (mut carried, mut ledger2) = make_bucket_and_ledger(14.0);
    let start_mg = carried.liquid_mass_mg;
    carried.set_lid_closed(true);
    let r_pour = step_container_with_ledger(
        &mut carried,
        &tilted_pose,
        &FluidEnvironmentSample::dry(),
        &[],
        &mut ledger2,
        2,
        0.5,
    )
    .expect("step closed lid pour");
    assert_eq!(r_pour.outflow_to_receivers_mg, 0);
    assert_eq!(r_pour.ground_spill_mg, 0);
    assert_eq!(r_pour.liquid_mass_mg, start_mg);
    assert_eq!(r_pour.crossings[0].direction, CrossingDirection::BlockedLid);
    assert_eq!(r_pour.conservation_error_mg, 0);
}

#[test]
fn half_full_turn_and_slosh_conservation() {
    let (mut bucket, mut ledger) = make_bucket_and_ledger(14.0);
    let start_mg = bucket.liquid_mass_mg;
    let dry = FluidEnvironmentSample::dry();

    // Gentle upright turn: angular velocity small -> no spill.
    let gentle_turn = ContainerPose::from_position([1.0, 1.2, 0.0])
        .with_velocity([0.5, 0.0, 0.0], [0.0, 0.4, 0.0]);
    let r_gentle =
        step_container_with_ledger(&mut bucket, &gentle_turn, &dry, &[], &mut ledger, 1, 0.1)
            .expect("step gentle turn");
    assert_eq!(r_gentle.ground_spill_mg, 0);
    assert_eq!(r_gentle.liquid_mass_mg, start_mg);
    assert_eq!(r_gentle.state, ContainerState::Carrying);
    assert_eq!(r_gentle.conservation_error_mg, 0);

    // Aggressive tilt + slosh pushes free surface past lowest_spill_point -> controlled spill.
    let slosh_pose = ContainerPose::from_axis_angle([1.0, 1.2, 0.0], [0.0, 0.0, 1.0], 0.95)
        .with_velocity([0.0, 0.0, 0.0], [0.0, 0.0, 2.5]);
    let r_slosh =
        step_container_with_ledger(&mut bucket, &slosh_pose, &dry, &[], &mut ledger, 2, 0.25)
            .expect("step slosh tilt");
    assert!(r_slosh.ground_spill_mg > 0, "expected slosh spill past lowest lip");
    assert_eq!(r_slosh.liquid_mass_mg + r_slosh.ground_spill_mg, start_mg);
    assert_eq!(r_slosh.conservation_error_mg, 0);
}

#[test]
fn split_pour_into_two_adjacent_troughs() {
    let (mut bucket, mut ledger) = make_bucket_and_ledger(18.0);
    let trough_cap_mg = liters_to_mg(100.0, LiquidKind::Water.default_density_kg_m3());
    ledger
        .register_store(WaterStore::new("trough_left", LiquidKind::Water, trough_cap_mg))
        .expect("register trough_left");
    ledger
        .register_store(WaterStore::new("trough_right", LiquidKind::Water, trough_cap_mg))
        .expect("register trough_right");

    // Two adjacent troughs meeting along X = 0.0, top_y = 0.8.
    let troughs = vec![
        TroughReceiver::new("trough_left", [-1.2, 0.0, -0.8], [0.0, 0.8, 0.8]),
        TroughReceiver::new("trough_right", [0.0, 0.0, -0.8], [1.2, 0.8, 0.8]),
    ];

    // Tilt bucket around X axis so lowest_spill_point and ballistic arc straddle the X = 0.0 divider
    // inside z in [-0.8, 0.8] (centered at x = 0.0, y = 1.6, z = -0.4, tilted toward +Z).
    let pour_pose = ContainerPose::from_axis_angle([0.0, 1.6, -0.4], [1.0, 0.0, 0.0], 1.45);
    let dry = FluidEnvironmentSample::dry();

    let start_mg = bucket.liquid_mass_mg;
    let r = step_container_with_ledger(&mut bucket, &pour_pose, &dry, &troughs, &mut ledger, 1, 0.25)
        .expect("step split pour");

    let left_mg = ledger
        .get_store("trough_left")
        .map_or(0, |s| s.mass_mg);
    let right_mg = ledger
        .get_store("trough_right")
        .map_or(0, |s| s.mass_mg);

    assert!(left_mg > 0, "left trough must receive split flow");
    assert!(right_mg > 0, "right trough must receive split flow");
    assert_eq!(left_mg + right_mg, r.outflow_to_receivers_mg);
    assert_eq!(
        bucket.liquid_mass_mg + left_mg + right_mg + r.ground_spill_mg,
        start_mg
    );
    assert_eq!(r.conservation_error_mg, 0);

    let has_left = r
        .crossings
        .iter()
        .any(|c| c.destination == PourDestination::Trough("trough_left".to_string()));
    let has_right = r
        .crossings
        .iter()
        .any(|c| c.destination == PourDestination::Trough("trough_right".to_string()));
    assert!(has_left && has_right, "crossings must report both trough destinations");
}

#[test]
fn rain_catch_open_vs_closed_and_inverted() {
    let rain_env = FluidEnvironmentSample::rain_only(0.01, LiquidKind::Water);
    let upright_pose = ContainerPose::from_position([0.0, 1.0, 0.0]);
    let inverted_pose = ContainerPose::from_axis_angle([0.0, 1.0, 0.0], [1.0, 0.0, 0.0], PI);

    // Open upright rim catches rain.
    let (mut open_bucket, mut open_ledger) = make_bucket_and_ledger(0.0);
    let r_open = step_container_with_ledger(
        &mut open_bucket,
        &upright_pose,
        &rain_env,
        &[],
        &mut open_ledger,
        1,
        1.0,
    )
    .expect("step open rain");
    assert!(r_open.inflow_mg > 0, "open upright rim must catch rain");
    assert_eq!(r_open.conservation_error_mg, 0);

    // Closed lid catches 0 mg.
    let (mut closed_bucket, mut closed_ledger) = make_bucket_and_ledger(0.0);
    closed_bucket.set_lid_closed(true);
    let r_closed = step_container_with_ledger(
        &mut closed_bucket,
        &upright_pose,
        &rain_env,
        &[],
        &mut closed_ledger,
        1,
        1.0,
    )
    .expect("step closed rain");
    assert_eq!(r_closed.inflow_mg, 0);
    assert_eq!(r_closed.conservation_error_mg, 0);

    // Inverted bucket catches 0 mg.
    let (mut inv_bucket, mut inv_ledger) = make_bucket_and_ledger(0.0);
    let r_inv = step_container_with_ledger(
        &mut inv_bucket,
        &inverted_pose,
        &rain_env,
        &[],
        &mut inv_ledger,
        1,
        1.0,
    )
    .expect("step inverted rain");
    assert_eq!(r_inv.inflow_mg, 0);
    assert_eq!(r_inv.conservation_error_mg, 0);
}

#[test]
fn broken_bottom_breach_hole_leaks_upright() {
    let (mut bucket, mut ledger) = make_bucket_and_ledger(12.0);
    bucket.set_lid_closed(true); // Even with top lid closed, bottom breach leaks!
    bucket.add_breach_hole("bottom_breach", [0.0, 0.0, 0.0], 0.002, [0.0, -1.0, 0.0]);

    let upright_pose = ContainerPose::from_position([3.0, 1.5, 0.0]);
    let start_mg = bucket.liquid_mass_mg;
    let r = step_container_with_ledger(
        &mut bucket,
        &upright_pose,
        &FluidEnvironmentSample::dry(),
        &[],
        &mut ledger,
        1,
        0.5,
    )
    .expect("step breach leak");

    assert!(r.ground_spill_mg > 0, "breach hole must leak physically downward");
    assert_eq!(bucket.liquid_mass_mg + r.ground_spill_mg, start_mg);
    assert_eq!(r.conservation_error_mg, 0);
    let breach_crossing = r
        .crossings
        .iter()
        .find(|c| c.port_id == "bottom_breach")
        .expect("breach crossing present");
    assert_eq!(breach_crossing.direction, CrossingDirection::Outflow);
    assert_eq!(breach_crossing.destination, PourDestination::GroundSpill);
}

#[test]
fn missed_pour_goes_to_ground_spill_never_teleports() {
    let (mut bucket, mut ledger) = make_bucket_and_ledger(10.0);
    let trough_cap_mg = liters_to_mg(100.0, LiquidKind::Water.default_density_kg_m3());
    ledger
        .register_store(WaterStore::new("distant_trough", LiquidKind::Water, trough_cap_mg))
        .expect("register distant trough");

    let troughs = vec![TroughReceiver::new(
        "distant_trough",
        [10.0, 0.0, 10.0],
        [12.0, 0.8, 12.0],
    )];

    // Pour at origin — far away from distant_trough.
    let pour_pose = ContainerPose::from_axis_angle([0.0, 1.6, 0.0], [1.0, 0.0, 0.0], 1.7);
    let start_mg = bucket.liquid_mass_mg;
    let r = step_container_with_ledger(
        &mut bucket,
        &pour_pose,
        &FluidEnvironmentSample::dry(),
        &troughs,
        &mut ledger,
        1,
        0.3,
    )
    .expect("step missed pour");

    assert_eq!(r.outflow_to_receivers_mg, 0);
    assert!(r.ground_spill_mg > 0, "missed pour must record ground spill");
    assert_eq!(
        ledger.get_store("distant_trough").map_or(-1, |s| s.mass_mg),
        0,
        "missed pour must never teleport into distant trough"
    );
    assert_eq!(bucket.liquid_mass_mg + r.ground_spill_mg, start_mg);
    assert_eq!(r.conservation_error_mg, 0);
}

#[test]
fn dynamic_mass_arm_load_and_uid_tracking() {
    let (mut bucket, mut ledger) = make_bucket_and_ledger(0.0);
    assert!((bucket.total_mass_kg() - 2.4).abs() < 1e-9);
    assert_eq!(bucket.liquid_uid, 0);

    // Fill under waterfall.
    let env = waterfall_env();
    let catch_pose = ContainerPose::from_position([-0.4, 0.9, 0.0]);
    let r_catch =
        step_container_with_ledger(&mut bucket, &catch_pose, &env, &[], &mut ledger, 10, 0.25)
            .expect("step catch");

    assert!(r_catch.inflow_mg > 0);
    assert!(r_catch.liquid_uid > 0, "filled bucket must track non-zero liquid UID");
    let expected_total_mass = r_catch.dry_mass_kg + r_catch.liquid_mass_kg;
    assert!((r_catch.total_mass_kg - expected_total_mass).abs() < 1e-9);
    assert!(r_catch.total_mass_kg > r_catch.dry_mass_kg);
    let expected_torque = expected_total_mass * bucket.gravity_m_s2 * bucket.arm_lever_m;
    assert!((r_catch.arm_load_torque_nm - expected_torque).abs() < 1e-9);
    assert_eq!(r_catch.conservation_error_mg, 0);

    // Move away from waterfall -> transitions to Carrying, UID preserved.
    let carry_pose = ContainerPose::from_position([2.0, 1.5, 0.0]);
    let r_carry = step_container_with_ledger(
        &mut bucket,
        &carry_pose,
        &env,
        &[],
        &mut ledger,
        11,
        0.1,
    )
    .expect("step carry");
    assert_eq!(r_carry.state, ContainerState::Carrying);
    assert_eq!(r_carry.liquid_uid, r_catch.liquid_uid);
    assert_eq!(r_carry.conservation_error_mg, 0);
}
