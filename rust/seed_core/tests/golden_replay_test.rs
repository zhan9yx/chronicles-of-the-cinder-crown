use seed_core::golden_replay::{replay_golden_dir, replay_golden_file};
use std::path::Path;

#[test]
fn replay_all_golden_fixtures_in_directory() {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/golden");
    let summary = replay_golden_dir(&dir).expect("replay_golden_dir should succeed");

    assert_eq!(summary.total_files, 12, "expected 12 golden fixture files");
    assert_eq!(
        summary.failed_count, 0,
        "expected 0 failed fixtures, outcomes: {:?}",
        summary.outcomes
    );
    assert_eq!(summary.recorded_count, 12);
    assert_eq!(summary.skipped_count, 0);
    assert!(
        summary.total_cases_verified >= 60,
        "expected >= 60 verified cases across recorded fixtures, got {}",
        summary.total_cases_verified
    );

    let party_outcome = summary
        .outcomes
        .iter()
        .find(|o| o.file_name == "resident_party_port.json")
        .expect("resident_party_port.json must be present in outcomes");
    assert_eq!(party_outcome.status, "recorded");
    assert_eq!(party_outcome.cases_verified, 1);
}

#[test]
fn replay_individual_key_golden_fixtures() {
    let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/golden");

    let rp = replay_golden_file(&dir.join("resident_protocol.json"))
        .expect("resident_protocol.json replay should pass");
    assert_eq!(rp.status, "recorded");
    assert_eq!(rp.cases_verified, 13);

    let fluid = replay_golden_file(&dir.join("fluid_container_ref.json"))
        .expect("fluid_container_ref.json replay should pass");
    assert_eq!(fluid.status, "recorded");
    assert_eq!(fluid.cases_verified, 4);

    let party = replay_golden_file(&dir.join("resident_party_port.json"))
        .expect("resident_party_port.json replay should pass");
    assert_eq!(party.status, "recorded");
    assert_eq!(party.cases_verified, 1);
}
