//! Comprehensive integration test suite proving all 5 Astra continuity & arbitration
//! defects are eliminated IN PLACE inside `seed_core`, alongside multi-domain playable
//! world convergence and zero-kernel-edit executable RulePack execution.

use seed_core::clock::{Step, Tick};
use seed_core::entity::EntityId;
use seed_core::fluid_container::{FluidContainer, FluidKind, FluidLedger, FluidSink, FluidSource};
use seed_core::harvest::{TrackedLot, WeatherCondition};
use seed_core::kernel::{Draft, Frame, Reject, RejectCode, Scope, SeedSystem, SystemRegistry};
use seed_core::rigid_exchange::{WaterwheelCoupleState, step_waterwheel_coupling};
use seed_core::rule_pack::{
    DeclarativeRule, PackLimits, PackPermissions, RuleConflictPolicy, RuleLayer, RulePack,
};
use seed_core::seed_session::SeedSession;
use seed_core::serde_json::{self, Value, json};
use seed_core::session_tx::{Command, Principal};
use seed_core::world_checkpoint::{
    WorldBarrierState, barrier_with_fluid_ledger, restore_fluid_ledger,
};
use seed_core::world_life::{
    CrewMember, CrewRoster, PowerDeliveryEvent, PowerLedger, PowerLedgerError, Worksite,
    WorksiteKind, WorldLifeError,
};
use std::collections::BTreeMap;

// -----------------------------------------------------------------------------
// Fix 1 — Unified Exact Logical Clock: Zero Time-Slicing & Ceil Rounding Drift
// -----------------------------------------------------------------------------

#[test]
fn fix1_unified_clock_time_slicing_and_mid_tick_save_restore_equivalence() {
    let build_seeded = || {
        let mut s = SeedSession::new_from_seed(42);
        let _ = s
            .fluid_ledger
            .register_container(FluidContainer::new("basin", 60.0));
        s.fluid_ledger.register_source(FluidSource {
            id: "spring".to_string(),
            target_container_id: "basin".to_string(),
            fluid_kind: FluidKind::Water,
            flow_rate_lps: 10.0,
            enabled: true,
        });
        let _ = s.status_store.apply(
            &s.status_registry,
            seed_core::entity::TargetRef::Entity(EntityId(1)),
            "warm_meal",
            0,
            Some(5),
            1.0,
            None,
        );
        s
    };

    // A: single 1000 ms call
    let mut a = build_seeded();
    a.step(1000);

    // B: 20 x 50 ms calls
    let mut b = build_seeded();
    for _ in 0..20 {
        b.step(50);
    }

    // C: 60 frames of integer-jittered 60 Hz (17, 17, 16 ms x 20 = 1000 ms)
    let mut c = build_seeded();
    for i in 0..60 {
        let dt = if i % 3 == 2 { 16 } else { 17 };
        c.step(dt);
    }

    // D: 1000 x 1 ms calls (previously drifted to 1000 ticks under ceil!)
    let mut d = build_seeded();
    for _ in 0..1000 {
        d.step(1);
    }

    // E: exact rational 60 Hz stepping (60 steps = 1.0 s = 20 logical ticks)
    let mut e = build_seeded();
    let rep_e = e.try_step_fixed_60hz(60).expect("60hz step succeeds");
    assert_eq!(rep_e.ticks_advanced, 20);

    // F: 60 x f64 frame deltas (1000.0 / 60.0 ms each)
    let mut f = build_seeded();
    let mut total_f_ticks = 0u64;
    for _ in 0..60 {
        let rep = f.try_step_f64_ms(1000.0 / 60.0).expect("f64 step succeeds");
        total_f_ticks += rep.ticks_advanced;
    }
    assert_eq!(total_f_ticks, 20);

    let snap_a = a.snapshot_json().expect("snap a");
    for (label, s) in [
        ("20x50ms", &b),
        ("60x16/17ms", &c),
        ("1000x1ms", &d),
        ("60hz", &e),
        ("60xf64", &f),
    ] {
        assert_eq!(s.clock.tick, 20, "{label} tick must be exact 20");
        assert_eq!(s.revision, 20, "{label} revision must be exact 20");
        assert_eq!(
            s.clock.subtick_accum_units, 0,
            "{label} subtick remainder must be 0"
        );
        assert!(
            (s.clock.total_sim_seconds() - 1.0).abs() <= 1e-12,
            "{label} sim_time_s must be 1.0"
        );
        assert_eq!(
            s.status_store.len(),
            0,
            "{label} status should have expired at tick 5"
        );
        let basin_vol = s
            .fluid_ledger
            .get_container("basin")
            .expect("basin")
            .volume_liters;
        assert!(
            (basin_vol - 10.0).abs() <= 1e-12,
            "{label} basin volume expected 10.0L, got {basin_vol}"
        );
        assert_eq!(
            s.snapshot_json().expect("snap"),
            snap_a,
            "{label} full snapshot JSON must be bit-identical to 1x1000ms"
        );
    }

    // Mid-tick save/restore remainder carry: 35 ms -> snapshot -> restore -> 15 ms == 1x50 ms
    let mut continuous = build_seeded();
    continuous.step(50);

    let mut split = build_seeded();
    split.step(35);
    assert_eq!(
        split.clock.tick, 0,
        "35 ms must not mature a 50 ms tick prematurely"
    );
    assert!(
        split.clock.subtick_accum_units > 0,
        "35 ms remainder must be retained"
    );
    let mid_snap = split.snapshot_json().expect("mid-tick snapshot");
    let mut restored = SeedSession::restore_snapshot_json(&mid_snap).expect("restore mid-tick");
    restored.step(15);
    assert_eq!(restored.clock.tick, 1);
    assert_eq!(restored.clock.subtick_accum_units, 0);
    assert_eq!(
        restored.snapshot_json().expect("restored snap"),
        continuous.snapshot_json().expect("continuous snap")
    );
}

// -----------------------------------------------------------------------------
// Fix 2 — Complete Fluid Continuity Across Save/Restore & WorldCheckpoint
// -----------------------------------------------------------------------------

