//! Deterministic cellular fire-front, thermal, phase-change, and electrical conduction
//! propagator (`FireFrontGrid`, `FrontWaveStep`, Seat 212A).
//!
//! Uses a double-buffered next-generation frontier (`frontier_current` -> `frontier_next`,
//! sorted and deduplicated by `cell_id`) so feedback infinite loops are impossible and
//! reversing neighbor iteration order yields the exact same output.

use crate::chemistry::{react, react_directional, ReactionDelta};
use crate::material::MaterialRegistry;
use crate::surface_state::{EnergyLedger, SurfaceCellState, WeatherInput};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

/// Summary of a single deterministic wave step across `FireFrontGrid`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FrontWaveStep {
    pub step_index: u64,
    pub causal_id: u64,
    pub processed_cells: Vec<u64>,
    pub next_frontier: Vec<u64>,
    pub deltas: Vec<ReactionDelta>,
    pub total_heat_released_j: f64,
    pub total_heat_absorbed_j: f64,
    pub total_fuel_consumed_mg: f64,
    pub total_oil_consumed_mg: f64,
    pub total_water_evaporated_mg: f64,
}

impl FrontWaveStep {
    fn empty(step_index: u64, causal_id: u64, next_frontier: Vec<u64>) -> Self {
        Self {
            step_index,
            causal_id,
            processed_cells: Vec::new(),
            next_frontier,
            deltas: Vec::new(),
            total_heat_released_j: 0.0,
            total_heat_absorbed_j: 0.0,
            total_fuel_consumed_mg: 0.0,
            total_oil_consumed_mg: 0.0,
            total_water_evaporated_mg: 0.0,
        }
    }
}

/// Deterministic cellular fire-front & conduction propagator.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct FireFrontGrid {
    cells: BTreeMap<u64, SurfaceCellState>,
    adjacency: BTreeMap<u64, Vec<u64>>,
    frontier_current: Vec<u64>,
    frontier_next: Vec<u64>,
    step_index: u64,
    ledger: EnergyLedger,
}

impl FireFrontGrid {
    /// Construct an empty `FireFrontGrid`.
    pub fn new() -> Self {
        Self::default()
    }

    /// Insert or replace a surface cell state (clamped on entry).
    pub fn insert_cell(&mut self, cell: SurfaceCellState) {
        let clamped = cell.clamped();
        self.cells.insert(clamped.cell_id, clamped);
    }

    /// Connect two cells symmetrically in the adjacency graph.
    pub fn connect_undirected(&mut self, a: u64, b: u64) {
        if a == b {
            return;
        }
        let a_list = self.adjacency.entry(a).or_default();
        if !a_list.contains(&b) {
            a_list.push(b);
        }
        let b_list = self.adjacency.entry(b).or_default();
        if !b_list.contains(&a) {
            b_list.push(a);
        }
    }

    /// Explicitly set the neighbor list for a cell in arbitrary order.
    /// Order independence is guaranteed by canonical sorting during `step_wave` and `react`.
    pub fn set_neighbors(&mut self, cell_id: u64, neighbor_ids: Vec<u64>) {
        self.adjacency.insert(cell_id, neighbor_ids);
    }

    /// Seed `frontier_current` with active cell IDs (canonically sorted and deduplicated).
    pub fn seed_frontier(&mut self, cell_ids: &[u64]) {
        let mut unique = BTreeSet::new();
        for &id in cell_ids {
            if self.cells.contains_key(&id) {
                unique.insert(id);
            }
        }
        self.frontier_current = unique.into_iter().collect();
    }

    /// Read a cell's current state.
    pub fn cell(&self, cell_id: u64) -> Option<&SurfaceCellState> {
        self.cells.get(&cell_id)
    }

    /// Mutably borrow a cell's current state.
    pub fn cell_mut(&mut self, cell_id: u64) -> Option<&mut SurfaceCellState> {
        self.cells.get_mut(&cell_id)
    }

    pub(crate) fn matches_bindings(&self, bindings: &BTreeMap<u64, String>) -> bool {
        self.cells.len() == bindings.len()
            && self
                .cells
                .iter()
                .all(|(id, state)| *id == state.cell_id && bindings.contains_key(id))
            && self.adjacency.iter().all(|(id, neighbors)| {
                bindings.contains_key(id) && neighbors.iter().all(|n| bindings.contains_key(n))
            })
            && self
                .frontier_current
                .iter()
                .chain(&self.frontier_next)
                .all(|id| bindings.contains_key(id))
    }

    /// Current sorted active frontier cell IDs.
    pub fn frontier_current(&self) -> &[u64] {
        &self.frontier_current
    }

    /// Cumulative energy and mass accounting ledger across all wave steps.
    pub fn ledger(&self) -> &EnergyLedger {
        &self.ledger
    }

    /// Number of completed wave steps.
    pub fn step_index(&self) -> u64 {
        self.step_index
    }

    /// Advance the cellular grid by one deterministic wave generation.
    ///
    /// - Evaluates every cell in `frontier_current` and its immediate neighbors AT MOST ONCE
    ///   against a frozen pre-step snapshot (`self.cells`), preventing feedback infinite loops.
    /// - Builds `frontier_next` sorted and deduplicated by `cell_id`, then swaps
    ///   `frontier_current <- frontier_next`.
    pub fn step_wave(
        &mut self,
        weather: &WeatherInput,
        materials: &MaterialRegistry,
        dt_s: f64,
        causal_id: u64,
    ) -> FrontWaveStep {
        self.step_internal(weather, materials, dt_s, causal_id, None)
    }

