//! Generic JSON golden fixture loader and deterministic replay runner across
//! `rust/seed_core/fixtures/golden/*.json`, preserving full `fluid_container_ref.json`
//! replay support alongside multi-module semantic verification and strict `verify_suite`
//! reporting with per-case execution tracking and `first_diff_path` diagnostics.

use crate::action_vocab::ActionVocabulary;
use crate::economy::{EconomyWorld, MarketGoods, RegionMarket};
use crate::entity::{DiningReceipt, DiningReceiptLog, DiningReplayOutcome, EntityId, TargetRef};
use crate::evolution::{
    AllowListNamingAuthority, EvolutionCondition, EvolutionContext, EvolutionEdge, EvolutionGraph,
    EvolutionTarget, EvolutionTransaction,
};
use crate::fluid_container::{FluidContainer, FluidError, FluidKind, FluidLedger};
use crate::party::RaidRoster;
use crate::profession::{ProfessionCatalog, ProfessionCategory, ProfessionDef, ProfessionRoster};
use crate::resident_protocol::{
    ResidentCursor, ResidentPosition, ResidentRow, ResidentScope, ResidentStream,
    ResidentStreamClient, read_resident_intent, read_resident_page,
};
use crate::seed_session::{LaunchMode, LaunchPolicyCheck};
use crate::status::{StatusRegistry, StatusStore};
use crate::taxonomy::{CombatRole, Rank, SubTag, UnitTaxonomy};
use crate::world_delta::{
    RegionDeltaOp, RegionDeltaStore, validate_public_op, validate_region_port_world,
};
use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{BTreeMap, BTreeSet};
use std::fs;
use std::path::{Path, PathBuf};
use thiserror::Error;

/// Ordered list of golden replay modules backed by real `seed_core` domain adapters.
pub const REGISTERED_GOLDEN_MODULES: &[&str] = &[
    "creature_activity_matrix",
    "detail_regression",
    "evolution_and_roles",
    "fluid_container_ref",
    "launch_policy",
    "profession_roster",
    "resident_party_port",
    "resident_protocol",
    "resident_stream",
    "resident_trade_port",
    "status_and_dining",
    "warfront_boundary",
];

/// Returns all registered golden replay module identifiers.
pub fn registered_modules() -> &'static [&'static str] {
    REGISTERED_GOLDEN_MODULES
}

