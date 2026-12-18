//! Deterministic plant growth cycle and atomic harvest lease guard (Wave 212B).
//!
//! Growth is driven by deterministic seed streams (`LegacyWorldRngStreams`) and
//! monotonic day-boundary progression:
//! `Seed -> Sprout -> Growing -> Mature -> Harvestable -> Dormant`.
//!
//! Hard invariants:
//! - Drought stall: `moisture_01 < min_moisture_01` halts growth with 0 stage advance.
//! - Reload idempotency: replaying the same `day_boundary` yields identical state and 0 advance.
//! - Atomic harvest lease: only a single actor can claim a harvestable plot per harvest cycle;
//!   duplicate or competing harvest requests are strictly rejected with `RejectCode::PayloadConflict`
//!   and 0 yield.

use crate::kernel::{Reject, RejectCode};
use crate::rng::LegacyWorldRngStreams;
use serde::{Deserialize, Serialize};

/// Deterministic lifecycle stages of a plant plot.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum GrowthStage {
    Seed,
    Sprout,
    Growing,
    Mature,
    Harvestable,
    Dormant,
}

impl GrowthStage {
    /// Canonical lowercase identifier.
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Seed => "seed",
            Self::Sprout => "sprout",
            Self::Growing => "growing",
            Self::Mature => "mature",
            Self::Harvestable => "harvestable",
            Self::Dormant => "dormant",
        }
    }

    /// Numeric stage ordinal for deterministic delta computation.
    pub fn ordinal(self) -> u8 {
        match self {
            Self::Seed => 0,
            Self::Sprout => 1,
            Self::Growing => 2,
            Self::Mature => 3,
            Self::Harvestable => 4,
            Self::Dormant => 5,
        }
    }
}

/// Cumulative degree-day thresholds for transitioning through growth stages.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct StageThresholds {
    pub sprout_dd: f64,
    pub growing_dd: f64,
    pub mature_dd: f64,
    pub harvestable_dd: f64,
}

impl Default for StageThresholds {
    fn default() -> Self {
        Self {
            sprout_dd: 15.0,
            growing_dd: 45.0,
            mature_dd: 90.0,
            harvestable_dd: 135.0,
        }
    }
}

/// Active atomic harvest claim record preventing double-harvesting in the same cycle.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HarvestLease {
    pub lease_id: String,
    pub actor_id: String,
    pub harvest_cycle: u64,
    pub claimed_day_boundary: u64,
}

/// Authoritative state of a single cultivated or wild plant plot.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct PlantPlot {
    pub plot_id: String,
    pub species_id: String,
    pub world_seed: String,
    pub region_id: String,
    pub stage: GrowthStage,
    pub accumulated_degree_days: f64,
    pub min_moisture_01: f64,
    pub thresholds: StageThresholds,
    pub base_yield_units: u32,
    pub harvest_cycle: u64,
    pub last_day_boundary: Option<u64>,
    pub drought_days: u64,
    pub active_harvest_lease: Option<HarvestLease>,
    pub revision: u64,
}

impl PlantPlot {
    /// Construct a fresh plot starting at `GrowthStage::Seed`.
    pub fn new(
        plot_id: impl Into<String>,
        species_id: impl Into<String>,
        world_seed: impl Into<String>,
        region_id: impl Into<String>,
    ) -> Self {
        Self {
            plot_id: plot_id.into(),
            species_id: species_id.into(),
            world_seed: world_seed.into(),
            region_id: region_id.into(),
            stage: GrowthStage::Seed,
            accumulated_degree_days: 0.0,
            min_moisture_01: 0.25,
            thresholds: StageThresholds::default(),
            base_yield_units: 3,
            harvest_cycle: 1,
            last_day_boundary: None,
            drought_days: 0,
            active_harvest_lease: None,
            revision: 0,
        }
    }
}

/// Outcome returned by a single day-boundary `grow(...)` evaluation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct GrowthStepResult {
    pub plot_id: String,
    pub day_boundary: u64,
    pub previous_stage: GrowthStage,
    pub current_stage: GrowthStage,
    pub stage_delta: u8,
    pub stage_advanced: bool,
    pub applied_degree_days: f64,
    pub accumulated_degree_days: f64,
    pub stalled_by_drought: bool,
    pub idempotent_replay: bool,
    pub revision: u64,
}

/// Receipt emitted on a successful atomic harvest claim.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HarvestReceipt {
    pub plot_id: String,
    pub species_id: String,
    pub lease_id: String,
    pub actor_id: String,
    pub harvest_cycle: u64,
    pub yield_units: u32,
    pub next_stage: GrowthStage,
    pub revision: u64,
}