    /// A coupled wave uses ledger-supplied moisture and ice. Position-dependent
    /// advection only carries flame heat from an adjacent cell with viable fuel.
    pub(crate) fn step_directional(
        &mut self,
        weather: &WeatherInput,
        materials: &MaterialRegistry,
        dt_s: f64,
        causal_id: u64,
        positions: &BTreeMap<u64, [f64; 3]>,
    ) -> FrontWaveStep {
        self.step_internal(weather, materials, dt_s, causal_id, Some(positions))
    }

    fn step_internal(
        &mut self,
        weather: &WeatherInput,
        materials: &MaterialRegistry,
        dt_s: f64,
        causal_id: u64,
        positions: Option<&BTreeMap<u64, [f64; 3]>>,
    ) -> FrontWaveStep {
        if !dt_s.is_finite() || dt_s <= 0.0 || self.frontier_current.is_empty() {
            return FrontWaveStep::empty(self.step_index, causal_id, self.frontier_current.clone());
        }

        let wx = weather.sanitized();

        // Collect the bounded single-generation evaluation set in ascending cell_id order.
        let mut eval_set = BTreeSet::new();
        for &id in &self.frontier_current {
            if self.cells.contains_key(&id) {
                eval_set.insert(id);
                if let Some(neighbors) = self.adjacency.get(&id) {
                    for &nid in neighbors {
                        if self.cells.contains_key(&nid) {
                            eval_set.insert(nid);
                        }
                    }
                }
            }
        }

        let mut processed_cells = Vec::with_capacity(eval_set.len());
        let mut deltas = Vec::with_capacity(eval_set.len());
        let mut next_frontier_set = BTreeSet::new();

        let mut total_heat_released_j: f64 = 0.0;
        let mut total_heat_absorbed_j: f64 = 0.0;
        let mut total_fuel_consumed_mg: f64 = 0.0;
        let mut total_oil_consumed_mg: f64 = 0.0;
        let mut total_water_evaporated_mg: f64 = 0.0;

        // Read strictly from the frozen pre-step `self.cells` snapshot.
        for cell_id in eval_set {
            let Some(cell_snap) = self.cells.get(&cell_id) else {
                continue;
            };
            let mut neighbor_snaps = Vec::new();
            if let Some(nids) = self.adjacency.get(&cell_id) {
                for &nid in nids {
                    if let Some(ns) = self.cells.get(&nid) {
                        neighbor_snaps.push(*ns);
                    }
                }
            }

            let delta = if let Some(positions) = positions {
                let weights = neighbor_snaps
                    .iter()
                    .filter_map(|neighbor| {
                        let spec = materials.get(neighbor.material_id)?;
                        let flaming = (spec.flammability_01 > 0.05
                            && neighbor.fuel_mg > 0.0
                            && neighbor.moisture_01 < 0.35
                            && neighbor.ice_thickness_m == 0.0
                            && neighbor.temp_c >= spec.ignition_temp_c)
                            || ((neighbor.oil_film_mg > 0.0
                                || (spec.is_hydrocarbon_oil && neighbor.fuel_mg > 0.0))
                                && neighbor.temp_c >= 180.0);
                        if !flaming || neighbor.oxygen_01 <= 0.08 {
                            return None;
                        }
                        let weight = wind_weight(
                            positions.get(&neighbor.cell_id)?,
                            positions.get(&cell_id)?,
                            wx.wind,
                        );
                        Some((neighbor.cell_id, weight))
                    })
                    .collect();
                react_directional(
                    cell_snap,
                    &neighbor_snaps,
                    &wx,
                    materials,
                    dt_s,
                    causal_id,
                    &weights,
                )
            } else {
                react(cell_snap, &neighbor_snaps, &wx, materials, dt_s, causal_id)
            };

            total_heat_released_j += delta.heat_released_j;
            total_heat_absorbed_j += delta.heat_absorbed_j;
            total_fuel_consumed_mg += delta.fuel_consumed_mg;
            total_oil_consumed_mg += delta.oil_consumed_mg;
            total_water_evaporated_mg += delta.water_evaporated_mg;

            let still_active = delta.ignited
                || delta.oil_burning
                || delta.next_state.charge_v > 1.0
                || delta.next_state.temp_c > wx.ambient_temp_c + 15.0
                || delta.d_ice_thickness_m.abs() > 1e-6
                || delta.water_evaporated_mg > 0.0;

            if still_active {
                next_frontier_set.insert(cell_id);
            }

            processed_cells.push(cell_id);
            deltas.push(delta);
        }

        // Commit all deltas atomically after evaluation completes.
        for delta in &deltas {
            self.cells.insert(delta.cell_id, delta.next_state);
        }

        self.frontier_next = next_frontier_set.into_iter().collect();
        self.frontier_current = std::mem::take(&mut self.frontier_next);
        self.step_index = self.step_index.saturating_add(1);

        self.ledger.record(
            total_heat_released_j,
            total_heat_absorbed_j,
            total_fuel_consumed_mg,
            total_oil_consumed_mg,
            total_water_evaporated_mg,
        );

        FrontWaveStep {
            step_index: self.step_index,
            causal_id,
            processed_cells,
            next_frontier: self.frontier_current.clone(),
            deltas,
            total_heat_released_j,
            total_heat_absorbed_j,
            total_fuel_consumed_mg,
            total_oil_consumed_mg,
            total_water_evaporated_mg,
        }
    }
}

fn wind_weight(from: &[f64; 3], to: &[f64; 3], wind: [f32; 3]) -> f32 {
    let dx = to[0] - from[0];
    let dz = to[2] - from[2];
    let length = dx.hypot(dz);
    if length <= 1e-9 {
        return 1.0;
    }
    let along_m_s = (dx * f64::from(wind[0]) + dz * f64::from(wind[2])) / length;
    (1.0 + along_m_s * 0.12).clamp(0.05, 2.5) as f32
}