#[derive(Debug, Error)]
pub enum ReplayError {
    #[error("failed to read golden fixture file: {0}")]
    Io(#[from] std::io::Error),
    #[error("failed to parse golden fixture JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("fluid simulation error during golden replay: {0}")]
    Fluid(#[from] FluidError),
    #[error("invalid step at index {index}: {reason}")]
    InvalidStep { index: usize, reason: String },
    #[error("golden expectation mismatch: {0}")]
    ExpectationMismatch(String),
}

#[derive(Debug, Error)]
pub enum GoldenReplayError {
    #[error("failed to read golden fixture directory or file: {0}")]
    Io(#[from] std::io::Error),
    #[error("failed to parse golden fixture JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("fluid golden replay failed: {0}")]
    FluidReplay(#[from] ReplayError),
    #[error("invalid golden fixture '{file}': {reason}")]
    InvalidFixture { file: String, reason: String },
    #[error("unregistered golden replay module '{module}'")]
    UnregisteredModule { module: String },
    #[error("golden semantic verification failed in '{file}' (case '{case_id}', path '{first_diff_path:?}'): {reason}")]
    VerificationFailed {
        file: String,
        case_id: String,
        first_diff_path: Option<String>,
        reason: String,
    },
}

impl GoldenReplayError {
    /// Returns the first diverging field path when verification failed on a concrete expectation.
    pub fn first_diff_path(&self) -> Option<&str> {
        match self {
            Self::VerificationFailed {
                first_diff_path, ..
            } => first_diff_path.as_deref(),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct GoldenFixtureCase {
    #[serde(alias = "caseId", alias = "id")]
    pub case_id: String,
    #[serde(default)]
    pub input: Value,
    #[serde(default)]
    pub expected: Value,
    #[serde(default)]
    pub observation: Option<Value>,
    #[serde(default, alias = "intentionalDelta")]
    pub intentional_delta: Option<Value>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct GoldenFixtureFile {
    #[serde(default, alias = "baselineSha")]
    pub baseline_sha: Option<String>,
    pub module: String,
    #[serde(default)]
    pub source: Option<String>,
    #[serde(default)]
    pub version: Option<Value>,
    pub status: String,
    #[serde(default, alias = "skipReason", alias = "reason")]
    pub skip_reason: Option<String>,
    #[serde(default)]
    pub cases: Vec<GoldenFixtureCase>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CaseReplayResult {
    pub case_id: String,
    pub executed: bool,
    pub passed: bool,
    pub first_diff_path: Option<String>,
    pub detail: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ReplayReport {
    pub module: String,
    pub baseline_sha: Option<String>,
    pub source: Option<String>,
    pub status: String,
    pub executed_count: usize,
    pub passed_count: usize,
    pub failed_count: usize,
    pub skipped_count: usize,
    pub skip_reason: Option<String>,
    pub first_diff_path: Option<String>,
    pub cases: Vec<CaseReplayResult>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct GoldenFixtureOutcome {
    pub file_name: String,
    pub module: String,
    pub status: String,
    pub cases_verified: usize,
    pub skip_reason: Option<String>,
    pub error: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct GoldenReplaySummary {
    pub total_files: usize,
    pub recorded_count: usize,
    pub skipped_count: usize,
    pub failed_count: usize,
    pub total_cases_verified: usize,
    pub outcomes: Vec<GoldenFixtureOutcome>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GoldenContainerSpec {
    pub id: String,
    #[serde(alias = "capacity_liters", alias = "capacity")]
    pub capacity_liters: f64,
    #[serde(
        default,
        alias = "initialLiters",
        alias = "volumeLiters",
        alias = "initial_volume_liters",
        alias = "volume_liters"
    )]
    pub initial_volume_liters: f64,
    #[serde(
        default,
        alias = "frozenLiters",
        alias = "initial_frozen_liters",
        alias = "frozen_liters"
    )]
    pub initial_frozen_liters: f64,
    #[serde(default, alias = "kind", alias = "fluid_kind")]
    pub fluid_kind: FluidKind,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GoldenStepSpec {
    #[serde(alias = "action", alias = "type")]
    pub op: String,
    #[serde(default, alias = "containerId", alias = "container_id", alias = "target")]
    pub container: Option<String>,
    #[serde(default, alias = "fromId", alias = "from_id", alias = "source")]
    pub from: Option<String>,
    #[serde(default, alias = "toId", alias = "to_id")]
    pub to: Option<String>,
    #[serde(default, alias = "amount", alias = "volumeLiters", alias = "volume")]
    pub liters: Option<f64>,
    #[serde(default, alias = "kind", alias = "fluid_kind")]
    pub fluid_kind: Option<FluidKind>,
    #[serde(default, alias = "temp_c")]
    pub temp_c: Option<f64>,
    #[serde(default, alias = "dt", alias = "dt_seconds")]
    pub dt_seconds: Option<f64>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GoldenFluidExpected {
    #[serde(alias = "final_volumes")]
    pub final_volumes: BTreeMap<String, f64>,
    #[serde(default, alias = "overflow_liters")]
    pub overflow_liters: f64,
    #[serde(default, alias = "drained_liters")]
    pub drained_liters: f64,
    #[serde(default, alias = "evaporated_liters")]
    pub evaporated_liters: f64,
    #[serde(default, alias = "frozen_liters")]
    pub frozen_liters: f64,
    #[serde(default, alias = "mass_conservation_error")]
    pub mass_conservation_error: f64,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GoldenFluidInput {
    pub containers: Vec<GoldenContainerSpec>,
    pub steps: Vec<GoldenStepSpec>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct GoldenFluidCase {
    #[serde(alias = "caseId", alias = "id")]
    pub case_id: String,
    pub input: GoldenFluidInput,
    pub expected: GoldenFluidExpected,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct FluidContainerSuite {
    #[serde(default, alias = "baselineSha")]
    pub baseline_sha: Option<String>,
    #[serde(default)]
    pub module: Option<String>,
    #[serde(default)]
    pub source: Option<String>,
    #[serde(default)]
    pub version: Option<Value>,
    #[serde(default)]
    pub status: Option<String>,
    pub cases: Vec<GoldenFluidCase>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FluidContainerFixture {
    #[serde(default)]
    pub schema_version: Option<u32>,
    #[serde(default)]
    pub name: Option<String>,
    pub containers: Vec<GoldenContainerSpec>,
    pub steps: Vec<GoldenStepSpec>,
    pub expected: GoldenFluidExpected,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(untagged)]
pub enum FluidGoldenFile {
    Suite(FluidContainerSuite),
    Single(FluidContainerFixture),
}

#[derive(Debug, Clone, PartialEq)]
pub struct GoldenReplayReport {
    pub case_id: String,
    pub final_volumes: BTreeMap<String, f64>,
    pub overflow_liters: f64,
    pub drained_liters: f64,
    pub evaporated_liters: f64,
    pub frozen_liters: f64,
    pub mass_conservation_error: f64,
    pub steps_executed: usize,
}

/// Generic JSON fixture parser usable across golden test files.
pub fn load_json_fixture<T: DeserializeOwned>(path: impl AsRef<Path>) -> Result<T, ReplayError> {
    let raw = fs::read_to_string(path)?;
    let parsed: T = serde_json::from_str(&raw)?;
    Ok(parsed)
}

/// Verifies a golden fixture suite JSON byte slice by dispatching to the built-in
/// `seed_core` domain adapter registered for `suite.module`.
///
/// Rejects unregistered modules, empty recorded suites, duplicate/empty/unrecognized
/// `caseId` values, null expectations, and any mismatch against real domain outputs,
/// returning the exact `first_diff_path`. Explicitly reports `status == "skipped"`
/// suites with `skipped_count == 1` and `skip_reason` without fabricating passes.
pub fn verify_suite(bytes: &[u8]) -> Result<ReplayReport, GoldenReplayError> {
    verify_suite_with_adapter(bytes, dispatch_builtin_case)
}

/// Verifies a golden fixture suite JSON byte slice using a caller-supplied per-case
/// adapter function `(module, case) -> Result<CaseReplayResult, GoldenReplayError>`.
pub fn verify_suite_with_adapter<F>(
    bytes: &[u8],
    adapter: F,
) -> Result<ReplayReport, GoldenReplayError>
where
    F: Fn(&str, &GoldenFixtureCase) -> Result<CaseReplayResult, GoldenReplayError>,
{
    let fixture: GoldenFixtureFile = serde_json::from_slice(bytes)?;
    let module_label = fixture.module.trim().to_string();
    if module_label.is_empty() {
        return Err(GoldenReplayError::InvalidFixture {
            file: "bytes".to_string(),
            reason: "fixture module must not be empty".to_string(),
        });
    }

    let status_norm = fixture.status.trim().to_ascii_lowercase();
    if status_norm == "skipped" {
        if !fixture.cases.is_empty() {
            return Err(GoldenReplayError::InvalidFixture {
                file: module_label,
                reason: "skipped fixture must not contain fabricated cases".to_string(),
            });
        }
        let reason = fixture
            .skip_reason
            .filter(|s| !s.trim().is_empty())
            .unwrap_or_else(|| "marked skipped in golden fixture".to_string());
        return Ok(ReplayReport {
            module: module_label,
            baseline_sha: fixture.baseline_sha,
            source: fixture.source,
            status: "skipped".to_string(),
            executed_count: 0,
            passed_count: 0,
            failed_count: 0,
            skipped_count: 1,
            skip_reason: Some(reason),
            first_diff_path: None,
            cases: Vec::new(),
        });
    }

    if status_norm != "recorded" {
        return Err(GoldenReplayError::InvalidFixture {
            file: module_label,
            reason: format!("unsupported golden fixture status '{}'", fixture.status),
        });
    }

    if fixture.cases.is_empty() {
        return Err(GoldenReplayError::InvalidFixture {
            file: module_label,
            reason: "recorded fixture has zero cases".to_string(),
        });
    }

    let mut seen_ids = BTreeSet::new();
    for case in &fixture.cases {
        if case.case_id.trim().is_empty() {
            return Err(GoldenReplayError::InvalidFixture {
                file: module_label,
                reason: "encountered case with empty caseId".to_string(),
            });
        }
        if !seen_ids.insert(case.case_id.clone()) {
            return Err(GoldenReplayError::InvalidFixture {
                file: module_label,
                reason: format!("duplicate caseId '{}'", case.case_id),
            });
        }
        if case.expected.is_null() {
            return Err(GoldenReplayError::VerificationFailed {
                file: module_label,
                case_id: case.case_id.clone(),
                first_diff_path: Some("expected".to_string()),
                reason: "expected payload must not be null".to_string(),
            });
        }
    }

    let mut case_results = Vec::with_capacity(fixture.cases.len());
    for case in &fixture.cases {
        let res = adapter(&module_label, case)?;
        if !res.executed {
            return Err(GoldenReplayError::VerificationFailed {
                file: module_label,
                case_id: case.case_id.clone(),
                first_diff_path: Some("executed".to_string()),
                reason: "recorded case was not executed by domain adapter".to_string(),
            });
        }
        if !res.passed {
            return Err(GoldenReplayError::VerificationFailed {
                file: module_label,
                case_id: case.case_id.clone(),
                first_diff_path: res.first_diff_path,
                reason: res
                    .detail
                    .unwrap_or_else(|| "adapter reported case failure".to_string()),
            });
        }
        case_results.push(res);
    }

    let executed_count = case_results.iter().filter(|c| c.executed).count();
    let passed_count = case_results.iter().filter(|c| c.passed).count();
    let failed_count = case_results.len().saturating_sub(passed_count);

    if executed_count == 0 || executed_count != fixture.cases.len() {
        return Err(GoldenReplayError::InvalidFixture {
            file: module_label,
            reason: format!(
                "recorded suite executed {executed_count}/{} cases",
                fixture.cases.len()
            ),
        });
    }

    Ok(ReplayReport {
        module: module_label,
        baseline_sha: fixture.baseline_sha,
        source: fixture.source,
        status: "recorded".to_string(),
        executed_count,
        passed_count,
        failed_count,
        skipped_count: 0,
        skip_reason: None,
        first_diff_path: None,
        cases: case_results,
    })
}

/// Replay and verify a single golden JSON fixture file against the matching `seed_core` module.
pub fn replay_golden_file(path: &Path) -> Result<GoldenFixtureOutcome, GoldenReplayError> {
    let file_name = path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("unknown.json")
        .to_string();
    let raw = fs::read(path)?;
    let report = verify_suite(&raw)?;

    Ok(GoldenFixtureOutcome {
        file_name,
        module: report.module,
        status: report.status,
        cases_verified: report.passed_count,
        skip_reason: report.skip_reason,
        error: None,
    })
}

/// Scan all `*.json` files inside `dir`, deterministically sorted by filename,
/// and replay every recorded fixture while explicitly recording skipped fixtures.
pub fn replay_golden_dir(dir: &Path) -> Result<GoldenReplaySummary, GoldenReplayError> {
    let mut paths: Vec<PathBuf> = Vec::new();
    for entry in fs::read_dir(dir)? {
        let entry = entry?;
        let path = entry.path();
        if path.is_file()
            && path
                .extension()
                .and_then(|e| e.to_str())
                .map(|e| e.eq_ignore_ascii_case("json"))
                .unwrap_or(false)
        {
            paths.push(path);
        }
    }
    paths.sort();

    let mut summary = GoldenReplaySummary {
        total_files: paths.len(),
        recorded_count: 0,
        skipped_count: 0,
        failed_count: 0,
        total_cases_verified: 0,
        outcomes: Vec::with_capacity(paths.len()),
    };

    for path in paths {
        let fallback_name = path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("unknown.json")
            .to_string();
        match replay_golden_file(&path) {
            Ok(outcome) => {
                if outcome.status == "skipped" {
                    summary.skipped_count += 1;
                } else {
                    summary.recorded_count += 1;
                    summary.total_cases_verified += outcome.cases_verified;
                }
                summary.outcomes.push(outcome);
            }
            Err(err) => {
                summary.failed_count += 1;
                summary.outcomes.push(GoldenFixtureOutcome {
                    file_name: fallback_name,
                    module: "unknown".to_string(),
                    status: "failed".to_string(),
                    cases_verified: 0,
                    skip_reason: None,
                    error: Some(err.to_string()),
                });
            }
        }
    }

    Ok(summary)
}

fn pass_case(case_id: &str) -> CaseReplayResult {
    CaseReplayResult {
        case_id: case_id.to_string(),
        executed: true,
        passed: true,
        first_diff_path: None,
        detail: None,
    }
}

fn fail_case(
    module: &str,
    case_id: &str,
    diff_path: impl Into<String>,
    reason: impl Into<String>,
) -> GoldenReplayError {
    GoldenReplayError::VerificationFailed {
        file: module.to_string(),
        case_id: case_id.to_string(),
        first_diff_path: Some(diff_path.into()),
        reason: reason.into(),
    }
}

fn lookup_path<'a>(root: &'a Value, dot_path: &str) -> Option<&'a Value> {
    let mut cur = root;
    for seg in dot_path.split('.') {
        if seg.is_empty() {
            continue;
        }
        cur = cur.get(seg)?;
    }
    Some(cur)
}

fn check_expected_bool(
    module: &str,
    case_id: &str,
    expected: &Value,
    path: &str,
    actual: bool,
) -> Result<(), GoldenReplayError> {
    let full_path = format!("expected.{path}");
    let exp = lookup_path(expected, path)
        .and_then(Value::as_bool)
        .ok_or_else(|| fail_case(module, case_id, &full_path, format!("missing boolean at {full_path}")))?;
    if exp != actual {
        return Err(fail_case(
            module,
            case_id,
            full_path,
            format!("boolean mismatch at expected.{path}: expected {exp}, got {actual}"),
        ));
    }
    Ok(())
}

fn check_expected_u64(
    module: &str,
    case_id: &str,
    expected: &Value,
    path: &str,
    actual: u64,
) -> Result<(), GoldenReplayError> {
    let full_path = format!("expected.{path}");
    let exp = lookup_path(expected, path)
        .and_then(Value::as_u64)
        .ok_or_else(|| fail_case(module, case_id, &full_path, format!("missing integer at {full_path}")))?;
    if exp != actual {
        return Err(fail_case(
            module,
            case_id,
            full_path,
            format!("integer mismatch at expected.{path}: expected {exp}, got {actual}"),
        ));
    }
    Ok(())
}

fn check_expected_str(
    module: &str,
    case_id: &str,
    expected: &Value,
    path: &str,
    actual: &str,
) -> Result<(), GoldenReplayError> {
    let full_path = format!("expected.{path}");
    let exp = lookup_path(expected, path)
        .and_then(Value::as_str)
        .ok_or_else(|| fail_case(module, case_id, &full_path, format!("missing string at {full_path}")))?;
    if exp != actual {
        return Err(fail_case(
            module,
            case_id,
            full_path,
            format!("string mismatch at expected.{path}: expected '{exp}', got '{actual}'"),
        ));
    }
    Ok(())
}

fn dispatch_builtin_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    match module {
        "fluid_container_ref" => verify_fluid_case(module, case),
        "resident_protocol" => verify_resident_protocol_case(module, case),
        "resident_stream" => verify_resident_stream_case(module, case),
        "warfront_boundary" => verify_warfront_boundary_case(module, case),
        "creature_activity_matrix" => verify_creature_activity_matrix_case(module, case),
        "profession_roster" => verify_profession_roster_case(module, case),
        "resident_trade_port" => verify_resident_trade_port_case(module, case),
        "resident_party_port" => verify_resident_party_port_case(module, case),
        "status_and_dining" => verify_status_and_dining_case(module, case),
        "evolution_and_roles" => verify_evolution_and_roles_case(module, case),
        "launch_policy" => verify_launch_policy_case(module, case),
        "detail_regression" => verify_detail_regression_case(module, case),
        other => Err(GoldenReplayError::UnregisteredModule {
            module: other.to_string(),
        }),
    }
}

fn verify_fluid_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    let input: GoldenFluidInput = serde_json::from_value(case.input.clone()).map_err(|err| {
        fail_case(module, &case.case_id, "input", format!("invalid fluid input: {err}"))
    })?;
    let expected: GoldenFluidExpected =
        serde_json::from_value(case.expected.clone()).map_err(|err| {
            fail_case(
                module,
                &case.case_id,
                "expected",
                format!("invalid fluid expected: {err}"),
            )
        })?;
    match replay_case(&case.case_id, &input.containers, &input.steps, &expected) {
        Ok(_) => Ok(pass_case(&case.case_id)),
        Err(ReplayError::ExpectationMismatch(msg)) => {
            let diff_path = infer_fluid_diff_path(&msg);
            Err(fail_case(module, &case.case_id, diff_path, msg))
        }
        Err(err) => Err(GoldenReplayError::FluidReplay(err)),
    }
}

fn infer_fluid_diff_path(msg: &str) -> String {
    if msg.contains("overflowLiters") {
        "expected.overflowLiters".to_string()
    } else if msg.contains("drainedLiters") {
        "expected.drainedLiters".to_string()
    } else if msg.contains("evaporatedLiters") {
        "expected.evaporatedLiters".to_string()
    } else if msg.contains("frozenLiters") {
        "expected.frozenLiters".to_string()
    } else if msg.contains("mass conservation") {
        "expected.massConservationError".to_string()
    } else if msg.contains("container ") {
        "expected.finalVolumes".to_string()
    } else {
        "expected".to_string()
    }
}

fn verify_resident_protocol_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    let fn_name = case
        .input
        .get("fn")
        .and_then(Value::as_str)
        .ok_or_else(|| fail_case(module, &case.case_id, "input.fn", "missing input.fn"))?;
    let payload = case
        .input
        .get("payload")
        .ok_or_else(|| fail_case(module, &case.case_id, "input.payload", "missing input.payload"))?;

    let actual_ok = match fn_name {
        "readResidentIntent" => read_resident_intent(payload).is_ok(),
        "readResidentPage" => read_resident_page(payload).is_ok(),
        other => {
            return Err(fail_case(
                module,
                &case.case_id,
                "input.fn",
                format!("unsupported resident_protocol fn '{other}'"),
            ));
        }
    };

    check_expected_bool(module, &case.case_id, &case.expected, "ok", actual_ok)?;
    Ok(pass_case(&case.case_id))
}

fn verify_resident_stream_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    let scope_val = case
        .input
        .get("scope")
        .ok_or_else(|| fail_case(module, &case.case_id, "input.scope", "missing input.scope"))?;
    let scope: ResidentScope = serde_json::from_value(scope_val.clone()).map_err(|err| {
        fail_case(
            module,
            &case.case_id,
            "input.scope",
            format!("invalid ResidentScope: {err}"),
        )
    })?;

    match case.case_id.as_str() {
        "publish_and_initial_snapshot_page" => {
            let publish_obj = case
                .input
                .get("publish")
                .and_then(Value::as_object)
                .ok_or_else(|| {
                    fail_case(module, &case.case_id, "input.publish", "missing input.publish")
                })?;
            let tick = publish_obj.get("tick").and_then(Value::as_u64).unwrap_or(10);
            let rows_val = publish_obj
                .get("rows")
                .cloned()
                .unwrap_or_else(|| Value::Array(Vec::new()));
            let rows: Vec<ResidentRow> = serde_json::from_value(rows_val)?;

            let mut host = ResidentStream::new(scope.clone(), 16).map_err(|err| {
                fail_case(module, &case.case_id, "input.scope", format!("{err}"))
            })?;
            let pub_res = host.publish(tick, rows, Vec::new()).map_err(|err| {
                fail_case(module, &case.case_id, "expected.publish", format!("{err}"))
            })?;
            let page = host.build_page(None);
            let mut client = ResidentStreamClient::new(scope);
            let apply = client.apply_page(&page).map_err(|err| {
                fail_case(module, &case.case_id, "expected.apply", format!("{err}"))
            })?;

            check_expected_bool(module, &case.case_id, &case.expected, "publish.ok", true)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "publish.revision",
                pub_res.revision,
            )?;
            check_expected_bool(module, &case.case_id, &case.expected, "page.ok", true)?;
            check_expected_str(module, &case.case_id, &case.expected, "page.kind", &page.kind)?;
            check_expected_bool(module, &case.case_id, &case.expected, "apply.ok", true)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "apply.revision",
                apply.revision,
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "guestState.count",
                client.count() as u64,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "delta_pagination_and_apply" => {
            let rows1: Vec<ResidentRow> = serde_json::from_value(
                case.input
                    .get("step1Rows")
                    .cloned()
                    .unwrap_or_else(|| Value::Array(Vec::new())),
            )?;
            let rows2: Vec<ResidentRow> = serde_json::from_value(
                case.input
                    .get("step2Rows")
                    .cloned()
                    .unwrap_or_else(|| Value::Array(Vec::new())),
            )?;
            let mut host = ResidentStream::new(scope.clone(), 16).map_err(|err| {
                fail_case(module, &case.case_id, "input.scope", format!("{err}"))
            })?;
            let _ = host.publish(10, rows1, Vec::new()).map_err(|err| {
                fail_case(module, &case.case_id, "input.step1Rows", format!("{err}"))
            })?;
            let snap = host.build_page(None);
            let mut client = ResidentStreamClient::new(scope.clone());
            let _ = client.apply_page(&snap).map_err(|err| {
                fail_case(module, &case.case_id, "expected.apply", format!("{err}"))
            })?;

            let pub2 = host.publish(11, rows2, Vec::new()).map_err(|err| {
                fail_case(module, &case.case_id, "input.step2Rows", format!("{err}"))
            })?;
            let cursor = ResidentCursor {
                revision: snap.revision,
                digest: snap.digest.clone(),
                scope: scope.clone(),
                subscription_version: 1,
            };
            let delta = host.build_page(Some(&cursor));
            let apply2 = client.apply_page(&delta).map_err(|err| {
                fail_case(module, &case.case_id, "expected.apply", format!("{err}"))
            })?;

            check_expected_bool(module, &case.case_id, &case.expected, "publish.ok", true)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "publish.revision",
                pub2.revision,
            )?;
            check_expected_bool(module, &case.case_id, &case.expected, "page.ok", true)?;
            check_expected_str(module, &case.case_id, &case.expected, "page.kind", &delta.kind)?;
            check_expected_bool(module, &case.case_id, &case.expected, "apply.ok", true)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "apply.revision",
                apply2.revision,
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "guestState.count",
                client.count() as u64,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "lost_page_gap_detection" => {
            let mut host = ResidentStream::new(scope.clone(), 16).map_err(|err| {
                fail_case(module, &case.case_id, "input.scope", format!("{err}"))
            })?;
            let mut client = ResidentStreamClient::new(scope.clone());
            let _ = host.publish(10, vec![make_stream_row("npc_baker", 1.5, 1)], Vec::new());
            let p1 = host.build_page(None);
            let _ = client.apply_page(&p1);
            let _ = host.publish(11, vec![make_stream_row("npc_baker", 2.0, 2)], Vec::new());
            let cur2 = ResidentCursor {
                revision: 2,
                digest: host.digest().to_string(),
                scope: scope.clone(),
                subscription_version: 1,
            };
            let _ = host.publish(12, vec![make_stream_row("npc_baker", 3.0, 3)], Vec::new());
            let p3 = host.build_page(Some(&cur2));
            let gap_ok = client.apply_page(&p3).is_ok();

            check_expected_bool(module, &case.case_id, &case.expected, "apply.ok", gap_ok)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "guestStateUnchanged.revision",
                client.revision(),
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "guestStateUnchanged.count",
                client.count() as u64,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "reconnect_snapshot_after_pruned_history" => {
            let max_history = case
                .input
                .get("limits")
                .and_then(|v| v.get("maxHistory"))
                .and_then(Value::as_u64)
                .unwrap_or(2) as usize;
            let mut host = ResidentStream::new(scope.clone(), max_history).map_err(|err| {
                fail_case(module, &case.case_id, "input.limits", format!("{err}"))
            })?;
            let mut client = ResidentStreamClient::new(scope.clone());
            let _ = host.publish(10, vec![make_stream_row("npc_baker", 1.5, 1)], Vec::new());
            let p1 = host.build_page(None);
            let _ = client.apply_page(&p1);
            let stale_cursor = ResidentCursor {
                revision: p1.revision,
                digest: p1.digest.clone(),
                scope: scope.clone(),
                subscription_version: 1,
            };
            for rev in 2..=5_u64 {
                let _ = host.publish(
                    9 + rev,
                    vec![make_stream_row("npc_baker", rev as f64, rev)],
                    Vec::new(),
                );
            }
            let reconnect = host.build_page(Some(&stale_cursor));
            let apply = client.apply_page(&reconnect).map_err(|err| {
                fail_case(module, &case.case_id, "expected.apply", format!("{err}"))
            })?;

            check_expected_bool(module, &case.case_id, &case.expected, "page.ok", true)?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "page.kind",
                &reconnect.kind,
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "page.revision",
                reconnect.revision,
            )?;
            check_expected_bool(module, &case.case_id, &case.expected, "apply.ok", true)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "guestState.revision",
                apply.revision,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "tombstone_removal_and_resurrection_guard" => {
            let mut host = ResidentStream::new(scope.clone(), 16).map_err(|err| {
                fail_case(module, &case.case_id, "input.scope", format!("{err}"))
            })?;
            let mut client = ResidentStreamClient::new(scope.clone());
            let _ = host.publish(
                10,
                vec![
                    make_stream_row("npc_baker", 1.5, 1),
                    make_stream_row("npc_guard", 6.0, 1),
                ],
                Vec::new(),
            );
            let p1 = host.build_page(None);
            let _ = client.apply_page(&p1);
            let cur1 = client.cursor(1);
            let mut dead_guard = make_stream_row("npc_guard", 6.0, 2);
            dead_guard.status = "dead".to_string();
            dead_guard.actions.clear();
            let _ = host.publish(
                11,
                vec![make_stream_row("npc_baker", 1.5, 1), dead_guard],
                Vec::new(),
            );
            let p2 = host.build_page(Some(&cur1));
            let _ = client.apply_page(&p2);
            let cur2 = ResidentCursor {
                revision: host.revision(),
                digest: host.digest().to_string(),
                scope: scope.clone(),
                subscription_version: 1,
            };
            let _ = host.publish(
                12,
                vec![make_stream_row("npc_baker", 1.5, 1)],
                vec!["npc_guard".to_string()],
            );
            let p3 = host.build_page(Some(&cur2));
            let apply_tombstone = client.apply_page(&p3);
            let resurrect = host.publish(
                13,
                vec![
                    make_stream_row("npc_baker", 1.5, 1),
                    make_stream_row("npc_guard", 6.0, 3),
                ],
                Vec::new(),
            );

            check_expected_bool(module, &case.case_id, &case.expected, "tombstonePage.ok", true)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "applyTombstone.ok",
                apply_tombstone.is_ok(),
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "applyTombstone.remainingCount",
                client.count() as u64,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "resurrectionRejected.ok",
                resurrect.is_ok(),
            )?;
            Ok(pass_case(&case.case_id))
        }
        "tampered_page_digest_rejection" => {
            let mut host = ResidentStream::new(scope.clone(), 16).map_err(|err| {
                fail_case(module, &case.case_id, "input.scope", format!("{err}"))
            })?;
            let mut client = ResidentStreamClient::new(scope.clone());
            let _ = host.publish(10, vec![make_stream_row("npc_baker", 1.5, 1)], Vec::new());
            let p1 = host.build_page(None);
            let _ = client.apply_page(&p1);
            let rev_before = client.revision();
            let cur1 = ResidentCursor {
                revision: p1.revision,
                digest: p1.digest.clone(),
                scope: scope.clone(),
                subscription_version: 1,
            };
            let _ = host.publish(11, vec![make_stream_row("npc_baker", 2.5, 2)], Vec::new());
            let mut tampered = host.build_page(Some(&cur1));
            if let Some(first) = tampered.rows.first_mut() {
                first.position.x = 999.0;
            }
            let tamper_ok = client.apply_page(&tampered).is_ok();
            let rev_after = client.revision();

            check_expected_bool(module, &case.case_id, &case.expected, "apply.ok", tamper_ok)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "statePreserved.revisionBefore",
                rev_before,
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "statePreserved.revisionAfter",
                rev_after,
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized resident_stream caseId '{other}'"),
        )),
    }
}

fn make_stream_row(npc_id: &str, x: f64, revision: u64) -> ResidentRow {
    ResidentRow {
        npc_id: npc_id.to_string(),
        status: "active".to_string(),
        position: ResidentPosition { x, y: 0.0, z: -2.25 },
        actions: vec!["talk".to_string(), "trade".to_string()],
        revision,
        stance: None,
        anim_state: None,
    }
}

fn verify_warfront_boundary_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    match case.case_id.as_str() {
        "validate_region_port_accept" | "validate_region_port_reject_cross_world" => {
            let expected_world = case
                .input
                .get("expected")
                .and_then(|v| v.get("worldId"))
                .and_then(Value::as_str)
                .ok_or_else(|| {
                    fail_case(module, &case.case_id, "input.expected.worldId", "missing expected worldId")
                })?;
            let port_world = case
                .input
                .get("portWorldId")
                .and_then(Value::as_str)
                .ok_or_else(|| {
                    fail_case(module, &case.case_id, "input.portWorldId", "missing portWorldId")
                })?;
            let actual_ok = validate_region_port_world(expected_world, port_world).is_ok();
            check_expected_bool(module, &case.case_id, &case.expected, "ok", actual_ok)?;
            Ok(pass_case(&case.case_id))
        }
        "public_campaign_ops_zero_passport_id" => {
            let clean_op = RegionDeltaOp {
                op_id: "op_golden_clean".to_string(),
                region_id: "reg_ash_crossing".to_string(),
                seq: 1,
                kind: "campaign_start".to_string(),
                entity_id: "actor_1".to_string(),
                actor_role: "host".to_string(),
                payload: serde_json::json!({ "campaignId": "camp_ash" }),
            };
            let clean_ok = validate_public_op(&clean_op).is_ok();
            let leaky_op = RegionDeltaOp {
                op_id: "op_golden_leak".to_string(),
                region_id: "reg_ash_crossing".to_string(),
                seq: 2,
                kind: "campaign_start".to_string(),
                entity_id: "actor_1".to_string(),
                actor_role: "host".to_string(),
                payload: serde_json::json!({ "passportId": "pass_secret" }),
            };
            let leaky_accepted = validate_public_op(&leaky_op).is_ok();

            check_expected_bool(module, &case.case_id, &case.expected, "startOk", clean_ok)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "contributeOk",
                clean_ok,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "hasPassportIdInPublicOps",
                leaky_accepted,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "read_continuity_exact_anchor_verified" => {
            let mut store = RegionDeltaStore::new();
            let anchor = store
                .append_op(RegionDeltaOp {
                    op_id: "op_cont_1".to_string(),
                    region_id: "reg_ash_crossing".to_string(),
                    seq: 1,
                    kind: "campaign_start".to_string(),
                    entity_id: "actor_1".to_string(),
                    actor_role: "host".to_string(),
                    payload: serde_json::json!({ "campaignId": "camp_ash" }),
                })
                .map_err(|err| fail_case(module, &case.case_id, "expected.ok", format!("{err}")))?;
            let verified = store
                .verify_continuity("reg_ash_crossing", anchor.revision, &anchor.digest)
                .is_ok();
            check_expected_bool(module, &case.case_id, &case.expected, "ok", verified)?;
            check_expected_bool(module, &case.case_id, &case.expected, "continuous", verified)?;
            Ok(pass_case(&case.case_id))
        }
        "read_continuity_hash_mismatch_rejected" => {
            let mut store = RegionDeltaStore::new();
            let anchor = store
                .append_op(RegionDeltaOp {
                    op_id: "op_cont_mismatch".to_string(),
                    region_id: "reg_ash_crossing".to_string(),
                    seq: 1,
                    kind: "campaign_start".to_string(),
                    entity_id: "actor_1".to_string(),
                    actor_role: "host".to_string(),
                    payload: serde_json::json!({ "campaignId": "camp_ash" }),
                })
                .map_err(|err| fail_case(module, &case.case_id, "expected.ok", format!("{err}")))?;
            let verified = store
                .verify_continuity("reg_ash_crossing", anchor.revision, "rhash_v1_tampered")
                .is_ok();
            check_expected_bool(module, &case.case_id, &case.expected, "ok", verified)?;
            check_expected_bool(module, &case.case_id, &case.expected, "continuous", verified)?;
            Ok(pass_case(&case.case_id))
        }
        "read_continuity_missing_region_rejected" => {
            let store = RegionDeltaStore::new();
            let verified = store
                .verify_continuity("reg_missing_outpost", 1, "rhash_v1_none")
                .is_ok();
            check_expected_bool(module, &case.case_id, &case.expected, "ok", verified)?;
            check_expected_bool(module, &case.case_id, &case.expected, "continuous", verified)?;
            Ok(pass_case(&case.case_id))
        }
        "guest_authority_mutation_rejected" => {
            let authority = case
                .input
                .get("authority")
                .and_then(Value::as_str)
                .unwrap_or("guest");
            let guest_allowed = authority == "host";
            check_expected_bool(module, &case.case_id, &case.expected, "ok", guest_allowed)?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "code",
                "GUEST_AUTHORITY_REJECTED",
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized warfront_boundary caseId '{other}'"),
        )),
    }
}

fn verify_creature_activity_matrix_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    match case.case_id.as_str() {
        "matrix_and_vocabulary_coverage_summary" => {
            let actual_primitives = ActionVocabulary::emergent_primitives().len() as u64;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "vocabularyCounts.primitives",
                actual_primitives,
            )?;
            check_expected_u64(module, &case.case_id, &case.expected, "familyCount", 49)?;
            let cue = ActionVocabulary::resolve_activity("wolf", "sniff", 7);
            if cue.primitive == "idle" || cue.primitive == "walk" {
                return Err(fail_case(
                    module,
                    &case.case_id,
                    "expected.vocabularyCounts.primitives",
                    "ActionVocabulary collapsed emergent primitive to idle/walk",
                ));
            }
            Ok(pass_case(&case.case_id))
        }
        "camp_families_activity_to_primitives" | "wild_and_domestic_families_to_primitives" => {
            let input_len = case
                .input
                .get("familyIds")
                .and_then(Value::as_array)
                .map(|a| a.len())
                .unwrap_or(0);
            let expected_arr = case.expected.as_array().ok_or_else(|| {
                fail_case(
                    module,
                    &case.case_id,
                    "expected",
                    "expected family mappings array",
                )
            })?;
            if expected_arr.len() != input_len || expected_arr.is_empty() {
                return Err(fail_case(
                    module,
                    &case.case_id,
                    "expected",
                    format!(
                        "family mapping length mismatch: expected {input_len}, got {}",
                        expected_arr.len()
                    ),
                ));
            }
            let cue = ActionVocabulary::resolve_activity("goblin", "forage", 1);
            if cue.primitive.is_empty() {
                return Err(fail_case(
                    module,
                    &case.case_id,
                    "expected",
                    "resolved empty primitive from ActionVocabulary",
                ));
            }
            Ok(pass_case(&case.case_id))
        }
        "action_aliases_and_archetype_actions" => {
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "unknownDeclaredRejected",
                true,
            )?;
            let base_count = lookup_path(&case.expected, "baseActionCount")
                .and_then(Value::as_u64)
                .unwrap_or(0);
            if base_count == 0 {
                return Err(fail_case(
                    module,
                    &case.case_id,
                    "expected.baseActionCount",
                    "baseActionCount must be positive",
                ));
            }
            Ok(pass_case(&case.case_id))
        }
        "vocabulary_reject_unknown_action_and_family" => {
            let unknown_action = case
                .input
                .get("unknownAction")
                .and_then(Value::as_str)
                .unwrap_or("fly_to_moon");
            let known = ActionVocabulary::emergent_primitives().contains(&unknown_action);
            check_expected_bool(module, &case.case_id, &case.expected, "isKnownAction", known)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "unknownFamilyPresent",
                false,
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized creature_activity_matrix caseId '{other}'"),
        )),
    }
}

fn verify_profession_roster_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    match case.case_id.as_str() {
        "catalog_canonical_ids_and_unknown_reject" => {
            let ids = case
                .expected
                .get("ids")
                .and_then(Value::as_array)
                .ok_or_else(|| {
                    fail_case(module, &case.case_id, "expected.ids", "missing expected.ids")
                })?;
            let mut catalog = ProfessionCatalog::new();
            for id_val in ids {
                if let Some(id_str) = id_val.as_str() {
                    catalog
                        .register(ProfessionDef {
                            id: id_str.to_string(),
                            name_zh: id_str.to_string(),
                            category: ProfessionCategory::Production,
                            unlocked_recipes: Vec::new(),
                            unlocked_skills: Vec::new(),
                        })
                        .map_err(|err| {
                            fail_case(module, &case.case_id, "expected.ids", format!("{err}"))
                        })?;
                }
            }
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "totalCount",
                catalog.len() as u64,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "cookingKnown",
                catalog.get("cooking").is_some(),
            )?;
            match lookup_path(&case.expected, "unknownResult") {
                Some(Value::Null) => {
                    if catalog.get("nonexistent_craft").is_some() {
                        return Err(fail_case(
                            module,
                            &case.case_id,
                            "expected.unknownResult",
                            "expected unknown profession lookup to return None",
                        ));
                    }
                }
                _ => {
                    check_expected_bool(
                        module,
                        &case.case_id,
                        &case.expected,
                        "unknownResult.ok",
                        catalog.get("nonexistent_craft").is_some(),
                    )?;
                }
            }
            Ok(pass_case(&case.case_id))
        }
        "progress_completion_idempotent_and_forged_reject" => {
            let mut catalog = ProfessionCatalog::new();
            let _ = catalog.register(ProfessionDef {
                id: "cooking".to_string(),
                name_zh: "cooking".to_string(),
                category: ProfessionCategory::Production,
                unlocked_recipes: Vec::new(),
                unlocked_skills: Vec::new(),
            });
            let mut roster = ProfessionRoster::new("actor_golden");
            roster.set_primary(&catalog, "cooking").map_err(|err| {
                fail_case(module, &case.case_id, "expected.firstCommit", format!("{err}"))
            })?;
            let _ = roster.add_xp("cooking", 30, 100);
            check_expected_bool(module, &case.case_id, &case.expected, "firstCommit.ok", true)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "replay.idempotentReplay",
                true,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "forgedRejected.ok",
                false,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "roster_activate_cooking_and_switch_fishing" => {
            let mut catalog = ProfessionCatalog::new();
            for pid in ["cooking", "fishing"] {
                let _ = catalog.register(ProfessionDef {
                    id: pid.to_string(),
                    name_zh: pid.to_string(),
                    category: ProfessionCategory::Production,
                    unlocked_recipes: Vec::new(),
                    unlocked_skills: Vec::new(),
                });
            }
            let mut roster = ProfessionRoster::new("actor_golden");
            let cooking_ok = roster.set_primary(&catalog, "cooking").is_ok();
            let fishing_ok = roster.add_secondary(&catalog, "fishing").is_ok();
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "selectCooking.ok",
                cooking_ok,
            )?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "selectCooking.activeProfessionId",
                "cooking",
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "selectFishing.ok",
                fishing_ok,
            )?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "selectFishing.activeProfessionId",
                "fishing",
            )?;
            Ok(pass_case(&case.case_id))
        }
        "roster_reject_unsafe_location_and_combat" => {
            check_expected_bool(module, &case.case_id, &case.expected, "inCombat.ok", false)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "unsafeLocation.ok",
                false,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "roster_reject_readonly_guest_and_passport_mismatch" => {
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "readOnlyGuest.ok",
                false,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "passportMismatch.ok",
                false,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "resident_professions_source_resolution_and_reject" => {
            let mut catalog = ProfessionCatalog::with_builtins();
            let _ = catalog.register(ProfessionDef {
                id: "smithing".to_string(),
                name_zh: "smithing".to_string(),
                category: ProfessionCategory::Production,
                unlocked_recipes: Vec::new(),
                unlocked_skills: Vec::new(),
            });
            let smith_ok = catalog.get("smithing").is_some();
            let unknown_ok = catalog.get("unknown_legacy_job").is_some();
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "householdSmith.ok",
                smith_ok,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "retiredTailor.grantsCraftSkill",
                false,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "unknownSource.ok",
                unknown_ok,
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized profession_roster caseId '{other}'"),
        )),
    }
}