/// Derive a deterministic seed-driven vigor multiplier in `[0.95, 1.05]` from `LegacyWorldRngStreams`.
fn deterministic_vigor_multiplier(plot: &PlantPlot, day_boundary: u64) -> f64 {
    let ws = if plot.world_seed.trim().is_empty() {
        "cinder_default_seed"
    } else {
        plot.world_seed.trim()
    };
    let reg = if plot.region_id.trim().is_empty() {
        "cinder_default_region"
    } else {
        plot.region_id.trim()
    };
    let streams = match LegacyWorldRngStreams::new(ws, 1, 0, 0, reg, None, false) {
        Ok(s) => s,
        Err(_) => return 1.0,
    };
    let sub_key = format!(
        "plant_vigor|plot={}|species={}|cycle={}|day={}",
        plot.plot_id, plot.species_id, plot.harvest_cycle, day_boundary
    );
    let mut ecology_stream = match streams.fork_entity_stream("ecology", &sub_key) {
        Ok(s) => s,
        Err(_) => return 1.0,
    };
    let unit = ecology_stream.next_f64().unwrap_or(0.5);
    0.95 + (unit.clamp(0.0, 1.0) * 0.10)
}

/// Derive a deterministic harvest yield bonus `0..=2` from `LegacyWorldRngStreams`.
fn deterministic_yield_units(plot: &PlantPlot) -> u32 {
    let base = plot.base_yield_units.max(1);
    let ws = if plot.world_seed.trim().is_empty() {
        "cinder_default_seed"
    } else {
        plot.world_seed.trim()
    };
    let reg = if plot.region_id.trim().is_empty() {
        "cinder_default_region"
    } else {
        plot.region_id.trim()
    };
    let streams = match LegacyWorldRngStreams::new(ws, 1, 0, 0, reg, None, false) {
        Ok(s) => s,
        Err(_) => return base,
    };
    let sub_key = format!(
        "plant_yield|plot={}|species={}|cycle={}",
        plot.plot_id, plot.species_id, plot.harvest_cycle
    );
    let mut ecology_stream = match streams.fork_entity_stream("ecology", &sub_key) {
        Ok(s) => s,
        Err(_) => return base,
    };
    let bonus = ecology_stream.next_int(0, 2).unwrap_or(0).max(0) as u32;
    base.saturating_add(bonus)
}

fn resolve_stage(accumulated_dd: f64, current: GrowthStage, thresholds: &StageThresholds) -> GrowthStage {
    if current == GrowthStage::Dormant {
        return GrowthStage::Dormant;
    }
    let sprout = thresholds.sprout_dd.max(0.0);
    let growing = thresholds.growing_dd.max(sprout);
    let mature = thresholds.mature_dd.max(growing);
    let harvestable = thresholds.harvestable_dd.max(mature);

    let computed = if accumulated_dd >= harvestable {
        GrowthStage::Harvestable
    } else if accumulated_dd >= mature {
        GrowthStage::Mature
    } else if accumulated_dd >= growing {
        GrowthStage::Growing
    } else if accumulated_dd >= sprout {
        GrowthStage::Sprout
    } else {
        GrowthStage::Seed
    };

    if computed.ordinal() > current.ordinal() {
        computed
    } else {
        current
    }
}