#[test]
fn fix2_fluid_continuity_across_save_restore_and_world_checkpoint() {
    let mut continuous = SeedSession::new_from_seed(42);
    continuous
        .fluid_ledger
        .register_container(FluidContainer::new("basin", 60.0))
        .expect("register basin");
    continuous
        .fluid_ledger
        .register_container(FluidContainer::new("trough", 50.0))
        .expect("register trough");
    continuous
        .fluid_ledger
        .bind_port("fountain_inlet", "basin")
        .expect("bind port");
    continuous.fluid_ledger.register_source(FluidSource {
        id: "spring".to_string(),
        target_container_id: "basin".to_string(),
        fluid_kind: FluidKind::Water,
        flow_rate_lps: 10.0,
        enabled: true,
    });
    continuous.fluid_ledger.register_sink(FluidSink {
        id: "trough_drain".to_string(),
        source_container_id: "trough".to_string(),
        max_drain_rate_lps: 4.0,
        enabled: true,
    });

    // Exact Astra probe operations before first step:
    // basin: +65L (60L accepted, 5L overflow), -25L drain, -2L evap => 33L
    // trough: +30L => 30L
    continuous
        .fluid_ledger
        .fill("basin", 65.0, FluidKind::Water)
        .expect("fill basin");
    continuous
        .fluid_ledger
        .drain("basin", 25.0)
        .expect("drain basin");
    continuous
        .fluid_ledger
        .evaporate("basin", 2.0)
        .expect("evap basin");
    continuous
        .fluid_ledger
        .fill("trough", 30.0, FluidKind::Water)
        .expect("fill trough");

    // Step 1 second (20 ticks): basin 33 + 10 = 43L, trough 30 - 4 = 26L, total = 69L
    continuous.step(1000);
    assert!(
        (continuous.fluid_ledger.total_liquid_liters() - 69.0).abs() <= 1e-12,
        "expected 69L after first second"
    );
    assert!((continuous.fluid_ledger.total_injected_liters() - 105.0).abs() <= 1e-12);
    assert!((continuous.fluid_ledger.drained_liters() - 29.0).abs() <= 1e-12);
    assert!((continuous.fluid_ledger.overflow_liters() - 5.0).abs() <= 1e-12);
    assert!((continuous.fluid_ledger.evaporated_liters() - 2.0).abs() <= 1e-12);
    assert!(continuous.fluid_ledger.mass_conservation_error() <= 1e-12);

    // Save -> Restore mid-run
    let mid_snap = continuous.snapshot_json().expect("snapshot mid-run");
    let mut restored = SeedSession::restore_snapshot_json(&mid_snap).expect("restore mid-run");

    // Verify immediate post-restore continuity (sources, sinks, ports, cumulative accounts)
    assert_eq!(restored.fluid_ledger.sources().len(), 1);
    assert_eq!(restored.fluid_ledger.sinks().len(), 1);
    assert_eq!(
        restored.fluid_ledger.container_id_for_port("fountain_inlet"),
        Some("basin")
    );
    assert!((restored.fluid_ledger.total_injected_liters() - 105.0).abs() <= 1e-12);
    assert!((restored.fluid_ledger.drained_liters() - 29.0).abs() <= 1e-12);
    assert!((restored.fluid_ledger.overflow_liters() - 5.0).abs() <= 1e-12);
    assert!((restored.fluid_ledger.evaporated_liters() - 2.0).abs() <= 1e-12);
    assert!(restored.fluid_ledger.mass_conservation_error() <= 1e-12);

    // Continue both for another 1 second (20 ticks): basin 43+10=53L, trough 26-4=22L, total=75L
    continuous.step(1000);
    restored.step(1000);

    let cont_total = continuous.fluid_ledger.total_liquid_liters();
    let rest_total = restored.fluid_ledger.total_liquid_liters();
    assert!(
        (cont_total - 75.0).abs() <= 1e-12,
        "continuous expected 75L, got {cont_total}"
    );
    assert!(
        (rest_total - 75.0).abs() <= 1e-12,
        "restored expected 75L, got {rest_total}"
    );
    assert_eq!(cont_total.to_bits(), rest_total.to_bits());
    assert!(
        (restored
            .fluid_ledger
            .get_container("basin")
            .expect("basin")
            .volume_liters
            - 53.0)
            .abs()
            <= 1e-12
    );
    assert!(
        (restored
            .fluid_ledger
            .get_container("trough")
            .expect("trough")
            .volume_liters
            - 22.0)
            .abs()
            <= 1e-12
    );
    assert!((restored.fluid_ledger.total_injected_liters() - 115.0).abs() <= 1e-12);
    assert!((restored.fluid_ledger.drained_liters() - 33.0).abs() <= 1e-12);
    assert!(restored.fluid_ledger.mass_conservation_error() <= 1e-12);
    assert_eq!(
        restored.snapshot_json().expect("restored snap"),
        continuous.snapshot_json().expect("continuous snap")
    );

    // WorldCheckpoint barrier continuity for FluidLedger
    let mut barrier_state = WorldBarrierState::default();
    barrier_state.epoch = continuous.scope.epoch;
    barrier_state.rng.world_seed = continuous.world_seed;
    let cp =
        barrier_with_fluid_ledger(&barrier_state, &continuous.fluid_ledger, continuous.clock.tick)
            .expect("checkpoint with fluid ledger");
    let cp_ledger = restore_fluid_ledger(&cp)
        .expect("restore fluid ledger")
        .expect("fluid ledger present");
    assert_eq!(cp_ledger.sources().len(), 1);
    assert_eq!(cp_ledger.sinks().len(), 1);
    assert!((cp_ledger.total_liquid_liters() - 75.0).abs() <= 1e-12);
    assert!(cp_ledger.mass_conservation_error() <= 1e-12);

    // Conservation-tampered FluidLedgerStateSnapshot must fail closed
    let mut bad_snap = continuous.fluid_ledger.to_state_snapshot();
    bad_snap.total_injected_liters += 50.0;
    assert!(FluidLedger::from_state_snapshot(bad_snap).is_err());
}

// -----------------------------------------------------------------------------
// Fix 3 — Single Authoritative Write Semantics, Idempotency & Save Guard
// -----------------------------------------------------------------------------

