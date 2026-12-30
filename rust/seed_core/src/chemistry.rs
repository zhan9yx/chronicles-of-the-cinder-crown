//! Rule-driven elemental chemistry engine:
//! - Preserves 100% of the M0/M1 `ChemistryWorld` graph API (`ElementState`, `StatusKind`,
//!   `StatusEffect`, `ChemistryEvent`, `ChemistryNode`, `ChemistryWorld`).
//! - Adds the M2 deterministic cell reaction kernel (`react`, `ReactionDelta`, `ReactionKind`)
//!   with priority-ordered rules, real fuel/oxygen/latent-heat accounting, commutative
//!   neighbor aggregation, and idempotent causal-ID guarding.

use crate::material::{MaterialRegistry, SemanticMaterialTable};
use crate::surface_state::{
    CELL_WATER_CAPACITY_MG, MAX_CHARGE_V, MAX_ICE_THICKNESS_M, RAIN_DOUSE_INTENSITY_THRESHOLD_01,
    SurfaceCellState, WATER_LATENT_VAPORIZATION_J_PER_MG, WeatherInput,
};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, HashSet, VecDeque};

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct ElementState {
    pub wet01: f32,
    pub temp_c: f32,
    pub burning: bool,
    pub frozen: bool,
    pub electrified: bool,
}

