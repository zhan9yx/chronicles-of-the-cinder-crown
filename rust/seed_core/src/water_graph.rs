//! Macro-scale basin and channel water graph (`206A`).
//!
//! Models interconnected basins (lakes, reservoirs, aqueducts, impoundments) with
//! monotonic stage-volume rating curves and gated weir/sluice edges. Every shared
//! edge settles at most once per step with exact integer-milligram mass conservation
//! and zero self-excitation at equilibrium.

use crate::water_budget::LiquidKind;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Standard gravitational acceleration (m/s^2).
pub const GRAVITY_M_S2: f64 = 9.81;

/// Milligrams per kilogram (`1 kg = 1_000_000 mg`).
pub const MG_PER_KG: f64 = 1_000_000.0;

/// Minimum head difference (m) below which flow is treated as exactly zero.
const STAGE_EPS_M: f64 = 1e-12;

/// Number of bisection iterations used to bound single-step transfers at equilibrium.
const EQUILIBRIUM_BISECT_ITERS: usize = 24;

/// Errors returned by `BasinCurve`, `Basin`, `Edge`, and `WaterGraph` operations.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum WaterGraphError {
    #[error("stage-volume curve must contain at least one point")]
    EmptyCurve,
    #[error("non-finite value in {field}: {value}")]
    NonFiniteValue { field: &'static str, value: f64 },
    #[error("negative volume in stage-volume curve: {0} m^3")]
    NegativeVolume(f64),
    #[error("non-monotonic stage-volume curve at index {index}")]
    NonMonotonicCurve { index: usize },
    #[error("identifier cannot be empty: {0}")]
    EmptyId(&'static str),
    #[error("duplicate basin id: {0}")]
    DuplicateBasin(String),
    #[error("duplicate edge id: {0}")]
    DuplicateEdge(String),
    #[error("basin not found: {0}")]
    BasinNotFound(String),
    #[error("edge not found: {0}")]
    EdgeNotFound(String),
    #[error("edge {edge_id} cannot connect basin {basin_id} to itself")]
    SelfLoopEdge { edge_id: String, basin_id: String },
    #[error("negative basin storage: {0} mg")]
    NegativeStorage(i64),
    #[error("invalid basin capacity: {0} mg")]
    InvalidCapacity(i64),
    #[error("basin {basin_id} storage {storage_mg} mg exceeds capacity {capacity_mg} mg")]
    StorageExceedsCapacity {
        basin_id: String,
        storage_mg: i64,
        capacity_mg: i64,
    },
    #[error(
        "basin {basin_id} capacity {capacity_mg} mg mismatches curve maximum {curve_capacity_mg} mg"
    )]
    CapacityCurveMismatch {
        basin_id: String,
        capacity_mg: i64,
        curve_capacity_mg: i64,
    },
    #[error("incompatible liquids on edge {edge_id}: {from_liquid:?} vs {to_liquid:?}")]
    IncompatibleLiquids {
        edge_id: String,
        from_liquid: LiquidKind,
        to_liquid: LiquidKind,
    },
    #[error("invalid edge parameter {field}: {value}")]
    InvalidEdgeParameter { field: &'static str, value: f64 },
    #[error("invalid timestep: {0} s")]
    InvalidTimestep(f64),
    #[error("invalid gravity: {0} m/s^2")]
    InvalidGravity(f64),
    #[error("integer arithmetic overflow in {0}")]
    ArithmeticOverflow(&'static str),
}

/// Convert volume in cubic meters (`m^3`) to integer milligrams for `liquid`.
pub fn volume_m3_to_mg(volume_m3: f64, liquid: LiquidKind) -> i64 {
    if !volume_m3.is_finite() || volume_m3 <= 0.0 {
        return 0;
    }
    let density = f64::from(liquid.default_density_kg_m3());
    if !density.is_finite() || density <= 0.0 {
        return 0;
    }
    let raw = volume_m3 * density * MG_PER_KG;
    if !raw.is_finite() {
        return i64::MAX / 2;
    }
    raw.clamp(0.0, (i64::MAX / 2) as f64).round() as i64
}

/// Convert integer milligrams to volume in cubic meters (`m^3`) for `liquid`.
pub fn mg_to_volume_m3(mass_mg: i64, liquid: LiquidKind) -> f64 {
    if mass_mg <= 0 {
        return 0.0;
    }
    let density = f64::from(liquid.default_density_kg_m3());
    if !density.is_finite() || density <= 0.0 {
        return 0.0;
    }
    (mass_mg as f64) / (density * MG_PER_KG)
}

/// Single control point on a basin stage-volume rating curve.
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StageVolumePoint {
    pub stage_m: f64,
    pub volume_m3: f64,
}

impl StageVolumePoint {
    /// Construct a new stage-volume rating point.
    pub fn new(stage_m: f64, volume_m3: f64) -> Self {
        Self { stage_m, volume_m3 }
    }
}

/// Strictly monotonic non-decreasing piecewise-linear stage-volume rating curve.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BasinCurve {
    points: Vec<StageVolumePoint>,
}