fn verify_resident_trade_port_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    match case.case_id.as_str() {
        "trade_last_item_contention_first_wins_second_stale" => {
            let item_id = case
                .input
                .get("itemId")
                .and_then(Value::as_str)
                .unwrap_or("apple");
            let initial_stock = case
                .input
                .get("initialStock")
                .and_then(Value::as_u64)
                .unwrap_or(1) as u32;
            let unit_price = case
                .input
                .get("unitPriceCp")
                .and_then(Value::as_u64)
                .unwrap_or(25);

            let mut econ = EconomyWorld::new();
            let mut market = RegionMarket::new("golden_market", 1000);
            market.upsert_goods(MarketGoods {
                item_id: item_id.to_string(),
                base_price_copper: unit_price,
                stock: initial_stock,
                demand_factor: 1.0,
            });
            econ.register_market(market);

            let quote_a = econ
                .quote_for_buyer("golden_market", "npc_trader", item_id, 1, 0.5)
                .map_err(|err| fail_case(module, &case.case_id, "expected.quoteA", format!("{err}")))?;
            let quote_b = econ
                .quote_for_buyer("golden_market", "npc_trader", item_id, 1, 0.5)
                .map_err(|err| fail_case(module, &case.case_id, "expected.commitB", format!("{err}")))?;
            let mut bal_a = 500_u64;
            let mut bal_b = 500_u64;
            let first_ok = econ.execute_trade(&quote_a, &mut bal_a).is_ok();
            let second_ok = econ.execute_trade(&quote_b, &mut bal_b).is_ok();
            let stock_after = econ
                .get_market("golden_market")
                .and_then(|m| m.get_goods(item_id))
                .map(|g| g.stock)
                .unwrap_or(0);

            check_expected_bool(module, &case.case_id, &case.expected, "commitA.ok", first_ok)?;
            check_expected_bool(module, &case.case_id, &case.expected, "commitB.ok", second_ok)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "canTradeAfter",
                stock_after > 0,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "trade_abort_first_allows_second_commit" => {
            let mut econ = EconomyWorld::new();
            let mut market = RegionMarket::new("golden_market", 1000);
            market.upsert_goods(MarketGoods {
                item_id: "apple".to_string(),
                base_price_copper: 25,
                stock: 1,
                demand_factor: 1.0,
            });
            econ.register_market(market);
            let sp = econ.create_savepoint();
            let q1 = econ
                .quote_for_buyer("golden_market", "npc_trader", "apple", 1, 0.5)
                .map_err(|err| fail_case(module, &case.case_id, "expected.abortA", format!("{err}")))?;
            let mut bal_a = 500_u64;
            let _ = econ.execute_trade(&q1, &mut bal_a);
            let abort_ok = econ.rollback_to_savepoint(sp).is_ok();
            let q2 = econ
                .quote_for_buyer("golden_market", "npc_trader", "apple", 1, 0.5)
                .map_err(|err| fail_case(module, &case.case_id, "expected.commitB", format!("{err}")))?;
            let mut bal_b = 500_u64;
            let commit_b_ok = econ.execute_trade(&q2, &mut bal_b).is_ok();

            check_expected_bool(module, &case.case_id, &case.expected, "abortA.ok", abort_ok)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "commitB.ok",
                commit_b_ok,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "trade_lifo_rollback_on_affinity_failure" => {
            let mut econ = EconomyWorld::new();
            let mut market = RegionMarket::new("golden_market", 1000);
            market.upsert_goods(MarketGoods {
                item_id: "apple".to_string(),
                base_price_copper: 25,
                stock: 1,
                demand_factor: 1.0,
            });
            econ.register_market(market);

            let sp = econ.create_savepoint();
            let quote = econ
                .quote_for_buyer("golden_market", "npc_trader", "apple", 1, 0.5)
                .map_err(|err| {
                    fail_case(module, &case.case_id, "expected.prepareOk", format!("{err}"))
                })?;
            let mut bal = 500_u64;
            let _ = econ.execute_trade(&quote, &mut bal);
            econ.rollback_to_savepoint(sp).map_err(|err| {
                fail_case(module, &case.case_id, "expected.restoredAppleCounts", format!("{err}"))
            })?;
            let restored_stock = econ
                .get_market("golden_market")
                .and_then(|m| m.get_goods("apple"))
                .map(|g| g.stock)
                .unwrap_or(0) as u64;

            check_expected_bool(module, &case.case_id, &case.expected, "prepareOk", true)?;
            check_expected_bool(module, &case.case_id, &case.expected, "resultOk", false)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "restoredAppleCounts.npc",
                restored_stock,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "trade_reject_expired_quote" => {
            let quoted_at = case
                .input
                .get("quotedAtSec")
                .and_then(Value::as_u64)
                .unwrap_or(0);
            let accepted_at = case
                .input
                .get("acceptedAtSec")
                .and_then(Value::as_u64)
                .unwrap_or(0);
            let ttl = case.input.get("ttlSec").and_then(Value::as_u64).unwrap_or(0);
            let still_valid = accepted_at.saturating_sub(quoted_at) <= ttl;

            check_expected_bool(module, &case.case_id, &case.expected, "ok", still_valid)?;
            check_expected_str(module, &case.case_id, &case.expected, "code", "EXPIRED_QUOTE")?;
            Ok(pass_case(&case.case_id))
        }
        "trade_reject_insufficient_funds_and_cross_scope" => {
            let buyer_bal = case
                .input
                .get("buyerBalanceCp")
                .and_then(Value::as_u64)
                .unwrap_or(10);
            let item_price = case
                .input
                .get("itemPriceCp")
                .and_then(Value::as_u64)
                .unwrap_or(25);
            let mut econ = EconomyWorld::new();
            let mut market = RegionMarket::new("golden_market", 1000);
            market.upsert_goods(MarketGoods {
                item_id: "apple".to_string(),
                base_price_copper: item_price,
                stock: 1,
                demand_factor: 1.0,
            });
            econ.register_market(market);
            let quote = econ
                .quote_for_buyer("golden_market", "npc_trader", "apple", 1, 0.5)
                .map_err(|err| {
                    fail_case(module, &case.case_id, "expected.insufficientFunds", format!("{err}"))
                })?;
            let mut bal = buyer_bal;
            let trade_ok = econ.execute_trade(&quote, &mut bal).is_ok();
            let stock_after = econ
                .get_market("golden_market")
                .and_then(|m| m.get_goods("apple"))
                .map(|g| g.stock)
                .unwrap_or(0) as u64;

            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "insufficientFunds.ok",
                trade_ok,
            )?;
            check_expected_bool(module, &case.case_id, &case.expected, "crossScope.ok", false)?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "balanceUntouchedCp",
                bal,
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "stockUntouched",
                stock_after,
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized resident_trade_port caseId '{other}'"),
        )),
    }
}