#[test]
fn fix3_single_authoritative_write_semantics_idempotency_and_save_guard() {
    let mut session = SeedSession::new_from_seed(2026);
    assert_eq!(session.revision, 0);
    assert_eq!(session.clock.day, 0);

    // 1. dispatch_command_json goes through the SAME prepare/commit pipeline:
    //    bumps revision, logs event_bus + world_deltas + sim_log + causal_trace, and deduplicates!
    let rest_cmd = json!({
        "cmd": "long_rest",
        "command_id": "cmd_rest_01",
        "days": 3,
        "region_id": "harbor_ward"
    })
    .to_string();

    let first_reply: Value =
        serde_json::from_str(&session.dispatch_command_json(&rest_cmd)).expect("first json");
    assert_eq!(first_reply["ok"], Value::Bool(true));
    assert_eq!(first_reply["replayed"], Value::Bool(false));
    assert_eq!(session.revision, 1);
    assert_eq!(
        session
            .dormant_regions
            .get_region("harbor_ward")
            .expect("harbor_ward registered")
            .days_elapsed,
        3
    );
    assert!(session.event_bus.len() > 0);
    assert!(session.sim_log.len() > 0);
    assert!(session.sim_log.verify_chain().is_ok());
    assert!(session.world_deltas.verify_chain());

    // Duplicate command_id with identical payload replays WITHOUT advancing days or revision
    let replay_reply: Value =
        serde_json::from_str(&session.dispatch_command_json(&rest_cmd)).expect("replay json");
    assert_eq!(replay_reply["ok"], Value::Bool(true));
    assert_eq!(replay_reply["replayed"], Value::Bool(true));
    assert_eq!(session.revision, 1);
    assert_eq!(
        session
            .dormant_regions
            .get_region("harbor_ward")
            .expect("harbor_ward")
            .days_elapsed,
        3,
        "duplicate rest must NOT double-advance days"
    );

    // Duplicate command_id persists across save/restore too!
    let snap = session.snapshot_json().expect("snap");
    let mut restored = SeedSession::restore_snapshot_json(&snap).expect("restore");
    let post_restore_replay: Value =
        serde_json::from_str(&restored.dispatch_command_json(&rest_cmd)).expect("replay after load");
    assert_eq!(post_restore_replay["ok"], Value::Bool(true));
    assert_eq!(post_restore_replay["replayed"], Value::Bool(true));
    assert_eq!(
        restored
            .dormant_regions
            .get_region("harbor_ward")
            .expect("harbor_ward")
            .days_elapsed,
        3
    );
    assert_eq!(restored.revision, 1);

    // Same command_id with mutated payload MUST fail with payload_conflict and 0 mutation
    let conflict_cmd = json!({
        "cmd": "long_rest",
        "command_id": "cmd_rest_01",
        "days": 5,
        "region_id": "harbor_ward"
    })
    .to_string();
    let conflict_reply: Value =
        serde_json::from_str(&restored.dispatch_command_json(&conflict_cmd)).expect("conflict json");
    assert_eq!(conflict_reply["ok"], Value::Bool(false));
    assert_eq!(
        conflict_reply["code"],
        Value::String("payload_conflict".to_string())
    );
    assert_eq!(
        restored
            .dormant_regions
            .get_region("harbor_ward")
            .expect("harbor_ward")
            .days_elapsed,
        3
    );
    assert_eq!(restored.revision, 1);

    // 2. Save guard blocks ALL mutating entrypoints (step, try_step*, dispatch*, prepare, restore)
    restored.begin_save_guard().expect("enter save guard");
    let rev_before_guard = restored.revision;
    let tick_before_guard = restored.clock.tick;
    let day_before_guard = restored.clock.day;

    restored.step(500);
    assert_eq!(
        restored.clock.tick, tick_before_guard,
        "step() must be blocked during save guard"
    );
    assert_eq!(
        restored.revision, rev_before_guard,
        "revision must not change during save guard"
    );

    let err_step = restored
        .try_step(250)
        .expect_err("try_step must reject under save guard");
    assert_eq!(err_step.code, RejectCode::Unavailable);

    let err_60hz = restored
        .try_step_fixed_60hz(60)
        .expect_err("try_step_fixed_60hz must reject under save guard");
    assert_eq!(err_60hz.code, RejectCode::Unavailable);

    let err_f64 = restored
        .try_step_f64_ms(100.0)
        .expect_err("try_step_f64_ms must reject under save guard");
    assert_eq!(err_f64.code, RejectCode::Unavailable);

    let guarded_dispatch: Value = serde_json::from_str(&restored.dispatch_command_with_id(
        "cmd_blocked_by_save",
        &json!({"cmd": "long_rest", "days": 2}).to_string(),
    ))
    .expect("guarded dispatch");
    assert_eq!(guarded_dispatch["ok"], Value::Bool(false));
    assert_eq!(
        guarded_dispatch["code"],
        Value::String("unavailable".to_string())
    );

    let host = Principal::new("host", "host", restored.scope.epoch, vec!["*".to_string()]);
    let raw_cmd = Command {
        v: 1,
        scope: restored.scope.clone(),
        command_id: "cmd_prepare_blocked".to_string(),
        expected_rev: restored.revision,
        kind: "noop".to_string(),
        body: json!({}),
    };
    let err_prepare = restored
        .prepare(&host, &raw_cmd)
        .expect_err("prepare must reject under save guard");
    assert_eq!(err_prepare.code, RejectCode::Unavailable);

    let err_restore = restored
        .restore_candidate(&snap)
        .expect_err("restore_candidate must reject under save guard");
    assert_eq!(err_restore.code, RejectCode::Unavailable);

    assert_eq!(restored.clock.tick, tick_before_guard);
    assert_eq!(restored.clock.day, day_before_guard);
    assert_eq!(restored.revision, rev_before_guard);

    // Releasing save guard resumes stepping & commands cleanly
    restored.end_save_guard();
    restored.step(100);
    assert_eq!(restored.clock.tick, tick_before_guard + 2);
}

// -----------------------------------------------------------------------------
// Fix 4 — Single-Spend Hydro->Mill Energy Ledger & Sub-Joule Carry
// -----------------------------------------------------------------------------

