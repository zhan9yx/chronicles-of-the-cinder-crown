use seed_core::golden_replay::{
    GoldenReplayError, registered_modules, replay_golden_dir, verify_suite,
};
use serde_json::Value;
use std::fs;
use std::path::Path;

fn golden_dir() -> std::path::PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures/golden")
}

#[test]
fn verify_suite_replays_all_12_recorded_fixtures() {
    let dir = golden_dir();
    let summary = replay_golden_dir(&dir).expect("replay_golden_dir should succeed");
    assert_eq!(summary.total_files, 12);
    assert_eq!(summary.failed_count, 0, "outcomes: {:?}", summary.outcomes);
    assert_eq!(summary.recorded_count, 12);
    assert_eq!(summary.skipped_count, 0);
    assert_eq!(registered_modules().len(), 12);

    let recorded_files = [
        ("creature_activity_matrix.json", 5usize),
        ("detail_regression.json", 6usize),
        ("evolution_and_roles.json", 7usize),
        ("fluid_container_ref.json", 4usize),
        ("launch_policy.json", 3usize),
        ("profession_roster.json", 6usize),
        ("resident_party_port.json", 1usize),
        ("resident_protocol.json", 13usize),
        ("resident_stream.json", 6usize),
        ("resident_trade_port.json", 5usize),
        ("status_and_dining.json", 5usize),
        ("warfront_boundary.json", 7usize),
    ];

    for (file, expected_cases) in recorded_files {
        let bytes = fs::read(dir.join(file)).expect("golden fixture must be readable");
        let report = verify_suite(&bytes).expect("recorded suite must pass verify_suite");
        assert_eq!(report.status, "recorded", "{file} status mismatch");
        assert_eq!(report.executed_count, expected_cases, "{file} executed_count mismatch");
        assert_eq!(report.passed_count, expected_cases, "{file} passed_count mismatch");
        assert_eq!(report.failed_count, 0, "{file} failed_count must be 0");
        assert_eq!(report.skipped_count, 0, "{file} skipped_count must be 0");
        assert!(report.first_diff_path.is_none(), "{file} should have no diff path");
        assert!(
            report.cases.iter().all(|c| c.executed && c.passed),
            "{file} every case must be executed and passed"
        );
    }
}

#[test]
fn verify_suite_rejects_flipped_expected_and_reports_first_diff_path() {
    let dir = golden_dir();
    let raw = fs::read_to_string(dir.join("resident_protocol.json"))
        .expect("resident_protocol.json must exist");
    let mut parsed: Value = serde_json::from_str(&raw).expect("valid JSON");
    let first_ok = parsed["cases"][0]["expected"]["ok"]
        .as_bool()
        .expect("expected.ok bool");
    parsed["cases"][0]["expected"]["ok"] = Value::Bool(!first_ok);

    let tampered_bytes = serde_json::to_vec(&parsed).expect("serialize tampered JSON");
    let err = verify_suite(&tampered_bytes).expect_err("tampered expected.ok must fail");
    assert!(
        matches!(err, GoldenReplayError::VerificationFailed { .. }),
        "expected VerificationFailed, got {err:?}"
    );
    assert_eq!(
        err.first_diff_path(),
        Some("expected.ok"),
        "must pinpoint first_diff_path to expected.ok"
    );

    // Also verify numeric tampering in fluid_container_ref.json
    let fluid_raw = fs::read_to_string(dir.join("fluid_container_ref.json"))
        .expect("fluid_container_ref.json must exist");
    let mut fluid_val: Value = serde_json::from_str(&fluid_raw).expect("valid fluid JSON");
    fluid_val["cases"][0]["expected"]["overflowLiters"] = serde_json::json!(999.0);
    let fluid_tampered = serde_json::to_vec(&fluid_val).expect("serialize fluid tampered");
    let fluid_err = verify_suite(&fluid_tampered).expect_err("tampered overflowLiters must fail");
    assert_eq!(
        fluid_err.first_diff_path(),
        Some("expected.overflowLiters"),
        "must pinpoint fluid first_diff_path"
    );
}

#[test]
fn verify_suite_rejects_unknown_module_zero_cases_and_unknown_case_id() {
    let unknown_module = br#"{
        "baselineSha": "9be5610e20ac4fd4dc69bfbba74590eb731916d0",
        "module": "nonexistent_phantom_module",
        "status": "recorded",
        "cases": [
            { "caseId": "c1", "input": {}, "expected": { "ok": true } }
        ]
    }"#;
    let err_mod = verify_suite(unknown_module).expect_err("unknown module must fail");
    assert!(
        matches!(err_mod, GoldenReplayError::UnregisteredModule { .. }),
        "expected UnregisteredModule, got {err_mod:?}"
    );

    let zero_cases = br#"{
        "baselineSha": "9be5610e20ac4fd4dc69bfbba74590eb731916d0",
        "module": "resident_protocol",
        "status": "recorded",
        "cases": []
    }"#;
    let err_zero = verify_suite(zero_cases).expect_err("zero-case recorded suite must fail");
    assert!(
        matches!(err_zero, GoldenReplayError::InvalidFixture { .. }),
        "expected InvalidFixture for zero cases, got {err_zero:?}"
    );

    let unknown_case_id = br#"{
        "baselineSha": "9be5610e20ac4fd4dc69bfbba74590eb731916d0",
        "module": "launch_policy",
        "status": "recorded",
        "cases": [
            { "caseId": "forged_unknown_case", "input": {}, "expected": { "ok": true } }
        ]
    }"#;
    let err_cid = verify_suite(unknown_case_id).expect_err("unrecognized caseId must fail");
    assert_eq!(err_cid.first_diff_path(), Some("caseId"));
}

#[test]
fn verify_suite_accepts_both_camel_and_snake_case_field_aliases() {
    let camel_suite = br#"{
        "baselineSha": "9be5610e20ac4fd4dc69bfbba74590eb731916d0",
        "module": "launch_policy",
        "source": "src/app/WorldLaunchPolicy.js",
        "version": "1.0",
        "status": "recorded",
        "cases": [
            {
                "caseId": "launch_new_default",
                "input": { "mode": "new" },
                "expected": { "ok": true, "mode": "new" }
            }
        ]
    }"#;
    let snake_suite = br#"{
        "baseline_sha": "9be5610e20ac4fd4dc69bfbba74590eb731916d0",
        "module": "launch_policy",
        "source": "src/app/WorldLaunchPolicy.js",
        "version": "1.0",
        "status": "recorded",
        "cases": [
            {
                "case_id": "launch_new_default",
                "input": { "mode": "new" },
                "expected": { "ok": true, "mode": "new" }
            }
        ]
    }"#;

    let r_camel = verify_suite(camel_suite).expect("camelCase aliases must pass");
    let r_snake = verify_suite(snake_suite).expect("snake_case fields must pass");
    assert_eq!(r_camel.baseline_sha, r_snake.baseline_sha);
    assert_eq!(r_camel.passed_count, 1);
    assert_eq!(r_snake.passed_count, 1);
    assert_eq!(r_camel.cases[0].case_id, "launch_new_default");
    assert_eq!(r_snake.cases[0].case_id, "launch_new_default");
}
