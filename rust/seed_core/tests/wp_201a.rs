//! 201A native acceptance tests:
//! - Bit-exact parity against JS oracle fixture `fixtures/native/201a.json`
//!   (hash128, region/stream seeds, 16-round sfc32 warmup, draws, fork non-consuming,
//!   100,000-draw 6-stream isolation, pause/rollback parity, 60 Hz exact rational second,
//!   CalendarRules, CombatClockController)
//! - Frozen kernel contracts (`Scope`, `EntityKey`, `Frame`, `Draft`, `Reject`, `RejectCode`)
//! - `SystemRegistry` duplicate/self/cycle/missing dependency rejection and stable ordering
//! - Compile-time `INSTALLED_TICKETS` presence check

use seed_core::clock::{
    COMBAT_ROUND_SECONDS, ClockError, CombatClock, CombatClockMode, RationalClock, Step, Tick,
    count_crossed_daily_threshold, count_crossed_days, count_crossed_hours, count_crossed_minutes,
    count_crossed_periodic_interval, derive_calendar_date,
};
use seed_core::kernel::{
    ClockTickSystem, Draft, EntityKey, Frame, RegisterError, Reject, RejectCode, Scope, SeedSystem,
    SystemRegistry,
};
use seed_core::rng::{
    LegacyStream, LegacyWorldRngStreams, RngError, WORLD_RNG_SCHEMA_VERSION,
    WORLD_RNG_STREAM_NAMES, compute_deterministic_hash128, derive_region_seed, derive_stream_seed,
};
use serde_json::Value;

const FIXTURE_JSON: &str = include_str!("../fixtures/native/201a.json");

fn load_fixture() -> Value {
    serde_json::from_str(FIXTURE_JSON).expect("parse 201a.json fixture")
}

fn find_case<'a>(root: &'a Value, case_id: &str) -> &'a Value {
    root["cases"]
        .as_array()
        .expect("cases array")
        .iter()
        .find(|c| c["caseId"].as_str() == Some(case_id))
        .unwrap_or_else(|| panic!("missing caseId {case_id}"))
}