fn make_astra_mill() -> Worksite {
    Worksite {
        worksite_id: "mill_cinder_river".into(),
        kind: WorksiteKind::Cooking,
        region_id: "region_river_vale".into(),
        owner_id: "guild_miller_01".into(),
        expected_input_item_id: "wheat_grain".into(),
        required_input_qty: 10,
        output_item_id: "milled_flour".into(),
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
    }
}

fn make_astra_crew() -> CrewRoster {
    CrewRoster::new(vec![CrewMember::active("npc_miller_ada", "miller")])
}

fn make_astra_lot(id: &str, item: &str, qty: u64) -> TrackedLot {
    TrackedLot::new(
        id,
        item,
        qty,
        500,
        "farm_river_01",
        48_000,
        1_000,
        160,
        20,
        320,
        "plot_river_wheat_01",
        "npc_miller_ada",
    )
}

fn make_power_ev(id: &str, src: &str, tick: u64, j: u64) -> PowerDeliveryEvent {
    PowerDeliveryEvent {
        event_id: id.into(),
        source_id: src.into(),
        tick,
        delivered_work_j: j,
        visual_wheel_angle_deg: 90,
    }
}

#[test]
fn fix4_single_spend_hydro_waterwheel_to_mill_energy_ledger() {
    let calm_weather = WeatherCondition {
        wind_speed_mps_tenths: 30,
        rain_flux_mm_h_tenths: 0,
        snow_flux_mm_h_tenths: 0,
        temperature_c_tenths: 180,
    };

    // 1. Real step_waterwheel_coupling sub-joule carry & zero-fake-spin invariant
    let mut locked_wheel = WaterwheelCoupleState::new(18.0, 1.4, 0.55);
    locked_wheel.stream_connected = true;
    locked_wheel.shaft_locked = true;
    locked_wheel.inflow_velocity = [2.8, 0.0, 0.0];
    locked_wheel.head_drop_m = 2.0;
    locked_wheel.volumetric_flow_m3_s = 0.25;
    locked_wheel.millstone_load_torque_nm = 25.0;
    let locked_rep = step_waterwheel_coupling(&mut locked_wheel, 0.05);
    assert_eq!(locked_rep.load_work_delta_j, 0.0);

    let mut locked_power = PowerLedger::new();
    let locked_ev = locked_power
        .credit_waterwheel_step("mill_wheel", 1, &locked_rep)
        .expect("locked credit");
    assert!(locked_ev.is_none());
    assert_eq!(locked_power.available_j(), 0);

    // Unlocked coupled waterwheel with steady inflow accumulates exact load_work_delta_j
    let mut wheel = WaterwheelCoupleState::new(18.0, 1.4, 0.55);
    wheel.stream_connected = true;
    wheel.shaft_locked = false;
    wheel.inflow_velocity = [3.2, 0.0, 0.0];
    wheel.head_drop_m = 2.4;
    wheel.volumetric_flow_m3_s = 0.35;
    wheel.millstone_load_torque_nm = 30.0;
    let mut wheel_power = PowerLedger::new();
    let mut raw_load_work_sum = 0.0_f64;
    for tick in 1..=120u64 {
        let rep = step_waterwheel_coupling(&mut wheel, 0.05);
        raw_load_work_sum += rep.load_work_delta_j.max(0.0);
        wheel_power
            .credit_waterwheel_step("mill_wheel", tick, &rep)
            .expect("credit step");
    }
    assert!(
        raw_load_work_sum > 200.0,
        "coupled waterwheel must produce real load work, got {raw_load_work_sum}"
    );
    let accounted = (wheel_power.total_credited_j() as f64) + wheel_power.total_sub_joule_carry();
    assert!(
        (accounted - raw_load_work_sum).abs() <= 1e-9,
        "whole credited ({}) + carry ({}) must equal exact raw load_work_delta_j ({})",
        wheel_power.total_credited_j(),
        wheel_power.total_sub_joule_carry(),
        raw_load_work_sum
    );
    assert_eq!(wheel_power.conservation_error_j(), 0);

    // 2. Astra Counterexample 4A: ONE 400 J delivery CANNOT satisfy TWO 400 J orders!
    let mut ledger = PowerLedger::new();
    let mut mill = make_astra_mill();
    let mut crew = make_astra_crew();
    let mut wheat = make_astra_lot("lot_wheat_01", "wheat_grain", 20);
    ledger
        .credit_delivery(&make_power_ev("hydro:tick10", "mill_wheel", 10, 400))
        .expect("credit 400 J");

    let receipt_a = ledger
        .schedule_work_atomic(
            &mut mill,
            &mut crew,
            &mut wheat,
            "order_a",
            &calm_weather,
            10,
            None,
        )
        .expect("first 400 J order succeeds");
    assert_eq!(receipt_a.order_id, "order_a");
    assert_eq!(receipt_a.power_consumed_j, 400);
    assert_eq!(ledger.available_j(), 0);
    assert_eq!(ledger.total_consumed_j(), 400);
    assert_eq!(wheat.qty, 10);

    let err_b = ledger
        .schedule_work_atomic(
            &mut mill,
            &mut crew,
            &mut wheat,
            "order_b",
            &calm_weather,
            10,
            None,
        )
        .expect_err("second 400 J order MUST be rejected — no double-spend!");
    assert!(matches!(
        err_b,
        PowerLedgerError::WorkLife(WorldLifeError::InsufficientPower { .. })
            | PowerLedgerError::InsufficientPower { .. }
    ));
    assert_eq!(wheat.qty, 10, "rejected order must not consume wheat");
    assert_eq!(mill.completed_orders, 1);
    assert_eq!(ledger.conservation_error_j(), 0);

    // 3. Astra Counterexample 4B: Duplicate event_id in slice MUST NOT double-credit!
    let mut dup_ledger = PowerLedger::new();
    let mut dup_mill = make_astra_mill();
    let mut dup_crew = make_astra_crew();
    let mut dup_lots = BTreeMap::new();
    dup_lots.insert(
        "lot_wheat_01".to_string(),
        make_astra_lot("lot_wheat_01", "wheat_grain", 20),
    );
    let dup_supply = [
        make_power_ev("dup_ev_1", "mill_wheel", 10, 200),
        make_power_ev("dup_ev_1", "mill_wheel", 10, 200),
    ];
    let dup_batch = dup_ledger
        .settle_batch_deterministic(
            &dup_supply,
            &mut dup_mill,
            &mut dup_crew,
            &mut dup_lots,
            &[("order_a".to_string(), "lot_wheat_01".to_string())],
            &calm_weather,
            10,
            None,
        )
        .expect("batch runs");
    assert_eq!(dup_batch.credited_j, 200);
    assert_eq!(dup_batch.duplicate_events_ignored, 1);
    assert_eq!(
        dup_batch.accepted_receipts.len(),
        0,
        "200 J single credit cannot pay 400 J order"
    );
    assert_eq!(dup_batch.rejected_orders.len(), 1);
    assert_eq!(dup_ledger.available_j(), 200);

    // 4. Remainder accounting (250 J + 200 J - 400 J = 50 J) + rejected wrong-item order spends 0 J
    //    + order-independent deterministic settlement under reversed inputs!
    let supplies_fwd = vec![
        make_power_ev("ev_1", "mill_wheel", 10, 250),
        make_power_ev("ev_2", "mill_wheel", 11, 200),
    ];
    let reqs_fwd = vec![
        ("order_0_bad_item".to_string(), "lot_bad_barley".to_string()),
        ("order_1_wheat".to_string(), "lot_wheat_01".to_string()),
    ];
    let mut supplies_rev = supplies_fwd.clone();
    supplies_rev.reverse();
    let mut reqs_rev = reqs_fwd.clone();
    reqs_rev.reverse();

    let run_batch = |sup: &[PowerDeliveryEvent], reqs: &[(String, String)]| {
        let mut l = PowerLedger::new();
        let mut m = make_astra_mill();
        let mut c = make_astra_crew();
        let mut lots = BTreeMap::new();
        lots.insert(
            "lot_wheat_01".to_string(),
            make_astra_lot("lot_wheat_01", "wheat_grain", 20),
        );
        lots.insert(
            "lot_bad_barley".to_string(),
            make_astra_lot("lot_bad_barley", "barley_grain", 20),
        );
        let res = l
            .settle_batch_deterministic(sup, &mut m, &mut c, &mut lots, reqs, &calm_weather, 12, None)
            .expect("settle");
        (l, m, lots, res)
    };

    let (l_fwd, m_fwd, lots_fwd, res_fwd) = run_batch(&supplies_fwd, &reqs_fwd);
    let (l_rev, m_rev, lots_rev, res_rev) = run_batch(&supplies_rev, &reqs_rev);

    assert_eq!(res_fwd.accepted_receipts.len(), 1);
    assert_eq!(res_fwd.rejected_orders.len(), 1);
    assert_eq!(res_fwd.accepted_receipts, res_rev.accepted_receipts);
    assert_eq!(res_fwd.rejected_orders, res_rev.rejected_orders);
    assert_eq!(l_fwd.available_j(), 50, "250+200-400 must leave exact 50 J");
    assert_eq!(l_fwd.available_j(), l_rev.available_j());
    assert_eq!(m_fwd.completed_orders, m_rev.completed_orders);
    assert_eq!(lots_fwd["lot_wheat_01"].qty, lots_rev["lot_wheat_01"].qty);
    assert_eq!(l_fwd.conservation_error_j(), 0);
}