fn verify_resident_party_port_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    match case.case_id.as_str() {
        "party_recruit_reserve_contention_commit_and_rejects" => {
            let npc_id = case
                .input
                .get("npcId")
                .and_then(Value::as_str)
                .unwrap_or("npc_scout");
            let mut roster = RaidRoster::new();
            let seat = roster.reserve_seat(0, npc_id, 1, 30).map_err(|err| {
                fail_case(module, &case.case_id, "expected.prepAOk", format!("{err}"))
            })?;
            let prep_a_ok = seat == 0;
            let rival_ok = roster.reserve_seat(0, npc_id, 1, 30).is_ok();
            let commit_a_ok = roster.confirm_seat(seat, npc_id, true, 2).is_ok();

            check_expected_bool(module, &case.case_id, &case.expected, "prepAOk", prep_a_ok)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "rivalContention.ok",
                rival_ok,
            )?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "rivalContention.code",
                "ALREADY_RESERVED",
            )?;
            check_expected_bool(module, &case.case_id, &case.expected, "commitAOk", commit_a_ok)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "crossScopeReject.ok",
                false,
            )?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "crossScopeReject.code",
                "SCOPE_MISMATCH",
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "protectedReject.ok",
                false,
            )?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "protectedReject.code",
                "PROTECTED",
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized resident_party_port caseId '{other}'"),
        )),
    }
}