impl Default for ElementState {
    fn default() -> Self {
        Self {
            wet01: 0.0,
            temp_c: 20.0,
            burning: false,
            frozen: false,
            electrified: false,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum StatusKind {
    Burning,
    Wet,
    Frozen,
    Electrified,
    Steaming,
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
pub struct StatusEffect {
    pub kind: StatusKind,
    pub remaining_seconds: f32,
    pub intensity01: f32,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub enum ChemistryEvent {
    Ignited {
        node_id: String,
        material_key: String,
    },
    ExtinguishedWithSteam {
        node_id: String,
        steam_intensity01: f32,
    },
    Frozen {
        node_id: String,
    },
    Thawed {
        node_id: String,
    },
    ElectricConducted {
        from_id: String,
        to_id: String,
        conductivity01: f32,
    },
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ChemistryNode {
    pub id: String,
    pub material_id: u16,
    pub state: ElementState,
    pub effects: Vec<StatusEffect>,
}

impl ChemistryNode {
    pub fn new(id: impl Into<String>, material_id: u16) -> Self {
        Self {
            id: id.into(),
            material_id,
            state: ElementState::default(),
            effects: Vec::new(),
        }
    }

    fn upsert_effect(&mut self, kind: StatusKind, duration_s: f32, intensity01: f32) {
        if let Some(existing) = self.effects.iter_mut().find(|e| e.kind == kind) {
            existing.remaining_seconds = existing.remaining_seconds.max(duration_s);
            existing.intensity01 = existing.intensity01.max(intensity01.clamp(0.0, 1.0));
        } else {
            self.effects.push(StatusEffect {
                kind,
                remaining_seconds: duration_s.max(0.0),
                intensity01: intensity01.clamp(0.0, 1.0),
            });
        }
    }
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct ChemistryWorld {
    nodes: BTreeMap<String, ChemistryNode>,
    ambient_temp_c: f32,
}

impl ChemistryWorld {
    pub fn new(ambient_temp_c: f32) -> Self {
        Self {
            nodes: BTreeMap::new(),
            ambient_temp_c,
        }
    }

    pub fn add_node(&mut self, node: ChemistryNode) {
        self.nodes.insert(node.id.clone(), node);
    }

    pub fn get_node(&self, id: &str) -> Option<&ChemistryNode> {
        self.nodes.get(id)
    }

    pub fn get_node_mut(&mut self, id: &str) -> Option<&mut ChemistryNode> {
        self.nodes.get_mut(id)
    }

    pub fn nodes(&self) -> &BTreeMap<String, ChemistryNode> {
        &self.nodes
    }

    /// Apply fire/heat to a node: thaws ice, dries moisture, and ignites flammable materials.
    pub fn apply_fire(
        &mut self,
        node_id: &str,
        heat_temp_c: f32,
        materials: &SemanticMaterialTable,
    ) -> Vec<ChemistryEvent> {
        let mut events = Vec::new();
        let Some(node) = self.nodes.get_mut(node_id) else {
            return events;
        };
        let Some(mat) = materials.get_by_id(node.material_id) else {
            return events;
        };

        node.state.temp_c = node.state.temp_c.max(heat_temp_c);

        if node.state.frozen && node.state.temp_c > 5.0 {
            node.state.frozen = false;
            node.state.wet01 = (node.state.wet01 + 0.6).min(1.0);
            node.effects.retain(|e| e.kind != StatusKind::Frozen);
            node.upsert_effect(StatusKind::Wet, 8.0, node.state.wet01);
            events.push(ChemistryEvent::Thawed {
                node_id: node.id.clone(),
            });
        }

        if node.state.wet01 > 0.0 && heat_temp_c > 120.0 {
            node.state.wet01 = (node.state.wet01 - 0.5).max(0.0);
        }

        if !node.state.burning
            && !node.state.frozen
            && mat.flammability01 > 0.1
            && node.state.wet01 < 0.45
            && node.state.temp_c >= mat.burn_temp_c
        {
            node.state.burning = true;
            node.upsert_effect(StatusKind::Burning, 12.0, mat.flammability01);
            events.push(ChemistryEvent::Ignited {
                node_id: node.id.clone(),
                material_key: mat.key.clone(),
            });
        }

        events
    }

    /// Apply water to a node: wets the surface, extinguishes fire with a steam event,
    /// and freezes if the node is already sub-zero.
    pub fn apply_water(
        &mut self,
        node_id: &str,
        wetness_delta01: f32,
        water_temp_c: f32,
        materials: &SemanticMaterialTable,
    ) -> Vec<ChemistryEvent> {
        let mut events = Vec::new();
        let Some(node) = self.nodes.get_mut(node_id) else {
            return events;
        };
        let Some(mat) = materials.get_by_id(node.material_id) else {
            return events;
        };

        let delta = wetness_delta01.clamp(0.0, 1.0);
        node.state.wet01 = (node.state.wet01 + delta).clamp(0.0, 1.0);
        node.upsert_effect(StatusKind::Wet, 10.0, node.state.wet01);

        if node.state.burning && node.state.wet01 >= 0.35 {
            node.state.burning = false;
            node.effects.retain(|e| e.kind != StatusKind::Burning);
            let steam_intensity = ((node.state.temp_c - water_temp_c) / 300.0).clamp(0.25, 1.0);
            node.state.temp_c = water_temp_c.max(60.0);
            node.upsert_effect(StatusKind::Steaming, 3.0, steam_intensity);
            events.push(ChemistryEvent::ExtinguishedWithSteam {
                node_id: node.id.clone(),
                steam_intensity01: steam_intensity,
            });
        } else {
            node.state.temp_c = node.state.temp_c * 0.5 + water_temp_c * 0.5;
        }

        if !node.state.frozen
            && node.state.temp_c <= 0.0
            && (node.state.wet01 > 0.2 || mat.is_fluid_placeholder)
        {
            node.state.frozen = true;
            node.state.burning = false;
            node.upsert_effect(StatusKind::Frozen, 15.0, 1.0);
            events.push(ChemistryEvent::Frozen {
                node_id: node.id.clone(),
            });
        }

        events
    }

    /// Apply environmental rain (`rain_intensity_01 > 0.2`) across all exposed nodes,
    /// raising surface wetness and extinguishing active flames with steam events.
    pub fn apply_rain(
        &mut self,
        rain_intensity_01: f32,
        rain_temp_c: f32,
        dt_seconds: f32,
        materials: &SemanticMaterialTable,
    ) -> Vec<ChemistryEvent> {
        let mut events = Vec::new();
        if !rain_intensity_01.is_finite()
            || rain_intensity_01 <= RAIN_DOUSE_INTENSITY_THRESHOLD_01
            || !dt_seconds.is_finite()
            || dt_seconds <= 0.0
        {
            return events;
        }
        let wetness_delta = (rain_intensity_01.clamp(0.0, 1.0) * 0.65 * dt_seconds).clamp(0.0, 1.0);
        let ids: Vec<String> = self.nodes.keys().cloned().collect();
        for id in ids {
            let mut ev = self.apply_water(&id, wetness_delta, rain_temp_c, materials);
            events.append(&mut ev);
        }
        events
    }

    /// Apply frost/cold to a node: lowers temperature, extinguishes flame, and freezes wet/water nodes.
    pub fn apply_cold(
        &mut self,
        node_id: &str,
        target_temp_c: f32,
        materials: &SemanticMaterialTable,
    ) -> Vec<ChemistryEvent> {
        let mut events = Vec::new();
        let Some(node) = self.nodes.get_mut(node_id) else {
            return events;
        };
        let Some(mat) = materials.get_by_id(node.material_id) else {
            return events;
        };

        node.state.temp_c = node.state.temp_c.min(target_temp_c);
        if node.state.temp_c <= 0.0 && (node.state.wet01 > 0.2 || mat.is_fluid_placeholder) {
            if !node.state.frozen {
                node.state.frozen = true;
                node.state.burning = false;
                node.effects.retain(|e| e.kind != StatusKind::Burning);
                node.upsert_effect(StatusKind::Frozen, 20.0, 1.0);
                events.push(ChemistryEvent::Frozen {
                    node_id: node.id.clone(),
                });
            }
        }

        events
    }

    /// Propagate electricity across an adjacency graph through conductive metals and wet surfaces.
    pub fn propagate_electricity(
        &mut self,
        source_id: &str,
        adjacency: &BTreeMap<String, Vec<String>>,
        materials: &SemanticMaterialTable,
    ) -> Vec<ChemistryEvent> {
        let mut events = Vec::new();
        let Some(start_cond) = self.effective_conductivity(source_id, materials) else {
            return events;
        };
        if start_cond < 0.35 {
            return events;
        }

        let mut visited = HashSet::new();
        let mut queue = VecDeque::new();

        if let Some(src) = self.nodes.get_mut(source_id) {
            src.state.electrified = true;
            src.upsert_effect(StatusKind::Electrified, 2.5, start_cond);
        }
        visited.insert(source_id.to_string());
        queue.push_back(source_id.to_string());

        while let Some(current_id) = queue.pop_front() {
            let neighbors = match adjacency.get(&current_id) {
                Some(list) => list.clone(),
                None => continue,
            };
            for next_id in neighbors {
                if visited.contains(&next_id) {
                    continue;
                }
                let cond = match self.effective_conductivity(&next_id, materials) {
                    Some(c) => c,
                    None => continue,
                };
                if cond >= 0.35 {
                    if let Some(node) = self.nodes.get_mut(&next_id) {
                        node.state.electrified = true;
                        node.upsert_effect(StatusKind::Electrified, 2.5, cond);
                    }
                    visited.insert(next_id.clone());
                    queue.push_back(next_id.clone());
                    events.push(ChemistryEvent::ElectricConducted {
                        from_id: current_id.clone(),
                        to_id: next_id,
                        conductivity01: cond,
                    });
                }
            }
        }

        events
    }

    /// Advance timers, thermal relaxation, drying, and ongoing state transitions.
    pub fn step(&mut self, dt_seconds: f32, materials: &SemanticMaterialTable) -> Vec<ChemistryEvent> {
        let mut events = Vec::new();
        if !dt_seconds.is_finite() || dt_seconds <= 0.0 {
            return events;
        }

        let ambient = self.ambient_temp_c;
        for node in self.nodes.values_mut() {
            for eff in &mut node.effects {
                eff.remaining_seconds = (eff.remaining_seconds - dt_seconds).max(0.0);
            }
            node.effects.retain(|e| e.remaining_seconds > 0.0);

            if !node.effects.iter().any(|e| e.kind == StatusKind::Electrified) {
                node.state.electrified = false;
            }

            if node.state.burning {
                node.state.temp_c = (node.state.temp_c + 45.0 * dt_seconds).min(650.0);
                node.state.wet01 = (node.state.wet01 - 0.25 * dt_seconds).max(0.0);
            } else {
                let relax = (0.15 * dt_seconds).min(1.0);
                node.state.temp_c += (ambient - node.state.temp_c) * relax;
                if node.state.temp_c > 15.0 {
                    node.state.wet01 = (node.state.wet01 - 0.05 * dt_seconds).max(0.0);
                }
            }

            if let Some(mat) = materials.get_by_id(node.material_id) {
                if !node.state.frozen
                    && node.state.temp_c <= 0.0
                    && (node.state.wet01 > 0.2 || mat.is_fluid_placeholder)
                {
                    node.state.frozen = true;
                    node.state.burning = false;
                    events.push(ChemistryEvent::Frozen {
                        node_id: node.id.clone(),
                    });
                } else if node.state.frozen && node.state.temp_c > 5.0 {
                    node.state.frozen = false;
                    node.state.wet01 = (node.state.wet01 + 0.5).min(1.0);
                    events.push(ChemistryEvent::Thawed {
                        node_id: node.id.clone(),
                    });
                }
            }
        }

        events
    }

    fn effective_conductivity(
        &self,
        node_id: &str,
        materials: &SemanticMaterialTable,
    ) -> Option<f32> {
        let node = self.nodes.get(node_id)?;
        let mat = materials.get_by_id(node.material_id)?;
        let wet_cond = if node.state.wet01 >= 0.25 { 0.85 } else { 0.0 };
        Some(mat.conductivity01.max(wet_cond))
    }
}

// ---------------------------------------------------------------------------
// M2 Wave 212A: Real Chemistry Reaction Kernel
// ---------------------------------------------------------------------------

const OIL_IGNITION_TEMP_C: f32 = 180.0;
const OIL_BURN_RATE_MG_S: f64 = 180.0;
const OIL_FUEL_ENERGY_MJ_KG: f64 = 42.0;
const SURFACE_FLAME_THERMAL_MASS_J_PER_K: f64 = 25.0;

/// Priority-ordered M2 chemistry rule categories triggered during a reaction step.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum ReactionKind {
    PhaseFreeze,
    PhaseMelt,
    PhaseBoil,
    QuenchWetting,
    Combustion,
    OilFloatingBurn,
    ElectricConduction,
    Corrosion,
}

/// Deterministic output of a single `chemistry::react` step.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReactionDelta {
    pub cell_id: u64,
    pub causal_id: u64,
    pub idempotent_noop: bool,
    pub next_state: SurfaceCellState,
    pub d_temp_c: f32,
    pub d_moisture_01: f32,
    pub d_char_01: f32,
    pub d_ice_thickness_m: f32,
    pub d_corrosion_01: f32,
    pub d_oxygen_01: f32,
    pub d_charge_v: f32,
    pub fuel_consumed_mg: f64,
    pub oil_consumed_mg: f64,
    pub water_evaporated_mg: f64,
    pub heat_released_j: f64,
    pub heat_absorbed_j: f64,
    pub ignited: bool,
    pub oil_burning: bool,
    pub quenched: bool,
    pub triggered_rules: Vec<ReactionKind>,
}

impl ReactionDelta {
    fn noop(state: SurfaceCellState, causal_id: u64) -> Self {
        Self {
            cell_id: state.cell_id,
            causal_id,
            idempotent_noop: true,
            next_state: state,
            d_temp_c: 0.0,
            d_moisture_01: 0.0,
            d_char_01: 0.0,
            d_ice_thickness_m: 0.0,
            d_corrosion_01: 0.0,
            d_oxygen_01: 0.0,
            d_charge_v: 0.0,
            fuel_consumed_mg: 0.0,
            oil_consumed_mg: 0.0,
            water_evaporated_mg: 0.0,
            heat_released_j: 0.0,
            heat_absorbed_j: 0.0,
            ignited: false,
            oil_burning: false,
            quenched: false,
            triggered_rules: Vec::new(),
        }
    }

    /// Ambient-relative `ΔT`-aware normalized steam/mist cue intensity in `[0.0, 1.0]`.
    pub fn steam_intensity_01(&self, ambient_temp_c: f32) -> f32 {
        if self.water_evaporated_mg <= 0.0 && !self.quenched {
            return 0.0;
        }
        let dt_c = self.next_state.delta_t_c(ambient_temp_c).max(0.0);
        let evap_factor = ((self.water_evaporated_mg / 1500.0) as f32).clamp(0.0, 1.0);
        let dt_factor = (dt_c / 110.0).clamp(0.2, 1.0);
        let base = if self.quenched {
            evap_factor.max(0.45)
        } else {
            evap_factor
        };
        (base * (0.45 + 0.55 * dt_factor)).clamp(0.0, 1.0)
    }
}

/// Priority-ordered, commutative, idempotent real chemistry reaction kernel (Blueprint §3.3 `212A`).
///
/// Rule priority order:
/// 1. Phase change (freeze / melt / boil)
/// 2. Quench / wetting (rain & water contact, except floating oil)
/// 3. Ignition / combustion / charring with real fuel & oxygen consumption
/// 4. Oil-on-water floating burn (density < water, unquenched by water until fuel depletes)
/// 5. Electrical conduction across metals and wet/water surfaces
/// 6. Corrosion of low-resistance metals under moisture/humidity
///
/// Guarantees:
/// - Repeating the same `causal_id` (or `dt_s <= 0.0`) returns an idempotent no-op with 0 energy.
/// - Reversing or permuting `neighbors` produces a bit-identical `ReactionDelta`.
pub fn react(
    cell: &SurfaceCellState,
    neighbors: &[SurfaceCellState],
    weather: &WeatherInput,
    materials: &MaterialRegistry,
    dt_s: f64,
    causal_id: u64,
) -> ReactionDelta {
    react_internal(cell, neighbors, weather, materials, dt_s, causal_id, None)
}

pub(crate) fn react_directional(
    cell: &SurfaceCellState,
    neighbors: &[SurfaceCellState],
    weather: &WeatherInput,
    materials: &MaterialRegistry,
    dt_s: f64,
    causal_id: u64,
    wind_weights: &BTreeMap<u64, f32>,
) -> ReactionDelta {
    react_internal(
        cell,
        neighbors,
        weather,
        materials,
        dt_s,
        causal_id,
        Some(wind_weights),
    )
}

fn react_internal(
    cell: &SurfaceCellState,
    neighbors: &[SurfaceCellState],
    weather: &WeatherInput,
    materials: &MaterialRegistry,
    dt_s: f64,
    causal_id: u64,
    wind_weights: Option<&BTreeMap<u64, f32>>,
) -> ReactionDelta {
    let base = cell.clamped();
    if !dt_s.is_finite() || dt_s <= 0.0 || (causal_id != 0 && causal_id <= base.last_causal_seq) {
        return ReactionDelta::noop(base, causal_id);
    }

    let Some(spec) = materials.get(base.material_id) else {
        return ReactionDelta::noop(base, causal_id);
    };

    let wx = weather.sanitized();
    let wind_speed = wx.wind_speed_m_s();
    let dt_f32 = dt_s.min(60.0) as f32;

    // Canonical ascending sort by cell_id guarantees strictly commutative,
    // bit-identical floating-point reduction regardless of input neighbor order.
    let mut sorted_neighbors: Vec<SurfaceCellState> =
        neighbors.iter().map(|n| n.clamped()).collect();
    sorted_neighbors.sort_by_key(|n| n.cell_id);

    let mut next = base;
    let mut triggered_rules: Vec<ReactionKind> = Vec::new();
    let mut fuel_consumed_mg: f64 = 0.0;
    let mut oil_consumed_mg: f64 = 0.0;
    let mut water_evaporated_mg: f64 = 0.0;
    let mut heat_released_j: f64 = 0.0;
    let mut heat_absorbed_j: f64 = 0.0;
    let mut ignited = false;
    let mut oil_burning = false;
    let mut quenched = false;

    // Aggregate commutative neighbor thermal, moisture, and electrical influences.
    let mut neighbor_temp_sum: f64 = 0.0;
    let mut max_neighbor_temp_c: f32 = base.temp_c;
    let mut hot_neighbor_drive: f64 = 0.0;
    let mut wet_neighbor_count: u32 = 0;
    let mut max_conducted_v: f32 = 0.0;

    let self_cond = base.effective_electrical_conductivity(spec);

    for n in &sorted_neighbors {
        neighbor_temp_sum += f64::from(n.temp_c);
        let weight = wind_weights.map_or(1.0, |weights| {
            weights.get(&n.cell_id).copied().unwrap_or(0.0)
        });
        let advected_temp = if wind_weights.is_some() {
            base.temp_c + (n.temp_c - base.temp_c) * weight.min(1.0)
        } else {
            n.temp_c
        };
        max_neighbor_temp_c = max_neighbor_temp_c.max(advected_temp);
        if n.temp_c > base.temp_c && n.temp_c >= 160.0 {
            hot_neighbor_drive += f64::from(n.temp_c - base.temp_c) * f64::from(weight);
        }
        let n_spec = materials.get(n.material_id);
        let n_is_water = n_spec
            .map(|s| s.key.eq_ignore_ascii_case("water"))
            .unwrap_or(false);
        if n_is_water || n.moisture_01 >= 0.65 {
            wet_neighbor_count = wet_neighbor_count.saturating_add(1);
        }
        if let Some(ns) = n_spec {
            let n_cond = n.effective_electrical_conductivity(ns);
            if self_cond >= 0.35 && n_cond >= 0.35 && n.charge_v > 1.0 {
                let path_eff = (self_cond.min(n_cond) * 0.92).clamp(0.1, 0.95);
                let propagated = n.charge_v * path_eff;
                if propagated > max_conducted_v {
                    max_conducted_v = propagated;
                }
            }
        }
    }

    // Thermal exchange with neighbors and ambient air.
    let cond_factor = (0.08 + 0.015 * spec.thermal_conductivity.min(40.0)).min(0.65);
    if !sorted_neighbors.is_empty() {
        let avg_n_temp = (neighbor_temp_sum / sorted_neighbors.len() as f64) as f32;
        let conduct_step = (cond_factor * dt_f32).min(0.75);
        next.temp_c += (avg_n_temp - next.temp_c) * conduct_step;
    }
    if hot_neighbor_drive > 0.0 {
        let wind_heat_boost = 1.0 + f64::from((wind_speed * 0.12).min(1.5));
        let convective_dt = (hot_neighbor_drive * 0.28 * wind_heat_boost * dt_s).min(450.0) as f32;
        next.temp_c += convective_dt;
    }

    // Ambient thermal relaxation (stronger with wind).
    let ambient_relax = ((0.06 + 0.01 * wind_speed) * dt_f32).min(0.5);
    next.temp_c += (wx.ambient_temp_c - next.temp_c) * ambient_relax;

    let bulk_thermal_mass_j_per_k = (f64::from(spec.specific_heat_j_kg_k) * 0.25).max(150.0);

    // -----------------------------------------------------------------------
    // Rule 1: Phase change (freeze / melt / boil)
    // -----------------------------------------------------------------------
    let mut wetted = false;
    if wind_weights.is_none() {
        if next.temp_c <= spec.freezing_point_c && (next.moisture_01 > 0.05 || spec.is_water_like())
        {
            let freeze_drive = (spec.freezing_point_c - next.temp_c).max(0.1);
            let d_ice =
                (freeze_drive * 0.004 * dt_f32).min(MAX_ICE_THICKNESS_M - next.ice_thickness_m);
            if d_ice > 0.0 {
                next.ice_thickness_m += d_ice;
                next.moisture_01 = (next.moisture_01 - d_ice * 2.0).max(0.0);
                triggered_rules.push(ReactionKind::PhaseFreeze);
            }
        } else if next.ice_thickness_m > 0.0 && next.temp_c > spec.freezing_point_c {
            let melt_drive = next.temp_c - spec.freezing_point_c;
            let d_ice = (melt_drive * 0.005 * dt_f32).min(next.ice_thickness_m);
            if d_ice > 0.0 {
                next.ice_thickness_m = (next.ice_thickness_m - d_ice).max(0.0);
                next.moisture_01 = (next.moisture_01 + d_ice * 2.5).min(1.0);
                // Latent heat of fusion absorbs thermal energy while ice melts.
                let melt_mg = f64::from(d_ice) * 100_000.0;
                let fusion_j = melt_mg * 0.334;
                heat_absorbed_j += fusion_j;
                next.temp_c =
                    (next.temp_c - (melt_drive * 0.35).min(15.0)).max(spec.freezing_point_c);
                triggered_rules.push(ReactionKind::PhaseMelt);
            }
        }

        // Boiling / evaporative flame-retardation: surface moisture absorbs latent heat
        // around 100 deg C before solid fuel can climb to ignition temperature.
        // A floating oil slick shields underlying water from direct surface boiling.
        if next.moisture_01 > 0.0
            && next.temp_c >= 100.0
            && !spec.is_hydrocarbon_oil
            && next.oil_film_mg <= 0.0
        {
            let available_water_mg =
                f64::from(next.moisture_01) * f64::from(CELL_WATER_CAPACITY_MG);
            let boil_drive = f64::from((next.temp_c - 95.0).max(1.0));
            let evap_mg = (boil_drive * 65.0 * dt_s).min(available_water_mg);
            if evap_mg > 0.0 {
                water_evaporated_mg += evap_mg;
                let latent_j = evap_mg * WATER_LATENT_VAPORIZATION_J_PER_MG;
                heat_absorbed_j += latent_j;
                let remaining_water_mg = (available_water_mg - evap_mg).max(0.0);
                next.moisture_01 = (remaining_water_mg / f64::from(CELL_WATER_CAPACITY_MG)) as f32;
                let cool_c = (latent_j / bulk_thermal_mass_j_per_k) as f32;
                next.temp_c = (next.temp_c - cool_c).max(100.0);
                if next.moisture_01 > 0.05 {
                    // Remaining liquid surface water pins solid surface near boiling point until boiled dry.
                    next.temp_c = next.temp_c.min(105.0);
                }
                triggered_rules.push(ReactionKind::PhaseBoil);
            }
        }

        // -----------------------------------------------------------------------
        // Rule 2: Quench / wetting
        // -----------------------------------------------------------------------
        if wx.rain_rate_m_s > 0.0 && next.ice_thickness_m <= 0.0 {
            let gain = wx.rain_rate_m_s * (25.0 + 40.0 * spec.moisture_absorption_01) * dt_f32;
            if gain > 0.0 {
                next.moisture_01 = (next.moisture_01 + gain).min(1.0);
                wetted = true;
            }
        }
        if wet_neighbor_count > 0 && spec.moisture_absorption_01 > 0.05 && next.temp_c < 100.0 {
            let cap_gain =
                spec.moisture_absorption_01 * 0.04 * (wet_neighbor_count.min(4) as f32) * dt_f32;
            if cap_gain > 0.0 {
                next.moisture_01 = (next.moisture_01 + cap_gain).min(1.0);
                wetted = true;
            }
        }
    }
    let has_oil_fuel = next.oil_film_mg > 0.0 || (spec.is_hydrocarbon_oil && next.fuel_mg > 0.0);
    if next.moisture_01 >= 0.35 && !has_oil_fuel && next.temp_c >= spec.ignition_temp_c {
        quenched = true;
        if wind_weights.is_none() && next.temp_c > 100.0 {
            let quench_drop_c = f64::from(next.temp_c - 100.0);
            let quench_j = quench_drop_c * bulk_thermal_mass_j_per_k;
            let flash_mg = (quench_j / WATER_LATENT_VAPORIZATION_J_PER_MG)
                .min(f64::from(CELL_WATER_CAPACITY_MG) * 0.25);
            if flash_mg > 0.0 {
                water_evaporated_mg += flash_mg;
                heat_absorbed_j += flash_mg * WATER_LATENT_VAPORIZATION_J_PER_MG;
            }
        }
        next.temp_c = next.temp_c.min(100.0);
        triggered_rules.push(ReactionKind::QuenchWetting);
    } else if wetted && next.moisture_01 >= 0.35 && !has_oil_fuel {
        triggered_rules.push(ReactionKind::QuenchWetting);
    }

    // -----------------------------------------------------------------------
    // Rule 3: Ignition / combustion / charring with real fuel & oxygen consumption
    // -----------------------------------------------------------------------
    if !spec.is_hydrocarbon_oil
        && spec.flammability_01 > 0.05
        && spec.burn_rate_mg_s > 0.0
        && next.fuel_mg > 0.0
        && next.oxygen_01 > 0.08
        && next.moisture_01 < 0.35
        && next.ice_thickness_m <= 0.0
        && next.temp_c >= spec.ignition_temp_c
    {
        let wind_boost = 1.0 + f64::from((wind_speed * 0.12).min(1.5));
        let dry_factor = f64::from((1.0 - next.moisture_01 / 0.35).clamp(0.15, 1.0));
        let burn_mg = (f64::from(spec.burn_rate_mg_s)
            * wind_boost
            * dry_factor
            * f64::from(next.oxygen_01)
            * dt_s)
            .min(f64::from(next.fuel_mg));
        if burn_mg > 0.0 {
            next.fuel_mg = (f64::from(next.fuel_mg) - burn_mg).max(0.0) as f32;
            fuel_consumed_mg += burn_mg;
            // 1 mg * 1 MJ/kg == 1.0 J exact SI equivalence.
            let combustion_j = burn_mg * f64::from(spec.fuel_energy_mj_kg);
            heat_released_j += combustion_j;
            let denom = base.fuel_mg.max(100.0);
            next.char_01 = (next.char_01 + (burn_mg as f32 / denom) * 0.85).min(1.0);
            next.oxygen_01 = (next.oxygen_01 - (burn_mg as f32 * 0.00025)).max(0.05);
            let d_t = (combustion_j / SURFACE_FLAME_THERMAL_MASS_J_PER_K).min(350.0) as f32;
            next.temp_c = (next.temp_c + d_t).min(950.0);
            ignited = true;
            triggered_rules.push(ReactionKind::Combustion);
        }
    }

    // -----------------------------------------------------------------------
    // Rule 4: Oil-on-water floating burn (density 880 < 1000 => unquenched by water)
    // -----------------------------------------------------------------------
    let oil_trigger_temp = next.temp_c.max(max_neighbor_temp_c);
    if has_oil_fuel && next.oxygen_01 > 0.08 && oil_trigger_temp >= OIL_IGNITION_TEMP_C {
        let wind_boost = 1.0 + f64::from((wind_speed * 0.10).min(1.2));
        if next.oil_film_mg > 0.0 {
            let burn_mg = (OIL_BURN_RATE_MG_S * wind_boost * f64::from(next.oxygen_01) * dt_s)
                .min(f64::from(next.oil_film_mg));
            if burn_mg > 0.0 {
                next.oil_film_mg = (f64::from(next.oil_film_mg) - burn_mg).max(0.0) as f32;
                oil_consumed_mg += burn_mg;
                fuel_consumed_mg += burn_mg;
                let oil_j = burn_mg * OIL_FUEL_ENERGY_MJ_KG;
                heat_released_j += oil_j;
                next.oxygen_01 = (next.oxygen_01 - (burn_mg as f32 * 0.0003)).max(0.05);
                let d_t = (oil_j / SURFACE_FLAME_THERMAL_MASS_J_PER_K).min(260.0) as f32;
                next.temp_c = (next.temp_c.max(220.0) + d_t).min(900.0);
                oil_burning = true;
                triggered_rules.push(ReactionKind::OilFloatingBurn);
            }
        } else if spec.is_hydrocarbon_oil && next.fuel_mg > 0.0 {
            let burn_mg =
                (f64::from(spec.burn_rate_mg_s) * wind_boost * f64::from(next.oxygen_01) * dt_s)
                    .min(f64::from(next.fuel_mg));
            if burn_mg > 0.0 {
                next.fuel_mg = (f64::from(next.fuel_mg) - burn_mg).max(0.0) as f32;
                oil_consumed_mg += burn_mg;
                fuel_consumed_mg += burn_mg;
                let oil_j = burn_mg * f64::from(spec.fuel_energy_mj_kg);
                heat_released_j += oil_j;
                next.oxygen_01 = (next.oxygen_01 - (burn_mg as f32 * 0.0003)).max(0.05);
                let d_t = (oil_j / SURFACE_FLAME_THERMAL_MASS_J_PER_K).min(260.0) as f32;
                next.temp_c = (next.temp_c.max(220.0) + d_t).min(900.0);
                oil_burning = true;
                triggered_rules.push(ReactionKind::OilFloatingBurn);
            }
        }
    }

    // Replenish oxygen from ambient air when not actively burning.
    if !ignited && !oil_burning && next.oxygen_01 < 1.0 {
        let o2_replenish = (0.15 + 0.05 * wind_speed) * dt_f32;
        next.oxygen_01 = (next.oxygen_01 + o2_replenish).min(1.0);
    }

    // -----------------------------------------------------------------------
    // Rule 5: Electrical conduction
    // -----------------------------------------------------------------------
    let post_cond = next.effective_electrical_conductivity(spec);
    if post_cond >= 0.35 && max_conducted_v > next.charge_v {
        next.charge_v = max_conducted_v.min(MAX_CHARGE_V);
        triggered_rules.push(ReactionKind::ElectricConduction);
    } else if max_conducted_v <= 0.0 && next.charge_v > 0.0 {
        let decay = (0.35 * dt_f32).min(0.95);
        next.charge_v = (next.charge_v * (1.0 - decay)).max(0.0);
    }

    // -----------------------------------------------------------------------
    // Rule 6: Corrosion
    // -----------------------------------------------------------------------
    if spec.corrosion_resistance_01 < 0.9
        && (next.moisture_01 > 0.2 || wx.humidity_01 > 0.65 || wx.rain_rate_m_s > 0.0)
    {
        let wet_drive = next.moisture_01.max(wx.humidity_01 * 0.6);
        let d_corr = (1.0 - spec.corrosion_resistance_01) * wet_drive * 0.005 * dt_f32;
        if d_corr > 0.0 {
            next.corrosion_01 = (next.corrosion_01 + d_corr).min(1.0);
            triggered_rules.push(ReactionKind::Corrosion);
        }
    }

    if causal_id != 0 {
        next.last_causal_seq = causal_id;
    }
    next.clamp_in_place();

    ReactionDelta {
        cell_id: next.cell_id,
        causal_id,
        idempotent_noop: false,
        d_temp_c: next.temp_c - base.temp_c,
        d_moisture_01: next.moisture_01 - base.moisture_01,
        d_char_01: next.char_01 - base.char_01,
        d_ice_thickness_m: next.ice_thickness_m - base.ice_thickness_m,
        d_corrosion_01: next.corrosion_01 - base.corrosion_01,
        d_oxygen_01: next.oxygen_01 - base.oxygen_01,
        d_charge_v: next.charge_v - base.charge_v,
        next_state: next,
        fuel_consumed_mg,
        oil_consumed_mg,
        water_evaporated_mg,
        heat_released_j,
        heat_absorbed_j,
        ignited,
        oil_burning,
        quenched,
        triggered_rules,
    }
}

/// Phase changes paid for with actual water from the bound surface store.
#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SurfaceWaterReaction {
    pub frozen_mg: i64,
    pub melted_mg: i64,
    pub steam_mg: i64,
    pub quenched: bool,
}

/// Refresh wetness and ice from the conserved store. Vapor leaves the local
/// water column through the atmospheric sink and is reported at the same boundary.
pub(crate) fn react_surface_water(
    cell: &mut SurfaceCellState,
    spec: &crate::material::MaterialSpec,
    budget: &mut crate::water_budget::WaterBudgetLedger,
    site: &str,
    area_m2: f64,
    dt_s: f64,
) -> Result<SurfaceWaterReaction, crate::water_budget::WaterBudgetError> {
    use crate::surface_state::WATER_LATENT_FUSION_J_PER_MG;
    use crate::water_budget::WaterBudgetError;
    let store = budget
        .get_store(site)
        .ok_or_else(|| WaterBudgetError::StoreNotFound(site.into()))?;
    if !store.kind.can_freeze() {
        cell.moisture_01 = 0.0;
        cell.ice_thickness_m = 0.0;
        return Ok(SurfaceWaterReaction::default());
    }
    let liquid = store.mass_mg;
    let ice = store.ice_mg;
    let heat_capacity = (f64::from(spec.specific_heat_j_kg_k) * 0.25).max(150.0) * area_m2;
    let temperature = f64::from(cell.temp_c);
    let melting_point = 0.0;
    let wetting_mass = area_m2 * f64::from(CELL_WATER_CAPACITY_MG);
    let mut out = SurfaceWaterReaction::default();

    if dt_s > 0.0 && temperature < melting_point && liquid > 0 {
        let mass = (((melting_point - temperature) * heat_capacity * dt_s.min(1.0))
            / WATER_LATENT_FUSION_J_PER_MG) as i64;
        out.frozen_mg = budget.freeze(site, mass.min(liquid))?;
        cell.temp_c += (out.frozen_mg as f64 * WATER_LATENT_FUSION_J_PER_MG / heat_capacity) as f32;
    } else if dt_s > 0.0 && temperature > melting_point && ice > 0 {
        let mass = (((temperature - melting_point) * heat_capacity * dt_s.min(1.0))
            / WATER_LATENT_FUSION_J_PER_MG) as i64;
        out.melted_mg = budget.thaw(site, mass.min(ice))?;
        cell.temp_c -= (out.melted_mg as f64 * WATER_LATENT_FUSION_J_PER_MG / heat_capacity) as f32;
    }

    let available = liquid + out.melted_mg - out.frozen_mg;
    let hot = f64::from(cell.temp_c);
    let oil_shield = cell.has_oil_film() || (spec.is_hydrocarbon_oil && cell.fuel_mg > 0.0);
    if hot > 100.0 && available > 0 && !oil_shield {
        let energy = (hot - 100.0) * heat_capacity;
        out.steam_mg = budget.drain_to_sink(
            site,
            ((energy / WATER_LATENT_VAPORIZATION_J_PER_MG) as i64).min(available),
        )?;
        cell.temp_c -=
            (out.steam_mg as f64 * WATER_LATENT_VAPORIZATION_J_PER_MG / heat_capacity) as f32;
        out.quenched = cell.fuel_mg > 0.0
            && hot >= f64::from(spec.ignition_temp_c)
            && cell.temp_c < spec.ignition_temp_c;
    }
    cell.moisture_01 = (((available - out.steam_mg) as f64) / wetting_mass).clamp(0.0, 1.0) as f32;
    cell.ice_thickness_m =
        ((ice + out.frozen_mg - out.melted_mg) as f64 / (917.0e6 * area_m2)) as f32;
    cell.clamp_in_place();
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rain_douse_quenches_burning_grass_with_delta_t_steam() {
        let reg = MaterialRegistry::builtin_32();
        let grass_id = reg.resolve("grass").expect("grass").id;

        let burning = SurfaceCellState::new(1, grass_id, 420.0, 1200.0);
        let rain_cold = WeatherInput::from_rain_intensity_01(2.0, [0.0; 3], 0.85, 0.95);
        let rain_warm = WeatherInput::from_rain_intensity_01(34.0, [0.0; 3], 0.85, 0.95);

        let d_cold = react(&burning, &[], &rain_cold, &reg, 1.0, 10);
        let d_warm = react(&burning, &[], &rain_warm, &reg, 1.0, 10);

        assert!(d_cold.quenched);
        assert!(!d_cold.ignited);
        assert!(d_cold.next_state.moisture_01 >= 0.35);
        assert!(d_cold.water_evaporated_mg > 0.0);
        assert!(d_cold.triggered_rules.contains(&ReactionKind::QuenchWetting));
        assert!(
            d_cold.steam_intensity_01(2.0) > d_warm.steam_intensity_01(34.0),
            "colder ambient should yield denser ΔT steam cue"
        );
    }

    #[test]
    fn chemistry_world_rain_extinguishes_burning_wood_with_steam() {
        let materials = SemanticMaterialTable::builtin_defaults();
        let wood_id = materials.resolve_key("timber").expect("wood").id;

        let mut world = ChemistryWorld::new(12.0);
        world.add_node(ChemistryNode::new("camp_log", wood_id));
        let _ = world.apply_fire("camp_log", 420.0, &materials);
        assert!(world.get_node("camp_log").expect("log").state.burning);

        // Light mist below 0.2 threshold does not douse
        let light = world.apply_rain(0.15, 10.0, 1.0, &materials);
        assert!(light.is_empty());
        assert!(world.get_node("camp_log").expect("log").state.burning);

        // Rain above 0.2 extinguishes with steam
        let heavy = world.apply_rain(0.75, 10.0, 1.0, &materials);
        assert!(heavy
            .iter()
            .any(|e| matches!(e, ChemistryEvent::ExtinguishedWithSteam { node_id, .. } if node_id == "camp_log")));
        assert!(!world.get_node("camp_log").expect("log").state.burning);
        assert!(world.get_node("camp_log").expect("log").state.wet01 >= 0.35);
    }

    #[test]
    fn frost_freezes_wet_ground_and_shock_conducts_through_wet_metal() {
        let reg = MaterialRegistry::builtin_32();
        let stone_id = reg.resolve("stone").expect("stone").id;
        let iron_id = reg.resolve("iron").expect("iron").id;

        let mut wet_ground = SurfaceCellState::new(1, stone_id, -12.0, 0.0);
        wet_ground.moisture_01 = 0.75;
        let freeze_wx = WeatherInput {
            ambient_temp_c: -12.0,
            wind: [0.0; 3],
            rain_rate_m_s: 0.0,
            humidity_01: 0.6,
        };
        let frozen_delta = react(&wet_ground, &[], &freeze_wx, &reg, 1.0, 1);
        assert!(frozen_delta.triggered_rules.contains(&ReactionKind::PhaseFreeze));
        assert!(frozen_delta.next_state.is_frozen());
        assert!(frozen_delta.next_state.frost_01() > 0.5);

        let mut charged_wet = SurfaceCellState::new(2, stone_id, 18.0, 0.0);
        charged_wet.moisture_01 = 0.8;
        charged_wet.charge_v = 240.0;
        let iron_prop = SurfaceCellState::new(3, iron_id, 18.0, 0.0);
        let shock_delta = react(&iron_prop, &[charged_wet], &WeatherInput::default(), &reg, 0.5, 2);
        assert!(shock_delta.triggered_rules.contains(&ReactionKind::ElectricConduction));
        assert!(shock_delta.next_state.is_electrified());
    }
}