impl BasinCurve {
    /// Construct and validate a `BasinCurve`.
    ///
    /// Rejects empty curves, NaN/Inf coordinates, negative volumes, decreasing stage
    /// or volume, or vertical volume jumps at identical stage.
    pub fn new(points: Vec<StageVolumePoint>) -> Result<Self, WaterGraphError> {
        let curve = Self { points };
        curve.validate()?;
        Ok(curve)
    }

    /// Construct a simple two-point prismatic basin curve with constant plan area `area_m2`.
    pub fn prismatic(
        min_stage_m: f64,
        max_stage_m: f64,
        area_m2: f64,
    ) -> Result<Self, WaterGraphError> {
        if !min_stage_m.is_finite() {
            return Err(WaterGraphError::NonFiniteValue {
                field: "min_stage_m",
                value: min_stage_m,
            });
        }
        if !max_stage_m.is_finite() {
            return Err(WaterGraphError::NonFiniteValue {
                field: "max_stage_m",
                value: max_stage_m,
            });
        }
        if !area_m2.is_finite() || area_m2 <= 0.0 {
            return Err(WaterGraphError::InvalidEdgeParameter {
                field: "area_m2",
                value: area_m2,
            });
        }
        if max_stage_m <= min_stage_m {
            return Err(WaterGraphError::NonMonotonicCurve { index: 1 });
        }
        let max_vol = (max_stage_m - min_stage_m) * area_m2;
        Self::new(vec![
            StageVolumePoint::new(min_stage_m, 0.0),
            StageVolumePoint::new(max_stage_m, max_vol),
        ])
    }

    /// Validate all curve invariants.
    pub fn validate(&self) -> Result<(), WaterGraphError> {
        if self.points.is_empty() {
            return Err(WaterGraphError::EmptyCurve);
        }
        for (idx, pt) in self.points.iter().enumerate() {
            if !pt.stage_m.is_finite() {
                return Err(WaterGraphError::NonFiniteValue {
                    field: "stage_m",
                    value: pt.stage_m,
                });
            }
            if !pt.volume_m3.is_finite() {
                return Err(WaterGraphError::NonFiniteValue {
                    field: "volume_m3",
                    value: pt.volume_m3,
                });
            }
            if pt.volume_m3 < 0.0 {
                return Err(WaterGraphError::NegativeVolume(pt.volume_m3));
            }
            if idx > 0 {
                let prev = self.points[idx - 1];
                if pt.stage_m < prev.stage_m || pt.volume_m3 < prev.volume_m3 {
                    return Err(WaterGraphError::NonMonotonicCurve { index: idx });
                }
                if pt.stage_m == prev.stage_m && pt.volume_m3 > prev.volume_m3 {
                    return Err(WaterGraphError::NonMonotonicCurve { index: idx });
                }
            }
        }
        Ok(())
    }

    /// Read-only slice of underlying curve points.
    pub fn points(&self) -> &[StageVolumePoint] {
        &self.points
    }

    /// Lowest stage defined by this curve (m).
    pub fn min_stage_m(&self) -> f64 {
        self.points.first().map(|p| p.stage_m).unwrap_or(0.0)
    }

    /// Highest stage defined by this curve (m).
    pub fn max_stage_m(&self) -> f64 {
        self.points.last().map(|p| p.stage_m).unwrap_or(0.0)
    }

