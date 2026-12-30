//! Deterministic cellular fire-front, thermal, phase-change, and electrical conduction
//! propagator (`FireFrontGrid`, `FrontWaveStep`, Seat 212A).
//!
//! Uses a double-buffered next-generation frontier (`frontier_current` -> `frontier_next`,
//! sorted and deduplicated by `cell_id`) so feedback infinite loops are impossible and
//! reversing neighbor iteration order yields the exact same output.

use crate::chemistry::{react, react_directional, ReactionDelta};
use crate::material::MaterialRegistry;
use crate::surface_state::{
    DEFAULT_MAX_ACTIVE_FRONTIER_CELLS, EnergyLedger, MAX_CHARGE_V, MAX_ICE_THICKNESS_M,
    RAIN_DOUSE_INTENSITY_THRESHOLD_01, SurfaceCellState, WeatherInput,
};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet, VecDeque};

fn default_max_active_cells() -> usize {
    DEFAULT_MAX_ACTIVE_FRONTIER_CELLS
}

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
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FireFrontGrid {
    cells: BTreeMap<u64, SurfaceCellState>,
    adjacency: BTreeMap<u64, Vec<u64>>,
    frontier_current: Vec<u64>,
    frontier_next: Vec<u64>,
    step_index: u64,
    ledger: EnergyLedger,
    #[serde(default = "default_max_active_cells")]
    max_active_cells: usize,
}

impl Default for FireFrontGrid {
    fn default() -> Self {
        Self {
            cells: BTreeMap::new(),
            adjacency: BTreeMap::new(),
            frontier_current: Vec::new(),
            frontier_next: Vec::new(),
            step_index: 0,
            ledger: EnergyLedger::new(),
            max_active_cells: DEFAULT_MAX_ACTIVE_FRONTIER_CELLS,
        }
    }
}

impl FireFrontGrid {
    /// Construct an empty `FireFrontGrid` with the default bounded active frontier cap.
    pub fn new() -> Self {
        Self::default()
    }

    /// Construct an empty `FireFrontGrid` with an explicit active frontier cell cap (`>= 1`).
    pub fn with_max_active_cells(max_active_cells: usize) -> Self {
        Self {
            max_active_cells: max_active_cells.max(1),
            ..Self::default()
        }
    }

    /// Configure the maximum number of active frontier cells retained per wave (`>= 1`).
    pub fn set_max_active_cells(&mut self, max_active_cells: usize) {
        self.max_active_cells = max_active_cells.max(1);
        if self.frontier_current.len() > self.max_active_cells {
            self.frontier_current.truncate(self.max_active_cells);
        }
    }

    /// Effective bounded maximum active frontier cell count.
    pub fn max_active_cells(&self) -> usize {
        if self.max_active_cells == 0 {
            DEFAULT_MAX_ACTIVE_FRONTIER_CELLS
        } else {
            self.max_active_cells
        }
    }

    /// Total number of registered surface cells.
    pub fn cell_count(&self) -> usize {
        self.cells.len()
    }

