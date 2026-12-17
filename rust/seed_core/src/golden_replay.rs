//! Generic JSON golden fixture loader and deterministic replay runner for
//! `fluid_container_ref.json` (supporting both multi-case suite files and
//! single-case fixture payloads).

use crate::fluid_container::{FluidContainer, FluidError, FluidKind, FluidLedger};
use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::fs;
use std::path::Path;
use thiserror::Error;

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
#[serde(rename_all = "camelCase")]
pub struct GoldenFluidCase {
    pub case_id: String,
    pub input: GoldenFluidInput,
    pub expected: GoldenFluidExpected,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FluidContainerSuite {
    #[serde(default)]
    pub baseline_sha: Option<String>,
    #[serde(default)]
    pub module: Option<String>,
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