    /// Maximum volume defined by this curve (m^3).
    pub fn max_volume_m3(&self) -> f64 {
        self.points.last().map(|p| p.volume_m3).unwrap_or(0.0)
    }

    /// Evaluate storage volume (m^3) at `stage_m` via piecewise-linear interpolation.
    pub fn volume_at_stage(&self, stage_m: f64) -> f64 {
        if !stage_m.is_finite() {
            return 0.0;
        }
        let (Some(first), Some(last)) = (self.points.first(), self.points.last()) else {
            return 0.0;
        };
        if stage_m <= first.stage_m {
            return first.volume_m3;
        }
        if stage_m >= last.stage_m {
            return last.volume_m3;
        }
        for pair in self.points.windows(2) {
            let a = pair[0];
            let b = pair[1];
            if stage_m >= a.stage_m && stage_m <= b.stage_m {
                let ds = b.stage_m - a.stage_m;
                if ds <= 0.0 {
                    return a.volume_m3;
                }
                let t = (stage_m - a.stage_m) / ds;
                return a.volume_m3 + t * (b.volume_m3 - a.volume_m3);
            }
        }
        last.volume_m3
    }

    /// Inverse lookup: evaluate water surface stage (m) at `volume_m3` via piecewise-linear interpolation.
    pub fn stage_at_volume(&self, volume_m3: f64) -> f64 {
        let (Some(first), Some(last)) = (self.points.first(), self.points.last()) else {
            return 0.0;
        };
        if !volume_m3.is_finite() || volume_m3 <= first.volume_m3 {
            return first.stage_m;
        }
        if volume_m3 >= last.volume_m3 {
            return last.stage_m;
        }
        for pair in self.points.windows(2) {
            let a = pair[0];
            let b = pair[1];
            if volume_m3 >= a.volume_m3 && volume_m3 <= b.volume_m3 {
                let dv = b.volume_m3 - a.volume_m3;
                if dv <= 0.0 {
                    continue;
                }
                let t = (volume_m3 - a.volume_m3) / dv;
                return a.stage_m + t * (b.stage_m - a.stage_m);
            }
        }
        last.stage_m
    }
}

/// Macro-scale hydraulic basin node with exact integer-mg storage.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Basin {
    pub id: String,
    pub curve: BasinCurve,
    pub layer: i32,
    pub storage_mg: i64,
    pub capacity_mg: i64,
    pub liquid: LiquidKind,
    pub min_bed_m: f64,
}

impl Basin {
    /// Construct and validate a `Basin`.
    pub fn new(
        id: impl Into<String>,
        curve: BasinCurve,
        layer: i32,
        storage_mg: i64,
        capacity_mg: i64,
        liquid: LiquidKind,
        min_bed_m: f64,
    ) -> Result<Self, WaterGraphError> {
        let basin = Self {
            id: id.into(),
            curve,
            layer,
            storage_mg,
            capacity_mg,
            liquid,
            min_bed_m,
        };
        basin.validate()?;
        Ok(basin)
    }

    /// Construct a validated `Basin` whose `capacity_mg` is derived directly from `curve.max_volume_m3()`.
    pub fn from_curve(
        id: impl Into<String>,
        curve: BasinCurve,
        layer: i32,
        storage_mg: i64,
        liquid: LiquidKind,
    ) -> Result<Self, WaterGraphError> {
        let min_bed_m = curve.min_stage_m();
        let capacity_mg = volume_m3_to_mg(curve.max_volume_m3(), liquid);
        Self::new(id, curve, layer, storage_mg, capacity_mg, liquid, min_bed_m)
    }