    /// Read-only view of all registered surface cells in ascending `cell_id` order.
    pub fn cells(&self) -> &BTreeMap<u64, SurfaceCellState> {
        &self.cells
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

    /// Seed `frontier_current` with active cell IDs (canonically sorted, deduplicated, and bounded).
    pub fn seed_frontier(&mut self, cell_ids: &[u64]) {
        let mut unique = BTreeSet::new();
        for &id in cell_ids {
            if self.cells.contains_key(&id) {
                unique.insert(id);
            }
        }
        let cap = self.max_active_cells();
        self.frontier_current = unique.into_iter().take(cap).collect();
    }

    /// Add one or more cell IDs into `frontier_current` while preserving sorted order and cap.
    fn merge_into_frontier(&mut self, cell_ids: &[u64]) {
        let mut unique: BTreeSet<u64> = self.frontier_current.iter().copied().collect();
        for &id in cell_ids {
            if self.cells.contains_key(&id) {
                unique.insert(id);
            }
        }
        let cap = self.max_active_cells();
        self.frontier_current = unique.into_iter().take(cap).collect();
    }

    /// Apply thermal ignition to a surface cell and seed it into the bounded frontier.
    pub fn ignite_cell(&mut self, cell_id: u64, heat_temp_c: f32) -> bool {
        let Some(cell) = self.cells.get_mut(&cell_id) else {
            return false;
        };
        if heat_temp_c.is_finite() {
            cell.temp_c = cell.temp_c.max(heat_temp_c);
        }
        cell.clamp_in_place();
        self.merge_into_frontier(&[cell_id]);
        true
    }

    /// Douse a surface cell with water, cooling/quenching non-oil flames and seeding steam evaluation.
    pub fn douse_cell(
        &mut self,
        cell_id: u64,
        wetness_delta_01: f32,
        water_temp_c: f32,
        materials: &MaterialRegistry,
        causal_id: u64,
    ) -> Option<ReactionDelta> {
        let mut cell = *self.cells.get(&cell_id)?;
        let delta_wet = if wetness_delta_01.is_finite() {
            wetness_delta_01.clamp(0.0, 1.0)
        } else {
            0.0
        };
        cell.moisture_01 = (cell.moisture_01 + delta_wet).clamp(0.0, 1.0);
        cell.clamp_in_place();
        let weather = WeatherInput {
            ambient_temp_c: if water_temp_c.is_finite() {
                water_temp_c
            } else {
                16.0
            },
            wind: [0.0, 0.0, 0.0],
            rain_rate_m_s: 0.0,
            humidity_01: 0.85,
        };
        let delta = react(&cell, &[], &weather, materials, 1.0, causal_id);
        self.cells.insert(cell_id, delta.next_state);
        self.ledger.record(
            delta.heat_released_j,
            delta.heat_absorbed_j,
            delta.fuel_consumed_mg,
            delta.oil_consumed_mg,
            delta.water_evaporated_mg,
        );
        if delta.quenched || delta.oil_burning || delta.water_evaporated_mg > 0.0 {
            self.merge_into_frontier(&[cell_id]);
        }
        Some(delta)
    }

    /// Apply environmental rain (`rain_intensity_01 > 0.2`) across active frontier and burning cells,
    /// extinguishing non-oil flames, increasing surface wetness, and recording steam vaporization.
    pub fn apply_rain_douse(
        &mut self,
        rain_intensity_01: f32,
        rain_temp_c: f32,
        dt_s: f64,
        materials: &MaterialRegistry,
        causal_id: u64,
    ) -> FrontWaveStep {
        if !rain_intensity_01.is_finite()
            || rain_intensity_01 <= RAIN_DOUSE_INTENSITY_THRESHOLD_01
            || !dt_s.is_finite()
            || dt_s <= 0.0
        {
            return FrontWaveStep::empty(self.step_index, causal_id, self.frontier_current.clone());
        }
        let extra_burning: Vec<u64> = self
            .cells
            .iter()
            .filter_map(|(&id, st)| {
                let spec = materials.get(st.material_id)?;
                if st.is_burning(spec) {
                    Some(id)
                } else {
                    None
                }
            })
            .collect();
        self.merge_into_frontier(&extra_burning);
        let weather = WeatherInput::from_rain_intensity_01(
            rain_temp_c,
            [0.0, 0.0, 0.0],
            rain_intensity_01,
            0.95,
        );
        self.step_wave(&weather, materials, dt_s, causal_id)
    }

    /// Deterministically propagate an electrical/lightning shock impulse across connected
    /// conductive wet, water, or metallic cells (bounded by `max_hops` and `max_active_cells`).
    pub fn apply_shock_chain(
        &mut self,
        source_cell_id: u64,
        voltage_v: f32,
        materials: &MaterialRegistry,
        max_hops: usize,
    ) -> Vec<(u64, f32)> {
        let mut discharged = Vec::new();
        if !voltage_v.is_finite() || voltage_v <= 1.0 {
            return discharged;
        }
        let Some(src_state) = self.cells.get(&source_cell_id).copied() else {
            return discharged;
        };
        let Some(src_spec) = materials.get(src_state.material_id) else {
            return discharged;
        };
        let src_cond = src_state.effective_electrical_conductivity(src_spec);
        if src_cond < 0.35 {
            return discharged;
        }

        let max_nodes = self.max_active_cells();
        let initial_v = voltage_v.clamp(0.0, MAX_CHARGE_V);
        let mut visited = BTreeSet::new();
        let mut queue: VecDeque<(u64, f32, usize)> = VecDeque::new();
        visited.insert(source_cell_id);
        queue.push_back((source_cell_id, initial_v, 0));

        while let Some((cur_id, cur_v, hop)) = queue.pop_front() {
            if discharged.len() >= max_nodes {
                break;
            }
            if let Some(cell) = self.cells.get_mut(&cur_id) {
                cell.charge_v = cell.charge_v.max(cur_v).min(MAX_CHARGE_V);
                cell.clamp_in_place();
                discharged.push((cur_id, cell.charge_v));
            }
            if hop >= max_hops {
                continue;
            }
            let Some(cur_snap) = self.cells.get(&cur_id).copied() else {
                continue;
            };
            let Some(cur_spec) = materials.get(cur_snap.material_id) else {
                continue;
            };
            let cur_cond = cur_snap.effective_electrical_conductivity(cur_spec);

            let mut sorted_neighbors: Vec<u64> = self
                .adjacency
                .get(&cur_id)
                .cloned()
                .unwrap_or_default();
            sorted_neighbors.sort_unstable();
            sorted_neighbors.dedup();

            for nid in sorted_neighbors {
                if visited.contains(&nid) {
                    continue;
                }
                let Some(n_snap) = self.cells.get(&nid).copied() else {
                    continue;
                };
                let Some(n_spec) = materials.get(n_snap.material_id) else {
                    continue;
                };
                let n_cond = n_snap.effective_electrical_conductivity(n_spec);
                if n_cond < 0.35 {
                    continue;
                }
                let path_eff = (cur_cond.min(n_cond) * 0.92).clamp(0.1, 0.95);
                let next_v = cur_v * path_eff;
                if next_v > 1.0 {
                    visited.insert(nid);
                    queue.push_back((nid, next_v, hop + 1));
                }
            }
        }

        let seeded: Vec<u64> = discharged.iter().map(|(id, _)| *id).collect();
        self.merge_into_frontier(&seeded);
        discharged
    }

    /// Apply cryo/frost cooling to `center_cell_id` and up to `spread_hops` neighbors,
    /// freezing wet ground and water surfaces into deterministic bounded ice patches.
    pub fn apply_frost_patch(
        &mut self,
        center_cell_id: u64,
        target_temp_c: f32,
        materials: &MaterialRegistry,
        spread_hops: usize,
    ) -> Vec<u64> {
        let mut frozen_ids = Vec::new();
        if !target_temp_c.is_finite() || !self.cells.contains_key(&center_cell_id) {
            return frozen_ids;
        }
        let max_nodes = self.max_active_cells();
        let mut visited = BTreeSet::new();
        let mut queue: VecDeque<(u64, usize)> = VecDeque::new();
        visited.insert(center_cell_id);
        queue.push_back((center_cell_id, 0));

        let mut touched = Vec::new();
        while let Some((cur_id, hop)) = queue.pop_front() {
            if touched.len() >= max_nodes {
                break;
            }
            if let Some(cell) = self.cells.get_mut(&cur_id) {
                let falloff_temp = target_temp_c + (hop as f32) * 3.0;
                cell.temp_c = cell.temp_c.min(falloff_temp);
                if let Some(spec) = materials.get(cell.material_id) {
                    if cell.temp_c <= spec.freezing_point_c
                        && (cell.moisture_01 > 0.05 || spec.is_water_like())
                    {
                        let freeze_drive = (spec.freezing_point_c - cell.temp_c).max(1.0);
                        let add_ice = (0.025 + freeze_drive * 0.002).min(0.12);
                        cell.ice_thickness_m =
                            (cell.ice_thickness_m + add_ice).min(MAX_ICE_THICKNESS_M);
                        cell.moisture_01 = (cell.moisture_01 - add_ice * 1.5).max(0.0);
                        frozen_ids.push(cur_id);
                    }
                }
                cell.clamp_in_place();
                touched.push(cur_id);
            }
            if hop >= spread_hops {
                continue;
            }
            let mut sorted_neighbors: Vec<u64> = self
                .adjacency
                .get(&cur_id)
                .cloned()
                .unwrap_or_default();
            sorted_neighbors.sort_unstable();
            sorted_neighbors.dedup();
            for nid in sorted_neighbors {
                if visited.insert(nid) && self.cells.contains_key(&nid) {
                    queue.push_back((nid, hop + 1));
                }
            }
        }

        self.merge_into_frontier(&touched);
        frozen_ids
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

        let cap = self.max_active_cells();
        if next_frontier_set.len() > cap {
            let mut prioritized: Vec<(u8, u64)> = next_frontier_set
                .into_iter()
                .map(|id| {
                    let priority = deltas
                        .iter()
                        .find(|d| d.cell_id == id)
                        .map(|d| {
                            if d.ignited || d.oil_burning {
                                0u8
                            } else if d.next_state.charge_v > 1.0 {
                                1u8
                            } else if d.quenched || d.water_evaporated_mg > 0.0 {
                                2u8
                            } else if d.d_ice_thickness_m.abs() > 1e-6 {
                                3u8
                            } else {
                                4u8
                            }
                        })
                        .unwrap_or(5u8);
                    (priority, id)
                })
                .collect();
            prioritized.sort_unstable();
            prioritized.truncate(cap);
            let mut bounded: Vec<u64> = prioritized.into_iter().map(|(_, id)| id).collect();
            bounded.sort_unstable();
            self.frontier_next = bounded;
        } else {
            self.frontier_next = next_frontier_set.into_iter().collect();
        }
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn fire_front_respects_bounded_active_cell_cap_deterministically() {
        let reg = MaterialRegistry::builtin_32();
        let grass_id = reg.resolve("grass").expect("grass").id;
        let weather = WeatherInput {
            ambient_temp_c: 26.0,
            wind: [3.0, 0.0, 0.0],
            rain_rate_m_s: 0.0,
            humidity_01: 0.2,
        };

        let cap = 12usize;
        let mut grid = FireFrontGrid::with_max_active_cells(cap);
        for id in 1..=48u64 {
            grid.insert_cell(SurfaceCellState::new(id, grass_id, 26.0, 2000.0));
        }
        // Build a dense 6x8 grass patch
        for y in 0..6u64 {
            for x in 0..8u64 {
                let id = y * 8 + x + 1;
                if x + 1 < 8 {
                    grid.connect_undirected(id, id + 1);
                }
                if y + 1 < 6 {
                    grid.connect_undirected(id, id + 8);
                }
            }
        }
        assert!(grid.ignite_cell(1, 420.0));

        for step in 1..=12u64 {
            let wave = grid.step_wave(&weather, &reg, 1.0, step);
            assert!(
                wave.next_frontier.len() <= cap,
                "active frontier must stay <= {} (got {} at step {})",
                cap,
                wave.next_frontier.len(),
                step
            );
            assert!(grid.frontier_current().len() <= cap);
        }
        assert!(grid.ledger().total_fuel_consumed_mg > 0.0);
        assert!(grid.ledger().total_heat_released_j > 0.0);
    }

    #[test]
    fn fire_rain_shock_and_frost_chains_work_end_to_end() {
        let reg = MaterialRegistry::builtin_32();
        let grass_id = reg.resolve("grass").expect("grass").id;
        let water_id = reg.resolve("water").expect("water").id;
        let iron_id = reg.resolve("iron").expect("iron").id;
        let stone_id = reg.resolve("stone").expect("stone").id;

        // 1. Fire + Rain Dousing
        let mut grid = FireFrontGrid::new();
        grid.insert_cell(SurfaceCellState::new(1, grass_id, 24.0, 1500.0));
        grid.insert_cell(SurfaceCellState::new(2, grass_id, 24.0, 1500.0));
        grid.connect_undirected(1, 2);
        grid.ignite_cell(1, 440.0);
        let dry_wx = WeatherInput::default();
        let _ = grid.step_wave(&dry_wx, &reg, 1.0, 1);
        assert!(grid.cell(1).expect("c1").is_burning(reg.get(grass_id).unwrap()));

        let rain_wave = grid.apply_rain_douse(0.85, 8.0, 1.0, &reg, 2);
        assert!(rain_wave.deltas.iter().any(|d| d.cell_id == 1 && d.quenched));
        assert!(rain_wave.total_water_evaporated_mg > 0.0);
        assert!(!grid.cell(1).expect("c1").is_burning(reg.get(grass_id).unwrap()));

        // 2. Conductive Shock Chain across wet ground -> water -> metal, stopped by dry stone
        let mut wet_ground = SurfaceCellState::new(10, stone_id, 18.0, 0.0);
        wet_ground.moisture_01 = 0.8;
        let mut puddle = SurfaceCellState::new(11, water_id, 18.0, 0.0);
        puddle.moisture_01 = 1.0;
        let metal_prop = SurfaceCellState::new(12, iron_id, 18.0, 0.0);
        let dry_stone = SurfaceCellState::new(13, stone_id, 18.0, 0.0);
        let isolated_metal = SurfaceCellState::new(14, iron_id, 18.0, 0.0);

        for c in [wet_ground, puddle, metal_prop, dry_stone, isolated_metal] {
            grid.insert_cell(c);
        }
        grid.connect_undirected(10, 11);
        grid.connect_undirected(11, 12);
        grid.connect_undirected(12, 13);
        grid.connect_undirected(13, 14);

        let shock = grid.apply_shock_chain(10, 240.0, &reg, 8);
        let shocked_ids: Vec<u64> = shock.iter().map(|(id, _)| *id).collect();
        assert_eq!(shocked_ids, vec![10, 11, 12]);
        assert_eq!(grid.cell(13).expect("stone").charge_v, 0.0);
        assert_eq!(grid.cell(14).expect("isolated").charge_v, 0.0);

        // 3. Frost patch freezes wet ground & water, leaves dry stone unfrozen
        let frozen = grid.apply_frost_patch(10, -18.0, &reg, 3);
        assert!(frozen.contains(&10), "wet ground freezes");
        assert!(frozen.contains(&11), "shallow water freezes");
        assert!(!frozen.contains(&13), "dry stone does not form ice");
        assert!(grid.cell(10).expect("wet_ground").frost_01() >= 0.5);
        assert!(grid.cell(11).expect("puddle").is_frozen());
    }
}