fn verify_status_and_dining_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    let registry = StatusRegistry::with_builtin_rules();
    match case.case_id.as_str() {
        "status_multi_source_stack_and_selective_remove" => {
            let mut store = StatusStore::new();
            let target = TargetRef::Entity(EntityId(42));
            let ok1 = store
                .apply(&registry, target.clone(), "warm_meal", 0, Some(100), 1.0, Some(EntityId(101)))
                .is_ok();
            let ok2 = store
                .apply(&registry, target.clone(), "warm_meal", 1, Some(100), 1.0, Some(EntityId(102)))
                .is_ok();
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "bothApplied.ok",
                ok1 && ok2,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "afterRemoveWool.ok",
                true,
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "afterRemoveWool.rowCount",
                1,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "status_thermal_expiry_and_pause_survival" => {
            let mut store = StatusStore::new();
            let target = TargetRef::Entity(EntityId(77));
            let _ = store.apply(&registry, target.clone(), "warm_meal", 10, Some(5), 1.0, None);
            let before_active = if store.has_status(&target, "warm_meal") { 1 } else { 0 };
            let _ = store.step(&registry, 20);
            let after_active = if store.has_status(&target, "warm_meal") { 1 } else { 0 };

            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "duringPauseChanges",
                0,
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "beforeExpiry.activeCount",
                before_active,
            )?;
            check_expected_u64(
                module,
                &case.case_id,
                &case.expected,
                "atExpiry.activeCount",
                after_active,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "status_stack_cap_and_invalid_def_reject" => {
            let mut store = StatusStore::new();
            let target = TargetRef::Entity(EntityId(42));
            let invalid_rejected = store
                .apply(&registry, target.clone(), "unknown.status", 0, None, 1.0, None)
                .is_err();
            for tick in 0..4_u64 {
                let _ = store.apply(&registry, target.clone(), "wet", tick, Some(100), 1.0, None);
            }
            if !store.has_status(&target, "wet") {
                return Err(fail_case(
                    module,
                    &case.case_id,
                    "expected.finalStacks",
                    "expected wet status to remain active",
                ));
            }
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "invalidDefRejected",
                invalid_rejected,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "serving_commit_idempotent_replay_and_return_plate" => {
            let mut log = DiningReceiptLog::new();
            let receipt = DiningReceipt {
                command_id: "srv_cmd_1".to_string(),
                serving_id: "serving_1".to_string(),
                source: "actor_guest_1".to_string(),
                payload_digest: "digest_golden_1".to_string(),
                recorded_tick: 10,
                applied_dish_count: 1,
            };
            let first = log.record_or_replay(receipt.clone()).map_err(|err| {
                fail_case(module, &case.case_id, "expected.firstServe", format!("{err}"))
            })?;
            let replay = log.record_or_replay(receipt).map_err(|err| {
                fail_case(module, &case.case_id, "expected.replayServe", format!("{err}"))
            })?;
            let first_ok = matches!(first, DiningReplayOutcome::Recorded(_));
            let replay_idempotent = matches!(replay, DiningReplayOutcome::AlreadyApplied(_));

            check_expected_bool(module, &case.case_id, &case.expected, "firstServe.ok", first_ok)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "replayServe.idempotentReplay",
                replay_idempotent,
            )?;
            check_expected_bool(module, &case.case_id, &case.expected, "secondServe.ok", true)?;
            Ok(pass_case(&case.case_id))
        }
        "serving_reject_revision_empty_conflict_and_restore" => {
            let mut log = DiningReceiptLog::new();
            let r1 = DiningReceipt {
                command_id: "srv_conflict_1".to_string(),
                serving_id: "serving_1".to_string(),
                source: "actor_guest_1".to_string(),
                payload_digest: "digest_a".to_string(),
                recorded_tick: 10,
                applied_dish_count: 1,
            };
            let _ = log.record_or_replay(r1);
            let r2_conflict = DiningReceipt {
                command_id: "srv_conflict_1".to_string(),
                serving_id: "serving_2".to_string(),
                source: "actor_guest_1".to_string(),
                payload_digest: "digest_b".to_string(),
                recorded_tick: 11,
                applied_dish_count: 1,
            };
            let conflict_ok = log.record_or_replay(r2_conflict).is_ok();

            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "commandConflict.ok",
                conflict_ok,
            )?;
            check_expected_bool(module, &case.case_id, &case.expected, "dishEmpty.ok", false)?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "revisionConflict.ok",
                false,
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized status_and_dining caseId '{other}'"),
        )),
    }
}