    /// Validate storage, capacity, curve consistency, and finite bed elevation.
    pub fn validate(&self) -> Result<(), WaterGraphError> {
        if self.id.trim().is_empty() {
            return Err(WaterGraphError::EmptyId("basin.id"));
        }
        if !self.min_bed_m.is_finite() {
            return Err(WaterGraphError::NonFiniteValue {
                field: "min_bed_m",
                value: self.min_bed_m,
            });
        }
        self.curve.validate()?;
        if self.storage_mg < 0 {
            return Err(WaterGraphError::NegativeStorage(self.storage_mg));
        }
        if self.capacity_mg <= 0 {
            return Err(WaterGraphError::InvalidCapacity(self.capacity_mg));
        }
        if self.storage_mg > self.capacity_mg {
            return Err(WaterGraphError::StorageExceedsCapacity {
                basin_id: self.id.clone(),
                storage_mg: self.storage_mg,
                capacity_mg: self.capacity_mg,
            });
        }
        let curve_capacity_mg = volume_m3_to_mg(self.curve.max_volume_m3(), self.liquid);
        let tolerance_mg = (curve_capacity_mg / 1_000_000).max(1);
        if (self.capacity_mg - curve_capacity_mg).abs() > tolerance_mg {
            return Err(WaterGraphError::CapacityCurveMismatch {
                basin_id: self.id.clone(),
                capacity_mg: self.capacity_mg,
                curve_capacity_mg,
            });
        }
        Ok(())
    }

    /// Current liquid volume in cubic meters (`m^3`).
    pub fn volume_m3(&self) -> f64 {
        mg_to_volume_m3(self.storage_mg, self.liquid)
    }

    /// Current water surface elevation (m), floored at `min_bed_m`.
    pub fn water_surface_m(&self) -> f64 {
        self.curve.stage_at_volume(self.volume_m3()).max(self.min_bed_m)
    }

    /// Remaining free capacity in integer milligrams.
    pub fn free_capacity_mg(&self) -> i64 {
        self.capacity_mg.saturating_sub(self.storage_mg).max(0)
    }

    /// Liquid mass (mg) stored above `stage_m`.
    pub fn mass_above_stage_mg(&self, stage_m: f64) -> i64 {
        let vol_at_stage = self.curve.volume_at_stage(stage_m);
        let mass_at_stage = volume_m3_to_mg(vol_at_stage, self.liquid);
        self.storage_mg.saturating_sub(mass_at_stage).max(0)
    }
}

/// Gated weir/sluice hydraulic link connecting two basins.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Edge {
    pub id: String,
    pub from_basin: String,
    pub to_basin: String,
    pub crest_m: f64,
    pub width_m: f64,
    pub gate_opening_01: f64,
    pub discharge_coeff: f64,
    pub allow_reverse: bool,
}

impl Edge {
    /// Validate all edge fields.
    pub fn validate(&self) -> Result<(), WaterGraphError> {
        if self.id.trim().is_empty() {
            return Err(WaterGraphError::EmptyId("edge.id"));
        }
        if self.from_basin.trim().is_empty() {
            return Err(WaterGraphError::EmptyId("edge.from_basin"));
        }
        if self.to_basin.trim().is_empty() {
            return Err(WaterGraphError::EmptyId("edge.to_basin"));
        }
        if self.from_basin == self.to_basin {
            return Err(WaterGraphError::SelfLoopEdge {
                edge_id: self.id.clone(),
                basin_id: self.from_basin.clone(),
            });
        }
        if !self.crest_m.is_finite() {
            return Err(WaterGraphError::NonFiniteValue {
                field: "crest_m",
                value: self.crest_m,
            });
        }
        if !self.width_m.is_finite() || self.width_m <= 0.0 {
            return Err(WaterGraphError::InvalidEdgeParameter {
                field: "width_m",
                value: self.width_m,
            });
        }
        if !self.gate_opening_01.is_finite()
            || self.gate_opening_01 < 0.0
            || self.gate_opening_01 > 1.0
        {
            return Err(WaterGraphError::InvalidEdgeParameter {
                field: "gate_opening_01",
                value: self.gate_opening_01,
            });
        }
        if !self.discharge_coeff.is_finite() || self.discharge_coeff < 0.0 {
            return Err(WaterGraphError::InvalidEdgeParameter {
                field: "discharge_coeff",
                value: self.discharge_coeff,
            });
        }
        Ok(())
    }
}

/// Settled mass transfer record for a single edge during one `WaterGraph::step`.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EdgeFluxRecord {
    pub edge_id: String,
    pub from_basin: String,
    pub to_basin: String,
    /// Signed mass transfer (mg): positive = `from_basin -> to_basin`, negative = `to_basin -> from_basin`.
    pub transferred_mg: i64,
}

