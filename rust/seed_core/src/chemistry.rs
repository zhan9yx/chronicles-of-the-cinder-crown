//! Rule-driven Breath-of-the-Wild style elemental chemistry prototype driven by
//! `SemanticMaterial` physical attributes.

use crate::material::SemanticMaterialTable;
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

#[derive(Debug, Clone, PartialEq)]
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

#[derive(Debug, Clone, PartialEq)]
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

#[derive(Debug, Clone, Default)]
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
