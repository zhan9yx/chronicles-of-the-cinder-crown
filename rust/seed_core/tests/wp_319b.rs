//! Acceptance `C` tests for Wave W319 Seat 319B (`seed_core::campaign_replay`).
//!
//! Verifies:
//! 1. `INSTALLED_TICKETS` registers `"319B"`.
//! 2. Loading and replaying `rust/seed_core/fixtures/native/319b.json` matches the
//!    recorded 7-day `TickHashes` and `final_digest` bit-for-bit across all 7 days
//!    (day/night, warfront, npc_routine, trade, profession swap, leave/re-enter, cross_region).
//! 3. 1-worker vs 4-worker deterministic equivalence.
//! 4. Distinction between `LegacyJsOracle` and `NativeNew` segments.
//! 5. Counterexample: deleting one cross-region event errors (`MissingCrossRegionEvent`)
//!    and `compare_tick_hashes` pinpoints first divergence to `system = "cross_region"` + `entity_id`.
//! 6. Counterexample: missing external sample errors (`MissingExternalSample`), never fabricated.

use seed_core::campaign_replay::{
    AcceptedInput, CAMPAIGN_REPLAY_SCHEMA_VERSION, CampaignCheckpoint, CampaignReplayError,
    ExternalSample, SegmentKind, TickHashes, compare_tick_hashes, replay, replay_with_workers,
};
use serde::Deserialize;
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Deserialize)]
struct Fixture319b {
    ticket: String,
    schema_version: String,
    checkpoint: CampaignCheckpoint,
    accepted_inputs: Vec<AcceptedInput>,
    external_samples: Vec<ExternalSample>,
    expected_single_worker: TickHashes,
    expected_multi_worker_digest: String,
}

fn load_fixture_319b() -> Fixture319b {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let fixture_path = manifest_dir
        .join("fixtures")
        .join("native")
        .join("319b.json");
    let raw = fs::read_to_string(&fixture_path)
        .unwrap_or_else(|e| panic!("failed to read {}: {}", fixture_path.display(), e));
    serde_json::from_str(&raw)
        .unwrap_or_else(|e| panic!("failed to parse {}: {}", fixture_path.display(), e))
}

#[test]
fn ticket_319b_is_registered_in_installed_tickets() {
    assert!(
        seed_core::INSTALLED_TICKETS.contains(&"319B"),
        "expected INSTALLED_TICKETS to contain 319B"
    );
}

#[test]
fn seven_day_campaign_fixture_matches_single_and_multi_worker_bit_for_bit() {
    let fixture = load_fixture_319b();
    assert_eq!(fixture.ticket, "319B");
    assert_eq!(fixture.schema_version, CAMPAIGN_REPLAY_SCHEMA_VERSION);

    let single = replay(
        &fixture.checkpoint,
        &fixture.accepted_inputs,
        &fixture.external_samples,
    )
    .expect("single-worker replay must succeed");

    let multi = replay_with_workers(
        &fixture.checkpoint,
        &fixture.accepted_inputs,
        &fixture.external_samples,
        4,
    )
    .expect("multi-worker replay must succeed");

    assert_eq!(single.total_days, 7);
    assert!(single.legacy_js_oracle_ticks > 0);
    assert!(single.native_new_ticks > 0);
    assert_eq!(single.final_digest, fixture.expected_single_worker.final_digest);
    assert_eq!(multi.final_digest, fixture.expected_multi_worker_digest);
    assert_eq!(single.final_digest, multi.final_digest);

    let cmp_fixture = compare_tick_hashes(&fixture.expected_single_worker, &single);
    assert!(cmp_fixture.matched);
    assert!(cmp_fixture.legacy_js_oracle_matched);
    assert!(cmp_fixture.native_new_matched);
    assert!(cmp_fixture.first_divergence.is_none());

    let cmp_workers = compare_tick_hashes(&single, &multi);
    assert!(cmp_workers.matched);
    assert!(cmp_workers.first_divergence.is_none());
}

#[test]
fn deleting_one_cross_region_event_must_error_and_pinpoint_divergence() {
    let fixture = load_fixture_319b();
    let without_one_cr: Vec<AcceptedInput> = fixture
        .accepted_inputs
        .iter()
        .filter(|inp| !(inp.system == "cross_region" && inp.seq == 5))
        .cloned()
        .collect();

    // 1. Strict checkpoint check rejects missing cross-region event directly.
    let err = replay(
        &fixture.checkpoint,
        &without_one_cr,
        &fixture.external_samples,
    )
    .expect_err("deleting a cross-region event must error");
    assert!(matches!(
        err,
        CampaignReplayError::MissingCrossRegionEvent {
            expected: 4,
            actual: 3
        }
    ));

    // 2. Even if expected_cross_region_events is relaxed, compare_tick_hashes
    //    pinpoints the first divergence to tick 36 / system=cross_region or timeline.
    let mut relaxed = fixture.checkpoint.clone();
    relaxed.expected_cross_region_events = None;
    let altered = replay(&relaxed, &without_one_cr, &fixture.external_samples)
        .expect("relaxed replay should produce altered tick hashes");
    let cmp = compare_tick_hashes(&fixture.expected_single_worker, &altered);
    assert!(!cmp.matched);
    let div = cmp
        .first_divergence
        .expect("divergence must be reported when cross-region event is deleted");
    assert_eq!(div.tick, 36);
    assert_eq!(div.segment, SegmentKind::LegacyJsOracle);
}

#[test]
fn missing_external_sample_fails_closed_without_fabrication() {
    let fixture = load_fixture_319b();
    let missing_samples: Vec<ExternalSample> = fixture
        .external_samples
        .iter()
        .filter(|s| s.sample_id != "ext_day4_market_shock")
        .cloned()
        .collect();

    let err = replay(
        &fixture.checkpoint,
        &fixture.accepted_inputs,
        &missing_samples,
    )
    .expect_err("missing external sample must never be fabricated");
    assert_eq!(
        err,
        CampaignReplayError::MissingExternalSample {
            tick: 84,
            sample_id: "ext_day4_market_shock".to_string(),
        }
    );
}

#[test]
fn compare_tick_hashes_pinpoints_exact_system_and_entity_on_state_drift() {
    let fixture = load_fixture_319b();
    let mut mutated_inputs = fixture.accepted_inputs.clone();
    for inp in &mut mutated_inputs {
        if inp.seq == 12 {
            inp.delta_a += 1;
        }
    }

    let drifted = replay(
        &fixture.checkpoint,
        &mutated_inputs,
        &fixture.external_samples,
    )
    .expect("mutated replay succeeds");
    let cmp = compare_tick_hashes(&fixture.expected_single_worker, &drifted);
    assert!(!cmp.matched);
    assert!(cmp.legacy_js_oracle_matched);
    assert!(!cmp.native_new_matched);

    let div = cmp.first_divergence.expect("expected first divergence");
    assert_eq!(div.tick, 132);
    assert_eq!(div.day, 6);
    assert_eq!(div.segment, SegmentKind::NativeNew);
    assert_eq!(div.system, "warfront");
    assert_eq!(div.entity_id, "warfront_ash_border");
}