fn verify_fixture_against_rust(root: &Value) -> Result<(), String> {
    // 1. hash128_vectors
    let hash_case = find_case(root, "hash128_vectors");
    let texts = hash_case["input"]["texts"]
        .as_array()
        .ok_or("hash texts missing")?;
    let expected_digests = hash_case["expected"]["digests"]
        .as_array()
        .ok_or("hash digests missing")?;
    if texts.len() != expected_digests.len() {
        return Err("hash128 length mismatch".to_string());
    }
    for (text_v, exp_v) in texts.iter().zip(expected_digests.iter()) {
        let text = text_v.as_str().ok_or("hash text not string")?;
        let exp = exp_v.as_str().ok_or("hash expected not string")?;
        let actual = compute_deterministic_hash128(text);
        if actual != exp {
            return Err(format!("hash128 mismatch for {text:?}: {actual} != {exp}"));
        }
    }

    // 2. region_and_stream_seeds
    let seed_case = find_case(root, "region_and_stream_seeds");
    let reg_a = &seed_case["input"]["regionA"];
    let reg_b = &seed_case["input"]["regionB"];
    let secret = seed_case["input"]["hostEncounterSecret"]
        .as_str()
        .ok_or("missing secret")?;

    let actual_seed_a = derive_region_seed(
        reg_a["worldSeed"].as_str().ok_or("regA worldSeed")?,
        reg_a["generatorVersion"].as_u64().ok_or("regA gv")? as u32,
        reg_a["domainId"].as_i64().ok_or("regA dom")?,
        reg_a["floorId"].as_i64().ok_or("regA fl")?,
        reg_a["regionId"].as_str().ok_or("regA regionId")?,
    )
    .map_err(|e| e.to_string())?;
    let expected_seed_a = seed_case["expected"]["regionSeedA"]
        .as_str()
        .ok_or("expected regionSeedA")?;
    if actual_seed_a != expected_seed_a {
        return Err(format!("regionSeedA mismatch: {actual_seed_a} != {expected_seed_a}"));
    }

    let actual_seed_b = derive_region_seed(
        reg_b["worldSeed"].as_str().ok_or("regB worldSeed")?,
        reg_b["generatorVersion"].as_u64().ok_or("regB gv")? as u32,
        reg_b["domainId"].as_i64().ok_or("regB dom")?,
        reg_b["floorId"].as_i64().ok_or("regB fl")?,
        reg_b["regionId"].as_str().ok_or("regB regionId")?,
    )
    .map_err(|e| e.to_string())?;
    let expected_seed_b = seed_case["expected"]["regionSeedB"]
        .as_str()
        .ok_or("expected regionSeedB")?;
    if actual_seed_b != expected_seed_b {
        return Err(format!("regionSeedB mismatch: {actual_seed_b} != {expected_seed_b}"));
    }

    for &name in &WORLD_RNG_STREAM_NAMES {
        let pub_s = derive_stream_seed(&actual_seed_a, name, None).map_err(|e| e.to_string())?;
        let exp_pub = seed_case["expected"]["publicStreamSeedsA"][name]
            .as_str()
            .ok_or("missing public stream seed")?;
        if pub_s != exp_pub {
            return Err(format!("public stream seed mismatch for {name}: {pub_s} != {exp_pub}"));
        }

        let sec_s =
            derive_stream_seed(&actual_seed_a, name, Some(secret)).map_err(|e| e.to_string())?;
        let exp_sec = seed_case["expected"]["secretStreamSeedsA"][name]
            .as_str()
            .ok_or("missing secret stream seed")?;
        if sec_s != exp_sec {
            return Err(format!("secret stream seed mismatch for {name}: {sec_s} != {exp_sec}"));
        }
        if name != "encounter" && sec_s != pub_s {
            return Err(format!("host secret leaked into non-encounter stream {name}"));
        }
        if name == "encounter" && sec_s == pub_s {
            return Err("host secret failed to alter encounter stream seed".to_string());
        }
    }

    // 3. stream_init_and_draws
    let draw_case = find_case(root, "stream_init_and_draws");
    let region = &draw_case["input"]["region"];
    let mut bundle = LegacyWorldRngStreams::new(
        region["worldSeed"].as_str().ok_or("worldSeed")?,
        region["generatorVersion"].as_u64().ok_or("gv")? as u32,
        region["domainId"].as_i64().ok_or("dom")?,
        region["floorId"].as_i64().ok_or("fl")?,
        region["regionId"].as_str().ok_or("regionId")?,
        None,
        false,
    )
    .map_err(|e| e.to_string())?;

    if bundle.schema_version != WORLD_RNG_SCHEMA_VERSION {
        return Err("schema_version mismatch".to_string());
    }

    for &name in &WORLD_RNG_STREAM_NAMES {
        let exp = &draw_case["expected"]["streams"][name];
        let stream = bundle.get_stream_mut(name).map_err(|e| e.to_string())?;
        let exp_lanes: Vec<u32> = exp["initialLanes"]
            .as_array()
            .ok_or("initialLanes")?
            .iter()
            .map(|v| v.as_u64().unwrap_or(0) as u32)
            .collect();
        if stream.lanes().to_vec() != exp_lanes {
            return Err(format!(
                "initial lanes mismatch for {name}: {:?} != {:?}",
                stream.lanes(),
                exp_lanes
            ));
        }

        for (i, v) in exp["u32Draws"]
            .as_array()
            .ok_or("u32Draws")?
            .iter()
            .enumerate()
        {
            let got = stream.next_u32().map_err(|e| e.to_string())?;
            let want = v.as_u64().ok_or("u32 item")? as u32;
            if got != want {
                return Err(format!("u32 draw {i} mismatch for {name}: {got} != {want}"));
            }
        }
        for (i, v) in exp["f64Draws"]
            .as_array()
            .ok_or("f64Draws")?
            .iter()
            .enumerate()
        {
            let got = stream.next_f64().map_err(|e| e.to_string())?;
            let want = v.as_f64().ok_or("f64 item")?;
            if got.to_bits().abs_diff(want.to_bits()) > 1 {
                return Err(format!("f64 draw {i} mismatch for {name}: {got} != {want}"));
            }
        }
        for (i, v) in exp["intDraws"]
            .as_array()
            .ok_or("intDraws")?
            .iter()
            .enumerate()
        {
            let got = stream.next_int(-50, 50).map_err(|e| e.to_string())?;
            let want = v.as_i64().ok_or("int item")?;
            if got != want {
                return Err(format!("int draw {i} mismatch for {name}: {got} != {want}"));
            }
        }
        let exp_count = exp["finalDrawCount"].as_u64().ok_or("finalDrawCount")?;
        if stream.draws != exp_count {
            return Err(format!(
                "drawCount mismatch for {name}: {} != {exp_count}",
                stream.draws
            ));
        }
    }

    // 4. fork_non_consuming_and_order_invariant
    let fork_case = find_case(root, "fork_non_consuming_and_order_invariant");
    let mut fork_bundle = LegacyWorldRngStreams::new(
        region["worldSeed"].as_str().ok_or("worldSeed")?,
        region["generatorVersion"].as_u64().ok_or("gv")? as u32,
        region["domainId"].as_i64().ok_or("dom")?,
        region["floorId"].as_i64().ok_or("fl")?,
        region["regionId"].as_str().ok_or("regionId")?,
        None,
        false,
    )
    .map_err(|e| e.to_string())?;
    let mut alpha = fork_bundle
        .population
        .fork("npc_alpha_01")
        .map_err(|e| e.to_string())?;
    let mut beta = fork_bundle
        .population
        .fork("npc_beta_02")
        .map_err(|e| e.to_string())?;

    if fork_bundle.population.draws != 0 {
        return Err("fork consumed parent draws".to_string());
    }
    let exp_alpha: Vec<u32> = fork_case["expected"]["alphaDraws"]
        .as_array()
        .ok_or("alphaDraws")?
        .iter()
        .map(|v| v.as_u64().unwrap_or(0) as u32)
        .collect();
    let got_alpha: Vec<u32> = (0..exp_alpha.len())
        .map(|_| alpha.next_u32().expect("alpha draw"))
        .collect();
    if got_alpha != exp_alpha {
        return Err(format!("alpha fork draws mismatch: {got_alpha:?} != {exp_alpha:?}"));
    }

    let exp_beta: Vec<u32> = fork_case["expected"]["betaDraws"]
        .as_array()
        .ok_or("betaDraws")?
        .iter()
        .map(|v| v.as_u64().unwrap_or(0) as u32)
        .collect();
    let got_beta: Vec<u32> = (0..exp_beta.len())
        .map(|_| beta.next_u32().expect("beta draw"))
        .collect();
    if got_beta != exp_beta {
        return Err(format!("beta fork draws mismatch: {got_beta:?} != {exp_beta:?}"));
    }

    let parent_next = fork_bundle.population.next_u32().map_err(|e| e.to_string())?;
    let exp_parent_next = fork_case["expected"]["parentNextAfterFork"]
        .as_u64()
        .ok_or("parentNextAfterFork")? as u32;
    if parent_next != exp_parent_next {
        return Err(format!(
            "parent next draw after fork mismatch: {parent_next} != {exp_parent_next}"
        ));
    }

    // 5. six_stream_isolation_100k
    let iso_case = find_case(root, "six_stream_isolation_100k");
    let mut iso_bundle = LegacyWorldRngStreams::new(
        region["worldSeed"].as_str().ok_or("worldSeed")?,
        region["generatorVersion"].as_u64().ok_or("gv")? as u32,
        region["domainId"].as_i64().ok_or("dom")?,
        region["floorId"].as_i64().ok_or("fl")?,
        region["regionId"].as_str().ok_or("regionId")?,
        None,
        false,
    )
    .map_err(|e| e.to_string())?;

    let mut stress_child = iso_bundle
        .fork_entity_stream("terrain", "stress_chunk_001")
        .map_err(|e| e.to_string())?;
    for _ in 0..1_000 {
        let _ = stress_child.next_u32().map_err(|e| e.to_string())?;
    }
    for _ in 0..100_000 {
        let _ = iso_bundle.terrain.next_u32().map_err(|e| e.to_string())?;
    }
    let after_100k = iso_bundle.terrain.next_u32().map_err(|e| e.to_string())?;
    let exp_after_100k = iso_case["expected"]["terrainAfter100k"]
        .as_u64()
        .ok_or("terrainAfter100k")? as u32;
    if after_100k != exp_after_100k {
        return Err(format!(
            "terrainAfter100k mismatch: {after_100k} != {exp_after_100k}"
        ));
    }
    for &name in &WORLD_RNG_STREAM_NAMES {
        if name == "terrain" {
            continue;
        }
        let exp_arr: Vec<u32> = iso_case["expected"]["otherStreams"][name]
            .as_array()
            .ok_or("otherStreams entry")?
            .iter()
            .map(|v| v.as_u64().unwrap_or(0) as u32)
            .collect();
        let stream = iso_bundle.get_stream_mut(name).map_err(|e| e.to_string())?;
        let got_arr: Vec<u32> = (0..exp_arr.len())
            .map(|_| stream.next_u32().expect("other stream draw"))
            .collect();
        if got_arr != exp_arr {
            return Err(format!("isolation mismatch for {name}: {got_arr:?} != {exp_arr:?}"));
        }
    }

    // 6. pause_and_rollback_parity
    let rb_case = find_case(root, "pause_and_rollback_parity");
    let mut rb_bundle = LegacyWorldRngStreams::new(
        region["worldSeed"].as_str().ok_or("worldSeed")?,
        region["generatorVersion"].as_u64().ok_or("gv")? as u32,
        region["domainId"].as_i64().ok_or("dom")?,
        region["floorId"].as_i64().ok_or("fl")?,
        region["regionId"].as_str().ok_or("regionId")?,
        None,
        false,
    )
    .map_err(|e| e.to_string())?;
    for _ in 0..12 {
        let _ = rb_bundle.economy.next_u32().map_err(|e| e.to_string())?;
    }
    let snap = rb_bundle.economy.snapshot();
    let json_roundtrip = serde_json::to_string(&rb_bundle.economy).map_err(|e| e.to_string())?;
    let mut restored_via_serde: LegacyStream =
        serde_json::from_str(&json_roundtrip).map_err(|e| e.to_string())?;

    for _ in 0..50 {
        let _ = rb_bundle.economy.next_u32().map_err(|e| e.to_string())?;
    }
    rb_bundle.economy.restore(&snap);

    let exp_rb: Vec<u32> = rb_case["expected"]["drawsAfterRestore"]
        .as_array()
        .ok_or("drawsAfterRestore")?
        .iter()
        .map(|v| v.as_u64().unwrap_or(0) as u32)
        .collect();
    let got_rb: Vec<u32> = (0..exp_rb.len())
        .map(|_| rb_bundle.economy.next_u32().expect("rb draw"))
        .collect();
    let got_serde: Vec<u32> = (0..exp_rb.len())
        .map(|_| restored_via_serde.next_u32().expect("serde draw"))
        .collect();
    if got_rb != exp_rb || got_serde != exp_rb {
        return Err(format!("rollback parity mismatch: {got_rb:?} vs {exp_rb:?}"));
    }

    // 7. rational_clock_60hz_exact_second
    let rc_case = find_case(root, "rational_clock_60hz_exact_second");
    let mut clock = RationalClock::new_60hz();
    let steps60 = clock.advance_steps(60);
    if steps60.len() != 60
        || clock.elapsed_sec != rc_case["expected"]["after60Steps"]["elapsedSec"].as_u64().ok_or("e60")?
        || clock.elapsed_rem_num != 0
        || !clock.is_exact_whole_second()
        || clock.calendar_sec != rc_case["expected"]["after60Steps"]["calendarSec"].as_u64().ok_or("c60")?
    {
        return Err("60 Hz 60-step rational accumulation mismatch".to_string());
    }
    // Pausing must not advance tick, elapsed_sec, or calendar_sec.
    clock.set_paused(true);
    let paused_steps = clock.advance_steps(120);
    if !paused_steps.is_empty() || clock.tick != Tick(60) || clock.elapsed_sec != 1 {
        return Err("paused clock advanced world state".to_string());
    }
    clock.set_paused(false);
    let _ = clock.advance_steps(3_540);
    if clock.elapsed_sec != rc_case["expected"]["after3600Steps"]["elapsedSec"].as_u64().ok_or("e3600")?
        || clock.elapsed_rem_num != 0
        || clock.calendar_sec != rc_case["expected"]["after3600Steps"]["calendarSec"].as_u64().ok_or("c3600")?
    {
        return Err("60 Hz 3600-step rational accumulation mismatch".to_string());
    }

    // 8. calendar_rules_projection_and_boundaries
    let cal_case = find_case(root, "calendar_rules_projection_and_boundaries");
    let samples = cal_case["input"]["samples"].as_array().ok_or("cal samples")?;
    let expected_dates = cal_case["expected"]["dates"].as_array().ok_or("cal dates")?;
    for (sample, exp) in samples.iter().zip(expected_dates.iter()) {
        let got = derive_calendar_date(
            sample["totalGameSeconds"].as_u64().ok_or("totalGameSeconds")?,
            sample["epochDay"].as_u64().ok_or("epochDay")?,
            sample["calendarId"].as_str().ok_or("calendarId")?,
        );
        if got.day != exp["day"].as_u64().ok_or("day")?
            || got.day_of_season != exp["dayOfSeason"].as_u64().ok_or("dayOfSeason")?
            || got.season.as_str() != exp["season"].as_str().ok_or("season")?
            || got.year != exp["year"].as_u64().ok_or("year")?
            || got.hour != exp["hour"].as_u64().ok_or("hour")?
            || got.minute != exp["minute"].as_u64().ok_or("minute")?
            || got.second != exp["second"].as_u64().ok_or("second")?
            || got.second_of_day != exp["secondOfDay"].as_u64().ok_or("secondOfDay")?
            || got.phase.as_str() != exp["phase"].as_str().ok_or("phase")?
        {
            return Err(format!("calendar projection mismatch: {got:?} != {exp:?}"));
        }
    }
    let exp_b = &cal_case["expected"]["boundaries"];
    if count_crossed_minutes(59, 120).map_err(|e| e.to_string())?
        != exp_b["minutes_59_to_120"].as_u64().ok_or("min")?
        || count_crossed_hours(3599, 7200).map_err(|e| e.to_string())?
            != exp_b["hours_3599_to_7200"].as_u64().ok_or("hr")?
        || count_crossed_days(79200, 108000).map_err(|e| e.to_string())?
            != exp_b["days_79200_to_108000"].as_u64().ok_or("day")?
        || count_crossed_daily_threshold(28799, 28800 + 86400, 28800).map_err(|e| e.to_string())?
            != exp_b["dailyThreshold_0800"].as_u64().ok_or("thresh")?
        || count_crossed_periodic_interval(10, 46, COMBAT_ROUND_SECONDS, 10)
            .map_err(|e| e.to_string())?
            != exp_b["periodic_6s_anchor_10"].as_u64().ok_or("periodic")?
    {
        return Err("calendar boundary counter mismatch".to_string());
    }

    // 9. combat_clock_modes_and_dilation
    let cc_case = find_case(root, "combat_clock_modes_and_dilation");
    let exp_cc = &cc_case["expected"];
    let mut cc = CombatClock::new(CombatClockMode::Realtime);
    if cc.set_mode(CombatClockMode::ActivePause, false) != Err(ClockError::UnauthorizedModeChange) {
        return Err("unauthorized combat clock switch was not rejected".to_string());
    }
    cc.set_mode(CombatClockMode::ActivePause, true)
        .map_err(|e| e.to_string())?;
    let frozen = cc.advance(1000.0, true, 1.0).map_err(|e| e.to_string())?;
    if frozen.dt_ms != exp_cc["frozenDtMs"].as_u64().ok_or("frozenDtMs")? {
        return Err("planning freeze did not hold dt_ms at 0".to_string());
    }
    for _ in 0..60 {
        let _ = cc
            .advance(1000.0 / 60.0, false, 1.0)
            .map_err(|e| e.to_string())?;
    }
    if cc.sim_ms
        != exp_cc["activePauseSimAfter1s"]
            .as_u64()
            .ok_or("activePauseSimAfter1s")?
    {
        return Err(format!("active pause sim_ms mismatch: {}", cc.sim_ms));
    }
    let long_step = cc.advance(120_000.0, false, 1.0).map_err(|e| e.to_string())?;
    if long_step.sim_ms
        != exp_cc["activePauseLongSimMs"]
            .as_u64()
            .ok_or("activePauseLongSimMs")?
        || long_step.rounds_crossed
            != exp_cc["activePauseLongRoundsCrossed"]
                .as_u64()
                .ok_or("activePauseLongRoundsCrossed")?
    {
        return Err("active pause long round crossing mismatch".to_string());
    }

    let mut cc_turn = CombatClock::new(CombatClockMode::Realtime);
    cc_turn
        .set_mode(CombatClockMode::TurnBased, true)
        .map_err(|e| e.to_string())?;
    let tb_frozen = cc_turn.advance(500.0, true, 2.0).map_err(|e| e.to_string())?;
    let tb_fast = cc_turn
        .advance(3000.0, false, 5.0)
        .map_err(|e| e.to_string())?;
    if tb_frozen.dt_ms != exp_cc["turnBasedFrozenDtMs"].as_u64().ok_or("tbFrozen")?
        || tb_fast.sim_ms != exp_cc["turnBasedFastSimMs"].as_u64().ok_or("tbFast")?
        || tb_fast.rounds_crossed
            != exp_cc["turnBasedFastRoundsCrossed"]
                .as_u64()
                .ok_or("tbRounds")?
    {
        return Err("turn-based combat clock mismatch".to_string());
    }

    Ok(())
}