/// Summary returned by `WaterGraph::step` with exact integer-mg accounting.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WaterGraphStepSummary {
    pub total_mass_before_mg: i64,
    pub total_mass_after_mg: i64,
    pub net_external_mg: i64,
    pub edge_fluxes: Vec<EdgeFluxRecord>,
}

/// Deterministic basin-and-channel water graph with exact integer-mg conservation.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WaterGraph {
    basins: BTreeMap<String, Basin>,
    edges: BTreeMap<String, Edge>,
    gravity: f64,
    pending_external_mg: BTreeMap<String, i64>,
}

impl Default for WaterGraph {
    fn default() -> Self {
        Self::new()
    }
}

impl WaterGraph {
    /// Construct an empty `WaterGraph` with standard Earth gravity (`9.81 m/s^2`).
    pub fn new() -> Self {
        Self {
            basins: BTreeMap::new(),
            edges: BTreeMap::new(),
            gravity: GRAVITY_M_S2,
            pending_external_mg: BTreeMap::new(),
        }
    }

    /// Construct an empty `WaterGraph` with custom gravitational acceleration.
    pub fn with_gravity(gravity: f64) -> Result<Self, WaterGraphError> {
        if !gravity.is_finite() || gravity <= 0.0 {
            return Err(WaterGraphError::InvalidGravity(gravity));
        }
        Ok(Self {
            basins: BTreeMap::new(),
            edges: BTreeMap::new(),
            gravity,
            pending_external_mg: BTreeMap::new(),
        })
    }

    /// Register a validated basin in the graph.
    pub fn add_basin(&mut self, basin: Basin) -> Result<(), WaterGraphError> {
        basin.validate()?;
        if self.basins.contains_key(&basin.id) {
            return Err(WaterGraphError::DuplicateBasin(basin.id));
        }
        self.basins.insert(basin.id.clone(), basin);
        Ok(())
    }

    /// Register a validated edge between two existing compatible basins.
    pub fn add_edge(&mut self, edge: Edge) -> Result<(), WaterGraphError> {
        edge.validate()?;
        if self.edges.contains_key(&edge.id) {
            return Err(WaterGraphError::DuplicateEdge(edge.id));
        }
        let from_liquid = self
            .basins
            .get(&edge.from_basin)
            .ok_or_else(|| WaterGraphError::BasinNotFound(edge.from_basin.clone()))?
            .liquid;
        let to_liquid = self
            .basins
            .get(&edge.to_basin)
            .ok_or_else(|| WaterGraphError::BasinNotFound(edge.to_basin.clone()))?
            .liquid;
        if from_liquid != to_liquid {
            return Err(WaterGraphError::IncompatibleLiquids {
                edge_id: edge.id,
                from_liquid,
                to_liquid,
            });
        }
        self.edges.insert(edge.id.clone(), edge);
        Ok(())
    }

    /// Update the gate opening fraction (`0.0..=1.0`) for an existing edge.
    pub fn set_gate_opening(
        &mut self,
        edge_id: &str,
        opening_01: f64,
    ) -> Result<(), WaterGraphError> {
        if !opening_01.is_finite() || opening_01 < 0.0 || opening_01 > 1.0 {
            return Err(WaterGraphError::InvalidEdgeParameter {
                field: "gate_opening_01",
                value: opening_01,
            });
        }
        let edge = self
            .edges
            .get_mut(edge_id)
            .ok_or_else(|| WaterGraphError::EdgeNotFound(edge_id.to_string()))?;
        edge.gate_opening_01 = opening_01;
        Ok(())
    }

    /// Queue an explicit external inflow (`delta_mg > 0`) or outflow (`delta_mg < 0`)
    /// to be applied and accounted during the next `step` call.
    pub fn queue_external_flow(
        &mut self,
        basin_id: &str,
        delta_mg: i64,
    ) -> Result<(), WaterGraphError> {
        if !self.basins.contains_key(basin_id) {
            return Err(WaterGraphError::BasinNotFound(basin_id.to_string()));
        }
        let entry = self
            .pending_external_mg
            .entry(basin_id.to_string())
            .or_insert(0);
        *entry = entry
            .checked_add(delta_mg)
            .ok_or(WaterGraphError::ArithmeticOverflow("pending_external_mg"))?;
        Ok(())
    }