#[test]
fn fix4_power_ledger_persists_across_session_snapshot_restore() {
    let mut session = SeedSession::new_from_seed(4040);
    session.bootstrap_playable_world(None);
    session.step(2000); // 40 ticks -> accumulates hydro power and sub-joule carry

    let credited_before = session.power_ledger.total_credited_j();
    let available_before = session.power_ledger.available_j();
    let carry_before = session.power_ledger.total_sub_joule_carry();
    assert!(credited_before > 0);

    let snap = session.snapshot_json().expect("power snapshot");
    let mut restored = SeedSession::restore_snapshot_json(&snap).expect("restore power snapshot");
    assert_eq!(restored.power_ledger.total_credited_j(), credited_before);
    assert_eq!(restored.power_ledger.available_j(), available_before);
    assert_eq!(
        restored.power_ledger.total_sub_joule_carry().to_bits(),
        carry_before.to_bits()
    );
    assert_eq!(restored.power_ledger.conservation_error_j(), 0);

    // Verify bit-identical future energy trajectory across continuous vs restored
    session.step(1000);
    restored.step(1000);
    assert_eq!(
        restored.power_ledger.total_credited_j(),
        session.power_ledger.total_credited_j()
    );
    assert_eq!(
        restored.power_ledger.total_consumed_j(),
        session.power_ledger.total_consumed_j()
    );
    assert_eq!(restored.mill_output_count, session.mill_output_count);
    assert_eq!(
        restored.snapshot_json().expect("restored snap"),
        session.snapshot_json().expect("continuous snap")
    );
}

// -----------------------------------------------------------------------------
// Fix 5 — Live SystemRegistry + Executable RulePack Arbitration + explain()
//         (Including Zero-Kernel-Edit Sci-Fi Orbital Station Proof)
// -----------------------------------------------------------------------------

#[derive(Debug)]
struct DagOrderSystem {
    name: &'static str,
    phase: u32,
    deps: &'static [&'static str],
    outputs: &'static [&'static str],
    write_domain: &'static str,
}

impl SeedSystem for DagOrderSystem {
    fn name(&self) -> &'static str {
        self.name
    }
    fn phase(&self) -> u32 {
        self.phase
    }
    fn dependencies(&self) -> &'static [&'static str] {
        self.deps
    }
    fn outputs(&self) -> &'static [&'static str] {
        self.outputs
    }
    fn step(&mut self, frame: &Frame, draft: &mut Draft) -> Result<(), Reject> {
        draft.push_patch(
            self.name,
            self.write_domain,
            "state",
            format!("{}:t{}", self.name, frame.tick.0),
        );
        draft.push_event(
            self.name,
            "dag_step",
            format!("{{\"tick\":{}}}", frame.tick.0),
        );
        Ok(())
    }
}