#[test]
fn wp_201a_matches_js_oracle_fixture_bit_for_bit() {
    let fixture = load_fixture();
    verify_fixture_against_rust(&fixture).expect("Rust 201A implementation must match 201a.json");
}

#[test]
fn wp_201a_tampered_fixture_fails_verification() {
    let mut tampered = load_fixture();
    if let Some(cases) = tampered["cases"].as_array_mut() {
        if let Some(c) = cases
            .iter_mut()
            .find(|c| c["caseId"].as_str() == Some("six_stream_isolation_100k"))
        {
            let orig = c["expected"]["terrainAfter100k"].as_u64().expect("u64");
            c["expected"]["terrainAfter100k"] = Value::from(orig ^ 1);
        }
    }
    assert!(
        verify_fixture_against_rust(&tampered).is_err(),
        "inverting expected value must fail verification"
    );
}

#[test]
fn wp_201a_redacted_encounter_stream_rejects_draws() {
    let mut guest = LegacyWorldRngStreams::new(
        "cinder_seed_201a",
        1,
        0,
        0,
        "ash_harbor_01",
        None,
        true,
    )
    .expect("construct guest streams");
    assert!(guest.terrain.next_u32().is_ok());
    assert_eq!(
        guest.encounter.next_u32(),
        Err(RngError::StreamRedacted("encounter".to_string()))
    );
}