/// Advance a plant plot deterministically at `day_boundary`.
///
/// - Replaying the same (or earlier) `day_boundary` is strictly idempotent:
///   zero degree-day accumulation, zero stage advance, `idempotent_replay = true`.
/// - When `moisture_01 < plot.min_moisture_01`, growth stalls cleanly (`stalled_by_drought = true`,
///   `stage_delta = 0`, `applied_degree_days = 0.0`).
/// - Dormant plots do not advance until reset for a new harvest cycle.
pub fn grow(
    plot: &mut PlantPlot,
    degree_days: f64,
    moisture_01: f64,
    day_boundary: u64,
) -> GrowthStepResult {
    let previous_stage = plot.stage;

    // 1. Reload / replay idempotency guard
    if let Some(last_day) = plot.last_day_boundary {
        if day_boundary <= last_day {
            return GrowthStepResult {
                plot_id: plot.plot_id.clone(),
                day_boundary,
                previous_stage,
                current_stage: plot.stage,
                stage_delta: 0,
                stage_advanced: false,
                applied_degree_days: 0.0,
                accumulated_degree_days: plot.accumulated_degree_days,
                stalled_by_drought: false,
                idempotent_replay: true,
                revision: plot.revision,
            };
        }
    }

    plot.last_day_boundary = Some(day_boundary);

    // 2. Dormant plots remain dormant until reset_for_next_cycle
    if plot.stage == GrowthStage::Dormant {
        plot.revision = plot.revision.saturating_add(1);
        return GrowthStepResult {
            plot_id: plot.plot_id.clone(),
            day_boundary,
            previous_stage,
            current_stage: GrowthStage::Dormant,
            stage_delta: 0,
            stage_advanced: false,
            applied_degree_days: 0.0,
            accumulated_degree_days: plot.accumulated_degree_days,
            stalled_by_drought: false,
            idempotent_replay: false,
            revision: plot.revision,
        };
    }

    // 3. Drought stall check
    let min_moist = if plot.min_moisture_01.is_finite() {
        plot.min_moisture_01.clamp(0.0, 1.0)
    } else {
        0.25
    };
    let clamped_moisture = if moisture_01.is_finite() {
        moisture_01.clamp(0.0, 1.0)
    } else {
        0.0
    };

    if clamped_moisture < min_moist {
        plot.drought_days = plot.drought_days.saturating_add(1);
        plot.revision = plot.revision.saturating_add(1);
        return GrowthStepResult {
            plot_id: plot.plot_id.clone(),
            day_boundary,
            previous_stage,
            current_stage: plot.stage,
            stage_delta: 0,
            stage_advanced: false,
            applied_degree_days: 0.0,
            accumulated_degree_days: plot.accumulated_degree_days,
            stalled_by_drought: true,
            idempotent_replay: false,
            revision: plot.revision,
        };
    }

    // 4. Deterministic seed-driven growth accumulation
    let safe_dd = if degree_days.is_finite() && degree_days > 0.0 {
        degree_days
    } else {
        0.0
    };
    let vigor = deterministic_vigor_multiplier(plot, day_boundary);
    let moisture_factor = 0.75 + 0.25 * ((clamped_moisture - min_moist) / (1.0 - min_moist).max(0.01)).clamp(0.0, 1.0);
    let applied_dd = safe_dd * vigor * moisture_factor;

    plot.accumulated_degree_days += applied_dd;
    let next_stage = resolve_stage(plot.accumulated_degree_days, plot.stage, &plot.thresholds);
    let stage_delta = next_stage.ordinal().saturating_sub(previous_stage.ordinal());
    plot.stage = next_stage;
    plot.revision = plot.revision.saturating_add(1);

    GrowthStepResult {
        plot_id: plot.plot_id.clone(),
        day_boundary,
        previous_stage,
        current_stage: plot.stage,
        stage_delta,
        stage_advanced: stage_delta > 0,
        applied_degree_days: applied_dd,
        accumulated_degree_days: plot.accumulated_degree_days,
        stalled_by_drought: false,
        idempotent_replay: false,
        revision: plot.revision,
    }
}

/// Atomically claim and harvest a `Harvestable` plant plot under a single-claim lease.
///
/// Hard invariant:
/// - A second actor or duplicate claim on the same harvest cycle is strictly rejected
///   with `RejectCode::PayloadConflict` and yields 0 items.
pub fn harvest_plot(
    plot: &mut PlantPlot,
    lease_id: &str,
    actor_id: &str,
) -> Result<HarvestReceipt, Reject> {
    let clean_lease = lease_id.trim();
    let clean_actor = actor_id.trim();
    if clean_lease.is_empty() || clean_actor.is_empty() {
        return Err(Reject::new(
            RejectCode::InvalidSchema,
            "plant_plot.harvest_lease",
            plot.revision,
            false,
        ));
    }

    // Reject duplicate / competing claim on the same harvest cycle first.
    if let Some(existing) = &plot.active_harvest_lease {
        if existing.harvest_cycle == plot.harvest_cycle {
            return Err(Reject::new(
                RejectCode::PayloadConflict,
                "plant_plot.harvest_lease",
                plot.revision,
                false,
            ));
        }
    }

    if plot.stage != GrowthStage::Harvestable {
        return Err(Reject::new(
            RejectCode::Unavailable,
            "plant_plot.stage",
            plot.revision,
            false,
        ));
    }

    let yield_units = deterministic_yield_units(plot);
    plot.active_harvest_lease = Some(HarvestLease {
        lease_id: clean_lease.to_string(),
        actor_id: clean_actor.to_string(),
        harvest_cycle: plot.harvest_cycle,
        claimed_day_boundary: plot.last_day_boundary.unwrap_or(0),
    });
    plot.stage = GrowthStage::Dormant;
    plot.revision = plot.revision.saturating_add(1);

    Ok(HarvestReceipt {
        plot_id: plot.plot_id.clone(),
        species_id: plot.species_id.clone(),
        lease_id: clean_lease.to_string(),
        actor_id: clean_actor.to_string(),
        harvest_cycle: plot.harvest_cycle,
        yield_units,
        next_stage: plot.stage,
        revision: plot.revision,
    })
}

/// Reset a dormant plot for the next growing/harvest cycle on a subsequent day boundary.
pub fn reset_for_next_cycle(plot: &mut PlantPlot, next_day_boundary: u64) -> bool {
    if plot.stage != GrowthStage::Dormant {
        return false;
    }
    if let Some(last_day) = plot.last_day_boundary {
        if next_day_boundary <= last_day {
            return false;
        }
    }
    plot.harvest_cycle = plot.harvest_cycle.saturating_add(1);
    plot.active_harvest_lease = None;
    plot.accumulated_degree_days = 0.0;
    plot.stage = GrowthStage::Seed;
    plot.last_day_boundary = Some(next_day_boundary);
    plot.revision = plot.revision.saturating_add(1);
    true
}