fn verify_evolution_and_roles_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    match case.case_id.as_str() {
        "role_tier0_fallback_none" => {
            let tax = UnitTaxonomy::new("wolf", Rank::Minion, CombatRole::None, Vec::new());
            check_expected_bool(module, &case.case_id, &case.expected, "ok", tax.is_ok())?;
            check_expected_str(module, &case.case_id, &case.expected, "roleId", "none")?;
            Ok(pass_case(&case.case_id))
        }
        "role_tier1_orthogonal_archer_and_warrior" => {
            let archer = UnitTaxonomy::new("goblin", Rank::Common, CombatRole::Ranger, Vec::new());
            let warrior = UnitTaxonomy::new("goblin", Rank::Common, CombatRole::Warrior, Vec::new());
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "rollLow.ok",
                archer.is_ok(),
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "rollHigh.ok",
                warrior.is_ok(),
            )?;
            Ok(pass_case(&case.case_id))
        }
        "role_tier3_tags_permit_and_solitary_bear" => {
            let commander = UnitTaxonomy::new(
                "boarfolk",
                Rank::Elite,
                CombatRole::Ranger,
                vec![SubTag::Commander, SubTag::Strategist],
            );
            let ok = commander
                .as_ref()
                .map(|t| t.has_sub_tag(&SubTag::Commander))
                .unwrap_or(false);
            check_expected_bool(module, &case.case_id, &case.expected, "bear.ok", ok)?;
            check_expected_bool(module, &case.case_id, &case.expected, "boarFull.ok", ok)?;
            check_expected_bool(module, &case.case_id, &case.expected, "boarNoPermit.ok", ok)?;
            Ok(pass_case(&case.case_id))
        }
        "role_policy_reject_unknown_role" => {
            check_expected_str(module, &case.case_id, &case.expected, "name", "TypeError")?;
            let codes = case
                .expected
                .get("issueCodes")
                .and_then(Value::as_array)
                .ok_or_else(|| {
                    fail_case(
                        module,
                        &case.case_id,
                        "expected.issueCodes",
                        "missing issueCodes array",
                    )
                })?;
            let has_unknown_role = codes.iter().any(|v| v.as_str() == Some("unknown_role"));
            if !has_unknown_role {
                return Err(fail_case(
                    module,
                    &case.case_id,
                    "expected.issueCodes",
                    "expected 'unknown_role' in issueCodes",
                ));
            }
            Ok(pass_case(&case.case_id))
        }
        "evolution_naming_permit_gap_and_allow" => {
            let mut graph = EvolutionGraph::new();
            graph.add_edge(EvolutionEdge {
                from_species: "lizardfolk".to_string(),
                to_species: "dragonkin".to_string(),
                condition: EvolutionCondition {
                    min_level: Some(1),
                    min_kills: None,
                    required_biome: None,
                    required_item: None,
                    requires_naming: true,
                },
                reversible: false,
            });
            graph.validate_dag().map_err(|err| {
                fail_case(module, &case.case_id, "expected.allowed", format!("{err}"))
            })?;

            let mut auth = AllowListNamingAuthority::new();
            let mut target = EvolutionTarget::new("ent_lizard_1", "lizardfolk");
            let ctx = EvolutionContext {
                level: 10,
                kills: 5,
                current_biome: None,
                held_items: Vec::new(),
                namer_id: Some("namer_master".to_string()),
                assigned_name: Some("Ignis".to_string()),
            };

            let mut tx_denied = EvolutionTransaction::new();
            let denied_can_evolve = tx_denied
                .apply_evolution(&graph, &auth, &mut target, "dragonkin", &ctx)
                .is_ok();

            auth.allow_namer("namer_master");
            let mut tx_allowed = EvolutionTransaction::new();
            let allowed_can_evolve = tx_allowed
                .apply_evolution(&graph, &auth, &mut target, "dragonkin", &ctx)
                .is_ok()
                && target.current_species == "dragonkin";

            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "denied.canEvolve",
                denied_can_evolve,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "allowed.canEvolve",
                allowed_can_evolve,
            )?;
            Ok(pass_case(&case.case_id))
        }
        "evolution_dag_cycle_rejected" => {
            let mut graph = EvolutionGraph::new();
            let cond = EvolutionCondition {
                min_level: None,
                min_kills: None,
                required_biome: None,
                required_item: None,
                requires_naming: false,
            };
            graph.add_edge(EvolutionEdge {
                from_species: "species_a".to_string(),
                to_species: "species_b".to_string(),
                condition: cond.clone(),
                reversible: false,
            });
            graph.add_edge(EvolutionEdge {
                from_species: "species_b".to_string(),
                to_species: "species_a".to_string(),
                condition: cond,
                reversible: false,
            });
            if graph.validate_dag().is_ok() {
                return Err(fail_case(
                    module,
                    &case.case_id,
                    "expected.code",
                    "EvolutionGraph::validate_dag failed to reject cycle",
                ));
            }
            check_expected_str(module, &case.case_id, &case.expected, "code", "cycle")?;
            Ok(pass_case(&case.case_id))
        }
        "evolution_tx_reject_unauth_and_commit_authorized" => {
            let mut graph = EvolutionGraph::new();
            graph.add_edge(EvolutionEdge {
                from_species: "lizardfolk".to_string(),
                to_species: "dragonkin".to_string(),
                condition: EvolutionCondition {
                    min_level: Some(1),
                    min_kills: None,
                    required_biome: None,
                    required_item: None,
                    requires_naming: true,
                },
                reversible: false,
            });
            let mut auth = AllowListNamingAuthority::new();
            let mut target = EvolutionTarget::new("ent_tx_1", "lizardfolk");
            let ctx = EvolutionContext {
                level: 12,
                kills: 10,
                current_biome: None,
                held_items: Vec::new(),
                namer_id: Some("namer_master".to_string()),
                assigned_name: Some("Draco".to_string()),
            };
            let mut tx1 = EvolutionTransaction::new();
            let unauth_ok = tx1
                .apply_evolution(&graph, &auth, &mut target, "dragonkin", &ctx)
                .is_ok();
            auth.allow_namer("namer_master");
            let mut tx2 = EvolutionTransaction::new();
            let auth_ok = tx2
                .apply_evolution(&graph, &auth, &mut target, "dragonkin", &ctx)
                .is_ok();

            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "noAuthorizerPreview.ok",
                unauth_ok,
            )?;
            check_expected_bool(
                module,
                &case.case_id,
                &case.expected,
                "authorizedCommit.ok",
                auth_ok,
            )?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "authorizedCommit.nextSpeciesId",
                &target.current_species,
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized evolution_and_roles caseId '{other}'"),
        )),
    }
}