struct StubSystem {
    name: &'static str,
    phase: u32,
    ticket: &'static str,
    deps: &'static [&'static str],
    fail_code: Option<RejectCode>,
}

impl SeedSystem for StubSystem {
    fn name(&self) -> &'static str {
        self.name
    }

    fn phase(&self) -> u32 {
        self.phase
    }

    fn ticket(&self) -> &'static str {
        self.ticket
    }

    fn dependencies(&self) -> &'static [&'static str] {
        self.deps
    }

    fn step(&mut self, frame: &Frame, draft: &mut Draft) -> Result<(), Reject> {
        if let Some(code) = self.fail_code {
            return Err(Reject::new(code, self.name, frame.scope.epoch, false));
        }
        draft.push_event(self.name, "stepped", format!("tick={}", frame.tick.value()));
        Ok(())
    }
}

#[test]
fn wp_201a_system_registry_orders_executes_and_rejects_duplicates_and_cycles() {
    assert!(
        seed_core::INSTALLED_TICKETS.contains(&"201A"),
        "build.rs must export 201A in INSTALLED_TICKETS"
    );

    let mut reg = SystemRegistry::new();
    reg.register(Box::new(StubSystem {
        name: "zeta_env",
        phase: 20,
        ticket: "212A",
        deps: &["clock_tick"],
        fail_code: None,
    }))
    .expect("register zeta_env");
    reg.register(Box::new(ClockTickSystem))
        .expect("register clock_tick");
    reg.register(Box::new(StubSystem {
        name: "alpha_physics",
        phase: 10,
        ticket: "205A",
        deps: &["clock_tick"],
        fail_code: None,
    }))
    .expect("register alpha_physics");

    // Duplicate installation must be rejected.
    let dup = reg.register(Box::new(ClockTickSystem));
    assert_eq!(
        dup,
        Err(RegisterError::DuplicateSystem {
            name: "clock_tick".to_string()
        })
    );

    // Self-dependency must be rejected.
    let self_dep = reg.register(Box::new(StubSystem {
        name: "self_loop",
        phase: 30,
        ticket: "201A",
        deps: &["self_loop"],
        fail_code: None,
    }));
    assert_eq!(
        self_dep,
        Err(RegisterError::SelfDependency {
            name: "self_loop".to_string()
        })
    );

    // Cyclic dependency A -> B -> A must be rejected without mutating registry.
    reg.register(Box::new(StubSystem {
        name: "cycle_a",
        phase: 40,
        ticket: "201A",
        deps: &["cycle_b"],
        fail_code: None,
    }))
    .expect("register cycle_a before cycle_b exists");
    let cyc = reg.register(Box::new(StubSystem {
        name: "cycle_b",
        phase: 41,
        ticket: "201A",
        deps: &["cycle_a"],
        fail_code: None,
    }));
    assert!(matches!(cyc, Err(RegisterError::CyclicDependency { .. })));

    // Missing dependency check must catch dangling `cycle_b`.
    assert_eq!(
        reg.validate_dependencies(),
        Err(RegisterError::MissingDependency {
            system: "cycle_a".to_string(),
            dependency: "cycle_b".to_string()
        })
    );

    // Stable ordering by (phase, name).
    assert_eq!(
        reg.ordered_names(),
        vec!["clock_tick", "alpha_physics", "zeta_env", "cycle_a"]
    );
    assert_eq!(reg.installed_tickets(), vec!["201A", "205A", "212A"]);

    // Execute a real frame and verify Draft recording.
    let scope = Scope::new("world_ash", 0, 0, "ash_harbor_01", 7);
    let _entity_key = EntityKey {
        scope: scope.clone(),
        id: 42,
        generation: 1,
    };
    let frame = Frame::new(scope.clone(), Tick(1), 1, Step::fixed_60hz(1));
    let mut draft = Draft::new(scope, 1);
    reg.step_all(&frame, &mut draft).expect("step_all succeeds");
    assert_eq!(
        draft.executed_systems,
        vec!["clock_tick", "alpha_physics", "zeta_env", "cycle_a"]
    );
    assert_eq!(draft.patches.len(), 1);
    assert_eq!(draft.events.len(), 3);

    // Scope mismatch rejects cleanly with RejectCode::ScopeMismatch.
    let wrong_scope = Scope::new("world_other", 0, 0, "ash_harbor_01", 7);
    let mut bad_draft = Draft::new(wrong_scope, 1);
    let err = reg.step_all(&frame, &mut bad_draft).expect_err("scope mismatch");
    assert_eq!(err.code, RejectCode::ScopeMismatch);

    // Verify all 9 RejectCode snake_case strings.
    let all_codes = [
        (RejectCode::InvalidSchema, "invalid_schema"),
        (RejectCode::StaleEpoch, "stale_epoch"),
        (RejectCode::StaleRevision, "stale_revision"),
        (RejectCode::ScopeMismatch, "scope_mismatch"),
        (RejectCode::NotAuthorized, "not_authorized"),
        (RejectCode::PayloadConflict, "payload_conflict"),
        (RejectCode::Unavailable, "unavailable"),
        (RejectCode::BudgetExceeded, "budget_exceeded"),
        (RejectCode::ResyncRequired, "resync_required"),
    ];
    for (code, expected_str) in all_codes {
        assert_eq!(code.as_str(), expected_str);
    }
}