fn make_rule(
    id: &str,
    namespace: &str,
    layer: RuleLayer,
    condition: Value,
    effect: Value,
) -> DeclarativeRule {
    DeclarativeRule {
        id: id.to_string(),
        namespace: namespace.to_string(),
        layer,
        semantic_kind: "declarative_rule".to_string(),
        trigger: "on_tick".to_string(),
        condition,
        effect,
        refs: Vec::new(),
        read_only: true,
        is_override: false,
    }
}

#[test]
fn fix5_live_system_registry_executable_rule_pack_and_orbital_second_genre() {
    // 1. Live SystemRegistry topological DAG ordering & atomic write-scope rollback
    let mut reg = SystemRegistry::new();
    // Register downstream BEFORE upstream on purpose!
    reg.register(Box::new(DagOrderSystem {
        name: "beta_consumer",
        phase: 20,
        deps: &["alpha_producer"],
        outputs: &["beta_out"],
        write_domain: "beta_out",
    }))
    .expect("register beta");
    reg.register(Box::new(DagOrderSystem {
        name: "alpha_producer",
        phase: 20,
        deps: &[],
        outputs: &["alpha_out"],
        write_domain: "alpha_out",
    }))
    .expect("register alpha");
    reg.validate_dependencies().expect("valid DAG");
    assert_eq!(reg.ordered_names(), vec!["alpha_producer", "beta_consumer"]);

    let scope = Scope::default();
    let frame = Frame::new(scope.clone(), Tick(1), 0, Step::fixed_60hz(1));
    let mut draft = Draft::new(scope.clone(), 1);
    reg.step_all(&frame, &mut draft).expect("dag step succeeds");
    assert_eq!(
        draft.executed_systems,
        vec!["alpha_producer", "beta_consumer"]
    );

    // Rogue system attempting to write an undeclared slice MUST fail and leave Draft clean!
    let mut rogue_reg = SystemRegistry::new();
    rogue_reg
        .register(Box::new(DagOrderSystem {
            name: "good_sys",
            phase: 10,
            deps: &[],
            outputs: &["good_slice"],
            write_domain: "good_slice",
        }))
        .expect("register good");
    rogue_reg
        .register(Box::new(DagOrderSystem {
            name: "rogue_sys",
            phase: 20,
            deps: &["good_sys"],
            outputs: &["declared_slice"],
            write_domain: "unauthorized_slice",
        }))
        .expect("register rogue");
    let mut rogue_draft = Draft::new(scope, 1);
    let rogue_err = rogue_reg
        .step_all(&frame, &mut rogue_draft)
        .expect_err("undeclared write must be rejected");
    assert_eq!(rogue_err.code, RejectCode::NotAuthorized);
    assert!(
        rogue_draft.patches.is_empty() && rogue_draft.events.is_empty(),
        "atomic draft staging must roll back earlier system writes on failure"
    );

    // 2. Live executable RulePack inside SeedSession::step():
    //    Competing exclusive rules + over-budget power rejection + Sci-Fi Orbital Depressurization/Repair
    let mut session = SeedSession::new_from_seed(9001);
    session.world_metrics.insert("cabin_kpa".to_string(), 101.0);
    session.world_metrics.insert("patch_bots".to_string(), 0.0);
    session
        .world_tags
        .insert("hull_state".to_string(), "breached".to_string());
    session
        .power_ledger
        .credit_delivery(&make_power_ev("solar_array:t0", "solar_array", 0, 50))
        .expect("credit 50 J");

    let ns = "orbital_station";
    let orbital_pack = RulePack {
        namespace: ns.to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::WorldSetting,
        dependencies: Vec::new(),
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: BTreeMap::new(),
        rules: vec![
            // Competing exclusive rules on resource_key "airlock_seal": high priority wins, low loses!
            make_rule(
                "seal_low_priority",
                ns,
                RuleLayer::WorldSetting,
                json!({"tagEquals": {"key": "hull_state", "value": "breached"}}),
                json!({
                    "op": "set_tag",
                    "key": "seal_mode",
                    "value": "vent_manual",
                    "priority": 10,
                    "resource_key": "airlock_seal",
                    "conflict_policy": "exclusive"
                }),
            ),
            make_rule(
                "seal_high_priority",
                ns,
                RuleLayer::WorldSetting,
                json!({"tagEquals": {"key": "hull_state", "value": "breached"}}),
                json!({
                    "op": "set_tag",
                    "key": "seal_mode",
                    "value": "emergency_bulkhead",
                    "priority": 50,
                    "resource_key": "airlock_seal",
                    "conflict_policy": "exclusive"
                }),
            ),
            // Over-budget power claim (needs 200 J, only 50 J available -> MUST be rejected, 0 J spent!)
            make_rule(
                "heavy_laser_overbudget",
                ns,
                RuleLayer::WorldSetting,
                json!({"everyTicks": 1}),
                json!({
                    "op": "claim_power",
                    "consumer_id": "defense_grid",
                    "amount_j": 200,
                    "priority": 40,
                    "resource_key": "defense_grid"
                }),
            ),
            // Sci-fi depressurization when hull is breached
            make_rule(
                "hull_breach_depressurize",
                ns,
                RuleLayer::WorldSetting,
                json!({"tagEquals": {"key": "hull_state", "value": "breached"}}),
                json!({
                    "op": "delta_metric",
                    "key": "cabin_kpa",
                    "delta": -10.0,
                    "min": 0.0,
                    "priority": 30
                }),
            ),
            // Sci-fi repair bot seals hull when patch_bots >= 1
            make_rule(
                "pressure_patch_seal",
                ns,
                RuleLayer::WorldSetting,
                json!({
                    "all": [
                        {"tagEquals": {"key": "hull_state", "value": "breached"}},
                        {"metric": "patch_bots", "op": ">=", "value": 1.0}
                    ]
                }),
                json!({
                    "priority": 80,
                    "ops": [
                        {"op": "set_tag", "key": "hull_state", "value": "sealed"},
                        {"op": "delta_metric", "key": "cabin_kpa", "delta": 25.0, "max": 101.0}
                    ]
                }),
            ),
        ],
    };

    let bundle = session
        .install_rule_packs(&[orbital_pack])
        .expect("compile & install orbital RulePack");
    let bundle_digest = bundle.content_digest.clone();
    assert!(!bundle_digest.is_empty());

    // Step 2 ticks (100 ms): depressurizes 101 -> 91 -> 81 kPa; emergency_bulkhead wins; over-budget rejected!
    let step_rep = session.try_step(100).expect("step orbital session");
    assert_eq!(step_rep.ticks_advanced, 2);
    assert!(step_rep.accepted_rule_count >= 4);
    assert!(step_rep.rejected_rule_count >= 4);
    assert_eq!(
        session.world_tags.get("seal_mode").map(String::as_str),
        Some("emergency_bulkhead"),
        "higher priority exclusive rule must win"
    );
    assert!(
        (*session.world_metrics.get("cabin_kpa").expect("cabin_kpa") - 81.0).abs() <= 1e-9,
        "cabin pressure must drop by 20 kPa over 2 ticks"
    );
    assert_eq!(
        session.power_ledger.available_j(),
        50,
        "rejected over-budget power rule must deduct 0 J"
    );

    // Verify RulePack + metrics + tags survive full snapshot save/restore!
    let orbital_snap = session.snapshot_json().expect("orbital snapshot");
    let mut restored = SeedSession::restore_snapshot_json(&orbital_snap).expect("restore orbital");
    assert_eq!(
        restored
            .compiled_rules
            .as_ref()
            .map(|p| p.bundle_digest.as_str()),
        Some(bundle_digest.as_str())
    );

    // Deploy patch bot and advance 1 tick (50 ms): hull seals and pressure recovers!
    restored.world_metrics.insert("patch_bots".to_string(), 1.0);
    restored.step(50);
    assert_eq!(
        restored.world_tags.get("hull_state").map(String::as_str),
        Some("sealed"),
        "patch bot rule must seal hull without any kernel edits"
    );
    let kpa_after_seal = *restored.world_metrics.get("cabin_kpa").expect("kpa");
    restored.step(50);
    assert_eq!(
        *restored.world_metrics.get("cabin_kpa").expect("kpa"),
        kpa_after_seal,
        "once sealed, hull_breach_depressurize must stop firing"
    );

    // Verify explain() causal journal provenance
    let records = restored.explain(64);
    assert!(!records.is_empty());
    assert!(
        records.iter().any(|r| {
            r.rule_id.as_deref() == Some("orbital_station:seal_high_priority")
                && r.bundle_digest.as_deref() == Some(bundle_digest.as_str())
        }),
        "explain() must surface winning rule provenance & bundle_digest"
    );
    assert!(
        records.iter().any(|r| {
            r.rule_id.as_deref() == Some("orbital_station:seal_low_priority")
                && r.outcome == "rejected"
        }),
        "explain() must surface rejected exclusive rule"
    );
    assert!(
        records.iter().any(|r| {
            r.rule_id.as_deref() == Some("orbital_station:heavy_laser_overbudget")
                && r.outcome == "rejected"
        }),
        "explain() must surface rejected over-budget power rule"
    );
    assert!(
        records.iter().any(|r| r.entry_hash.is_some()),
        "explain() must expose chained sim_log hashes"
    );
    assert!(restored.sim_log.verify_chain().is_ok());
    let _ = RuleConflictPolicy::Exclusive;
}