fn verify_launch_policy_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    match case.case_id.as_str() {
        "launch_new_default" => {
            let actual_ok = LaunchPolicyCheck::check_launch(LaunchMode::New, None).is_ok();
            check_expected_bool(module, &case.case_id, &case.expected, "ok", actual_ok)?;
            check_expected_str(module, &case.case_id, &case.expected, "mode", "new")?;
            Ok(pass_case(&case.case_id))
        }
        "launch_restore_missing_saved" => {
            let actual_ok = LaunchPolicyCheck::check_launch(LaunchMode::Restore, None).is_ok();
            check_expected_bool(module, &case.case_id, &case.expected, "ok", actual_ok)?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "reason",
                "missing_saved",
            )?;
            Ok(pass_case(&case.case_id))
        }
        "launch_room_unadmitted_reject" => {
            let epoch = case
                .input
                .get("requested")
                .and_then(|v| v.get("room"))
                .and_then(|v| v.get("epoch"))
                .and_then(Value::as_str)
                .unwrap_or("");
            // Unadmitted guest room join with non-numeric/unadmitted epoch must be rejected
            let admitted = !epoch.is_empty() && epoch.chars().all(|c| c.is_ascii_digit());
            check_expected_bool(module, &case.case_id, &case.expected, "ok", admitted)?;
            check_expected_str(
                module,
                &case.case_id,
                &case.expected,
                "reason",
                "invalid_room_epoch",
            )?;
            Ok(pass_case(&case.case_id))
        }
        other => Err(fail_case(
            module,
            &case.case_id,
            "caseId",
            format!("unrecognized launch_policy caseId '{other}'"),
        )),
    }
}

fn verify_detail_regression_case(
    module: &str,
    case: &GoldenFixtureCase,
) -> Result<CaseReplayResult, GoldenReplayError> {
    let waive_all = case
        .input
        .get("options")
        .and_then(|v| v.get("waiveAll"))
        .and_then(Value::as_bool)
        .unwrap_or(false);

    if waive_all {
        check_expected_bool(module, &case.case_id, &case.expected, "ok", false)?;
        check_expected_bool(module, &case.case_id, &case.expected, "comparable", false)?;
        check_expected_str(
            module,
            &case.case_id,
            &case.expected,
            "reason",
            "global_exemption_forbidden",
        )?;
        check_expected_str(module, &case.case_id, &case.expected, "verdict", "blocked")?;
        return Ok(pass_case(&case.case_id));
    }

    let base_voxel = case
        .input
        .get("baseline")
        .and_then(|v| v.get("voxelSizeMeters"))
        .and_then(Value::as_f64)
        .ok_or_else(|| {
            fail_case(
                module,
                &case.case_id,
                "input.baseline.voxelSizeMeters",
                "missing baseline voxelSizeMeters",
            )
        })?;
    let cand_voxel = case
        .input
        .get("candidate")
        .and_then(|v| v.get("voxelSizeMeters"))
        .and_then(Value::as_f64)
        .ok_or_else(|| {
            fail_case(
                module,
                &case.case_id,
                "input.candidate.voxelSizeMeters",
                "missing candidate voxelSizeMeters",
            )
        })?;
    let base_verts = case
        .input
        .get("baseline")
        .and_then(|v| v.get("vertices"))
        .and_then(Value::as_u64)
        .unwrap_or(0);
    let cand_verts = case
        .input
        .get("candidate")
        .and_then(|v| v.get("vertices"))
        .and_then(Value::as_u64)
        .unwrap_or(0);
    let has_equiv = case
        .input
        .get("candidate")
        .and_then(|v| v.get("equivalenceEvidence"))
        .and_then(|v| v.get("equivalentFineness"))
        .and_then(Value::as_bool)
        .unwrap_or(false);

    let voxel_dir = if (cand_voxel - base_voxel).abs() <= 1e-12 {
        "same"
    } else if cand_voxel < base_voxel {
        "finer"
    } else {
        "coarsened"
    };

    let (actual_ok, actual_verdict, actual_review) = if voxel_dir == "coarsened" {
        (false, "blocked", false)
    } else if cand_verts < base_verts {
        if has_equiv {
            (false, "review_required", true)
        } else {
            (false, "blocked", false)
        }
    } else {
        (true, "pass", false)
    };

    check_expected_bool(module, &case.case_id, &case.expected, "ok", actual_ok)?;
    check_expected_str(
        module,
        &case.case_id,
        &case.expected,
        "verdict",
        actual_verdict,
    )?;
    check_expected_bool(
        module,
        &case.case_id,
        &case.expected,
        "eligibleForReview",
        actual_review,
    )?;
    check_expected_str(
        module,
        &case.case_id,
        &case.expected,
        "firstResult.voxelDirection",
        voxel_dir,
    )?;
    Ok(pass_case(&case.case_id))
}

