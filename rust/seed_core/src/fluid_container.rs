//! Deterministic fluid container ledger with strict mass conservation across
//! liquid, frozen, overflow, drained, and evaporated accounts.
//!
//! M2 (`205A`) preserves all M0/M1 liter-based public APIs while adding incompatible
//! liquid rejection (e.g. oil into water) and integer-milligram synchronization with
//! [`crate::water_budget::WaterBudgetLedger`].

use crate::water_budget::{
    liters_to_mg, mg_to_liters, LiquidKind, WaterBudgetError, WaterBudgetLedger, WaterStore,
};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum FluidError {
    #[error("container not found: {0}")]
    ContainerNotFound(String),
    #[error("duplicate container id: {0}")]
    DuplicateContainer(String),
    #[error("invalid non-positive or non-finite capacity: {0}")]
    InvalidCapacity(f64),
    #[error("invalid negative or non-finite amount: {0}")]
    InvalidAmount(f64),
    #[error("initial volume {initial} exceeds container capacity {capacity}")]
    InitialVolumeExceedsCapacity { initial: f64, capacity: f64 },
    #[error("cannot transfer fluid between identical container id: {0}")]
    SameContainerTransfer(String),
    #[error("incompatible fluid in container {container_id}: existing {existing:?}, incoming {incoming:?}")]
    IncompatibleFluid {
        container_id: String,
        existing: FluidKind,
        incoming: FluidKind,
    },
    #[error("fluid conservation violation on restore: injected {injected_liters} L vs accounted {accounted_liters} L")]
    ConservationViolation {
        injected_liters: f64,
        accounted_liters: f64,
    },
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum FluidKind {
    #[serde(alias = "Water", alias = "WATER")]
    Water,
    #[serde(alias = "Oil", alias = "OIL")]
    Oil,
    #[serde(alias = "Magma", alias = "MAGMA")]
    Magma,
    #[serde(alias = "Dye", alias = "DYE")]
    Dye,
}

impl Default for FluidKind {
    fn default() -> Self {
        Self::Water
    }
}

impl FluidKind {
    pub fn to_liquid_kind(self) -> LiquidKind {
        match self {
            Self::Water => LiquidKind::Water,
            Self::Oil => LiquidKind::Oil,
            Self::Magma => LiquidKind::Molten,
            Self::Dye => LiquidKind::Brine,
        }
    }

    pub fn from_liquid_kind(kind: LiquidKind) -> Self {
        match kind {
            LiquidKind::Water => Self::Water,
            LiquidKind::Oil => Self::Oil,
            LiquidKind::Molten => Self::Magma,
            LiquidKind::Brine => Self::Dye,
        }
    }

    pub fn density_kg_m3(self) -> f32 {
        self.to_liquid_kind().default_density_kg_m3()
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum OpeningKind {
    #[serde(alias = "Rim")]
    Rim,
    #[serde(alias = "Spout")]
    Spout,
    #[serde(alias = "Drain")]
    Drain,
    #[serde(alias = "Inlet")]
    Inlet,
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VolumeCurvePoint {
    pub height_meters: f64,
    pub volume_liters: f64,
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ContainerOpening {
    pub kind: OpeningKind,
    pub height_meters: f64,
    pub area_m2: f64,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FluidContainer {
    pub id: String,
    pub capacity_liters: f64,
    pub volume_liters: f64,
    pub frozen_liters: f64,
    pub fluid_kind: FluidKind,
    pub volume_curve: Vec<VolumeCurvePoint>,
    pub openings: Vec<ContainerOpening>,
    pub temperature_c: f64,
}

impl FluidContainer {
    /// Construct an empty container with `volume_liters: 0.0` by default.
    pub fn new(id: impl Into<String>, capacity_liters: f64) -> Self {
        Self {
            id: id.into(),
            capacity_liters,
            volume_liters: 0.0,
            frozen_liters: 0.0,
            fluid_kind: FluidKind::Water,
            volume_curve: Vec::new(),
            openings: Vec::new(),
            temperature_c: 20.0,
        }
    }

    pub fn with_volume_curve(mut self, mut curve: Vec<VolumeCurvePoint>) -> Self {
        curve.sort_by(|a, b| a.height_meters.total_cmp(&b.height_meters));
        self.volume_curve = curve;
        self
    }

    pub fn with_openings(mut self, openings: Vec<ContainerOpening>) -> Self {
        self.openings = openings;
        self
    }

    pub fn total_liters(&self) -> f64 {
        self.volume_liters + self.frozen_liters
    }

    pub fn is_empty(&self) -> bool {
        self.total_liters() <= 1e-12
    }

    pub fn free_capacity_liters(&self) -> f64 {
        (self.capacity_liters - self.total_liters()).max(0.0)
    }

    pub fn fill_ratio(&self) -> f64 {
        if self.capacity_liters <= 0.0 {
            0.0
        } else {
            (self.total_liters() / self.capacity_liters).clamp(0.0, 1.0)
        }
    }

    /// Convert this liter-based container into an integer-milligram [`WaterStore`].
    pub fn to_water_store(&self) -> WaterStore {
        let kind = self.fluid_kind.to_liquid_kind();
        let density = kind.default_density_kg_m3();
        let cap_mg = liters_to_mg(self.capacity_liters as f32, density).max(1);
        let mass_mg = liters_to_mg(self.volume_liters as f32, density).clamp(0, cap_mg);
        let ice_mg = liters_to_mg(self.frozen_liters as f32, density)
            .clamp(0, cap_mg.saturating_sub(mass_mg));
        WaterStore {
            id: self.id.clone(),
            kind,
            mass_mg,
            ice_mg,
            vapor_mg: 0,
            energy_mj: 0,
            cap_mg,
            rev: 0,
        }
    }

    /// Interpolate liquid surface height in meters from the cavity curve `V(h)`.
    pub fn surface_height_meters(&self) -> f64 {
        let target = self.total_liters();
        if self.volume_curve.len() < 2 {
            return self.fill_ratio();
        }
        if let Some(first) = self.volume_curve.first() {
            if target <= first.volume_liters {
                return first.height_meters;
            }
        }
        for pair in self.volume_curve.windows(2) {
            let a = pair[0];
            let b = pair[1];
            if target <= b.volume_liters {
                let span = b.volume_liters - a.volume_liters;
                if span <= 1e-12 {
                    return b.height_meters;
                }
                let t = ((target - a.volume_liters) / span).clamp(0.0, 1.0);
                return a.height_meters + t * (b.height_meters - a.height_meters);
            }
        }
        self.volume_curve
            .last()
            .map_or(self.fill_ratio(), |p| p.height_meters)
    }

    /// Evaluate cavity volume `V(h)` at a given height in meters.
    pub fn volume_at_height_liters(&self, height_meters: f64) -> f64 {
        if self.volume_curve.len() < 2 {
            return (height_meters.clamp(0.0, 1.0)) * self.capacity_liters;
        }
        if let Some(first) = self.volume_curve.first() {
            if height_meters <= first.height_meters {
                return first.volume_liters;
            }
        }
        for pair in self.volume_curve.windows(2) {
            let a = pair[0];
            let b = pair[1];
            if height_meters <= b.height_meters {
                let span = b.volume_liters - a.volume_liters;
                if span <= 1e-12 {
                    return b.volume_liters;
                }
                let t = ((height_meters - a.height_meters) / span).clamp(0.0, 1.0);
                return a.volume_liters + t * (b.volume_liters - a.volume_liters);
            }
        }
        self.volume_curve
            .last()
            .map_or(self.capacity_liters, |p| p.volume_liters)
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FluidSource {
    pub id: String,
    pub target_container_id: String,
    pub fluid_kind: FluidKind,
    pub flow_rate_lps: f64,
    pub enabled: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FluidSink {
    pub id: String,
    pub source_container_id: String,
    pub max_drain_rate_lps: f64,
    pub enabled: bool,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct FillOutcome {
    pub accepted_liters: f64,
    pub overflow_liters: f64,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct TransferOutcome {
    pub removed_from_source_liters: f64,
    pub accepted_by_target_liters: f64,
    pub overflow_liters: f64,
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct StepOutcome {
    pub injected_liters: f64,
    pub overflow_liters: f64,
    pub drained_liters: f64,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct FluidLedger {
    containers: BTreeMap<String, FluidContainer>,
    #[serde(default)]
    sources: BTreeMap<String, FluidSource>,
    #[serde(default)]
    sinks: BTreeMap<String, FluidSink>,
    #[serde(default)]
    port_bindings: BTreeMap<String, String>,
    total_injected_liters: f64,
    overflow_liters: f64,
    drained_liters: f64,
    evaporated_liters: f64,
}

/// Complete serializable snapshot of [`FluidLedger`] preserving all containers,
/// active/inactive sources, sinks, port bindings, and cumulative mass-conservation accounts.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct FluidLedgerStateSnapshot {
    pub containers: Vec<FluidContainer>,
    #[serde(default)]
    pub sources: Vec<FluidSource>,
    #[serde(default)]
    pub sinks: Vec<FluidSink>,
    #[serde(default)]
    pub port_bindings: BTreeMap<String, String>,
    pub total_injected_liters: f64,
    pub overflow_liters: f64,
    pub drained_liters: f64,
    pub evaporated_liters: f64,
}

impl FluidLedger {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn register_container(&mut self, container: FluidContainer) -> Result<(), FluidError> {
        if !container.capacity_liters.is_finite() || container.capacity_liters <= 0.0 {
            return Err(FluidError::InvalidCapacity(container.capacity_liters));
        }
        if !container.volume_liters.is_finite()
            || container.volume_liters < 0.0
            || !container.frozen_liters.is_finite()
            || container.frozen_liters < 0.0
        {
            return Err(FluidError::InvalidAmount(container.volume_liters));
        }
        let initial = container.total_liters();
        if initial > container.capacity_liters + 1e-9 {
            return Err(FluidError::InitialVolumeExceedsCapacity {
                initial,
                capacity: container.capacity_liters,
            });
        }
        if self.containers.contains_key(&container.id) {
            return Err(FluidError::DuplicateContainer(container.id));
        }

        self.total_injected_liters += initial;
        self.containers.insert(container.id.clone(), container);
        Ok(())
    }

    pub fn register_source(&mut self, source: FluidSource) {
        self.sources.insert(source.id.clone(), source);
    }

    pub fn remove_source(&mut self, source_id: &str) -> Option<FluidSource> {
        self.sources.remove(source_id)
    }

    pub fn get_source(&self, source_id: &str) -> Option<&FluidSource> {
        self.sources.get(source_id)
    }

    pub fn get_source_mut(&mut self, source_id: &str) -> Option<&mut FluidSource> {
        self.sources.get_mut(source_id)
    }

    pub fn sources(&self) -> &BTreeMap<String, FluidSource> {
        &self.sources
    }

    pub fn register_sink(&mut self, sink: FluidSink) {
        self.sinks.insert(sink.id.clone(), sink);
    }

    pub fn remove_sink(&mut self, sink_id: &str) -> Option<FluidSink> {
        self.sinks.remove(sink_id)
    }

    pub fn get_sink(&self, sink_id: &str) -> Option<&FluidSink> {
        self.sinks.get(sink_id)
    }

    pub fn get_sink_mut(&mut self, sink_id: &str) -> Option<&mut FluidSink> {
        self.sinks.get_mut(sink_id)
    }

    pub fn sinks(&self) -> &BTreeMap<String, FluidSink> {
        &self.sinks
    }

    pub fn bind_port(
        &mut self,
        port_id: impl Into<String>,
        container_id: impl Into<String>,
    ) -> Result<(), FluidError> {
        let cid = container_id.into();
        if !self.containers.contains_key(&cid) {
            return Err(FluidError::ContainerNotFound(cid));
        }
        self.port_bindings.insert(port_id.into(), cid);
        Ok(())
    }

    pub fn unbind_port(&mut self, port_id: &str) -> Option<String> {
        self.port_bindings.remove(port_id)
    }

    pub fn port_bindings(&self) -> &BTreeMap<String, String> {
        &self.port_bindings
    }

    pub fn container_id_for_port(&self, port_id: &str) -> Option<&str> {
        self.port_bindings.get(port_id).map(String::as_str)
    }

    /// Capture a lossless snapshot of every container, source, sink, port binding,
    /// and cumulative conservation account.
    pub fn to_state_snapshot(&self) -> FluidLedgerStateSnapshot {
        FluidLedgerStateSnapshot {
            containers: self.containers.values().cloned().collect(),
            sources: self.sources.values().cloned().collect(),
            sinks: self.sinks.values().cloned().collect(),
            port_bindings: self.port_bindings.clone(),
            total_injected_liters: self.total_injected_liters,
            overflow_liters: self.overflow_liters,
            drained_liters: self.drained_liters,
            evaporated_liters: self.evaporated_liters,
        }
    }

    /// Losslessly restore a [`FluidLedger`] from a [`FluidLedgerStateSnapshot`],
    /// preserving all sources, sinks, port bindings, and exact cumulative accounts
    /// without resetting `total_injected_liters` to current container stock.
    pub fn from_state_snapshot(snapshot: FluidLedgerStateSnapshot) -> Result<Self, FluidError> {
        validate_non_negative(snapshot.total_injected_liters)?;
        validate_non_negative(snapshot.overflow_liters)?;
        validate_non_negative(snapshot.drained_liters)?;
        validate_non_negative(snapshot.evaporated_liters)?;

        let mut containers = BTreeMap::new();
        for container in snapshot.containers {
            if !container.capacity_liters.is_finite() || container.capacity_liters <= 0.0 {
                return Err(FluidError::InvalidCapacity(container.capacity_liters));
            }
            if !container.volume_liters.is_finite()
                || container.volume_liters < 0.0
                || !container.frozen_liters.is_finite()
                || container.frozen_liters < 0.0
            {
                return Err(FluidError::InvalidAmount(container.volume_liters));
            }
            let initial = container.total_liters();
            if initial > container.capacity_liters + 1e-9 {
                return Err(FluidError::InitialVolumeExceedsCapacity {
                    initial,
                    capacity: container.capacity_liters,
                });
            }
            if containers.contains_key(&container.id) {
                return Err(FluidError::DuplicateContainer(container.id));
            }
            containers.insert(container.id.clone(), container);
        }

        let mut sources = BTreeMap::new();
        for source in snapshot.sources {
            if !source.flow_rate_lps.is_finite() || source.flow_rate_lps < 0.0 {
                return Err(FluidError::InvalidAmount(source.flow_rate_lps));
            }
            sources.insert(source.id.clone(), source);
        }

        let mut sinks = BTreeMap::new();
        for sink in snapshot.sinks {
            if !sink.max_drain_rate_lps.is_finite() || sink.max_drain_rate_lps < 0.0 {
                return Err(FluidError::InvalidAmount(sink.max_drain_rate_lps));
            }
            sinks.insert(sink.id.clone(), sink);
        }

        let ledger = Self {
            containers,
            sources,
            sinks,
            port_bindings: snapshot.port_bindings,
            total_injected_liters: snapshot.total_injected_liters,
            overflow_liters: snapshot.overflow_liters,
            drained_liters: snapshot.drained_liters,
            evaporated_liters: snapshot.evaporated_liters,
        };

        // Guard against corrupted conservation totals in tampered/invalid snapshots.
        let accounted = ledger.total_accounted_liters();
        let diff = (accounted - ledger.total_injected_liters).abs();
        if diff > 1e-6 * (1.0 + ledger.total_injected_liters.abs()) {
            return Err(FluidError::ConservationViolation {
                injected_liters: ledger.total_injected_liters,
                accounted_liters: accounted,
            });
        }

        Ok(ledger)
    }

    pub fn get_container(&self, id: &str) -> Option<&FluidContainer> {
        self.containers.get(id)
    }

    pub fn get_container_mut(&mut self, id: &str) -> Option<&mut FluidContainer> {
        self.containers.get_mut(id)
    }

    pub fn containers(&self) -> &BTreeMap<String, FluidContainer> {
        &self.containers
    }

    /// Build an exact integer-milligram [`WaterBudgetLedger`] snapshot from this ledger.
    pub fn to_water_budget_ledger(&self) -> Result<WaterBudgetLedger, WaterBudgetError> {
        let mut budget = WaterBudgetLedger::new();
        for container in self.containers.values() {
            budget.register_store(container.to_water_store())?;
        }
        let historical_out_liters =
            self.overflow_liters + self.drained_liters + self.evaporated_liters;
        let historical_out_mg =
            liters_to_mg(historical_out_liters as f32, LiquidKind::Water.default_density_kg_m3())
                .max(0);
        if historical_out_mg > 0 {
            budget.record_historical_sink_mg(historical_out_mg)?;
        }
        Ok(budget)
    }

    /// Synchronize display liter volumes of matching containers from an authoritative
    /// integer-milligram [`WaterBudgetLedger`].
    pub fn sync_from_water_budget(&mut self, budget: &WaterBudgetLedger) {
        for (id, store) in budget.stores() {
            if let Some(container) = self.containers.get_mut(id) {
                let density = store.kind.default_density_kg_m3();
                container.fluid_kind = FluidKind::from_liquid_kind(store.kind);
                container.capacity_liters = mg_to_liters(store.cap_mg, density) as f64;
                container.volume_liters = mg_to_liters(store.mass_mg, density) as f64;
                container.frozen_liters = mg_to_liters(store.ice_mg, density) as f64;
            }
        }
    }

    /// Inject `liters` of `kind` into `container_id`. Rejects incompatible liquid kinds
    /// when the container is non-empty. Excess above capacity is recorded under `overflow_liters`.
    pub fn fill(
        &mut self,
        container_id: &str,
        liters: f64,
        kind: FluidKind,
    ) -> Result<FillOutcome, FluidError> {
        validate_non_negative(liters)?;
        let container = self
            .containers
            .get_mut(container_id)
            .ok_or_else(|| FluidError::ContainerNotFound(container_id.to_string()))?;

        if !container.is_empty() && container.fluid_kind != kind {
            return Err(FluidError::IncompatibleFluid {
                container_id: container_id.to_string(),
                existing: container.fluid_kind,
                incoming: kind,
            });
        }

        if liters == 0.0 {
            return Ok(FillOutcome {
                accepted_liters: 0.0,
                overflow_liters: 0.0,
            });
        }

        if container.is_empty() {
            container.fluid_kind = kind;
        }

        let free = container.free_capacity_liters();
        let accepted = liters.min(free);
        let overflow = (liters - accepted).max(0.0);

        container.volume_liters += accepted;
        self.total_injected_liters += liters;
        self.overflow_liters += overflow;

        Ok(FillOutcome {
            accepted_liters: accepted,
            overflow_liters: overflow,
        })
    }

    /// Scoop liquid from `from_id` into `to_id`, bounded by both `from_id`'s liquid
    /// volume and `to_id`'s remaining free capacity (non-overflowing dip/scoop).
    /// Rejects incompatible liquid mixing when `to_id` is non-empty.
    pub fn scoop(
        &mut self,
        from_id: &str,
        to_id: &str,
        requested_liters: f64,
    ) -> Result<TransferOutcome, FluidError> {
        validate_non_negative(requested_liters)?;
        if from_id == to_id {
            return Err(FluidError::SameContainerTransfer(from_id.to_string()));
        }

        let (available_liquid, source_kind) = {
            let src = self
                .containers
                .get(from_id)
                .ok_or_else(|| FluidError::ContainerNotFound(from_id.to_string()))?;
            (src.volume_liters, src.fluid_kind)
        };
        let target_free = {
            let dst = self
                .containers
                .get(to_id)
                .ok_or_else(|| FluidError::ContainerNotFound(to_id.to_string()))?;
            if !dst.is_empty() && dst.fluid_kind != source_kind && available_liquid > 0.0 {
                return Err(FluidError::IncompatibleFluid {
                    container_id: to_id.to_string(),
                    existing: dst.fluid_kind,
                    incoming: source_kind,
                });
            }
            dst.free_capacity_liters()
        };

        let moved = requested_liters.min(available_liquid).min(target_free);

        if let Some(src) = self.containers.get_mut(from_id) {
            src.volume_liters -= moved;
        }
        if let Some(dst) = self.containers.get_mut(to_id) {
            if dst.is_empty() && moved > 0.0 {
                dst.fluid_kind = source_kind;
            }
            dst.volume_liters += moved;
        }

        Ok(TransferOutcome {
            removed_from_source_liters: moved,
            accepted_by_target_liters: moved,
            overflow_liters: 0.0,
        })
    }

    /// Pour liquid from `from_id` into `to_id`. Any volume exceeding `to_id`'s
    /// free capacity spills into `overflow_liters`.
    /// Rejects incompatible liquid mixing when `to_id` is non-empty.
    pub fn pour(
        &mut self,
        from_id: &str,
        to_id: &str,
        requested_liters: f64,
    ) -> Result<TransferOutcome, FluidError> {
        validate_non_negative(requested_liters)?;
        if from_id == to_id {
            return Err(FluidError::SameContainerTransfer(from_id.to_string()));
        }

        let (available_liquid, source_kind) = {
            let src = self
                .containers
                .get(from_id)
                .ok_or_else(|| FluidError::ContainerNotFound(from_id.to_string()))?;
            (src.volume_liters, src.fluid_kind)
        };
        let target_free = {
            let dst = self
                .containers
                .get(to_id)
                .ok_or_else(|| FluidError::ContainerNotFound(to_id.to_string()))?;
            if !dst.is_empty() && dst.fluid_kind != source_kind && available_liquid > 0.0 {
                return Err(FluidError::IncompatibleFluid {
                    container_id: to_id.to_string(),
                    existing: dst.fluid_kind,
                    incoming: source_kind,
                });
            }
            dst.free_capacity_liters()
        };

        let poured = requested_liters.min(available_liquid);
        let accepted = poured.min(target_free);
        let overflow = (poured - accepted).max(0.0);

        if let Some(src) = self.containers.get_mut(from_id) {
            src.volume_liters -= poured;
        }
        if let Some(dst) = self.containers.get_mut(to_id) {
            if dst.is_empty() && accepted > 0.0 {
                dst.fluid_kind = source_kind;
            }
            dst.volume_liters += accepted;
        }
        self.overflow_liters += overflow;

        Ok(TransferOutcome {
            removed_from_source_liters: poured,
            accepted_by_target_liters: accepted,
            overflow_liters: overflow,
        })
    }

    /// Drain liquid out of `container_id` into the drained ledger account.
    pub fn drain(&mut self, container_id: &str, requested_liters: f64) -> Result<f64, FluidError> {
        validate_non_negative(requested_liters)?;
        let container = self
            .containers
            .get_mut(container_id)
            .ok_or_else(|| FluidError::ContainerNotFound(container_id.to_string()))?;

        let drained = requested_liters.min(container.volume_liters);
        container.volume_liters -= drained;
        self.drained_liters += drained;
        Ok(drained)
    }

    /// Evaporate liquid from `container_id` into the evaporated ledger account.
    pub fn evaporate(
        &mut self,
        container_id: &str,
        requested_liters: f64,
    ) -> Result<f64, FluidError> {
        validate_non_negative(requested_liters)?;
        let container = self
            .containers
            .get_mut(container_id)
            .ok_or_else(|| FluidError::ContainerNotFound(container_id.to_string()))?;

        let evaporated = requested_liters.min(container.volume_liters);
        container.volume_liters -= evaporated;
        self.evaporated_liters += evaporated;
        Ok(evaporated)
    }

    /// Freeze liquid in `container_id` into solid ice volume (mass conserved).
    pub fn freeze(&mut self, container_id: &str, requested_liters: f64) -> Result<f64, FluidError> {
        validate_non_negative(requested_liters)?;
        let container = self
            .containers
            .get_mut(container_id)
            .ok_or_else(|| FluidError::ContainerNotFound(container_id.to_string()))?;

        let frozen = requested_liters.min(container.volume_liters);
        container.volume_liters -= frozen;
        container.frozen_liters += frozen;
        Ok(frozen)
    }

    /// Thaw frozen ice in `container_id` back into liquid volume (mass conserved).
    pub fn thaw(&mut self, container_id: &str, requested_liters: f64) -> Result<f64, FluidError> {
        validate_non_negative(requested_liters)?;
        let container = self
            .containers
            .get_mut(container_id)
            .ok_or_else(|| FluidError::ContainerNotFound(container_id.to_string()))?;

        let thawed = requested_liters.min(container.frozen_liters);
        container.frozen_liters -= thawed;
        container.volume_liters += thawed;
        Ok(thawed)
    }

    /// Advance all enabled sources and sinks by `dt_seconds`, enforcing overflow
    /// clamping and strict mass conservation.
    pub fn step_sources_and_overflow(&mut self, dt_seconds: f64) -> Result<StepOutcome, FluidError> {
        validate_non_negative(dt_seconds)?;
        if dt_seconds == 0.0 {
            return Ok(StepOutcome {
                injected_liters: 0.0,
                overflow_liters: 0.0,
                drained_liters: 0.0,
            });
        }

        let active_sources: Vec<(String, FluidKind, f64)> = self
            .sources
            .values()
            .filter(|s| s.enabled && s.flow_rate_lps > 0.0)
            .map(|s| (s.target_container_id.clone(), s.fluid_kind, s.flow_rate_lps * dt_seconds))
            .collect();

        let mut step_injected = 0.0;
        let mut step_overflow = 0.0;
        for (target_id, kind, amount) in active_sources {
            let outcome = self.fill(&target_id, amount, kind)?;
            step_injected += amount;
            step_overflow += outcome.overflow_liters;
        }

        let active_sinks: Vec<(String, f64)> = self
            .sinks
            .values()
            .filter(|s| s.enabled && s.max_drain_rate_lps > 0.0)
            .map(|s| (s.source_container_id.clone(), s.max_drain_rate_lps * dt_seconds))
            .collect();

        let mut step_drained = 0.0;
        for (source_id, amount) in active_sinks {
            step_drained += self.drain(&source_id, amount)?;
        }

        for container in self.containers.values_mut() {
            let excess = container.total_liters() - container.capacity_liters;
            if excess > 0.0 {
                let spill = excess.min(container.volume_liters);
                container.volume_liters -= spill;
                self.overflow_liters += spill;
                step_overflow += spill;
            }
        }

        Ok(StepOutcome {
            injected_liters: step_injected,
            overflow_liters: step_overflow,
            drained_liters: step_drained,
        })
    }

    pub fn total_injected_liters(&self) -> f64 {
        self.total_injected_liters
    }

    pub fn overflow_liters(&self) -> f64 {
        self.overflow_liters
    }

    pub fn drained_liters(&self) -> f64 {
        self.drained_liters
    }

    pub fn evaporated_liters(&self) -> f64 {
        self.evaporated_liters
    }

    pub fn total_liquid_liters(&self) -> f64 {
        self.containers.values().map(|c| c.volume_liters).sum()
    }

    pub fn total_frozen_liters(&self) -> f64 {
        self.containers.values().map(|c| c.frozen_liters).sum()
    }

    pub fn total_accounted_liters(&self) -> f64 {
        self.total_liquid_liters()
            + self.total_frozen_liters()
            + self.overflow_liters
            + self.drained_liters
            + self.evaporated_liters
    }

    /// Absolute mass conservation discrepancy across all accounts (liters).
    pub fn mass_conservation_error(&self) -> f64 {
        (self.total_accounted_liters() - self.total_injected_liters).abs()
    }
}

fn validate_non_negative(value: f64) -> Result<(), FluidError> {
    if !value.is_finite() || value < 0.0 {
        return Err(FluidError::InvalidAmount(value));
    }
    Ok(())
}