    /// Look up a basin by id.
    pub fn get_basin(&self, id: &str) -> Option<&Basin> {
        self.basins.get(id)
    }

    /// Look up an edge by id.
    pub fn get_edge(&self, id: &str) -> Option<&Edge> {
        self.edges.get(id)
    }

    /// All basins in deterministic id order.
    pub fn basins(&self) -> &BTreeMap<String, Basin> {
        &self.basins
    }

    /// All edges in deterministic id order.
    pub fn edges(&self) -> &BTreeMap<String, Edge> {
        &self.edges
    }

    /// Total liquid mass stored across all basins in exact integer milligrams.
    pub fn total_mass_mg(&self) -> i64 {
        self.basins
            .values()
            .fold(0_i64, |acc, b| acc.saturating_add(b.storage_mg))
    }

    /// Advance the water graph by `dt_s` seconds, settling each edge exactly once.
    pub fn step(&mut self, dt_s: f64) -> Result<WaterGraphStepSummary, WaterGraphError> {
        if !dt_s.is_finite() || dt_s <= 0.0 {
            return Err(WaterGraphError::InvalidTimestep(dt_s));
        }

        let total_mass_before_mg = self.total_mass_mg();
        let mut net_external_mg: i64 = 0;

        // 1. Apply explicit queued external inflows/outflows deterministically.
        let pending = std::mem::take(&mut self.pending_external_mg);
        for (basin_id, delta_mg) in pending {
            if let Some(basin) = self.basins.get_mut(&basin_id) {
                if delta_mg > 0 {
                    let accepted = delta_mg.min(basin.free_capacity_mg());
                    basin.storage_mg = basin
                        .storage_mg
                        .checked_add(accepted)
                        .ok_or(WaterGraphError::ArithmeticOverflow("external_inflow"))?;
                    net_external_mg = net_external_mg
                        .checked_add(accepted)
                        .ok_or(WaterGraphError::ArithmeticOverflow("net_external_mg"))?;
                } else if delta_mg < 0 {
                    let requested_out = delta_mg.saturating_abs();
                    let actual_out = requested_out.min(basin.storage_mg);
                    basin.storage_mg -= actual_out;
                    net_external_mg = net_external_mg
                        .checked_sub(actual_out)
                        .ok_or(WaterGraphError::ArithmeticOverflow("net_external_mg"))?;
                }
            }
        }

        // 2. Settle each shared edge exactly once in deterministic key order.
        let edge_ids: Vec<String> = self.edges.keys().cloned().collect();
        let mut edge_fluxes = Vec::with_capacity(edge_ids.len());

        for edge_id in edge_ids {
            let Some(edge) = self.edges.get(&edge_id).cloned() else {
                continue;
            };
            let transferred_mg = self.settle_single_edge(&edge, dt_s)?;
            edge_fluxes.push(EdgeFluxRecord {
                edge_id: edge.id,
                from_basin: edge.from_basin,
                to_basin: edge.to_basin,
                transferred_mg,
            });
        }

        let total_mass_after_mg = self.total_mass_mg();

        Ok(WaterGraphStepSummary {
            total_mass_before_mg,
            total_mass_after_mg,
            net_external_mg,
            edge_fluxes,
        })
    }