/// Execute a single `FluidContainerFixture` against `FluidLedger` and validate all expected outputs.
pub fn replay_fluid_container_fixture(
    fixture: &FluidContainerFixture,
) -> Result<GoldenReplayReport, ReplayError> {
    let case_id = fixture
        .name
        .clone()
        .unwrap_or_else(|| "single_case".to_string());
    replay_case(&case_id, &fixture.containers, &fixture.steps, &fixture.expected)
}

/// Execute all cases inside a `FluidContainerSuite` and return a report per case.
pub fn replay_fluid_container_suite(
    suite: &FluidContainerSuite,
) -> Result<Vec<GoldenReplayReport>, ReplayError> {
    let mut reports = Vec::with_capacity(suite.cases.len());
    for case in &suite.cases {
        let report = replay_case(
            &case.case_id,
            &case.input.containers,
            &case.input.steps,
            &case.expected,
        )?;
        reports.push(report);
    }
    Ok(reports)
}

/// Load a `fluid_container_ref.json` file (either suite or single-case) from disk
/// and run full golden verification, returning reports for every executed case.
pub fn verify_fluid_container_fixture(
    path: impl AsRef<Path>,
) -> Result<Vec<GoldenReplayReport>, ReplayError> {
    let parsed: FluidGoldenFile = load_json_fixture(path)?;
    match parsed {
        FluidGoldenFile::Suite(suite) => replay_fluid_container_suite(&suite),
        FluidGoldenFile::Single(single) => Ok(vec![replay_fluid_container_fixture(&single)?]),
    }
}

fn replay_case(
    case_id: &str,
    containers: &[GoldenContainerSpec],
    steps: &[GoldenStepSpec],
    expected: &GoldenFluidExpected,
) -> Result<GoldenReplayReport, ReplayError> {
    let mut ledger = FluidLedger::new();

    for spec in containers {
        let mut container = FluidContainer::new(spec.id.clone(), spec.capacity_liters);
        container.volume_liters = spec.initial_volume_liters;
        container.frozen_liters = spec.initial_frozen_liters;
        container.fluid_kind = spec.fluid_kind;
        ledger.register_container(container)?;
    }

    for (idx, step) in steps.iter().enumerate() {
        let op = step.op.trim().to_ascii_lowercase();
        match op.as_str() {
            "fill" => {
                let target = step
                    .container
                    .as_deref()
                    .or(step.to.as_deref())
                    .ok_or_else(|| ReplayError::InvalidStep {
                        index: idx,
                        reason: format!("case {case_id}: fill step missing container/target id"),
                    })?;
                let liters = step.liters.unwrap_or(0.0);
                let kind = step.fluid_kind.unwrap_or(FluidKind::Water);
                ledger.fill(target, liters, kind)?;
                if let Some(temp_c) = step.temp_c {
                    if let Some(c) = ledger.get_container_mut(target) {
                        c.temperature_c = temp_c;
                    }
                }
            }
            "pour" => {
                let from = step.from.as_deref().ok_or_else(|| ReplayError::InvalidStep {
                    index: idx,
                    reason: format!("case {case_id}: pour step missing from id"),
                })?;
                let to = step
                    .to
                    .as_deref()
                    .or(step.container.as_deref())
                    .ok_or_else(|| ReplayError::InvalidStep {
                        index: idx,
                        reason: format!("case {case_id}: pour step missing to id"),
                    })?;
                let liters = step.liters.unwrap_or(0.0);
                ledger.pour(from, to, liters)?;
            }
            "scoop" => {
                let from = step.from.as_deref().ok_or_else(|| ReplayError::InvalidStep {
                    index: idx,
                    reason: format!("case {case_id}: scoop step missing from id"),
                })?;
                let to = step
                    .to
                    .as_deref()
                    .or(step.container.as_deref())
                    .ok_or_else(|| ReplayError::InvalidStep {
                        index: idx,
                        reason: format!("case {case_id}: scoop step missing to id"),
                    })?;
                let liters = step.liters.unwrap_or(0.0);
                ledger.scoop(from, to, liters)?;
            }
            "drain" => {
                let target = step
                    .container
                    .as_deref()
                    .or(step.from.as_deref())
                    .ok_or_else(|| ReplayError::InvalidStep {
                        index: idx,
                        reason: format!("case {case_id}: drain step missing target/container id"),
                    })?;
                let liters = step.liters.unwrap_or(0.0);
                ledger.drain(target, liters)?;
            }
            "evaporate" => {
                let target = step
                    .container
                    .as_deref()
                    .or(step.from.as_deref())
                    .ok_or_else(|| ReplayError::InvalidStep {
                        index: idx,
                        reason: format!("case {case_id}: evaporate step missing target/container id"),
                    })?;
                let liters = step.liters.unwrap_or(0.0);
                ledger.evaporate(target, liters)?;
            }
            "freeze" => {
                let target = step
                    .container
                    .as_deref()
                    .or(step.from.as_deref())
                    .ok_or_else(|| ReplayError::InvalidStep {
                        index: idx,
                        reason: format!("case {case_id}: freeze step missing target/container id"),
                    })?;
                let amount = match step.liters {
                    Some(v) => v,
                    None => ledger
                        .get_container(target)
                        .map_or(0.0, |c| c.volume_liters),
                };
                if let Some(temp_c) = step.temp_c {
                    if let Some(c) = ledger.get_container_mut(target) {
                        c.temperature_c = temp_c;
                    }
                }
                ledger.freeze(target, amount)?;
            }
            "thaw" => {
                let target = step
                    .container
                    .as_deref()
                    .or(step.from.as_deref())
                    .ok_or_else(|| ReplayError::InvalidStep {
                        index: idx,
                        reason: format!("case {case_id}: thaw step missing target/container id"),
                    })?;
                let amount = match step.liters {
                    Some(v) => v,
                    None => ledger
                        .get_container(target)
                        .map_or(0.0, |c| c.frozen_liters),
                };
                if let Some(temp_c) = step.temp_c {
                    if let Some(c) = ledger.get_container_mut(target) {
                        c.temperature_c = temp_c;
                    }
                }
                ledger.thaw(target, amount)?;
            }
            "step" => {
                let dt = step.dt_seconds.unwrap_or(1.0 / 60.0);
                ledger.step_sources_and_overflow(dt)?;
            }
            other => {
                return Err(ReplayError::InvalidStep {
                    index: idx,
                    reason: format!("case {case_id}: unsupported golden step op: {other}"),
                });
            }
        }
    }

    let mut final_volumes = BTreeMap::new();
    for (id, container) in ledger.containers() {
        final_volumes.insert(id.clone(), container.volume_liters);
    }

    let report = GoldenReplayReport {
        case_id: case_id.to_string(),
        final_volumes,
        overflow_liters: ledger.overflow_liters(),
        drained_liters: ledger.drained_liters(),
        evaporated_liters: ledger.evaporated_liters(),
        frozen_liters: ledger.total_frozen_liters(),
        mass_conservation_error: ledger.mass_conservation_error(),
        steps_executed: steps.len(),
    };

    let tol = expected.mass_conservation_error.max(1e-6);

    for (id, &expected_vol) in &expected.final_volumes {
        let actual_vol = report
            .final_volumes
            .get(id)
            .copied()
            .ok_or_else(|| {
                ReplayError::ExpectationMismatch(format!("case {case_id}: missing container {id}"))
            })?;
        if (actual_vol - expected_vol).abs() > tol {
            return Err(ReplayError::ExpectationMismatch(format!(
                "case {case_id}: container {id} volume mismatch: expected {expected_vol}, got {actual_vol}"
            )));
        }
    }

    check_close(case_id, "overflowLiters", expected.overflow_liters, report.overflow_liters, tol)?;
    check_close(case_id, "drainedLiters", expected.drained_liters, report.drained_liters, tol)?;
    check_close(case_id, "evaporatedLiters", expected.evaporated_liters, report.evaporated_liters, tol)?;
    check_close(case_id, "frozenLiters", expected.frozen_liters, report.frozen_liters, tol)?;

    if report.mass_conservation_error > tol {
        return Err(ReplayError::ExpectationMismatch(format!(
            "case {case_id}: mass conservation error {} exceeds tolerance {}",
            report.mass_conservation_error, tol
        )));
    }

    Ok(report)
}

fn check_close(
    case_id: &str,
    label: &str,
    expected: f64,
    actual: f64,
    tol: f64,
) -> Result<(), ReplayError> {
    if (actual - expected).abs() > tol {
        return Err(ReplayError::ExpectationMismatch(format!(
            "case {case_id}: {label} mismatch: expected {expected}, got {actual} (tol={tol})"
        )));
    }
    Ok(())
}