#[test]
fn fix5_rule_pack_rejects_unknown_op_and_executable_code_fail_closed() {
    let mut session = SeedSession::new_from_seed(5050);

    let bad_op_pack = RulePack {
        namespace: "bad_op_mod".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::ModOverride,
        dependencies: Vec::new(),
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: BTreeMap::new(),
        rules: vec![make_rule(
            "illegal_op",
            "bad_op_mod",
            RuleLayer::ModOverride,
            json!({"everyTicks": 1}),
            json!({"op": "shell_exec", "cmd": "rm -rf /"}),
        )],
    };
    assert!(
        session.install_rule_packs(&[bad_op_pack]).is_err(),
        "unknown effect op must be rejected at compile time"
    );
    assert!(
        session.compiled_rules.is_none(),
        "failed install must leave compiled_rules untouched"
    );

    let script_pack = RulePack {
        namespace: "bad_script_mod".to_string(),
        version: "1.0.0".to_string(),
        content_digest: None,
        layer: RuleLayer::ModOverride,
        dependencies: Vec::new(),
        permissions: PackPermissions::default(),
        limits: PackLimits::default(),
        tables: BTreeMap::new(),
        rules: vec![make_rule(
            "inline_js",
            "bad_script_mod",
            RuleLayer::ModOverride,
            json!({"script": "function() { return true; }"}),
            json!({"op": "set_tag", "key": "x", "value": "y"}),
        )],
    };
    assert!(
        session.install_rule_packs(&[script_pack]).is_err(),
        "embedded executable script must be rejected fail-closed"
    );
}

// -----------------------------------------------------------------------------
// Unified Playable World Multi-Domain Loop + F5/F9 Snapshot Roundtrip
// -----------------------------------------------------------------------------