    fn settle_single_edge(
        &mut self,
        edge: &Edge,
        dt_s: f64,
    ) -> Result<i64, WaterGraphError> {
        if edge.gate_opening_01 <= 0.0 || edge.discharge_coeff <= 0.0 {
            return Ok(0);
        }

        let (stage_from, stage_to, liquid) = {
            let from = self
                .basins
                .get(&edge.from_basin)
                .ok_or_else(|| WaterGraphError::BasinNotFound(edge.from_basin.clone()))?;
            let to = self
                .basins
                .get(&edge.to_basin)
                .ok_or_else(|| WaterGraphError::BasinNotFound(edge.to_basin.clone()))?;
            (from.water_surface_m(), to.water_surface_m(), from.liquid)
        };

        let h_from = (stage_from - edge.crest_m).max(0.0);
        let h_to = (stage_to - edge.crest_m).max(0.0);

        if h_from <= 0.0 && h_to <= 0.0 {
            return Ok(0);
        }

        let stage_diff = stage_from - stage_to;
        if stage_diff.abs() <= STAGE_EPS_M {
            return Ok(0);
        }

        let (donor_id, receiver_id, sign, h_eff, driving_dh) = if stage_diff > 0.0 {
            if h_from <= 0.0 {
                return Ok(0);
            }
            let dh = (h_from - h_to).max(0.0);
            (&edge.from_basin, &edge.to_basin, 1_i64, h_from, dh)
        } else {
            if !edge.allow_reverse || h_to <= 0.0 {
                return Ok(0);
            }
            let dh = (h_to - h_from).max(0.0);
            (&edge.to_basin, &edge.from_basin, -1_i64, h_to, dh)
        };

        if driving_dh <= STAGE_EPS_M {
            return Ok(0);
        }

        // Weir / sluice discharge: Q = C_d * width * gate * h_eff * sqrt(2 * g * delta_h)
        let q_m3_s = edge.discharge_coeff
            * edge.width_m
            * edge.gate_opening_01
            * h_eff
            * (2.0 * self.gravity * driving_dh).sqrt();

        if !q_m3_s.is_finite() || q_m3_s <= 0.0 {
            return Ok(0);
        }

        let candidate_mg = volume_m3_to_mg(q_m3_s * dt_s, liquid);
        if candidate_mg <= 0 {
            return Ok(0);
        }

        let (avail_above_crest, recv_free, eq_cap_mg) = {
            let donor = self
                .basins
                .get(donor_id)
                .ok_or_else(|| WaterGraphError::BasinNotFound(donor_id.clone()))?;
            let receiver = self
                .basins
                .get(receiver_id)
                .ok_or_else(|| WaterGraphError::BasinNotFound(receiver_id.clone()))?;
            let avail = donor.mass_above_stage_mg(edge.crest_m);
            let free = receiver.free_capacity_mg();
            let eq_cap = equilibrium_transfer_cap_mg(donor, receiver, edge.crest_m);
            (avail, free, eq_cap)
        };

        let transfer_mg = candidate_mg
            .min(avail_above_crest)
            .min(recv_free)
            .min(eq_cap_mg)
            .max(0);

        if transfer_mg == 0 {
            return Ok(0);
        }

        if let Some(donor) = self.basins.get_mut(donor_id) {
            donor.storage_mg -= transfer_mg;
        }
        if let Some(receiver) = self.basins.get_mut(receiver_id) {
            receiver.storage_mg = receiver
                .storage_mg
                .checked_add(transfer_mg)
                .ok_or(WaterGraphError::ArithmeticOverflow("edge_transfer"))?;
        }

        Ok(sign * transfer_mg)
    }
}

/// Compute the maximum integer-mg mass `donor` can transfer to `receiver` without
/// causing `donor`'s water surface to drop below `receiver`'s water surface.
fn equilibrium_transfer_cap_mg(donor: &Basin, receiver: &Basin, crest_m: f64) -> i64 {
    let donor_stage = donor.water_surface_m();
    let recv_stage = receiver.water_surface_m();
    if donor_stage <= recv_stage + STAGE_EPS_M {
        return 0;
    }

    let total_vol = donor.volume_m3() + receiver.volume_m3();
    let mut lo = recv_stage.max(crest_m);
    let mut hi = donor_stage;

    if lo >= hi {
        return 0;
    }

    // If even at `lo` the combined capacity of donor + receiver is >= total_vol,
    // donor can drain all the way down to `lo` without overshooting receiver.
    let vol_at_lo = donor.curve.volume_at_stage(lo) + receiver.curve.volume_at_stage(lo);
    if vol_at_lo >= total_vol {
        return donor.mass_above_stage_mg(lo);
    }

    for _ in 0..EQUILIBRIUM_BISECT_ITERS {
        let mid = 0.5 * (lo + hi);
        let vol_mid = donor.curve.volume_at_stage(mid) + receiver.curve.volume_at_stage(mid);
        if vol_mid < total_vol {
            lo = mid;
        } else {
            hi = mid;
        }
    }

    let eq_stage = 0.5 * (lo + hi);
    donor.mass_above_stage_mg(eq_stage)
}