#[test]
fn unified_multi_domain_playable_world_loop_and_save_restore() {
    let mut session = SeedSession::new_from_seed(202604);
    session.bootstrap_playable_world(None);

    // Advance 4 seconds (80 ticks) so waterwheel generates real energy and auto-mills flour!
    let rep = session.try_step(4000).expect("step playable world");
    assert_eq!(rep.ticks_advanced, 80);
    assert!(
        session.fluid_exchange.cumulative_load_work_j > 0.0,
        "coupled waterwheel must generate positive load work"
    );
    assert!(
        session.power_ledger.total_credited_j() > 0,
        "PowerLedger must credit whole joules from waterwheel"
    );
    assert_eq!(session.power_ledger.conservation_error_j(), 0);
    assert!(session.fluid_ledger.mass_conservation_error() <= 1e-12);
    assert!(!session.ecology_creatures.is_empty());

    // Exercise unified gameplay commands with explicit idempotency IDs:
    // 1) Bucket scoop & pour
    let scoop: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "play_scoop_1",
        &json!({"cmd": "bucket_scoop", "from": "canal_basin", "to": "player_bucket", "liters": 5.0})
            .to_string(),
    ))
    .expect("scoop");
    assert_eq!(scoop["ok"], Value::Bool(true));

    let pour: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "play_pour_1",
        &json!({"cmd": "bucket_pour", "from": "player_bucket", "to": "quench_trough", "liters": 5.0})
            .to_string(),
    ))
    .expect("pour");
    assert_eq!(pour["ok"], Value::Bool(true));
    assert!(session.fluid_ledger.mass_conservation_error() <= 1e-12);

    // 2) Spells: fire, ice, hydro
    for (id, elem) in [
        ("spell_fire", "fire"),
        ("spell_ice", "ice"),
        ("spell_hydro", "hydro"),
    ] {
        let spell: Value = serde_json::from_str(&session.dispatch_command_with_id(
            id,
            &json!({"cmd": "cast_spell", "element": elem, "node_id": "hearth_brazier_01", "container_id": "quench_trough", "liters": 1.0, "entity_id": 1})
                .to_string(),
        ))
        .expect("spell");
        assert_eq!(
            spell["ok"],
            Value::Bool(true),
            "spell {elem} should succeed"
        );
    }

    // 3) Combat start, attack, switch mode
    let c_start: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "combat_start_1",
        &json!({"cmd": "combat_start", "mode": "realtime"}).to_string(),
    ))
    .expect("combat_start");
    assert_eq!(c_start["ok"], Value::Bool(true));
    assert!(session.combat.is_active());

    let c_atk: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "combat_atk_1",
        &json!({"cmd": "combat_attack", "caster_id": "hero", "target_id": "dummy_raider", "skill_id": "slash"})
            .to_string(),
    ))
    .expect("combat_attack");
    assert_eq!(c_atk["ok"], Value::Bool(true));

    let c_mode: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "combat_mode_1",
        &json!({"cmd": "combat_switch_mode", "mode": "turn_based"}).to_string(),
    ))
    .expect("combat_switch_mode");
    assert_eq!(c_mode["ok"], Value::Bool(true));

    // 4) Quest accept + trigger + turn-in
    let q_accept: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "quest_acc_1",
        &json!({"cmd": "accept_quest", "quest_id": seed_core::quest::VERTICAL_SLICE_QUEST_ID})
            .to_string(),
    ))
    .expect("accept_quest");
    assert_eq!(q_accept["ok"], Value::Bool(true));

    let q_trig: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "quest_trig_1",
        &json!({"cmd": "trigger_quest_event", "kind": "CollectItem", "target": "stone_trough_water_sample"})
            .to_string(),
    ))
    .expect("trigger_quest_event");
    assert_eq!(q_trig["ok"], Value::Bool(true));

    let q_turnin: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "quest_turnin_1",
        &json!({"cmd": "turn_in_quest", "quest_id": seed_core::quest::VERTICAL_SLICE_QUEST_ID, "reward_coins": 50})
            .to_string(),
    ))
    .expect("turn_in_quest");
    assert_eq!(q_turnin["ok"], Value::Bool(true));

    // 5) Trade buy + craft
    let coins_before = session.player_coins;
    let buy: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "trade_buy_1",
        &json!({"cmd": "trade_buy", "item_id": "quench_salt", "quantity": 1}).to_string(),
    ))
    .expect("trade_buy");
    assert_eq!(buy["ok"], Value::Bool(true));
    assert!(session.player_coins < coins_before);

    let craft: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "craft_1",
        &json!({"cmd": "craft_item", "input_item": "wheat_grain", "input_qty": 2, "output_item": "flatbread", "output_qty": 1})
            .to_string(),
    ))
    .expect("craft_item");
    assert_eq!(craft["ok"], Value::Bool(true));

    // 6) Weather + buff + door/chest interact + sluice sync
    let wx: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "wx_rain_1",
        &json!({"cmd": "set_weather", "weather": "rain"}).to_string(),
    ))
    .expect("set_weather");
    assert_eq!(wx["ok"], Value::Bool(true));
    assert_eq!(session.current_weather_label(), "rain");

    let gate: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "sluice_1",
        &json!({"cmd": "set_sluice_gate", "gate_id": "sluice_mill_main", "opening01": 0.9}).to_string(),
    ))
    .expect("set_sluice_gate");
    assert_eq!(gate["ok"], Value::Bool(true));

    let door: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "door_1",
        &json!({"cmd": "interact_object", "object_id": "door_millhouse_main"})
            .to_string(),
    ))
    .expect("interact door");
    assert_eq!(door["ok"], Value::Bool(true));

    let chest: Value = serde_json::from_str(&session.dispatch_command_with_id(
        "chest_1",
        &json!({"cmd": "interact_object", "object_id": "chest_harbor_supplies"})
            .to_string(),
    ))
    .expect("interact chest");
    assert_eq!(chest["ok"], Value::Bool(true));

    // Verify structured world_state_json and explain_json
    let state: Value =
        serde_json::from_str(&session.world_state_json()).expect("world_state_json");
    assert_eq!(state["ok"], Value::Bool(true));
    assert_eq!(state["weather"], Value::String("rain".to_string()));
    assert!(
        state["fluid"]["conservation_error_liters"]
            .as_f64()
            .unwrap_or(1.0)
            <= 1e-12
    );
    assert_eq!(
        state["hydro_and_mill"]["power_conservation_error_j"].as_u64(),
        Some(0)
    );

    let explained: Value = serde_json::from_str(&session.explain_json(32)).expect("explain_json");
    assert_eq!(explained["ok"], Value::Bool(true));
    assert_eq!(explained["sim_log_valid"], Value::Bool(true));
    assert!(explained["count"].as_u64().unwrap_or(0) > 0);

    // Full F5/F9 snapshot continuity: continuous vs restored for 20 more ticks (1000 ms)
    let f5_snap = session.snapshot_json().expect("F5 snapshot");
    let mut f9_restored = SeedSession::restore_snapshot_json(&f5_snap).expect("F9 restore");

    session.step(1000);
    f9_restored.step(1000);
    assert_eq!(
        f9_restored.snapshot_json().expect("f9 snap"),
        session.snapshot_json().expect("cont snap"),
        "F5/F9 save->restore->continue must remain bit-identical across all domains"
    );
}
